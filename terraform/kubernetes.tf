# kubernetes.tf -- intentionally empty
#
# ARCHITECTURE DECISION: Terraform owns the PLATFORM. GitOps owns the APP.
#
#   Terraform manages:
#     - AWS infrastructure  (VPC, RDS, EKS, IAM, ECR, Secrets Manager)
#     - Helm infrastructure (ALB Controller, Secrets Store CSI Driver)
#
#   Git / CI-CD manages (k8s/base/ and k8s/overlays/):
#     - Namespace
#     - ServiceAccount
#     - SecretProviderClass
#     - ConfigMap rds-connection-info
#     - Backend Deployment + Service
#     - Frontend Deployment + Service
#     - Ingress
#
# WHY THIS BOUNDARY?
#   A two-headed model -- some resources owned by Terraform, some by kubectl
#   -- is harder to reason about and roll back, and breaks the GitOps
#   principle that Git is the single source of truth for the cluster.
#
# HOW DYNAMIC VALUES CROSS THE BOUNDARY
#   SecretProviderClass needs the RDS secret ARN  --> terraform output -raw rds_secret_arn
#   ConfigMap needs the RDS hostname              --> terraform output -raw rds_endpoint
#   The deploy job reads both, then uses envsubst before kubectl apply.
#
#   See .github/workflows/ci.yml  (Inject Terraform outputs step)
#   See k8s/base/backend/secret-provider-class.yaml   (placeholder: RDS_SECRET_ARN)
#   See k8s/base/backend/configmap-rds.yaml            (placeholder: DB_HOST)
#
# INTERVIEW STORY
#   Terraform builds the platform. The CI pipeline reads Terraform outputs
#   as the handoff contract. Every K8s manifest lives in Git and is applied
#   by the pipeline. No application resource is managed by Terraform.
