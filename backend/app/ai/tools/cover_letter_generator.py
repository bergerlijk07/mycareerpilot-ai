from strands.tools import tool


@tool
def generate_cover_letter(candidate_profile: dict, job_description: str, company_name: str) -> dict:
    """Generates a tailored cover letter for a specific job and company.

    Args:
        candidate_profile: Structured candidate profile from master resume
        job_description: Full job description text
        company_name: Target company name

    Returns:
        Cover letter JSON with opening, body paragraphs, and closing
    """
    return {
        "status": "tool_invoked",
        "note": "LLM will generate cover letter content",
    }
