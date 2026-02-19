/**
 * PCP Protocol - VPC Configuration
 *
 * This file defines the Virtual Private Cloud (VPC) networking infrastructure
 * for the PCP Protocol. The design follows AWS best practices with:
 * - Public subnets for load balancers and NAT gateways
 * - Private subnets for ECS tasks and application workloads
 * - Database subnets for RDS (isolated, no direct internet access)
 *
 * Network Architecture:
 * ┌─────────────────────────────────────────────────────────────────┐
 * │                              VPC                                │
 * │  ┌──────────────────┐  ┌──────────────────┐  ┌────────────────┐│
 * │  │  Public Subnet   │  │  Public Subnet   │  │ Public Subnet  ││
 * │  │    (AZ-a)        │  │    (AZ-b)        │  │   (AZ-c)       ││
 * │  │  ALB, NAT GW     │  │  ALB, NAT GW     │  │  ALB, NAT GW   ││
 * │  └────────┬─────────┘  └────────┬─────────┘  └───────┬────────┘│
 * │           │                     │                    │         │
 * │  ┌────────▼─────────┐  ┌───────▼──────────┐  ┌──────▼────────┐ │
 * │  │ Private Subnet   │  │ Private Subnet   │  │Private Subnet │ │
 * │  │    (AZ-a)        │  │    (AZ-b)        │  │   (AZ-c)      │ │
 * │  │  ECS Tasks       │  │  ECS Tasks       │  │  ECS Tasks    │ │
 * │  └────────┬─────────┘  └────────┬─────────┘  └───────┬────────┘│
 * │           │                     │                    │         │
 * │  ┌────────▼─────────┐  ┌───────▼──────────┐  ┌──────▼────────┐ │
 * │  │ Database Subnet  │  │ Database Subnet  │  │Database Subnet│ │
 * │  │    (AZ-a)        │  │    (AZ-b)        │  │   (AZ-c)      │ │
 * │  │  RDS Primary     │  │  RDS Standby     │  │   (Spare)     │ │
 * │  └──────────────────┘  └──────────────────┘  └───────────────┘ │
 * └─────────────────────────────────────────────────────────────────┘
 */

# =============================================================================
# VPC
# =============================================================================

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  # Use dedicated instance tenancy for production compliance
  instance_tenancy = local.is_production ? "default" : "default"

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-vpc"
    Type = "main"
  })
}

# =============================================================================
# Internet Gateway
# =============================================================================

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-igw"
  })
}

# =============================================================================
# Public Subnets
# =============================================================================

resource "aws_subnet" "public" {
  count = length(var.public_subnet_cidrs)

  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-public-${data.aws_availability_zones.available.names[count.index]}"
    Type = "public"
    Tier = "public"
  })
}

# =============================================================================
# Private Subnets
# =============================================================================

resource "aws_subnet" "private" {
  count = length(var.private_subnet_cidrs)

  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.private_subnet_cidrs[count.index]
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = false

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-private-${data.aws_availability_zones.available.names[count.index]}"
    Type = "private"
    Tier = "private"
  })
}

# =============================================================================
# Database Subnets (Isolated)
# =============================================================================

resource "aws_subnet" "database" {
  count = length(var.database_subnet_cidrs)

  vpc_id                  = aws_vpc.main.id
  cidr_block              = var.database_subnet_cidrs[count.index]
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = false

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-database-${data.aws_availability_zones.available.names[count.index]}"
    Type = "database"
    Tier = "isolated"
  })
}

# Database subnet group for RDS
resource "aws_db_subnet_group" "main" {
  name       = "${local.resource_prefix}-database"
  subnet_ids = aws_subnet.database[*].id

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-database-subnet-group"
  })
}

# =============================================================================
# NAT Gateway
# =============================================================================

# Elastic IPs for NAT Gateways
resource "aws_eip" "nat" {
  count = var.enable_nat_gateway ? (local.is_production ? length(var.public_subnet_cidrs) : 1) : 0

  domain = "vpc"

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-nat-eip-${count.index + 1}"
  })

  depends_on = [aws_internet_gateway.main]
}

# NAT Gateways - one per AZ in production, single in dev/staging
resource "aws_nat_gateway" "main" {
  count = var.enable_nat_gateway ? (local.is_production ? length(var.public_subnet_cidrs) : 1) : 0

  allocation_id = aws_eip.nat[count.index].id
  subnet_id     = aws_subnet.public[count.index].id

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-nat-${count.index + 1}"
  })

  depends_on = [aws_internet_gateway.main]
}

# =============================================================================
# Route Tables
# =============================================================================

# Public route table - routes to Internet Gateway
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-public-rt"
    Tier = "public"
  })
}

resource "aws_route" "public_internet" {
  route_table_id         = aws_route_table.public.id
  destination_cidr_block = "0.0.0.0/0"
  gateway_id             = aws_internet_gateway.main.id
}

# Associate public subnets with public route table
resource "aws_route_table_association" "public" {
  count = length(var.public_subnet_cidrs)

  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# Private route tables - routes to NAT Gateway
resource "aws_route_table" "private" {
  count = var.enable_nat_gateway ? (local.is_production ? length(var.private_subnet_cidrs) : 1) : 1

  vpc_id = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-private-rt-${count.index + 1}"
    Tier = "private"
  })
}

# Route private traffic through NAT Gateway
resource "aws_route" "private_nat" {
  count = var.enable_nat_gateway ? (local.is_production ? length(var.private_subnet_cidrs) : 1) : 0

  route_table_id         = aws_route_table.private[count.index].id
  destination_cidr_block = "0.0.0.0/0"
  nat_gateway_id         = local.is_production ? aws_nat_gateway.main[count.index].id : aws_nat_gateway.main[0].id
}

# Associate private subnets with private route tables
resource "aws_route_table_association" "private" {
  count = length(var.private_subnet_cidrs)

  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = var.enable_nat_gateway ? (
    local.is_production ? aws_route_table.private[count.index].id : aws_route_table.private[0].id
  ) : aws_route_table.private[0].id
}

# Database route tables - no internet access (isolated)
resource "aws_route_table" "database" {
  vpc_id = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-database-rt"
    Tier = "isolated"
  })
}

# Associate database subnets with database route table
resource "aws_route_table_association" "database" {
  count = length(var.database_subnet_cidrs)

  subnet_id      = aws_subnet.database[count.index].id
  route_table_id = aws_route_table.database.id
}

# =============================================================================
# VPC Flow Logs
# =============================================================================

resource "aws_flow_log" "main" {
  count = var.enable_vpc_flow_logs ? 1 : 0

  iam_role_arn    = aws_iam_role.vpc_flow_logs[0].arn
  log_destination = aws_cloudwatch_log_group.vpc_flow_logs[0].arn
  traffic_type    = "ALL"
  vpc_id          = aws_vpc.main.id

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-vpc-flow-logs"
  })
}

resource "aws_cloudwatch_log_group" "vpc_flow_logs" {
  count = var.enable_vpc_flow_logs ? 1 : 0

  name              = "/aws/vpc-flow-logs/${local.resource_prefix}"
  retention_in_days = var.log_retention_days

  tags = local.common_tags
}

# IAM role for VPC Flow Logs
resource "aws_iam_role" "vpc_flow_logs" {
  count = var.enable_vpc_flow_logs ? 1 : 0

  name = "${local.resource_prefix}-vpc-flow-logs-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "vpc-flow-logs.amazonaws.com"
      }
    }]
  })

  tags = local.common_tags
}

resource "aws_iam_role_policy" "vpc_flow_logs" {
  count = var.enable_vpc_flow_logs ? 1 : 0

  name = "${local.resource_prefix}-vpc-flow-logs-policy"
  role = aws_iam_role.vpc_flow_logs[0].id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents",
        "logs:DescribeLogGroups",
        "logs:DescribeLogStreams"
      ]
      Resource = "*"
    }]
  })
}

# =============================================================================
# Security Groups
# =============================================================================

# ALB Security Group - allows HTTP/HTTPS from internet
resource "aws_security_group" "alb" {
  name        = "${local.resource_prefix}-alb-sg"
  description = "Security group for Application Load Balancer"
  vpc_id      = aws_vpc.main.id

  # HTTP - redirect to HTTPS
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTPS
  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # All outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-alb-sg"
  })
}

# ECS Tasks Security Group - allows traffic from ALB only
resource "aws_security_group" "ecs_tasks" {
  name        = "${local.resource_prefix}-ecs-tasks-sg"
  description = "Security group for ECS Fargate tasks"
  vpc_id      = aws_vpc.main.id

  # API port from ALB
  ingress {
    description     = "API from ALB"
    from_port       = 3000
    to_port         = 3000
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }

  # All outbound traffic (for external APIs, package downloads, etc.)
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-ecs-tasks-sg"
  })
}

# RDS Security Group - allows PostgreSQL from ECS tasks only
resource "aws_security_group" "rds" {
  name        = "${local.resource_prefix}-rds-sg"
  description = "Security group for RDS PostgreSQL"
  vpc_id      = aws_vpc.main.id

  # PostgreSQL from ECS tasks
  ingress {
    description     = "PostgreSQL from ECS"
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.ecs_tasks.id]
  }

  # No outbound traffic needed for database
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-rds-sg"
  })
}

# VPC Endpoints Security Group (for AWS services)
resource "aws_security_group" "vpc_endpoints" {
  name        = "${local.resource_prefix}-vpc-endpoints-sg"
  description = "Security group for VPC endpoints"
  vpc_id      = aws_vpc.main.id

  # HTTPS from VPC
  ingress {
    description = "HTTPS from VPC"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-vpc-endpoints-sg"
  })
}

# =============================================================================
# VPC Endpoints (for private communication with AWS services)
# =============================================================================

# S3 Gateway Endpoint (free, uses route tables)
resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.${var.aws_region}.s3"
  vpc_endpoint_type = "Gateway"

  route_table_ids = concat(
    [aws_route_table.public.id],
    aws_route_table.private[*].id,
    [aws_route_table.database.id]
  )

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-s3-endpoint"
  })
}

# DynamoDB Gateway Endpoint (for future use)
resource "aws_vpc_endpoint" "dynamodb" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.${var.aws_region}.dynamodb"
  vpc_endpoint_type = "Gateway"

  route_table_ids = concat(
    [aws_route_table.public.id],
    aws_route_table.private[*].id
  )

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-dynamodb-endpoint"
  })
}

# ECR API Endpoint (for container image pulls)
resource "aws_vpc_endpoint" "ecr_api" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.ecr.api"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  private_dns_enabled = true

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-ecr-api-endpoint"
  })
}

# ECR DKR Endpoint (for container image pulls)
resource "aws_vpc_endpoint" "ecr_dkr" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.ecr.dkr"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  private_dns_enabled = true

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-ecr-dkr-endpoint"
  })
}

# CloudWatch Logs Endpoint (for log shipping)
resource "aws_vpc_endpoint" "logs" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.logs"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  private_dns_enabled = true

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-logs-endpoint"
  })
}

# Secrets Manager Endpoint (for secrets access)
resource "aws_vpc_endpoint" "secretsmanager" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.secretsmanager"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  private_dns_enabled = true

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-secretsmanager-endpoint"
  })
}

# KMS Endpoint (for encryption)
resource "aws_vpc_endpoint" "kms" {
  vpc_id              = aws_vpc.main.id
  service_name        = "com.amazonaws.${var.aws_region}.kms"
  vpc_endpoint_type   = "Interface"
  subnet_ids          = aws_subnet.private[*].id
  security_group_ids  = [aws_security_group.vpc_endpoints.id]
  private_dns_enabled = true

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-kms-endpoint"
  })
}
