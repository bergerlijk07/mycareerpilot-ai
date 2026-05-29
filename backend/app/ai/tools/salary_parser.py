from strands.tools import tool


@tool
def parse_salary(job_description: str) -> dict:
    """Parses salary information from a job description.

    Args:
        job_description: Full job description text

    Returns:
        salary_min, salary_max, currency, pay_period, confidence, notes
    """
    return {
        "status": "tool_invoked",
        "note": "LLM will extract and normalize salary data from job text",
    }
