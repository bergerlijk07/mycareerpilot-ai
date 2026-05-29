import json
import re
from app.core.aws import get_aws_client
from app.core.config import settings


class BedrockClient:
    def __init__(self):
        self.client = get_aws_client("bedrock-runtime")
        self.model_id = settings.BEDROCK_MODEL_ID

    async def invoke(self, system_prompt: str, user_prompt: str, max_tokens: int = 4096) -> dict:
        response = self.client.invoke_model(
            modelId=self.model_id,
            body=json.dumps({
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": max_tokens,
                "system": system_prompt,
                "messages": [{"role": "user", "content": user_prompt}],
            }),
        )
        result = json.loads(response["body"].read())
        text = result["content"][0]["text"]
        return self._extract_json(text)

    async def invoke_raw(self, system_prompt: str, user_prompt: str, max_tokens: int = 4096) -> str:
        response = self.client.invoke_model(
            modelId=self.model_id,
            body=json.dumps({
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": max_tokens,
                "system": system_prompt,
                "messages": [{"role": "user", "content": user_prompt}],
            }),
        )
        result = json.loads(response["body"].read())
        return result["content"][0]["text"]

    @staticmethod
    def _extract_json(text: str) -> dict:
        """Extract JSON from response that may contain markdown fencing or preamble."""
        # Try direct parse first
        text = text.strip()
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            pass
        # Try extracting from ```json ... ``` blocks
        match = re.search(r'```(?:json)?\s*\n?(.*?)\n?```', text, re.DOTALL)
        if match:
            return json.loads(match.group(1).strip())
        # Try finding first { to last }
        start = text.find('{')
        end = text.rfind('}')
        if start != -1 and end != -1:
            return json.loads(text[start:end + 1])
        raise ValueError(f"Could not extract JSON from response: {text[:200]}")
