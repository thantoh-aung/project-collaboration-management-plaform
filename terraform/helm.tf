resource "helm_release" "aws_load_balancer_controller" {
  name       = "aws-load-balancer-controller"
  namespace  = "kube-system"
  repository = "https://aws.github.io/eks-charts"
  chart      = "aws-load-balancer-controller"
  version    = "3.5.0"

  # WHY set as list: Helm provider v3 changed `set {}` blocks to a list argument.
  set = [
    {
      name  = "clusterName"
      value = module.eks.cluster_name
    },
    {
      name  = "serviceAccount.create"
      value = "false"
    },
    {
      name  = "serviceAccount.name"
      value = "aws-load-balancer-controller"
    },
    {
      name  = "region"
      value = var.aws_region
    },
    {
      name  = "vpcId"
      value = module.vpc.vpc_id
    },
  ]

  # Wait for the ServiceAccount (and its Pod Identity Association) to exist first
  depends_on = [kubernetes_service_account.lb_controller]
}

resource "helm_release" "secrets_store_csi_driver" {
  name             = "secrets-store-csi-driver"
  namespace        = "kube-system"
  create_namespace = true

  repository = "https://kubernetes-sigs.github.io/secrets-store-csi-driver/charts"
  chart      = "secrets-store-csi-driver"

  set = [
    {
      name  = "syncSecret.enabled"
      value = "true"
    },
    {
      name  = "enableSecretRotation"
      value = "true"
    }
  ]
}

resource "helm_release" "secrets_store_csi_driver_aws" {
  name             = "secrets-store-csi-driver-provider-aws"
  namespace        = "kube-system"
  create_namespace = true

  repository = "https://aws.github.io/secrets-store-csi-driver-provider-aws"
  chart      = "secrets-store-csi-driver-provider-aws"
  # WHY >= 0.3.11: EKS Pod Identity support was added in chart 0.3.11
  # (provider PRs #416/#427, AWS blog Feb 2025). 0.3.10 predates it, forcing
  # IRSA auth even when the SecretProviderClass sets usePodIdentity.
  version    = "0.3.11"

  depends_on = [
    helm_release.secrets_store_csi_driver
  ]
}
