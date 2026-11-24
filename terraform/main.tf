/**
 * Idiomark - Main Terraform Configuration
 *
 * This file contains the provider configuration for the Idiomark
 * infrastructure. AWS is the primary cloud provider, with Azure Key Vault
 * as a secondary provider for HSM-backed cryptographic operations.
 *
 * Architecture:
 * - AWS: VPC, ECS Fargate, RDS PostgreSQL, S3, KMS
 * - Azure: Key Vault for cryptographic key management
 */

# =============================================================================
# Local Values
# =============================================================================

locals {
  # Common tags applied to all resources
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    Owner       = var.owner
    CostCenter  = var.cost_center
    ManagedBy   = "terraform"
    CreatedAt   = timestamp()
  }

  # Resource naming prefix
  resource_prefix = "${var.project_name}-${var.environment}"

  # Environment-specific configurations
  is_production = var.environment == "production"
}

# =============================================================================
# AWS Provider Configuration
# =============================================================================

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = local.common_tags
  }

  # Uncomment for assume role in production
  # assume_role {
  #   role_arn     = "arn:aws:iam::${var.aws_account_id}:role/TerraformExecutionRole"
  #   session_name = "terraform-${var.environment}"
  # }
}

# Secondary AWS provider for cross-region resources (DR, replication)
provider "aws" {
  alias  = "secondary"
  region = var.aws_secondary_region

  default_tags {
    tags = local.common_tags
  }
}

# =============================================================================
# Azure Provider Configuration
# =============================================================================

# Configure Azure provider for Key Vault integration
# Note: Service Principal credentials should be set via environment variables:
# ARM_CLIENT_ID, ARM_CLIENT_SECRET, ARM_TENANT_ID
provider "azurerm" {
  features {
    key_vault {
      # Allow soft delete recovery
      recover_soft_deleted_key_vaults  = true
      purge_soft_delete_on_destroy     = !local.is_production
      purge_soft_deleted_keys_on_destroy = !local.is_production
    }

    resource_group {
      # Prevent accidental deletion in production
      prevent_deletion_if_contains_resources = local.is_production
    }
  }

  # Skip provider registration if not using Azure
  skip_provider_registration = !var.azure_enabled
}

# =============================================================================
# Random Provider (for unique identifiers)
# =============================================================================

provider "random" {}

# =============================================================================
# PostgreSQL Provider (for database initialization)
# =============================================================================

# Configured after RDS is created, see rds.tf
# provider "postgresql" {
#   host     = module.rds.db_instance_address
#   port     = 5432
#   username = var.rds_username
#   password = var.rds_password
#   database = var.rds_database_name
#   sslmode  = "require"
# }

# =============================================================================
# Data Sources
# =============================================================================

# Get current AWS account ID
data "aws_caller_identity" "current" {}

# Get available AZs in the region
data "aws_availability_zones" "available" {
  state = "available"
}

# Get current AWS region
data "aws_region" "current" {}

# =============================================================================
# Azure Resources (if enabled)
# =============================================================================

# Create Azure Resource Group for Key Vault
resource "azurerm_resource_group" "idiomark_keyvault" {
  count = var.azure_enabled ? 1 : 0

  name     = "${local.resource_prefix}-keyvault-rg"
  location = var.azure_location

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# Azure Key Vault for HSM-backed cryptographic keys
resource "azurerm_key_vault" "idiomark_crypto" {
  count = var.azure_enabled ? 1 : 0

  name                          = "${replace(var.project_name, "-", "")}${var.environment}kv"
  location                      = azurerm_resource_group.idiomark_keyvault[0].location
  resource_group_name           = azurerm_resource_group.idiomark_keyvault[0].name
  tenant_id                     = var.azure_tenant_id
  sku_name                      = local.is_production ? "premium" : "standard"
  soft_delete_retention_days    = 90
  purge_protection_enabled      = local.is_production
  enable_rbac_authorization     = true

  # Network access - restrict in production
  network_acls {
    default_action             = local.is_production ? "Deny" : "Allow"
    bypass                     = "AzureServices"
    ip_rules                   = []  # Add specific IPs in production
    virtual_network_subnet_ids = []  # Add VNet subnets if using private endpoints
  }

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "terraform"
  }
}

# Grant the service principal access to Key Vault
resource "azurerm_role_assignment" "keyvault_crypto_officer" {
  count = var.azure_enabled && var.azure_client_id != "" ? 1 : 0

  scope                = azurerm_key_vault.idiomark_crypto[0].id
  role_definition_name = "Key Vault Crypto Officer"
  principal_id         = var.azure_client_id
}

resource "azurerm_role_assignment" "keyvault_crypto_user" {
  count = var.azure_enabled && var.azure_client_id != "" ? 1 : 0

  scope                = azurerm_key_vault.idiomark_crypto[0].id
  role_definition_name = "Key Vault Crypto User"
  principal_id         = var.azure_client_id
}
