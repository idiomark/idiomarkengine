/**
 * Idiomark - Terraform Input Variables
 *
 * This file defines all input variables for the Idiomark infrastructure.
 * Variables are organized by category and include validation rules,
 * default values, and detailed descriptions.
 */

# =============================================================================
# Project Configuration
# =============================================================================

variable "project_name" {
  description = "Name of the project, used for resource naming and tagging"
  type        = string
  default     = "idiomark"

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,28}[a-z0-9]$", var.project_name))
    error_message = "Project name must be 4-30 characters, lowercase alphanumeric with hyphens, and start with a letter."
  }
}

variable "environment" {
  description = "Deployment environment (development, staging, production)"
  type        = string
  default     = "development"

  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "Environment must be one of: development, staging, production."
  }
}

variable "owner" {
  description = "Team or individual responsible for the infrastructure"
  type        = string
  default     = "idiomark-team"
}

variable "cost_center" {
  description = "Cost center for billing and resource tracking"
  type        = string
  default     = "engineering"
}

# =============================================================================
# AWS Configuration
# =============================================================================

variable "aws_region" {
  description = "Primary AWS region for infrastructure deployment"
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}-[a-z]+-[0-9]$", var.aws_region))
    error_message = "AWS region must be a valid format (e.g., us-east-1, eu-west-1)."
  }
}

variable "aws_secondary_region" {
  description = "Secondary AWS region for DR and cross-region replication"
  type        = string
  default     = "us-west-2"
}

# =============================================================================
# Azure Configuration
# =============================================================================

variable "azure_enabled" {
  description = "Enable Azure Key Vault integration for HSM-backed crypto"
  type        = bool
  default     = true
}

variable "azure_location" {
  description = "Azure region for Key Vault resources"
  type        = string
  default     = "East US"
}

variable "azure_tenant_id" {
  description = "Azure AD Tenant ID for service principal authentication"
  type        = string
  default     = ""
  sensitive   = true
}

variable "azure_client_id" {
  description = "Azure AD Application Client ID for service principal"
  type        = string
  default     = ""
  sensitive   = true
}

variable "azure_client_secret" {
  description = "Azure AD Application Client Secret for service principal"
  type        = string
  default     = ""
  sensitive   = true
}

# =============================================================================
# VPC Configuration
# =============================================================================

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"

  validation {
    condition     = can(cidrhost(var.vpc_cidr, 0))
    error_message = "VPC CIDR must be a valid CIDR block."
  }
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets (one per AZ)"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets (one per AZ)"
  type        = list(string)
  default     = ["10.0.11.0/24", "10.0.12.0/24", "10.0.13.0/24"]
}

variable "database_subnet_cidrs" {
  description = "CIDR blocks for database subnets (isolated, no internet access)"
  type        = list(string)
  default     = ["10.0.21.0/24", "10.0.22.0/24", "10.0.23.0/24"]
}

# =============================================================================
# RDS Configuration
# =============================================================================

variable "rds_instance_class" {
  description = "Instance class for PostgreSQL RDS"
  type        = string
  default     = "db.t4g.small"
}

variable "rds_allocated_storage" {
  description = "Allocated storage for RDS in GB"
  type        = number
  default     = 20
}

variable "rds_max_allocated_storage" {
  description = "Maximum allocated storage for RDS autoscaling in GB"
  type        = number
  default     = 100
}

variable "rds_database_name" {
  description = "Name of the PostgreSQL database"
  type        = string
  default     = "idiomark_cloud"
}

variable "rds_username" {
  description = "Master username for PostgreSQL"
  type        = string
  default     = "idiomark_admin"
  sensitive   = true
}

variable "rds_password" {
  description = "Master password for PostgreSQL (leave empty for auto-generation)"
  type        = string
  default     = ""
  sensitive   = true
}

variable "rds_multi_az" {
  description = "Enable Multi-AZ deployment for production"
  type        = bool
  default     = false
}

variable "rds_backup_retention_period" {
  description = "Number of days to retain backups"
  type        = number
  default     = 7
}

# =============================================================================
# ECS Configuration
# =============================================================================

variable "ecs_api_cpu" {
  description = "CPU units for API task (256, 512, 1024, 2048, 4096)"
  type        = number
  default     = 512

  validation {
    condition     = contains([256, 512, 1024, 2048, 4096], var.ecs_api_cpu)
    error_message = "ECS CPU must be one of: 256, 512, 1024, 2048, 4096."
  }
}

variable "ecs_api_memory" {
  description = "Memory (MB) for API task"
  type        = number
  default     = 1024
}

variable "ecs_api_desired_count" {
  description = "Desired number of API tasks"
  type        = number
  default     = 2
}

variable "ecs_api_min_count" {
  description = "Minimum number of API tasks for autoscaling"
  type        = number
  default     = 1
}

variable "ecs_api_max_count" {
  description = "Maximum number of API tasks for autoscaling"
  type        = number
  default     = 10
}

# =============================================================================
# S3 Configuration
# =============================================================================

variable "s3_profile_bucket_prefix" {
  description = "Prefix for the S3 bucket storing Idiomark profiles"
  type        = string
  default     = "idiomark-profiles"
}

variable "s3_enable_versioning" {
  description = "Enable versioning on S3 buckets"
  type        = bool
  default     = true
}

variable "s3_lifecycle_days" {
  description = "Days before transitioning objects to Glacier"
  type        = number
  default     = 90
}

# =============================================================================
# KMS Configuration
# =============================================================================

variable "kms_key_deletion_window" {
  description = "Waiting period in days before KMS key deletion"
  type        = number
  default     = 30

  validation {
    condition     = var.kms_key_deletion_window >= 7 && var.kms_key_deletion_window <= 30
    error_message = "KMS key deletion window must be between 7 and 30 days."
  }
}

# =============================================================================
# Load Balancer Configuration
# =============================================================================

variable "alb_internal" {
  description = "Whether the ALB is internal (true) or internet-facing (false)"
  type        = bool
  default     = false
}

variable "alb_certificate_arn" {
  description = "ACM certificate ARN for HTTPS (leave empty to create self-signed)"
  type        = string
  default     = ""
}

# =============================================================================
# CloudWatch Configuration
# =============================================================================

variable "log_retention_days" {
  description = "Number of days to retain CloudWatch logs"
  type        = number
  default     = 30
}

variable "enable_container_insights" {
  description = "Enable CloudWatch Container Insights for ECS"
  type        = bool
  default     = true
}

# =============================================================================
# Feature Flags
# =============================================================================

variable "enable_nat_gateway" {
  description = "Enable NAT Gateway for private subnet internet access"
  type        = bool
  default     = true
}

variable "enable_vpc_flow_logs" {
  description = "Enable VPC Flow Logs for network monitoring"
  type        = bool
  default     = true
}

variable "enable_aws_backup" {
  description = "Enable AWS Backup for automated backups"
  type        = bool
  default     = true
}
