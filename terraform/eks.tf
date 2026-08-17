module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 21.0"

  name               = "${var.project_name}-${var.environment}-eks"
  kubernetes_version = "1.31"

  # Use the VPC that Terraform already created
  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets

  # Allow the EKS API to be accessed from public subnets
  control_plane_subnet_ids = module.vpc.public_subnets

  # EKS API endpoint
  endpoint_public_access = true

  # Allow cluster creator to have admin access
  enable_cluster_creator_admin_permissions = true

  # Enable node-to-control-plane communication
  node_security_group_additional_rules = {
    ingress_self_all = {
      description = "Node to node all ports/protocols"
      protocol    = "-1"
      from_port   = 0
      to_port     = 0
      type        = "ingress"
      self        = true
    }
  }

  # EKS managed node group
  eks_managed_node_groups = {
    main = {
      name = "collabtool-main"

      ami_type       = "AL2023_x86_64_STANDARD"
      instance_types = ["t3.medium"]
      disk_size      = 20

      min_size     = 2
      max_size     = 3
      desired_size = 2

      capacity_type = "ON_DEMAND"

      labels = {
        Environment = var.environment
        Project     = var.project_name
      }

      tags = {
        Name = "collabtool-eks-node"
      }
    }
  }

  # EKS managed add-ons
  addons = {
    coredns = {
      most_recent = true
    }

    kube-proxy = {
      most_recent       = true
      before_compute    = true
    }

    vpc-cni = {
      most_recent       = true
      before_compute    = true
    }

    eks-pod-identity-agent = {
      most_recent = true
    }
  }

  tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}