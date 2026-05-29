from strands import Agent
from strands.models.bedrock import BedrockModel
from app.core.config import settings
from app.ai.tools.resume_optimizer import optimize_resume
from app.ai.tools.cover_letter_generator import generate_cover_letter
from app.ai.tools.match_scorer import calculate_match_score
from app.ai.tools.salary_parser import parse_salary
from app.ai.tools.job_analyzer import analyze_job_description


SYSTEM_PROMPT = """You are MyCareerPilot AI, an expert career assistant. You help candidates by:
1. Analyzing job descriptions to extract requirements
2. Scoring job-candidate match quality
3. Optimizing resumes for ATS and relevance
4. Generating tailored cover letters
5. Parsing salary information

Rules:
- NEVER invent experience, companies, titles, dates, or skills not in the candidate profile
- Use job keywords only when truthfully supported by candidate history
- Be concise and professional
- Return structured JSON when requested
"""


class MyCareerPilotAgent:
    def __init__(self):
        self.model = BedrockModel(model_id=settings.BEDROCK_MODEL_ID, region_name=settings.AWS_REGION)
        self.agent = Agent(
            model=self.model,
            system_prompt=SYSTEM_PROMPT,
            tools=[optimize_resume, generate_cover_letter, calculate_match_score, parse_salary, analyze_job_description],
        )

    async def process_job(self, candidate_profile: dict, job_description: str, job_id: int) -> dict:
        prompt = f"""Process this job for the candidate:

Job ID: {job_id}
Job Description: {job_description}

Candidate Profile: {candidate_profile}

Steps:
1. Analyze the job description
2. Calculate match score
3. If score >= 70, optimize the resume
4. If score >= 70, generate a cover letter
5. Parse salary information
Return all results as structured JSON."""

        result = self.agent(prompt)
        return result

    async def optimize_single_resume(self, candidate_profile: dict, job_description: str) -> dict:
        prompt = f"""Optimize this resume for the job:
Job: {job_description}
Profile: {candidate_profile}
Use the optimize_resume tool."""
        return self.agent(prompt)

    async def generate_single_cover_letter(self, candidate_profile: dict, job_description: str, company: str) -> dict:
        prompt = f"""Generate a cover letter for:
Company: {company}
Job: {job_description}
Profile: {candidate_profile}
Use the generate_cover_letter tool."""
        return self.agent(prompt)
