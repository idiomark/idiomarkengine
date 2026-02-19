/**
 * PCP Protocol - RDS PostgreSQL Configuration
 *
 * This file defines the Amazon RDS PostgreSQL database configuration for
 * the PCP Protocol. The setup includes:
 * - PostgreSQL 15.x (latest stable)
 * - Encryption at rest using KMS
 * - Automated backups and point-in-time recovery
 * - Multi-AZ deployment option for production
 * - Performance Insights for monitoring
 *
 * Database Architecture:
 * ┌─────────────────────────────────────────────────────────────────┐
 * │                     Database Subnets                            │
 * │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
 * │  │    AZ-a         │  │    AZ-b         │  │    AZ-c         │ │
 * │  │  ┌───────────┐  │  │  ┌───────────┐  │  │                 │ │
 * │  │  │  Primary  │  │  │  │  Standby  │  │  │    (Spare)      │ │
 * │  │  │  Instance │  │  │  │  (Multi-AZ)│  │  │                 │ │
 * │  │  └───────────┘  │  │  └───────────┘  │  │                 │ │
 * │  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
 * │                      Synchronous Replication                   │
 * │                   (if Multi-AZ enabled)                        │
 * └─────────────────────────────────────────────────────────────────┘
 *
 * NOTE: This is a scaffold/placeholder. Configure instance classes,
 * storage, and parameters based on production requirements.
 */

# =============================================================================
# RDS Parameter Group
# =============================================================================

resource "aws_db_parameter_group" "main" {
  family = "postgres15"
  name   = "${local.resource_prefix}-postgres15"

  description = "Custom PostgreSQL 15 parameter group for PCP Protocol"

  # Performance optimizations
  parameter {
    name  = "log_min_duration_statement"
    value = "1000" # Log queries taking > 1 second
  }

  parameter {
    name  = "random_page_cost"
    value = "1.1" # Optimized for SSD storage
  }

  parameter {
    name  = "effective_cache_size"
    value = "{DBInstanceClassMemory*3/4}" # 75% of instance memory
  }

  parameter {
    name  = "shared_preload_libraries"
    value = "pg_stat_statements"
  }

  # SSL/TLS enforcement
  parameter {
    name  = "rds.force_ssl"
    value = "1"
  }

  # Connection handling
  parameter {
    name  = "max_connections"
    value = local.is_production ? "200" : "100"
  }

  tags = local.common_tags
}

# =============================================================================
# RDS Subnet Group
# =============================================================================

# Note: Created in vpc.tf as aws_db_subnet_group.main

# =============================================================================
# RDS Instance
# =============================================================================

resource "aws_db_instance" "main" {
  identifier = "${local.resource_prefix}-postgres"

  # Engine configuration
  engine         = "postgres"
  engine_version = "15.7"
  instance_class = var.rds_instance_class

  # Storage configuration
  allocated_storage     = var.rds_allocated_storage
  max_allocated_storage = var.rds_max_allocated_storage
  storage_type          = "gp3"
  storage_encrypted     = true
  kms_key_id            = aws_kms_key.rds.arn

  # Database configuration
  db_name  = var.rds_database_name
  username = var.rds_username
  password = var.rds_password != "" ? var.rds_password : random_password.rds[0].result
  port     = 5432

  # Network configuration
  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [aws_security_group.rds.id]
  publicly_accessible    = false

  # Parameter and option groups
  parameter_group_name = aws_db_parameter_group.main.name

  # High availability
  multi_az               = var.rds_multi_az
  db_subnet_group_name   = aws_db_subnet_group.main.name

  # Backup configuration
  backup_retention_period = var.rds_backup_retention_period
  backup_window           = "03:00-04:00" # 3-4 AM UTC
  skip_final_snapshot     = !local.is_production
  final_snapshot_identifier = local.is_production ? "${local.resource_prefix}-final-snapshot" : null

  # Point-in-time recovery
  restore_to_point_in_time {
    restore_time = local.is_production ? "2024-01-01T00:00:00Z" : null
    source_db_instance_identifier = null
  }

  # Deletion protection for production
  deletion_protection = local.is_production

  # Performance Insights (free tier eligible)
  performance_insights_enabled          = true
  performance_insights_retention_period = 7 # days (free tier)

  # Monitoring
  enabled_cloudwatch_logs_exports = ["postgresql", "upgrade"]
  monitoring_interval             = 60 # Enhanced monitoring (seconds)
  monitoring_role_arn            = aws_iam_role.rds_monitoring.arn

  # Maintenance
  maintenance_window = "Mon:04:00-Mon:05:00"
  auto_minor_version_upgrade = true

  # Tags
  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-postgres"
    Type = "database"
  })

  # Prevent accidental replacement
  lifecycle {
    prevent_destroy = false # Set to true for production
    ignore_changes = [
      # Ignore snapshot identifier changes to prevent replacement
      snapshot_identifier
    ]
  }

  # Ensure KMS key exists before creating RDS
  depends_on = [
    aws_kms_key.rds,
    aws_kms_alias.rds
  ]
}

# =============================================================================
# RDS Monitoring IAM Role
# =============================================================================

resource "aws_iam_role" "rds_monitoring" {
  name = "${local.resource_prefix}-rds-monitoring"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "monitoring.rds.amazonaws.com"
      }
    }]
  })

  tags = local.common_tags
}

resource "aws_iam_role_policy_attachment" "rds_monitoring" {
  role       = aws_iam_role.rds_monitoring.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonRDSEnhancedMonitoringRole"
}

# =============================================================================
# RDS CloudWatch Alarms
# =============================================================================

# CPU utilization alarm
resource "aws_cloudwatch_metric_alarm" "rds_cpu" {
  alarm_name          = "${local.resource_prefix}-rds-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/RDS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "This metric monitors RDS CPU utilization"
  treat_missing_data  = "notBreaching"

  dimensions = {
    DBInstanceIdentifier = aws_db_instance.main.id
  }

  tags = local.common_tags
}

# Free storage space alarm
resource "aws_cloudwatch_metric_alarm" "rds_storage" {
  alarm_name          = "${local.resource_prefix}-rds-storage-low"
  comparison_operator = "LessThanThreshold"
  evaluation_periods  = 2
  metric_name         = "FreeStorageSpace"
  namespace           = "AWS/RDS"
  period              = 300
  statistic           = "Average"
  threshold           = 5000000000 # 5 GB in bytes
  alarm_description   = "This metric monitors RDS free storage space"
  treat_missing_data  = "notBreaching"

  dimensions = {
    DBInstanceIdentifier = aws_db_instance.main.id
  }

  tags = local.common_tags
}

# Database connections alarm
resource "aws_cloudwatch_metric_alarm" "rds_connections" {
  alarm_name          = "${local.resource_prefix}-rds-connections-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "DatabaseConnections"
  namespace           = "AWS/RDS"
  period              = 300
  statistic           = "Average"
  threshold           = local.is_production ? 150 : 80
  alarm_description   = "This metric monitors RDS database connections"
  treat_missing_data  = "notBreaching"

  dimensions = {
    DBInstanceIdentifier = aws_db_instance.main.id
  }

  tags = local.common_tags
}

# =============================================================================
# RDS Proxy (Optional - for connection pooling)
# =============================================================================

# Uncomment for production to reduce database connection overhead
# resource "aws_db_proxy" "main" {
#   name                   = "${local.resource_prefix}-db-proxy"
#   engine_family          = "POSTGRESQL"
#   require_tls            = true
#
#   auth {
#     auth_scheme = "SECRETS"
#     iam_auth    = "DISABLED"
#     secret_arn  = aws_secretsmanager_secret.rds_credentials.arn
#   }
#
#   role_arn = aws_iam_role.rds_proxy.arn
#   vpc_subnet_ids = aws_subnet.private[*].id
#   vpc_security_group_ids = [aws_security_group.rds.id]
#
#   tags = local.common_tags
# }
#
# resource "aws_db_proxy_default_target_group" "main" {
#   db_proxy_name = aws_db_proxy.main.name
#
#   connection_pool_config {
#     connection_borrow_timeout = 120
#     max_connections_percent   = 100
#     max_idle_connections_percent = 50
#   }
# }
#
# resource "aws_db_proxy_target" "main" {
#   db_proxy_name          = aws_db_proxy.main.name
#   target_group_name      = aws_db_proxy_default_target_group.main.name
#   db_instance_identifier = aws_db_instance.main.id
# }
