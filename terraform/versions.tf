terraform {
  required_version = ">= 1.6.0"

  # ---------------------------------------------------------------------------
  # Remote state — S3 with native lockfile (Terraform >= 1.10)
  # WHY remote state: CI/CD (GitHub Actions deploy job) reads rds_secret_arn
  #   and rds_endpoint from this state. With local-only state those reads
  #   return an empty state and the deploy fails.
  # WHY use_lockfile instead of a DynamoDB lock table:
  #   Native S3 locking (TF >= 1.10) removes the second piece of bootstrap
  #   infrastructure. Lock objects appear as .tflock files under the same key.
  # One-time bootstrap (before first `terraform init -migrate-state`):
  #   aws s3api create-bucket --bucket collabtool-tfstate-825555019326 \
  #     --region ap-southeast-1 --create-bucket-configuration LocationConstraint=ap-southeast-1
  #   aws s3api put-bucket-versioning --bucket collabtool-tfstate-825555019326 \
  #     --versioning-configuration Status=Enabled
  #   aws s3api put-public-access-block --bucket collabtool-tfstate-825555019326 \
  #     --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
  # ---------------------------------------------------------------------------
  backend "s3" {
    bucket       = "collabtool-tfstate-825555019326"
    key          = "collabtool/terraform.tfstate"
    region       = "ap-southeast-1"
    encrypt      = true
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 3.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.0"
    }
  }
}
