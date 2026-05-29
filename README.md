# MyCareerPilot AI

AI-powered career platform that discovers relevant jobs, tailors resumes and cover letters, provides salary insights, and sends high-match alerts — all automated nightly.

## Architecture

```
mycareerpilot-ai/
├── backend/          # FastAPI + Strands Agent (Python)
├── frontend/         # React + Vite (TypeScript)
├── infrastructure/   # Terraform (AWS ECS, RDS, S3, Redis)
```

## Tech Stack

- **Backend**: Python 3.12, FastAPI, SQLAlchemy, Alembic
- **AI**: Amazon Bedrock (Claude), Strands Agent SDK
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS
- **Database**: PostgreSQL 15, Redis 7
- **Infrastructure**: AWS ECS Fargate, ALB, RDS, S3, ElastiCache, EventBridge, SES
- **IaC**: Terraform

## Quick Start

### Backend
```bash
cd backend
cp .env.example .env
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Infrastructure
```bash
cd infrastructure
terraform init
terraform plan -var-file=environments/dev.tfvars
terraform apply -var-file=environments/dev.tfvars
```
