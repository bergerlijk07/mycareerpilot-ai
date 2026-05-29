from strands.tools import tool


@tool
def optimize_resume(candidate_profile: dict, job_description: str) -> dict:
    """Generates an ATS-optimized resume tailored to the job description.
    Does NOT invent experience. Only reorders and rewrites existing content for relevance.

    Args:
        candidate_profile: Structured candidate profile from master resume
        job_description: Full job description text

    Returns:
        Optimized resume JSON with headline, summary, skills, experience, ats_keywords_used, missing_keywords
    """
    return {
        "status": "tool_invoked",
        "note": "LLM will generate optimized resume content based on profile and job description",
    }
