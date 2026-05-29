variable "environment" { type = string }
variable "vpc_id" { type = string }
variable "private_subnet_ids" { type = list(string) }

resource "aws_elasticache_subnet_group" "main" {
  name       = "mycareerpilot-${var.environment}"
  subnet_ids = var.private_subnet_ids
}

resource "aws_security_group" "redis" {
  name   = "mycareerpilot-redis-${var.environment}"
  vpc_id = var.vpc_id
  ingress { from_port = 6379; to_port = 6379; protocol = "tcp"; cidr_blocks = ["10.0.0.0/16"] }
  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
}

resource "aws_elasticache_replication_group" "main" {
  replication_group_id = "mycareerpilot-${var.environment}"
  description          = "MyCareerPilot Redis"
  node_type            = "cache.t3.micro"
  num_cache_clusters   = 1
  port                 = 6379
  subnet_group_name    = aws_elasticache_subnet_group.main.name
  security_group_ids   = [aws_security_group.redis.id]
  at_rest_encryption_enabled = true
  transit_encryption_enabled = true
}

output "endpoint" { value = aws_elasticache_replication_group.main.primary_endpoint_address }
output "connection_url" { value = "rediss://${aws_elasticache_replication_group.main.primary_endpoint_address}:6379/0" }
