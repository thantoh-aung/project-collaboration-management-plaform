resource "aws_db_subnet_group" "collabtool" {
  name = "${var.project_name}-${var.environment}-db"

  subnet_ids = module.vpc.private_subnets

  tags = {
    Name        = "${var.project_name}-${var.environment}-db"
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

resource "aws_db_instance" "collabtool" {
  identifier = "${var.project_name}-${var.environment}-postgres"

  engine         = "postgres"
  engine_version = "16"

  instance_class = var.db_instance_class

  allocated_storage = 20
  storage_type      = "gp3"

  db_name  = var.db_name
  username = var.db_username

  port = 5432

  db_subnet_group_name   = aws_db_subnet_group.collabtool.name
  vpc_security_group_ids = [aws_security_group.rds.id]

  publicly_accessible = false

  storage_encrypted = true

  backup_retention_period = 7

  multi_az = var.db_multi_az

  auto_minor_version_upgrade = true

  deletion_protection = var.environment == "prod"

  skip_final_snapshot = var.environment != "prod"

  manage_master_user_password = true

  tags = {
    Name        = "${var.project_name}-${var.environment}-postgres"
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}