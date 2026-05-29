variable "environment" { type = string }

resource "aws_secretsmanager_secret" "main" {
  name = "careerpilot/${var.environment}/app"
}

resource "aws_secretsmanager_secret_version" "main" {
  secret_id     = aws_secretsmanager_secret.main.id
  secret_string = jsonencode({ SECRET_KEY = "CHANGE_ME_IN_CONSOLE" })
}

output "secret_arn" { value = aws_secretsmanager_secret.main.arn }
