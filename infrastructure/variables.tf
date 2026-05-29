variable "aws_region" { type = string, default = "us-west-2" }
variable "environment" { type = string }
variable "vpc_cidr" { type = string, default = "10.0.0.0/16" }
variable "db_username" { type = string, sensitive = true }
variable "db_password" { type = string, sensitive = true }
variable "s3_bucket_name" { type = string, default = "mycareerpilot-documents" }
variable "api_image" { type = string }
variable "worker_image" { type = string }
