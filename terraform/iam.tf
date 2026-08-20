resource "aws_iam_role" "lb_controller_role" {
  name               = "CollabTool-AWSLoadBalancerControllerRole"
  assume_role_policy = data.aws_iam_policy_document.lb_assume.json
}

data "aws_iam_policy_document" "lb_assume" {
  statement {
    sid     = "AllowEksAuthToAssumeRoleForPodIdentity"
    effect  = "Allow"
    actions = ["sts:AssumeRole", "sts:TagSession"]

    principals {
      type        = "Service"
      identifiers = ["pods.eks.amazonaws.com"]
    }
  }
}

resource "aws_iam_policy" "lb_controller_policy" {
  name   = "AWSLoadBalancerControllerIAMPolicy"
  policy = file("${path.module}/iam_policy.json")
}

resource "aws_iam_role_policy_attachment" "lb_controller_attach" {
  role       = aws_iam_role.lb_controller_role.name
  policy_arn = aws_iam_policy.lb_controller_policy.arn
}

# -----------------------------------------------------------------
# EKS Pod Identity Association
# Links the IAM role to the Kubernetes ServiceAccount so that
# pods running as that ServiceAccount can assume the role.
# -----------------------------------------------------------------
resource "aws_eks_pod_identity_association" "lb_controller" {
  cluster_name    = module.eks.cluster_name
  namespace       = "kube-system"
  service_account = "aws-load-balancer-controller"
  role_arn        = aws_iam_role.lb_controller_role.arn
}

# -----------------------------------------------------------------
# Kubernetes ServiceAccount
# Must exist before the Helm chart is installed because the chart
# is configured with serviceAccount.create=false.
# -----------------------------------------------------------------
resource "kubernetes_service_account" "lb_controller" {
  metadata {
    name      = "aws-load-balancer-controller"
    namespace = "kube-system"
    labels = {
      "app.kubernetes.io/name"      = "aws-load-balancer-controller"
      "app.kubernetes.io/component" = "controller"
    }
  }

  depends_on = [aws_eks_pod_identity_association.lb_controller]
}
