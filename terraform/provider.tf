provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "CollabTool"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}