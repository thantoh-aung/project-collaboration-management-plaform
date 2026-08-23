data "aws_iam_policy_document" "backend_secrets_assume" {
  statement {
    sid    = "AllowEksPodIdentity"
    effect = "Allow"

    # NOTE: EKS Pod Identity requires sts:AssumeRole (EKS assumes the role as
    # the pods.eks.amazonaws.com service principal) PLUS sts:TagSession.
    # Do NOT switch to sts:AssumeRoleWithWebIdentity -- that is the IRSA
    # action and breaks credential exchange (proven working pattern:
    # data.aws_iam_policy_document.lb_assume in iam.tf).
    actions = [
      "sts:AssumeRole",
      "sts:TagSession"
    ]

    principals {
      type = "Service"

      identifiers = [
        "pods.eks.amazonaws.com"
      ]
    }
  }
}

resource "aws_iam_role" "backend_secrets" {
  name = "CollabTool-Backend-SecretsRole"

  assume_role_policy = data.aws_iam_policy_document.backend_secrets_assume.json

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
    Purpose     = "BackendSecretsAccess"
  }
}

data "aws_iam_policy_document" "backend_secrets" {
  statement {
    sid    = "ReadRDSSecret"
    effect = "Allow"

    actions = [
      "secretsmanager:GetSecretValue"
    ]

    resources = [
      aws_db_instance.collabtool.master_user_secret[0].secret_arn
    ]
  }
}

resource "aws_iam_policy" "backend_secrets" {
  name        = "CollabTool-Backend-SecretsPolicy"
  description = "Allows CollabTool backend to read the RDS credentials from Secrets Manager"

  policy = data.aws_iam_policy_document.backend_secrets.json

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

resource "aws_iam_role_policy_attachment" "backend_secrets" {
  role       = aws_iam_role.backend_secrets.name
  policy_arn = aws_iam_policy.backend_secrets.arn
}

resource "aws_eks_pod_identity_association" "backend_secrets" {
  cluster_name    = module.eks.cluster_name
  namespace       = "collabtool"
  service_account = "collabtool-backend"

  role_arn = aws_iam_role.backend_secrets.arn
}