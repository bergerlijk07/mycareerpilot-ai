variable "environment" { type = string }
variable "vpc_id" { type = string }
variable "public_subnet_ids" { type = list(string) }
variable "private_subnet_ids" { type = list(string) }
variable "api_image" { type = string }
variable "worker_image" { type = string }
variable "db_url" { type = string }
variable "redis_url" { type = string }
variable "s3_bucket" { type = string }
variable "secrets_arn" { type = string }

resource "aws_ecs_cluster" "main" {
  name = "mycareerpilot-${var.environment}"
  setting { name = "containerInsights"; value = "enabled" }
}

resource "aws_iam_role" "task_execution" {
  name = "mycareerpilot-task-exec-${var.environment}"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{ Action = "sts:AssumeRole", Effect = "Allow", Principal = { Service = "ecs-tasks.amazonaws.com" } }]
  })
}

resource "aws_iam_role_policy_attachment" "task_execution" {
  role       = aws_iam_role.task_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role" "task" {
  name = "mycareerpilot-task-${var.environment}"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{ Action = "sts:AssumeRole", Effect = "Allow", Principal = { Service = "ecs-tasks.amazonaws.com" } }]
  })
}

resource "aws_iam_role_policy" "task" {
  name = "mycareerpilot-task-policy"
  role = aws_iam_role.task.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"], Resource = "arn:aws:s3:::${var.s3_bucket}/*" },
      { Effect = "Allow", Action = ["bedrock:InvokeModel"], Resource = "*" },
      { Effect = "Allow", Action = ["ses:SendEmail"], Resource = "*" },
      { Effect = "Allow", Action = ["secretsmanager:GetSecretValue"], Resource = var.secrets_arn },
    ]
  })
}

resource "aws_security_group" "alb" {
  name   = "mycareerpilot-alb-${var.environment}"
  vpc_id = var.vpc_id
  ingress { from_port = 80; to_port = 80; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  ingress { from_port = 443; to_port = 443; protocol = "tcp"; cidr_blocks = ["0.0.0.0/0"] }
  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
}

resource "aws_security_group" "api" {
  name   = "mycareerpilot-api-${var.environment}"
  vpc_id = var.vpc_id
  ingress { from_port = 8000; to_port = 8000; protocol = "tcp"; security_groups = [aws_security_group.alb.id] }
  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
}

resource "aws_security_group" "worker" {
  name   = "mycareerpilot-worker-${var.environment}"
  vpc_id = var.vpc_id
  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
}

resource "aws_lb" "main" {
  name               = "mycareerpilot-${var.environment}"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = var.public_subnet_ids
}

resource "aws_lb_target_group" "api" {
  name        = "mycareerpilot-api-${var.environment}"
  port        = 8000
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"
  health_check { path = "/health"; interval = 30 }
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.main.arn
  port              = 80
  protocol          = "HTTP"
  default_action { type = "forward"; target_group_arn = aws_lb_target_group.api.arn }
}

resource "aws_cloudwatch_log_group" "api" { name = "/ecs/mycareerpilot-api-${var.environment}"; retention_in_days = 30 }
resource "aws_cloudwatch_log_group" "worker" { name = "/ecs/mycareerpilot-worker-${var.environment}"; retention_in_days = 30 }

resource "aws_ecs_task_definition" "api" {
  family                   = "mycareerpilot-api-${var.environment}"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.task_execution.arn
  task_role_arn            = aws_iam_role.task.arn
  container_definitions = jsonencode([{
    name  = "api"
    image = var.api_image
    portMappings = [{ containerPort = 8000 }]
    environment = [
      { name = "DATABASE_URL", value = var.db_url },
      { name = "REDIS_URL", value = var.redis_url },
      { name = "S3_BUCKET_NAME", value = var.s3_bucket },
    ]
    secrets = [{ name = "SECRET_KEY", valueFrom = "${var.secrets_arn}:SECRET_KEY::" }]
    logConfiguration = { logDriver = "awslogs", options = { "awslogs-group" = aws_cloudwatch_log_group.api.name, "awslogs-region" = "us-west-2", "awslogs-stream-prefix" = "api" } }
  }])
}

resource "aws_ecs_task_definition" "worker" {
  family                   = "mycareerpilot-worker-${var.environment}"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "1024"
  memory                   = "2048"
  execution_role_arn       = aws_iam_role.task_execution.arn
  task_role_arn            = aws_iam_role.task.arn
  container_definitions = jsonencode([{
    name  = "worker"
    image = var.worker_image
    environment = [
      { name = "DATABASE_URL", value = var.db_url },
      { name = "REDIS_URL", value = var.redis_url },
      { name = "S3_BUCKET_NAME", value = var.s3_bucket },
    ]
    secrets = [{ name = "SECRET_KEY", valueFrom = "${var.secrets_arn}:SECRET_KEY::" }]
    logConfiguration = { logDriver = "awslogs", options = { "awslogs-group" = aws_cloudwatch_log_group.worker.name, "awslogs-region" = "us-west-2", "awslogs-stream-prefix" = "worker" } }
  }])
}

resource "aws_ecs_service" "api" {
  name            = "mycareerpilot-api"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.api.arn
  desired_count   = 2
  launch_type     = "FARGATE"
  network_configuration { subnets = var.private_subnet_ids; security_groups = [aws_security_group.api.id] }
  load_balancer { target_group_arn = aws_lb_target_group.api.arn; container_name = "api"; container_port = 8000 }
}

output "alb_dns" { value = aws_lb.main.dns_name }
output "cluster_arn" { value = aws_ecs_cluster.main.arn }
output "worker_task_arn" { value = aws_ecs_task_definition.worker.arn }
output "worker_sg_id" { value = aws_security_group.worker.id }
