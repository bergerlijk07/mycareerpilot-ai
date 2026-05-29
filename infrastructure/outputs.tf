output "alb_dns" { value = module.ecs.alb_dns }
output "rds_endpoint" { value = module.rds.endpoint }
output "redis_endpoint" { value = module.redis.endpoint }
output "s3_bucket" { value = module.s3.bucket_name }
