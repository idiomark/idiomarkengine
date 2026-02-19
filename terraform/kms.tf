/**
 * PCP Protocol - AWS KMS Configuration
 *
 * This file defines the AWS Key Management Service (KMS) configuration for
 * the PCP Protocol. KMS provides HSM-backed encryption for:
 * - S3 bucket encryption (profile data at rest)
 * - RDS encryption (database at rest)
 * - ECS secrets encryption (environment variables)
 * - CloudWatch Logs encryption
 *
 * Key Hierarchy:
 * ┌─────────────────────────────────────────────────────────────┐
 * │                    Primary KMS Key                          │
 * │              (pcp-protocol-primary-key)                     │
 * │                     ┌───────┐                               │
 * │                     │  KMS  │                               │
 * │                     │  Key  │                               │
 * │                     └───┬───┘                               │
 * │                         │                                   │
 * │      ┌──────────────────┼──────────────────┐               │
 * │      │                  │                  │               │
 * │  ┌───▼───┐         ┌────▼────┐       ┌─────▼─────┐        │
 * │  │  S3   │         │  RDS    │       │ CloudWatch │        │
 * │  │Alias  │         │ Alias   │       │   Alias   │        │
 * │  └───────┘         └─────────┘       └───────────┘        │
 * └─────────────────────────────────────────────────────────────┘
 */

# =============================================================================
# Primary KMS Key
# =============================================================================

# Generate a random suffix for unique key naming
resource "random_id" "kms" {
  byte_length = 4
}

# Primary KMS key for all PCP Protocol encryption
resource "aws_kms_key" "primary" {
  description             = "Primary encryption key for PCP Protocol - ${var.environment}"
  deletion_window_in_days = var.kms_key_deletion_window
  enable_key_rotation     = true
  is_enabled              = true

  # Multi-region key for DR (optional, enable for production)
  # multi_region = local.is_production

  # Key policy with least-privilege access
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      # Allow root account full access
      {
        Sid    = "EnableRootAccountAccess"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"
        }
        Action   = "kms:*"
        Resource = "*"
      },
      # Allow CloudWatch Logs to encrypt/decrypt
      {
        Sid    = "AllowCloudWatchLogs"
        Effect = "Allow"
        Principal = {
          Service = "logs.${var.aws_region}.amazonaws.com"
        }
        Action = [
          "kms:Encrypt",
          "kms:Decrypt",
          "kms:ReEncrypt*",
          "kms:GenerateDataKey*",
          "kms:Describe*"
        ]
        Resource = "*"
        Condition = {
          ArnLike = {
            "kms:EncryptionContext:aws:logs:arn" = "arn:aws:logs:${var.aws_region}:${data.aws_caller_identity.current.account_id}:*"
          }
        }
      },
      # Allow ECS tasks to use the key
      {
        Sid    = "AllowECSTasks"
        Effect = "Allow"
        Principal = {
          AWS = aws_iam_role.ecs_task_execution.arn
        }
        Action = [
          "kms:Decrypt",
          "kms:GenerateDataKey*",
          "kms:DescribeKey"
        ]
        Resource = "*"
      },
      # Allow RDS to use the key
      {
        Sid    = "AllowRDS"
        Effect = "Allow"
        Principal = {
          Service = "rds.${var.aws_region}.amazonaws.com"
        }
        Action = [
          "kms:Decrypt",
          "kms:Encrypt",
          "kms:GenerateDataKey*",
          "kms:Describe*",
          "kms:ReEncrypt*"
        ]
        Resource = "*"
      },
      # Allow S3 to use the key
      {
        Sid    = "AllowS3"
        Effect = "Allow"
        Principal = {
          Service = "s3.${var.aws_region}.amazonaws.com"
        }
        Action = [
          "kms:Decrypt",
          "kms:Encrypt",
          "kms:GenerateDataKey*",
          "kms:Describe*",
          "kms:ReEncrypt*"
        ]
        Resource = "*"
      }
    ]
  })

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-primary-key"
    Type = "primary"
  })
}

# Alias for easy reference in applications
resource "aws_kms_alias" "primary" {
  name          = "alias/${local.resource_prefix}/primary"
  target_key_id = aws_kms_key.primary.key_id
}

# =============================================================================
# S3 Encryption Key (Profile Data)
# =============================================================================

# Dedicated key for S3 profile data encryption
resource "aws_kms_key" "s3_profiles" {
  description             = "Encryption key for PCP Profile storage - ${var.environment}"
  deletion_window_in_days = var.kms_key_deletion_window
  enable_key_rotation     = true

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "EnableRootAccountAccess"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"
        }
        Action   = "kms:*"
        Resource = "*"
      },
      {
        Sid    = "AllowS3BucketEncryption"
        Effect = "Allow"
        Principal = {
          AWS = aws_iam_role.ecs_task.arn
        }
        Action = [
          "kms:Decrypt",
          "kms:Encrypt",
          "kms:GenerateDataKey*",
          "kms:DescribeKey"
        ]
        Resource = "*"
      }
    ]
  })

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-s3-profiles-key"
    Type = "s3-profiles"
  })
}

resource "aws_kms_alias" "s3_profiles" {
  name          = "alias/${local.resource_prefix}/s3-profiles"
  target_key_id = aws_kms_key.s3_profiles.key_id
}

# =============================================================================
# RDS Encryption Key (Database)
# =============================================================================

# Dedicated key for RDS encryption
resource "aws_kms_key" "rds" {
  description             = "Encryption key for RDS PostgreSQL - ${var.environment}"
  deletion_window_in_days = var.kms_key_deletion_window
  enable_key_rotation     = true

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "EnableRootAccountAccess"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"
        }
        Action   = "kms:*"
        Resource = "*"
      },
      {
        Sid    = "AllowRDS"
        Effect = "Allow"
        Principal = {
          Service = "rds.${var.aws_region}.amazonaws.com"
        }
        Action = [
          "kms:Decrypt",
          "kms:Encrypt",
          "kms:GenerateDataKey*",
          "kms:Describe*",
          "kms:ReEncrypt*",
          "kms:CreateGrant"
        ]
        Resource = "*"
        Condition = {
          StringEquals = {
            "kms:CallerAccount" = data.aws_caller_identity.current.account_id
          }
        }
      }
    ]
  })

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-rds-key"
    Type = "rds"
  })
}

resource "aws_kms_alias" "rds" {
  name          = "alias/${local.resource_prefix}/rds"
  target_key_id = aws_kms_key.rds.key_id
}

# =============================================================================
# Secrets Manager Encryption Key
# =============================================================================

# Dedicated key for Secrets Manager
resource "aws_kms_key" "secrets" {
  description             = "Encryption key for Secrets Manager - ${var.environment}"
  deletion_window_in_days = var.kms_key_deletion_window
  enable_key_rotation     = true

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "EnableRootAccountAccess"
        Effect = "Allow"
        Principal = {
          AWS = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"
        }
        Action   = "kms:*"
        Resource = "*"
      },
      {
        Sid    = "AllowSecretsManager"
        Effect = "Allow"
        Principal = {
          Service = "secretsmanager.${var.aws_region}.amazonaws.com"
        }
        Action = [
          "kms:Decrypt",
          "kms:Encrypt",
          "kms:GenerateDataKey*",
          "kms:Describe*",
          "kms:ReEncrypt*"
        ]
        Resource = "*"
      },
      {
        Sid    = "AllowECSTaskExecution"
        Effect = "Allow"
        Principal = {
          AWS = aws_iam_role.ecs_task_execution.arn
        }
        Action = [
          "kms:Decrypt",
          "kms:DescribeKey"
        ]
        Resource = "*"
      }
    ]
  })

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-secrets-key"
    Type = "secrets"
  })
}

resource "aws_kms_alias" "secrets" {
  name          = "alias/${local.resource_prefix}/secrets"
  target_key_id = aws_kms_key.secrets.key_id
}

# =============================================================================
# Secrets Manager Secrets
# =============================================================================

# Generate random password for RDS if not provided
resource "random_password" "rds" {
  count = var.rds_password == "" ? 1 : 0

  length           = 32
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

# Store RDS credentials in Secrets Manager
resource "aws_secretsmanager_secret" "rds_credentials" {
  name                    = "${local.resource_prefix}/rds-credentials"
  description             = "RDS PostgreSQL credentials for PCP Protocol"
  kms_key_id              = aws_kms_key.secrets.key_id
  recovery_window_in_days = local.is_production ? 30 : 7

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-rds-credentials"
  })
}

resource "aws_secretsmanager_secret_version" "rds_credentials" {
  secret_id = aws_secretsmanager_secret.rds_credentials.id
  secret_string = jsonencode({
    username = var.rds_username
    password = var.rds_password != "" ? var.rds_password : random_password.rds[0].result
    host     = aws_db_instance.main.address
    port     = aws_db_instance.main.port
    database = var.rds_database_name
  })
}

# Store JWT secret for API
resource "random_password" "jwt_secret" {
  length  = 64
  special = false
}

resource "aws_secretsmanager_secret" "jwt" {
  name                    = "${local.resource_prefix}/jwt-secret"
  description             = "JWT signing secret for PCP API"
  kms_key_id              = aws_kms_key.secrets.key_id
  recovery_window_in_days = local.is_production ? 30 : 7

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-jwt-secret"
  })
}

resource "aws_secretsmanager_secret_version" "jwt" {
  secret_id     = aws_secretsmanager_secret.jwt.id
  secret_string = random_password.jwt_secret.result
}

# Store service secret for internal authentication
resource "random_password" "service_secret" {
  length  = 64
  special = false
}

resource "aws_secretsmanager_secret" "service" {
  name                    = "${local.resource_prefix}/service-secret"
  description             = "Service-to-service authentication secret"
  kms_key_id              = aws_kms_key.secrets.key_id
  recovery_window_in_days = local.is_production ? 30 : 7

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-service-secret"
  })
}

resource "aws_secretsmanager_secret_version" "service" {
  secret_id     = aws_secretsmanager_secret.service.id
  secret_string = random_password.service_secret.result
}

# Store encryption key for application-level encryption
resource "random_password" "app_encryption_key" {
  length  = 64
  special = false
}

resource "aws_secretsmanager_secret" "app_encryption" {
  name                    = "${local.resource_prefix}/app-encryption-key"
  description             = "Application-level encryption key (libsodium)"
  kms_key_id              = aws_kms_key.secrets.key_id
  recovery_window_in_days = local.is_production ? 30 : 7

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-app-encryption-key"
  })
}

resource "aws_secretsmanager_secret_version" "app_encryption" {
  secret_id     = aws_secretsmanager_secret.app_encryption.id
  secret_string = random_password.app_encryption_key.result
}
