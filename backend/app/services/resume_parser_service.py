from app.ai.bedrock_client import BedrockClient

PARSE_RESUME_PROMPT = """You are a resume parser. Extract ALL structured data from the resume text below.
Return ONLY valid JSON with these fields:
{
  "name": "full name",
  "title": "most recent job title or professional title",
  "email": "email or null",
  "phone": "phone or null",
  "location": "city, state/province, country",
  "summary": "professional summary if present, otherwise generate a 2-sentence summary from the resume",
  "skills": ["list of ALL technical and soft skills mentioned"],
  "experience": [
    {
      "title": "job title",
      "company": "company name",
      "city": "city",
      "province": "state/province",
      "duration": "Month Year - Month Year",
      "start_month": "Mon",
      "start_year": "YYYY",
      "end_month": "Mon or null if current",
      "end_year": "YYYY or null if current",
      "current": true/false,
      "bullets": ["achievement/responsibility bullet points"]
    }
  ],
  "education": [
    {
      "degree": "degree name",
      "school": "institution name",
      "city": "city",
      "year": "graduation year"
    }
  ],
  "certifications": ["list of certifications"],
  "languages": ["list of languages"],
  "websites": ["list of URLs - linkedin, github, portfolio, etc."],
  "industries": ["list of industries worked in"],
  "experience_years": number
}
Extract EVERYTHING. Be thorough with experience bullets. Preserve all details."""


class ResumeParserService:
    def __init__(self):
        self.bedrock = BedrockClient()

    async def parse(self, resume_text: str) -> dict:
        return await self.bedrock.invoke(
            system_prompt=PARSE_RESUME_PROMPT,
            user_prompt=f"Resume text:\n\n{resume_text}",
            max_tokens=8192,
        )
