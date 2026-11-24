/**
 * Idiomark - S3 Bucket Configuration
 *
 * This file defines the Amazon S3 bucket configuration for the Idiomark.
 * S3 is used for storing:
 * - Idiomark profile data (.idiomark files)
 * - User uploads and exports
 * - Terraform state (optional, separate bucket recommended)
 *
 * Security Features:
 * - Server-side encryption with KMS (SSE-KMS)
 * - Block public access (all settings enabled)
 * - Versioning enabled for data protection
 * - Lifecycle policies for cost optimization
 * - Bucket policies for least-privilege access
 *
 * Bucket Architecture:
 * ┌─────────────────────────────────────────────────────────────────┐
 * │                    S3 Bucket (idiomark-profiles)                     │
 * │                                                                 │
 * │  ┌─────────────────────────────────────────────────────────┐   │
 * │  │  profiles/                                               │   │
 * │  │    ├── {user-id}/                                        │   │
 * │  │    │   ├── personality.idiomark                              │   │
 * │  │    │   ├── backup.idiomark                                   │   │
 * │  │    │   └── exports/                                     │   │
 * │  │    │       ├── personality.json                         │   │
 * │  │    │       └── personality.xml                          │   │
 * │  └─────────────────────────────────────────────────────────┘   │
 * │                                                                 │
 * │  ┌─────────────────────────────────────────────────────────┐   │
 * │  │  temp/                                                   │   │
 * │  │    └── uploads/ (lifecycle: 7 days)                     │   │
 * │  └─────────────────────────────────────────────────────────┘   │
 * │                                                                 │
 * │  Encryption: SSE-KMS (aws_kms_key.s3_profiles)                 │
 * │  Versioning: Enabled                                            │
 * │  Public Access: Blocked                                         │
 * └─────────────────────────────────────────────────────────────────┘
 */

# =============================================================================
# S3 Bucket for Idiomark Profiles
# =============================================================================

resource "aws_s3_bucket" "profiles" {
  bucket_prefix = "${var.s3_profile_bucket_prefix}-"

  # Prevent accidental deletion in production
  # force_destroy = !local.is_production

  tags = merge(local.common_tags, {
    Name = "${local.resource_prefix}-profiles"
    Type = "data"
  })
}

# Enable versioning
resource "aws_s3_bucket_versioning" "profiles" {
  bucket = aws_s3_bucket.profiles.id

  versioning_configuration {
    status = var.s3_enable_versioning ? "Enabled" : "Suspended"
  }
}

# Server-side encryption with KMS
resource "aws_s3_bucket_server_side_encryption_configuration" "profiles" {
  bucket = aws_s3_bucket.profiles.id

  rule {
    apply_server_side_encryption_by_default {
      kms_master_key_id = aws_kms_key.s3_profiles.arn
      sse_algorithm     = "aws:kms"
    }
    bucket_key_enabled = true # Reduces KMS API costs
  }
}

# Block all public access
resource "aws_s3_bucket_public_access_block" "profiles" {
  bucket = aws_s3_bucket.profiles.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# =============================================================================
# S3 Bucket Lifecycle Policy
# =============================================================================

resource "aws_s3_bucket_lifecycle_configuration" "profiles" {
  bucket = aws_s3_bucket.profiles.id

  # Transition to Glacier for old versions
  rule {
    id     = "transition-old-versions"
    status = "Enabled"

    filter {
      prefix = ""
    }

    noncurrent_version_transition {
      noncurrent_days = var.s3_lifecycle_days
      storage_class   = "GLACIER"
    }

    noncurrent_version_expiration {
      noncurrent_days = 365 # Delete old versions after 1 year
    }
  }

  # Clean up incomplete multipart uploads
  rule {
    id     = "cleanup-multipart-uploads"
    status = "Enabled"

    filter {
      prefix = ""
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }

  # Expire temporary uploads
  rule {
    id     = "expire-temp-uploads"
    status = "Enabled"

    filter {
      prefix = "temp/"
    }

    expiration {
      days = 7
    }
  }

  # Transition exports to Infrequent Access
  rule {
    id     = "transition-exports"
    status = "Enabled"

    filter {
      prefix = "exports/"
    }

    transition {
      days          = 30
      storage_class = "STANDARD_IA"
    }

    transition {
      days          = var.s3_lifecycle_days
      storage_class = "GLACIER"
    }
  }
}

# =============================================================================
# S3 Bucket Policy
# =============================================================================

resource "aws_s3_bucket_policy" "profiles" {
  bucket = aws_s3_bucket.profiles.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      # Deny non-HTTPS requests
      {
        Sid       = "DenyNonHTTPS"
        Effect    = "Deny"
        Principal = "*"
        Action    = "s3:*"
        Resource = [
          aws_s3_bucket.profiles.arn,
          "${aws_s3_bucket.profiles.arn}/*"
        ]
        Condition = {
          Bool = {
            "aws:SecureTransport" = "false"
          }
        }
      },
      # Allow ECS task role to access bucket
      {
        Sid       = "AllowECSTaskAccess"
        Effect    = "Allow"
        Principal = {
          AWS = aws_iam_role.ecs_task.arn
        }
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
      # Enforce encryption
      {
        Sid       = "DenyUnencryptedObjectUploads"
        Effect    = "Deny"
        Principal = "*"
        Action    = "s3:PutObject"
        Resource  = "${aws_s3_bucket.profiles.arn}/*"
        Condition = {
          StringNotEquals = {
            "s3:x-amz-server-side-encryption" = "aws:kms"
          }
        }
      }
    ]
  })
}

# =============================================================================
# S3 CORS Configuration (for direct browser uploads)
# =============================================================================

resource "aws_s3_bucket_cors_configuration" "profiles" {
  bucket = aws_s3_bucket.profiles.id

  cors_rule {
    allowed_headers = ["*"]
    allowed_methods = ["GET", "PUT", "POST", "DELETE", "HEAD"]
    allowed_origins = local.is_production ? [
      "https://${var.project_name}.com",
      "https://app.${var.project_name}.com"
    ] : ["http://localhost:3000", "http://localhost:3001"]
    expose_headers  = ["ETag", "x-amz-server-side-encryption"]
    max_age_seconds = 3600
  }
}

# =============================================================================
# S3 Bucket Logging (optional)
# =============================================================================

# Uncomment for production to enable access logging
# resource "aws_s3_bucket" "logs" {
#   bucket = "${local.resource_prefix}-s3-logs"
#
#   tags = merge(local.common_tags, {
#     Name = "${local.resource_prefix}-s3-logs"
#     Type = "logs"
#   })
# }
#
# resource "aws_s3_bucket_logging" "profiles" {
#   bucket = aws_s3_bucket.profiles.id
#
#   target_bucket = aws_s3_bucket.logs.id
#   target_prefix = "profiles/"
# }

# =============================================================================
# S3 Replication (optional - for DR)
# =============================================================================

# Uncomment for production cross-region replication
# resource "aws_s3_bucket_replication_configuration" "profiles" {
#   count = local.is_production ? 1 : 0
#
#   role   = aws_iam_role.s3_replication[0].arn
#   bucket = aws_s3_bucket.profiles.id
#
#   rule {
#     id     = "replicate-all"
#     status = "Enabled"
#
#     destination {
#       bucket        = aws_s3_bucket.profiles_replica[0].arn
#       storage_class = "STANDARD"
#     }
#   }
# }

# =============================================================================
# CloudWatch Metrics for S3
# =============================================================================

resource "aws_s3_bucket_metric" "profiles" {
  bucket = aws_s3_bucket.profiles.id
  name   = "EntireBucket"

  filter {
    prefix = ""
  }
}

# =============================================================================
# S3 Inventory (optional - for compliance/auditing)
# =============================================================================

# Uncomment for production
# resource "aws_s3_bucket_inventory" "profiles" {
#   bucket = aws_s3_bucket.profiles.id
#   name   = "DailyInventory"
#
#   included_object_versions = "All"
#
#   schedule {
#     frequency = "Daily"
#   }
#
#   destination {
#     bucket {
#       bucket_arn = aws_s3_bucket.logs.arn
#       prefix     = "inventory"
#       format     = "CSV"
#     }
#   }
#
#   optional_fields = [
#     "Size",
#     "LastModifiedDate",
#     "StorageClass",
#     "ETag",
#     "IsMultipartUploaded",
#     "ReplicationStatus",
#     "EncryptionStatus",
#     "ObjectLockRetainUntilDate",
#     "ObjectLockMode",
#     "ObjectLockLegalHoldStatus",
#     "IntelligentTieringAccessTier"
#   ]
# }
