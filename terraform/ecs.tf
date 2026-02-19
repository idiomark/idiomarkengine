/**
 * PCP Protocol - ECS Fargate Configuration
 *
 * This file defines the Amazon ECS Fargate configuration for hosting
 * the PCP Protocol API. The setup includes:
 * - ECS Cluster with Container Insights
 * - Fargate service for API
 * - Application Load Balancer for traffic distribution
 * - Auto Scaling based on CPU and memory utilization
 * - CloudWatch Logs for container logging
 *
 * Architecture:
 * ┌─────────────────────────────────────────────────────────────────┐
 * │                         AWS Cloud                               │
 * │  ┌─────────────────────────────────────────────────────────┐   │
 * │  │                     VPC                                  │   │
 * │  │   ┌─────────────────────────────────────────────────┐   │   │
 * │  │   │              Public Subnet                      │   │   │
 * │  │   │  ┌───────────────────────────────────────────┐  │   │   │
 * │  │   │  │     Application Load Balancer             │  │   │   │
 * │  │   │  │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐         │  │   │   │
 * │  │   │  │  │ TG  │ │ TG  │ │ TG  │ │ TG  │         │  │   │   │
 * │  │   │  │  └──┬──┘ └──┬──┘ └──┬──┘ └──┬──┘         │  │   │   │
 * │  │   │  └─────┼───────┼───────┼───────┼─────────────┘  │   │   │
 * │  │   └────────┼───────┼───────┼───────┼────────────────┘   │   │
 * │  │            │       │       │       │                    │   │
 * │  │   ┌────────▼───────▼───────▼───────▼────────────────┐   │   │
 * │  │   │              Private Subnet                      │   │   │
 * │  │   │  ┌─────────────────────────────────────────────┐│   │   │
 * │  │   │  │         ECS Fargate Service                 ││   │   │
 * │  │   │  │  ┌─────────┐  ┌─────────┐  ┌─────────┐     ││   │   │
 * │  │   │  │  │  Task 1 │  │  Task 2 │  │  Task N │     ││   │   │
 * │  │   │  │  │ (API)   │  │ (API)   │  │ (API)   │     ││   │   │
 * │  │   │  │  └─────────┘  └─────────┘  └─────────┘     ││   │   │
 * │  │   │  └─────────────────────────────────────────────┘│   │   │
 * │  │   └─────────────────────────────────────────────────┘   │   │
 * │  └─────────────────────────────────────────────────────────┘   │
 * └─────────────────────────────────────────────────────────────────┘
 *
 * NOTE: This is a scaffold/placeholder. Configure task definitions,
 * environment variables, and scaling policies for production.
 */

# =============================================================================
# CloudWatch Log Group
# =============================================================================

resource "aws_cloudwatch_log_group" "ecs_api" {
  name              = "/aws/ecs/${local.resource_prefix}/api"
  retention_in_days = var.log_retention_days

  tags = local.common_tags
}

# =============================================================================
# ECS Cluster
# =============================================================================

resource "aws_ecs_cluster" "main" {
  name = "${local.resource_prefix}-cluster"

  # Enable Container Insights for better observability
  setting {
    name  = "containerInsights"
    value = var.enable_container_insights ? "enabled" : "disabled"
  }

  tags = local.common_tags
}

# Cluster capacity provider for Fargate
resource "aws_ecs_cluster_capacity_providers" "fargate" {
  cluster_name = aws_ecs_cluster.main.name

  capacity_providers = ["FARGATE", "FARGATE_SPOT"]

  default_capacity_provider_strategy {
    base              = 1
    weight            = local.is_production ? 100 : 0
    capacity_provider = "FARGATE"
  }

  default_capacity_provider_strategy {
    base              = 0
    weight            = local.is_production ? 0 : 100
    capacity_provider = "FARGATE_SPOT"
  }
}

# =============================================================================
# IAM Roles for ECS
# =============================================================================

# Task execution role (for pulling images, writing logs, fetching secrets)
resource "aws_iam_role" "ecs_task_execution" {
  name = "${local.resource_prefix}-ecs-task-execution"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "ecs-tasks.amazonaws.com"
      }
    }]
  })

  tags = local.common_tags
}

resource "aws_iam_role_policy_attachment" "ecs_task_execution" {
  role       = aws_iam_role.ecs_task_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

# Additional policy for secrets access
resource "aws_iam_role_policy" "ecs_task_execution_secrets" {
  name = "${local.resource_prefix}-ecs-task-execution-secrets"
  role = aws_iam_role.ecs_task_execution.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue",
          "secretsmanager:DescribeSecret"
        ]
        Resource = [
          aws_secretsmanager_secret.rds_credentials.arn,
          aws_secretsmanager_secret.jwt.arn,
          aws_secretsmanager_secret.service.arn,
          aws_secretsmanager_secret.app_encryption.arn
        ]
      },
      {
        Effect = "Allow"
        Action = [
          "kms:Decrypt",
          "kms:DescribeKey"
        ]
        Resource = [
          aws_kms_key.secrets.arn
        ]
      }
    ]
  })
}

# Task role (for application permissions)
resource "aws_iam_role" "ecs_task" {
  name = "${local.resource_prefix}-ecs-task"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "ecs-tasks.amazonaws.com"
      }
    }]
  })

  tags = local.common_tags
}

# Policy for S3 access
resource "aws_iam_role_policy" "ecs_task_s3" {
  name = "${local.resource_prefix}-ecs-task-s3"
  role = aws_iam_role.ecs_task.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject",
          "s3:DeleteObject",
          "s3:ListBucket"
        ]
        Resource = [
          aws_s3_bucket.profiles.arn,
          "${aws_s3_bucket.profiles.arn}/*"
        ]
      },
      {
        Effect = "Allow"
        Action = [
          "kms:Decrypt",
          "kms:Encrypt",
          "kms:GenerateDataKey*",
          "kms:DescribeKey"
        ]
        Resource = [
          aws_kms_key.s3_profiles.arn,
          aws_kms_key.primary.arn
        ]
      }
    ]
  })
}

# =============================================================================
# Task Definition
# =============================================================================

resource "aws_ecs_task_definition" "api" {
  family                   = "${local.resource_prefix}-api"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = var.ecs_api_cpu
  memory                   = var.ecs_api_memory

  execution_role_arn = aws_iam_role.ecs_task_execution.arn
  task_role_arn      = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "api"
      image     = "${aws_ecr_repository.api.repository_url}:latest"
      essential = true

      portMappings = [{
        containerPort = 3000
        protocol      = "tcp"
      }]

      # Environment variables from secrets
      secrets = [
        {
          name      = "DATABASE_URL"
          valueFrom = aws_secretsmanager_secret.rds_credentials.arn
        },
        {
          name      = "JWT_SECRET"
          valueFrom = "${aws_secretsmanager_secret.jwt.arn}:password::"
        },
        {
          name      = "SERVICE_SECRET"
          valueFrom = "${aws_secretsmanager_secret.service.arn}:password::"
        },
        {
          name      = "ENCRYPTION_KEY"
          valueFrom = "${aws_secretsmanager_secret.app_encryption.arn}:password::"
        }
      ]

      # Environment variables
      environment = [
        {
          name  = "NODE_ENV"
          value = var.environment == "production" ? "production" : "development"
        },
        {
          name  = "PORT"
          value = "3000"
        },
        {
          name  = "AWS_REGION"
          value = var.aws_region
        },
        {
          name  = "S3_PROFILES_BUCKET"
          value = aws_s3_bucket.profiles.id
        },
        {
          name  = "KMS_KEY_ALIAS"
          value = aws_kms_alias.primary.name
        },
        {
          name  = "AZURE_KEY_VAULT_URL"
          value = var.azure_enabled ? azurerm_key_vault.pcp_crypto[0].vault_uri : ""
        }
      ]

      # CloudWatch Logs configuration
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.ecs_api.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "api"
        }
      }

      # Health check
      healthCheck = {
        command     = ["CMD-SHELL", "curl -f http://localhost:3000/health || exit 1"]
        interval    = 30
        timeout     = 5
        retries     = 3
        startPeriod = 60
      }
    }
  ])

  tags = local.common_tags
}

# =============================================================================
# ECR Repository
# =============================================================================

resource "aws_ecr_repository" "api" {
  name                 = "${local.resource_prefix}/api"
  image_tag_mutability = local.is_production ? "IMMUTABLE" : "MUTABLE"

  encryption_configuration {
    encryption_type = "KMS"
    kms_key         = aws_kms_key.primary.arn
  }

  image_scanning_configuration {
    scan_on_push = true
  }

  tags = local.common_tags
}

# ECR lifecycle policy to clean up old images
resource "aws_ecr_lifecycle_policy" "api" {
  repository = aws_ecr_repository.api.name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "Keep last 10 images"
        selection = {
          tagStatus     = "any"
          countType     = "imageCountMoreThan"
          countNumber   = 10
        }
        action = {
          type = "expire"
        }
      },
      {
        rulePriority = 2
        description  = "Remove untagged images older than 7 days"
        selection = {
          tagStatus   = "untagged"
          countType   = "sinceImagePushed"
          countUnit   = "days"
          countNumber = 7
        }
        action = {
          type = "expire"
        }
      }
    ]
  })
}

# =============================================================================
# Application Load Balancer
# =============================================================================

resource "aws_lb" "main" {
  name               = "${local.resource_prefix}-alb"
  internal           = var.alb_internal
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = aws_subnet.public[*].id

  enable_deletion_protection = local.is_production

  # Access logs for production
  # enable_http2 = true
  # access_logs {
  #   bucket  = aws_s3_bucket.logs.id
  #   prefix  = "alb-logs"
  #   enabled = true
  # }

  tags = local.common_tags
}

# Target group for API
resource "aws_lb_target_group" "api" {
  name        = "${local.resource_prefix}-api-tg"
  port        = 3000
  protocol    = "HTTP"
  vpc_id      = aws_vpc.main.id
  target_type = "ip"

  health_check {
    enabled             = true
    healthy_threshold   = 2
    interval            = 30
    matcher             = "200"
    path                = "/health"
    port                = "traffic-port"
    protocol            = "HTTP"
    timeout             = 5
    unhealthy_threshold = 3
  }

  tags = local.common_tags
}

# HTTP listener (redirect to HTTPS)
resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.main.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type = "redirect"
    redirect {
      port        = "443"
      protocol    = "HTTPS"
      status_code = "HTTP_301"
    }
  }
}

# HTTPS listener
resource "aws_lb_listener" "https" {
  count = var.alb_certificate_arn != "" ? 1 : 0

  load_balancer_arn = aws_lb.main.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS-1-2-2017-01"
  certificate_arn   = var.alb_certificate_arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}

# =============================================================================
# ECS Service
# =============================================================================

resource "aws_ecs_service" "api" {
  name            = "${local.resource_prefix}-api"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.api.arn
  desired_count   = var.ecs_api_desired_count
  launch_type     = "FARGATE"

  # Wait for service to reach steady state
  wait_for_steady_state = true

  network_configuration {
    subnets          = aws_subnet.private[*].id
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 3000
  }

  # Allow external changes without Terraform plan difference
  lifecycle {
    ignore_changes = [desired_count]
  }

  depends_on = [
    aws_lb_listener.http,
    aws_ecs_cluster_capacity_providers.fargate
  ]

  tags = local.common_tags
}

# =============================================================================
# Auto Scaling
# =============================================================================

resource "aws_appautoscaling_target" "ecs_api" {
  max_capacity       = var.ecs_api_max_count
  min_capacity       = var.ecs_api_min_count
  resource_id        = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.api.name}"
  scalable_dimension = "ecs:service:DesiredCount"
  service_namespace  = "ecs"
}

# CPU-based scaling
resource "aws_appautoscaling_policy" "ecs_api_cpu" {
  name               = "${local.resource_prefix}-api-cpu-scaling"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.ecs_api.resource_id
  scalable_dimension = aws_appautoscaling_target.ecs_api.scalable_dimension
  service_namespace  = aws_appautoscaling_target.ecs_api.service_namespace

  target_tracking_scaling_policy_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }
    target_value       = 70
    scale_in_cooldown  = 300
    scale_out_cooldown = 60
  }
}

# Memory-based scaling
resource "aws_appautoscaling_policy" "ecs_api_memory" {
  name               = "${local.resource_prefix}-api-memory-scaling"
  policy_type        = "TargetTrackingScaling"
  resource_id        = aws_appautoscaling_target.ecs_api.resource_id
  scalable_dimension = aws_appautoscaling_target.ecs_api.scalable_dimension
  service_namespace  = aws_appautoscaling_target.ecs_api.service_namespace

  target_tracking_scaling_policy_configuration {
    predefined_metric_specification {
      predefined_metric_type = "ECSServiceAverageMemoryUtilization"
    }
    target_value       = 80
    scale_in_cooldown  = 300
    scale_out_cooldown = 60
  }
}

# =============================================================================
# CloudWatch Alarms for ECS
# =============================================================================

resource "aws_cloudwatch_metric_alarm" "ecs_cpu_high" {
  alarm_name          = "${local.resource_prefix}-ecs-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = 60
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "ECS service CPU utilization is high"
  treat_missing_data  = "notBreaching"

  dimensions = {
    ServiceName = aws_ecs_service.api.name
    ClusterName = aws_ecs_cluster.main.name
  }

  tags = local.common_tags
}

resource "aws_cloudwatch_metric_alarm" "ecs_memory_high" {
  alarm_name          = "${local.resource_prefix}-ecs-memory-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "MemoryUtilization"
  namespace           = "AWS/ECS"
  period              = 60
  statistic           = "Average"
  threshold           = 85
  alarm_description   = "ECS service memory utilization is high"
  treat_missing_data  = "notBreaching"

  dimensions = {
    ServiceName = aws_ecs_service.api.name
    ClusterName = aws_ecs_cluster.main.name
  }

  tags = local.common_tags
}
