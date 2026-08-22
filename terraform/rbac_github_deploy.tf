# =============================================================================
# GitHub Actions Deploy Role — extra RBAC for Secrets Store CSI CRDs
# =============================================================================
# WHY THIS EXISTS:
#   The deploy job applies SecretProviderClass objects (CRD group
#   secrets-store.csi.x-k8s.io). The EKS access entry grants
#   AmazonEKSEditPolicy scoped to the collabtool namespace, but built-in
#   edit-style policies only cover core Kubernetes resources -- they know
#   nothing about third-party CRDs. Without this Role, kubectl fails with:
#     cannot get resource "secretproviderclasses" in API group
#     "secrets-store.csi.x-k8s.io" ...
#
# HOW THE SUBJECT RESOLVES:
#   EKS access entries of type STANDARD authenticate the IAM role using its
#   ARN as the Kubernetes username. Binding the Role directly to that User
#   ARN adds CRD permissions on top of the access-policy permissions.
#
# LEAST PRIVILEGE:
#   Scoped to namespace "collabtool", read-write on SecretProviderClass
#   objects only. No cluster-scoped permissions are added.
#
# NOTE: requires the "collabtool" namespace to exist before apply (created
#   by GitOps / manual bootstrap before first deployment).
# =============================================================================

resource "kubernetes_role_v1" "github_deploy_csi_secrets" {
  metadata {
    name      = "csi-secret-provider-manager"
    namespace = "collabtool"

    labels = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }

  rule {
    api_groups = ["secrets-store.csi.x-k8s.io"]
    resources  = ["secretproviderclasses"]
    verbs      = ["get", "list", "watch", "create", "update", "patch", "delete"]
  }
}

resource "kubernetes_role_binding_v1" "github_deploy_csi_secrets" {
  metadata {
    name      = "github-actions-csi-secrets"
    namespace = "collabtool"

    labels = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "Role"
    name      = kubernetes_role_v1.github_deploy_csi_secrets.metadata[0].name
  }

  # WHY kind = Group:
  #   Assumed-role sessions authenticate under session-scoped usernames
  #   (arn:aws:sts::...:assumed-role/...), so a User binding to the base role
  #   ARN never matches. The access entry (iam_github_deploy.tf) assigns this
  #   stable group to the deploy role; groups are how extra permissions are
  #   attached to EKS access entries.
  subject {
    kind      = "Group"
    name      = "github-actions-deploy"
    api_group = "rbac.authorization.k8s.io"
  }
}

# -----------------------------------------------------------------------------
# Namespace-object access for `kubectl apply -k`
# -----------------------------------------------------------------------------
# WHY THIS EXISTS:
#   The GitOps overlay includes the collabtool Namespace manifest. Once the
#   namespace exists, every subsequent apply performs a three-way merge that
#   PATCHES the Namespace object -- a cluster-scoped resource the
#   AmazonEKSEditPolicy (namespace scope) cannot touch:
#     namespaces "collabtool" is forbidden ... cannot patch resource
#     "namespaces" in API group ""
#
# LEAST PRIVILEGE:
#   resourceNames pins this to the single "collabtool" namespace object --
#   no access to any other namespace. `create` is deliberately NOT granted:
#   it cannot be restricted by resourceName, and fresh-cluster bootstrap of
#   the first namespace stays a manual step per the deployment runbook.
# -----------------------------------------------------------------------------
resource "kubernetes_cluster_role_v1" "github_deploy_namespace" {
  metadata {
    name = "collabtool-namespace-manager"

    labels = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }

  rule {
    api_groups     = [""]
    resources      = ["namespaces"]
    resource_names = ["collabtool"]
    verbs          = ["get", "patch", "update"]
  }
}

resource "kubernetes_cluster_role_binding_v1" "github_deploy_namespace" {
  metadata {
    name = "github-actions-collabtool-namespace"

    labels = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "ClusterRole"
    name      = kubernetes_cluster_role_v1.github_deploy_namespace.metadata[0].name
  }

  subject {
    kind      = "Group"
    name      = "github-actions-deploy"
    api_group = "rbac.authorization.k8s.io"
  }
}
