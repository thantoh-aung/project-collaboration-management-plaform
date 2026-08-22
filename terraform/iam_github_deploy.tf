# =============================================================================
# GitHub Actions Deploy Role — IAM
# =============================================================================
# Separate role for EKS deployments. Scoped to minimum permissions needed to:
#   - describe the EKS cluster (needed by aws eks update-kubeconfig)
#   - authenticate to EKS (done via EKS access entry, not IAM policies)
#
# WHY a separate role from GitHubActions-CollabTool-ECR:
#   - ECR role is focused on image push — no EKS permissions needed there.
#   - Deploy role is focused on cluster operations — no ECR push needed.
#   - Principle of least privilege: each role does exactly one thing.
# =============================================================================

# ---------------------------------------------------------------------------
# OIDC trust policy for GitHub Actions
# ---------------------------------------------------------------------------
data "aws_iam_policy_document" "github_actions_deploy_assume" {
  statement {
    sid     = "AllowGitHubActionsOIDC"
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:oidc-provider/token.actions.githubusercontent.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    # Restrict to pushes on the main branch only — not all branches/PRs.
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:thantoh-aung/project-collaboration-management-plaform:ref:refs/heads/main"]
    }
  }
}

# ---------------------------------------------------------------------------
# Deploy IAM role
# ---------------------------------------------------------------------------
resource "aws_iam_role" "github_actions_deploy" {
  name               = "GitHubActions-CollabTool-Deploy"
  description        = "GitHub Actions OIDC role for EKS deployment (collabtool namespace only)"
  assume_role_policy = data.aws_iam_policy_document.github_actions_deploy_assume.json

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
    Purpose     = "GitHubActions-EKSDeployment"
  }
}

# ---------------------------------------------------------------------------
# Minimal IAM policy — only what aws eks update-kubeconfig needs.
# EKS RBAC access is granted via an EKS access entry (see eks_access.tf),
# NOT via IAM policies. The only IAM permission required is eks:DescribeCluster
# so the runner can fetch the cluster endpoint and CA data for kubeconfig.
# ---------------------------------------------------------------------------
data "aws_iam_policy_document" "github_actions_deploy_eks" {
  statement {
    sid    = "AllowEKSDescribeForKubeconfig"
    effect = "Allow"
    actions = [
      "eks:DescribeCluster"
    ]
    resources = [
      "arn:aws:eks:${var.aws_region}:${data.aws_caller_identity.current.account_id}:cluster/${module.eks.cluster_name}"
    ]
  }

  # -------------------------------------------------------------------------
  # Read-only access to the Terraform state bucket.
  # WHY: the deploy job runs `terraform output` to hand rds_secret_arn and
  #   rds_endpoint from Terraform (platform) to the K8s manifests (GitOps).
  # Read-only on purpose: CI never writes state; applies happen locally.
  # The lockfile (.tflock) is included so `init` does not error if it inspects
  # locking metadata.
  # -------------------------------------------------------------------------
  statement {
    sid    = "AllowTerraformStateRead"
    effect = "Allow"
    actions = [
      "s3:ListBucket",
      "s3:GetBucketLocation"
    ]
    resources = [
      "arn:aws:s3:::collabtool-tfstate-825555019326"
    ]
  }

  statement {
    sid    = "AllowTerraformStateReadObject"
    effect = "Allow"
    actions = [
      "s3:GetObject"
    ]
    resources = [
      "arn:aws:s3:::collabtool-tfstate-825555019326/collabtool/*"
    ]
  }
}

resource "aws_iam_policy" "github_actions_deploy_eks" {
  name        = "GitHubActions-CollabTool-EKSDescribe"
  description = "Allows GitHub Actions deploy role to fetch EKS cluster info for kubeconfig"
  policy      = data.aws_iam_policy_document.github_actions_deploy_eks.json

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

resource "aws_iam_role_policy_attachment" "github_actions_deploy_eks" {
  role       = aws_iam_role.github_actions_deploy.name
  policy_arn = aws_iam_policy.github_actions_deploy_eks.arn
}

# ---------------------------------------------------------------------------
# EKS Access Entry — namespace-scoped
# ---------------------------------------------------------------------------
# WHY AmazonEKSEditPolicy instead of AmazonEKSClusterAdminPolicy:
#   AmazonEKSEditPolicy grants full CRUD on pods, deployments, services,
#   configmaps, and related resources inside the specified namespace.
#   It does NOT grant cluster-wide operations (no node management,
#   no RBAC creation, no PV management, etc.).
#   This is the narrowest built-in policy that covers kubectl apply + rollout.
#
# Scope: limited to the "collabtool" namespace only.
# ---------------------------------------------------------------------------
resource "aws_eks_access_entry" "github_actions_deploy" {
  cluster_name  = module.eks.cluster_name
  principal_arn = aws_iam_role.github_actions_deploy.arn
  type          = "STANDARD"

  # WHY a Kubernetes group here:
  #   The API server authenticates assumed-role sessions under usernames like
  #   arn:aws:sts::<acct>:assumed-role/<Role>/<session>, so RBAC RoleBindings
  #   cannot reference the base role ARN as a User. A stable group name lets
  #   rbac_github_deploy.tf bind extra (namespace-scoped) permissions that
  #   survive session-name changes. See csi-secret-provider-manager Role.
  kubernetes_groups = ["github-actions-deploy"]

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

resource "aws_eks_access_policy_association" "github_actions_deploy" {
  cluster_name  = module.eks.cluster_name
  principal_arn = aws_iam_role.github_actions_deploy.arn
  policy_arn    = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSEditPolicy"

  access_scope {
    type       = "namespace"
    namespaces = ["collabtool"]
  }

  depends_on = [aws_eks_access_entry.github_actions_deploy]
}

# ---------------------------------------------------------------------------
# Data source — current AWS account ID (used above for ARN construction)
# ---------------------------------------------------------------------------
data "aws_caller_identity" "current" {}
