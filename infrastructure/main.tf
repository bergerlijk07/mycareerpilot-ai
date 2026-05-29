terraform {
  required_version = ">= 1.5"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  backend "s3" {}
}

provider "aws" {
  region = var.aws_region
  default_tags { tags = { Project = "mycareerpilot-ai", Environment = var.environment } }
}

module "networking" {
  source      = "./modules/networking"
  environment = var.environment
  vpc_cidr    = var.vpc_cidr
}

module "rds" {
  source            = "./modules/rds"
  environment       = var.environment
  vpc_id            = module.networking.vpc_id
  private_subnet_ids = module.networking.private_subnet_ids
  db_name           = "careerpilot"
  db_username       = var.db_username
  db_password       = var.db_password
}

module "redis" {
  source            = "./modules/redis"
  environment       = var.environment
  vpc_id            = module.networking.vpc_id
  private_subnet_ids = module.networking.private_subnet_ids
}

module "s3" {
  source      = "./modules/s3"
  environment = var.environment
  bucket_name = var.s3_bucket_name
}

module "ecs" {
  source              = "./modules/ecs"
  environment         = var.environment
  vpc_id              = module.networking.vpc_id
  public_subnet_ids   = module.networking.public_subnet_ids
  private_subnet_ids  = module.networking.private_subnet_ids
  api_image           = var.api_image
  worker_image        = var.worker_image
  db_url              = module.rds.connection_url
  redis_url           = module.redis.connection_url
  s3_bucket           = module.s3.bucket_name
  secrets_arn         = module.secrets.secret_arn
}

module "secrets" {
  source      = "./modules/secrets"
  environment = var.environment
}

module "eventbridge" {
  source            = "./modules/eventbridge"
  environment       = var.environment
  worker_task_arn   = module.ecs.worker_task_arn
  cluster_arn       = module.ecs.cluster_arn
  subnet_ids        = module.networking.private_subnet_ids
  security_group_id = module.ecs.worker_sg_id
  database_url      = module.rds.connection_url
}
