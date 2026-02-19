/**
 * PCP Protocol - Terraform Provider Versions
 *
 * This file defines the required provider versions for the PCP Protocol
 * infrastructure. We use strict version constraints to ensure reproducible
 * deployments across environments.
 *
 * Providers:
 * - AWS: Primary cloud provider for compute, storage, and KMS
 * - Azure: Secondary provider for Azure Key Vault (HSM-backed crypto)
 * - Random: For generating unique identifiers and passwords
 * - PostgreSQL: For database initialization (optional)
 */

terraform {
  required_version = ">= 1.6.0"

  required_providers {
    # AWS Provider - Primary infrastructure
    # Used for: VPC, ECS, RDS, S3, KMS, IAM
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }

    # Azure Provider - Key Vault integration
    # Used for: Azure Key Vault (HSM-backed cryptographic keys)
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }

    # Random Provider - Unique identifiers
    # Used for: Resource naming, password generation
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }

    # PostgreSQL Provider - Database initialization
    # Used for: Creating databases, users, extensions
    postgresql = {
      source  = "cyrilgdn/postgresql"
      version = "~> 1.0"
    }

    # HTTP Provider - Health checks and data sources
    # Used for: Fetching external data, health checks
    http = {
      source  = "hashicorp/http"
      version = "~> 3.0"
    }
  }

  # Backend configuration for state management
  # Uncomment and configure for production:
  # backend "s3" {
  #   bucket         = "pcp-protocol-terraform-state"
  #   key            = "terraform.tfstate"
  #   region         = "us-east-1"
  #   encrypt        = true
  #   dynamodb_table = "pcp-protocol-terraform-locks"
  # }
}

# =============================================================================
# Provider Configuration Notes
# =============================================================================

# AWS Provider Configuration (see main.tf)
# - Primary region for compute and storage
# - KMS for encryption at rest
# - IAM for service accounts and policies

# Azure Provider Configuration (see main.tf)
# - Used specifically for Azure Key Vault
# - Service Principal authentication
# - Separate from primary AWS infrastructure
