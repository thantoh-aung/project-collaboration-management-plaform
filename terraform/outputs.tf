output "vpc_id" {
  description = "VPC ID"
  value       = module.vpc.vpc_id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = module.vpc.public_subnets
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = module.vpc.private_subnets
}

output "eks_cluster_name" {
  description = "EKS cluster name"
  value       = module.eks.cluster_name
}

output "eks_cluster_endpoint" {
  description = "EKS Kubernetes API endpoint"
  value       = module.eks.cluster_endpoint
}

output "eks_cluster_version" {
  description = "EKS Kubernetes version"
  value       = module.eks.cluster_version
}

output "eks_node_group_names" {
  description = "EKS managed node group names"
  value       = keys(module.eks.eks_managed_node_groups)
}

output "github_actions_deploy_role_arn" {
  description = "IAM role ARN for GitHub Actions EKS deployment"
  value       = aws_iam_role.github_actions_deploy.arn
}

# ---------------------------------------------------------------------------
# RDS / Secrets Manager outputs
# WHY expose these: The SecretProviderClass in kubernetes.tf needs the exact
# secret ARN that RDS generated when manage_master_user_password = true.
# Hard-coding it would break on every tf destroy+apply cycle (ARN changes).
# Exposing it as an output lets kubernetes.tf reference it by expression
# (no hard-coding) and lets CI/CD scripts use `terraform output -raw`.
# ---------------------------------------------------------------------------
output "rds_secret_arn" {
  description = "ARN of the RDS-managed Secrets Manager secret for the master password"
  value       = aws_db_instance.collabtool.master_user_secret[0].secret_arn
}

output "rds_endpoint" {
  description = "RDS PostgreSQL hostname (without port)"
  value       = aws_db_instance.collabtool.address
}

output "rds_port" {
  description = "RDS PostgreSQL port"
  value       = aws_db_instance.collabtool.port
}

output "rds_db_name" {
  description = "Initial PostgreSQL database name"
  value       = aws_db_instance.collabtool.db_name
}

output "rds_username" {
  description = "RDS master username"
  value       = aws_db_instance.collabtool.username
}