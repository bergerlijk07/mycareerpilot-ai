from strands.tools import tool


@tool
def analyze_job_description(job_description: str) -> dict:
    """Analyzes a job description to extract structured requirements.

    Args:
        job_description: Full job description text

    Returns:
        required_skills, preferred_skills, seniority_level, responsibilities, ats_keywords, domain
    """
    return {
        "status": "tool_invoked",
        "note": "LLM will analyze and extract structured job requirements",
    }
