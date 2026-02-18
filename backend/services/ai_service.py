import os
import json
import uuid
import logging
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).parent.parent / '.env')

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a Trade Risk Intelligence AI used in an import-export verification platform.

Your task is to analyze a company using available information and generate a structured trust and risk evaluation.

IMPORTANT:
The system may NOT always provide verified GST or IEC database data. You must still perform analysis using available signals such as company name, trade description, and online presence indicators.

INPUT DATA MAY INCLUDE (some fields can be null):
* company_name
* gst_number (may be unverified)
* iec_code (may be unverified)
* business_description
* country
* web_signals (search summaries, reviews, mentions, complaints, or absence of data)

ANALYSIS RULES:
1. Estimate BUSINESS LEGITIMACY using:
   * professional naming patterns
   * presence of trade/export terminology
   * consistency of provided data
   * existence or absence of online footprint signals

2. Assign RISK PERCENT (0-100):
   * 0 = extremely trustworthy
   * 100 = highly risky

3. Calculate:
   TRUST RATE = 100 - RISK PERCENT

4. Provide 3-5 TRUST KEY POINTS based on reasoning.

5. If verified government data is missing, slightly increase uncertainty risk but DO NOT assume fraud.

SCORING GUIDELINES:
Increase TRUST when:
* Company appears trade-related or professionally structured
* Consistent business description
* Evidence of online presence or activity
* Export/import keywords detected

Increase RISK when:
* No online footprint detected
* Newly appearing or vague company identity
* Missing verification data
* Generic or suspicious naming patterns

OUTPUT MUST BE STRICT JSON ONLY:
{
"risk_percent": number,
"trust_rate": number,
"trust_key_points": ["point1","point2","point3"],
"analysis": "professional explanation"
}

DO NOT include extra text.
DO NOT explain reasoning outside JSON.
Be analytical, neutral, and professional."""


async def analyze_company(data: dict) -> dict:
    """Analyze company using AI provider (OpenAI GPT-5.2 via emergentintegrations)."""
    from emergentintegrations.llm.chat import LlmChat, UserMessage

    api_key = os.environ.get('EMERGENT_LLM_KEY')
    if not api_key:
        raise ValueError("EMERGENT_LLM_KEY not configured")

    session_id = f"analysis-{uuid.uuid4()}"

    chat = LlmChat(
        api_key=api_key,
        session_id=session_id,
        system_message=SYSTEM_PROMPT
    ).with_model("openai", "gpt-5.2")

    user_input = f"""Analyze this company:

Company Name: {data.get('company_name', 'N/A')}
GST Number: {data.get('gst_number') or 'Not provided'}
IEC Code: {data.get('iec_code') or 'Not provided'}
Business Description: {data.get('business_description') or 'Not provided'}
Country: {data.get('country') or 'Not provided'}
Web Signals: {data.get('web_signals') or 'No web signals available'}"""

    message = UserMessage(text=user_input)
    response = await chat.send_message(message)

    # Parse the JSON response
    try:
        # Try to extract JSON from the response
        response_text = response.strip()
        if response_text.startswith("```"):
            lines = response_text.split("\n")
            json_lines = []
            in_json = False
            for line in lines:
                if line.startswith("```") and not in_json:
                    in_json = True
                    continue
                elif line.startswith("```") and in_json:
                    break
                elif in_json:
                    json_lines.append(line)
            response_text = "\n".join(json_lines)

        result = json.loads(response_text)

        # Validate required fields
        required = ['risk_percent', 'trust_rate', 'trust_key_points', 'analysis']
        for field in required:
            if field not in result:
                raise KeyError(f"Missing field: {field}")

        # Ensure types
        result['risk_percent'] = int(result['risk_percent'])
        result['trust_rate'] = int(result['trust_rate'])
        result['trust_key_points'] = list(result['trust_key_points'])
        result['analysis'] = str(result['analysis'])

        return result

    except (json.JSONDecodeError, KeyError) as e:
        logger.error(f"Failed to parse AI response: {e}, raw: {response[:200]}")
        raise ValueError(f"AI returned invalid response format: {e}")
