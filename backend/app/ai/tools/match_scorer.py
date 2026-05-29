from strands.tools import tool


@tool
def calculate_match_score(candidate_profile: dict, job_requirements: dict) -> dict:
    """Calculates a match score between candidate profile and job requirements.

    Args:
        candidate_profile: Structured candidate profile with skills, experience, education
        job_requirements: Extracted job requirements including skills, seniority, domain

    Returns:
        Score (0-100), matched_skills, missing_skills, and explanation
    """
    return {
        "status": "tool_invoked",
        "note": "LLM will calculate and return match score with reasoning",
    }
