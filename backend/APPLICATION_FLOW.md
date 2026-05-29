# CareerPilot AI — Application Flow & Backend Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          CareerPilot AI                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────┐     ┌──────────────────┐     ┌────────────────────────┐  │
│  │  React   │────▶│  FastAPI Backend  │────▶│  PostgreSQL / Redis    │  │
│  │ Frontend │◀────│  (ECS Fargate)    │◀────│  (RDS / ElastiCache)   │  │
│  └──────────┘     └────────┬─────────┘     └────────────────────────┘  │
│                             │                                           │
│                    ┌────────┴─────────┐                                 │
│                    │                  │                                  │
│              ┌─────▼─────┐    ┌──────▼──────┐                          │
│              │  Amazon   │    │     S3      │                           │
│              │  Bedrock  │    │ (Documents) │                           │
│              │  + Strands│    └─────────────┘                           │
│              └───────────┘                                              │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Nightly Worker (ECS Fargate Task via EventBridge Scheduler)     │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Backend Directory Structure

```
backend/
├── app/
│   ├── main.py                    # FastAPI app, middleware, route registration
│   ├── core/
│   │   ├── config.py              # Pydantic Settings (env-based config)
│   │   ├── aws.py                 # AWS session factory (profile-based)
│   │   ├── database.py            # Async SQLAlchemy engine + session
│   │   ├── redis.py               # Redis async client
│   │   ├── security.py            # JWT creation/validation, password hashing
│   │   └── exceptions.py          # Custom HTTP exceptions
│   ├── models/                    # SQLAlchemy ORM models
│   │   ├── base.py                # DeclarativeBase + TimestampMixin
│   │   ├── user.py                # User (local + Google OAuth)
│   │   ├── resume.py              # Master resume + parsed profile
│   │   ├── job_criteria.py        # Search criteria per user
│   │   ├── job.py                 # Discovered jobs
│   │   ├── optimized_resume.py    # AI-generated tailored resumes
│   │   ├── cover_letter.py        # AI-generated cover letters
│   │   ├── salary_insight.py      # Parsed salary data
│   │   └── job_run_log.py         # Nightly run audit logs
│   ├── schemas/                   # Pydantic request/response models
│   │   ├── user.py                # UserCreate (with phone validation), TokenResponse
│   │   ├── resume.py              # ResumeResponse, ResumeUploadResponse
│   │   ├── job.py                 # JobResponse, JobDetailResponse (nested)
│   │   └── job_criteria.py        # CRUD schemas
│   ├── services/                  # Class-based business logic
│   │   ├── user_service.py        # Registration, auth, Google OAuth user creation
│   │   ├── resume_service.py      # Upload, parse, retrieve resumes
│   │   ├── job_service.py         # Job listing, status updates
│   │   ├── job_criteria_service.py# CRUD for search criteria
│   │   ├── s3_service.py          # S3 upload/download/presigned URLs
│   │   ├── notification_service.py# SES email alerts
│   │   └── google_oauth_service.py# Google OAuth token exchange + user info
│   ├── ai/
│   │   ├── bedrock_client.py      # Direct Bedrock Claude invocations
│   │   ├── agent.py               # CareerPilotAgent (Strands SDK)
│   │   └── tools/                 # @tool decorated agent tools
│   │       ├── resume_optimizer.py
│   │       ├── cover_letter_generator.py
│   │       ├── match_scorer.py
│   │       ├── salary_parser.py
│   │       └── job_analyzer.py
│   ├── api/
│   │   ├── dependencies.py        # JWT auth dependency injection
│   │   └── routes/
│   │       ├── auth.py            # Register, login, Google OAuth
│   │       ├── resumes.py         # Upload, list, get
│   │       ├── jobs.py            # List, detail, status update
│   │       └── job_criteria.py    # CRUD
│   └── worker/
│       └── main.py                # NightlyJobWorker class
├── alembic/                       # Database migrations
├── pyproject.toml                 # Dependencies (managed by uv)
└── Dockerfile                     # Multi-stage: api + worker targets
```

---

## Authentication Flow

### Local Registration & Login

```
POST /api/v1/auth/register
  → Validate email, password, phone (E.164)
  → Hash password (bcrypt)
  → Create User (auth_provider="local")
  → Return UserResponse

POST /api/v1/auth/login
  → Validate credentials
  → Return { access_token, refresh_token }
```

### Google OAuth Flow

```
GET /api/v1/auth/google
  → Redirect to Google consent screen

GET /api/v1/auth/google/callback?code=xxx
  → Exchange code for Google access token
  → Fetch user info from Google
  → get_or_create_google_user():
      - If google_id exists → return existing user
      - If email exists → link google_id to existing account
      - Otherwise → create new user (auth_provider="google")
  → Return { access_token, refresh_token }
```

### Token Validation (all protected routes)

```
Authorization: Bearer <access_token>
  → Decode JWT
  → Extract user_id from "sub" claim
  → Inject into route handler
```

---

## Core API Flows

### Resume Upload & Parsing

```
POST /api/v1/resumes/upload (multipart/form-data)
  │
  ├─ ResumeService.upload()
  │   ├─ Read file content
  │   ├─ Upload to S3: resumes/{user_id}/{filename}
  │   ├─ Save Resume record (s3_url, file_name)
  │   └─ [Future] Trigger async parsing → candidate_profile JSON
  │
  └─ Return ResumeUploadResponse
```

### Job Search Criteria Management

```
POST /api/v1/job-criteria     → Create new criteria
GET  /api/v1/job-criteria     → List all user criteria
PUT  /api/v1/job-criteria/:id → Update criteria
DELETE /api/v1/job-criteria/:id → Delete criteria
```

### Job Listing & Management

```
GET /api/v1/jobs              → List jobs (filterable by status, paginated)
GET /api/v1/jobs/:id          → Job detail + optimized_resume + cover_letter + salary_insight
PUT /api/v1/jobs/:id/status   → Update status (DISCOVERED → REVIEWING → APPLIED → REJECTED)
```

---

## AI Layer Architecture

### Hybrid Approach: Direct Bedrock + Strands Agent

```
┌─────────────────────────────────────────────────────────┐
│                    AI Layer                              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Simple tasks (single prompt → single output):          │
│  ┌─────────────────────────────────────────────┐       │
│  │  BedrockClient.invoke()                      │       │
│  │  - Single resume optimization                │       │
│  │  - Single cover letter generation            │       │
│  └─────────────────────────────────────────────┘       │
│                                                         │
│  Complex tasks (multi-step orchestration):              │
│  ┌─────────────────────────────────────────────┐       │
│  │  CareerPilotAgent (Strands SDK)              │       │
│  │  - Nightly pipeline per job                  │       │
│  │  - Analyze → Score → Optimize → Generate     │       │
│  │  - Future: Interview prep, Auto-apply        │       │
│  │                                              │       │
│  │  Tools:                                      │       │
│  │  ├── analyze_job_description                 │       │
│  │  ├── calculate_match_score                   │       │
│  │  ├── optimize_resume                         │       │
│  │  ├── generate_cover_letter                   │       │
│  │  └── parse_salary                            │       │
│  └─────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────┘
```

### Agent Tool Contract

Each tool is a `@tool` decorated function that:
1. Receives structured input (candidate profile, job description, etc.)
2. Returns structured output (JSON dict)
3. Works standalone (direct call) OR as part of agent orchestration

---

## Nightly Worker Flow

```
EventBridge Scheduler (07:30 UTC / 11:30 PM PST)
  │
  ▼
ECS Fargate Task: NightlyJobWorker.run()
  │
  ├─ Load all active users
  │
  └─ For each user:
      │
      ├─ Load primary resume + candidate_profile
      ├─ Load active job_search_criteria
      │
      └─ For each criteria:
          │
          ├─ Search jobs via source adapters
          ├─ Deduplicate (SHA-256 hash of job_url + user_id)
          │
          └─ For each new job:
              │
              ├─ CareerPilotAgent.process_job()
              │   ├─ analyze_job_description
              │   ├─ calculate_match_score
              │   │
              │   ├─ If score >= 70:
              │   │   ├─ optimize_resume
              │   │   ├─ generate_cover_letter
              │   │   └─ Upload DOCX/PDF to S3
              │   │
              │   └─ parse_salary
              │
              ├─ Save Job record (score, hash, status)
              ├─ Save OptimizedResume, CoverLetter, SalaryInsight
              │
              └─ If score >= 80: add to alert list
      │
      ├─ Send email alert (if high-match jobs found)
      └─ Save JobRunLog (status, counts, timing)
```

### Scoring Thresholds

| Threshold | Action |
|-----------|--------|
| Score < 60 | Discard |
| Score 60-69 | Save job record only |
| Score 70-79 | Generate resume + cover letter |
| Score >= 80 | Generate docs + send email alert |

---

## AWS Integration (Profile-Based Auth)

All AWS services use `boto3.Session(profile_name=...)` — no access keys in code or env.

```python
# core/aws.py
def get_aws_client(service: str):
    session = boto3.Session(profile_name=settings.AWS_PROFILE, region_name=settings.AWS_REGION)
    return session.client(service)
```

Services using AWS:
- **S3Service** → Document storage (resumes, optimized docs)
- **NotificationService** → SES email alerts
- **BedrockClient** → Claude model invocations
- **CareerPilotAgent** → Strands SDK (uses Bedrock internally)

---

## Database Schema Relationships

```
users
  ├── 1:N → resumes
  ├── 1:N → job_search_criteria
  ├── 1:N → jobs
  │           ├── 1:1 → optimized_resumes
  │           ├── 1:1 → cover_letters
  │           └── 1:1 → salary_insights
  └── 1:N → job_run_logs
```

---

## Request Lifecycle

```
HTTP Request
  │
  ▼
FastAPI Router (route matching)
  │
  ▼
Dependencies (JWT auth → user_id, DB session)
  │
  ▼
Route Handler (thin — delegates to service)
  │
  ▼
Service Class (business logic, validation)
  │
  ├─▶ SQLAlchemy Model (DB operations)
  ├─▶ S3Service (file operations)
  ├─▶ BedrockClient / Agent (AI operations)
  └─▶ NotificationService (email)
  │
  ▼
Pydantic Schema (response serialization)
  │
  ▼
HTTP Response
```

---

## Deployment Architecture

```
AWS VPC
├── Public Subnets
│   └── Application Load Balancer (HTTP/HTTPS)
│
└── Private Subnets
    ├── ECS Fargate Service: careerpilot-api (2 tasks, behind ALB)
    ├── ECS Fargate Task: careerpilot-worker (scheduled by EventBridge)
    ├── RDS PostgreSQL 15 (encrypted, multi-AZ in prod)
    ├── ElastiCache Redis 7 (encrypted in-transit + at-rest)
    └── NAT Gateway (outbound for external job APIs)

Supporting Services:
├── S3 (private, versioned, KMS-encrypted)
├── Secrets Manager (app secrets)
├── EventBridge Scheduler (nightly trigger)
├── SES (email alerts)
├── CloudWatch (logs, metrics, alarms)
└── IAM (least-privilege roles per service)
```

---

## Security Measures

- **Auth**: JWT (HS256) with short-lived access tokens (30min) + refresh tokens (7 days)
- **Passwords**: bcrypt hashing
- **AWS**: Profile-based auth (no keys in code), least-privilege IAM
- **Storage**: Private S3 buckets, pre-signed URLs for downloads, KMS encryption
- **Database**: Encrypted at rest, private subnet only
- **Secrets**: AWS Secrets Manager (not env files in production)
- **Validation**: Phone E.164 format, email validation, input sanitization via Pydantic
- **AI Safety**: Validation tool prevents hallucinated experience in resumes
