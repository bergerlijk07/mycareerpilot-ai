variable "environment" { type = string }
variable "worker_task_arn" { type = string }
variable "cluster_arn" { type = string }
variable "subnet_ids" { type = list(string) }
variable "security_group_id" { type = string }
variable "database_url" {
  type      = string
  sensitive = true
}

variable "lambda_source_dir" {
  type    = string
  default = "../lambda/nightly_coordinator"
}

# --- Lambda Coordinator ---

data "archive_file" "coordinator" {
  type        = "zip"
  source_dir  = var.lambda_source_dir
  output_path = "${path.module}/coordinator.zip"
}

resource "aws_iam_role" "coordinator" {
  name = "mycareerpilot-coordinator-${var.environment}"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Action = "sts:AssumeRole", Effect = "Allow", Principal = { Service = "lambda.amazonaws.com" } }]
  })
}

resource "aws_iam_role_policy" "coordinator" {
  name = "coordinator-policy"
  role = aws_iam_role.coordinator.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["ecs:RunTask"], Resource = var.worker_task_arn },
      { Effect = "Allow", Action = ["iam:PassRole"], Resource = "*" },
      { Effect = "Allow", Action = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"], Resource = "arn:aws:logs:*:*:*" },
      { Effect = "Allow", Action = ["ec2:CreateNetworkInterface", "ec2:DescribeNetworkInterfaces", "ec2:DeleteNetworkInterface"], Resource = "*" },
    ]
  })
}

resource "aws_lambda_function" "coordinator" {
  function_name    = "mycareerpilot-nightly-coordinator-${var.environment}"
  role             = aws_iam_role.coordinator.arn
  handler          = "handler.handler"
  runtime          = "python3.12"
  timeout          = 60
  memory_size      = 256
  filename         = data.archive_file.coordinator.output_path
  source_code_hash = data.archive_file.coordinator.output_base64sha256

  vpc_config {
    subnet_ids         = var.subnet_ids
    security_group_ids = [var.security_group_id]
  }

  environment {
    variables = {
      CLUSTER_ARN     = var.cluster_arn
      TASK_DEFINITION = var.worker_task_arn
      SUBNETS         = join(",", var.subnet_ids)
      SECURITY_GROUP  = var.security_group_id
      DATABASE_URL    = var.database_url
      BATCH_SIZE      = "100"
    }
  }
}

# --- EventBridge Schedule ---

resource "aws_iam_role" "scheduler" {
  name = "mycareerpilot-scheduler-${var.environment}"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Action = "sts:AssumeRole", Effect = "Allow", Principal = { Service = "scheduler.amazonaws.com" } }]
  })
}

resource "aws_iam_role_policy" "scheduler" {
  name = "invoke-lambda"
  role = aws_iam_role.scheduler.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["lambda:InvokeFunction"], Resource = aws_lambda_function.coordinator.arn },
    ]
  })
}

resource "aws_scheduler_schedule" "nightly" {
  name                = "mycareerpilot-nightly-${var.environment}"
  schedule_expression = "cron(30 7 * * ? *)" # 11:30 PM PST = 07:30 UTC

  flexible_time_window { mode = "OFF" }

  target {
    arn      = aws_lambda_function.coordinator.arn
    role_arn = aws_iam_role.scheduler.arn
  }
}
