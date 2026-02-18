from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# --- Models ---

class AnalysisRequest(BaseModel):
    company_name: str
    gst_number: Optional[str] = None
    iec_code: Optional[str] = None
    business_description: Optional[str] = None
    country: Optional[str] = None
    web_signals: Optional[str] = None


class AnalysisResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_name: str
    gst_number: Optional[str] = None
    iec_code: Optional[str] = None
    business_description: Optional[str] = None
    country: Optional[str] = None
    web_signals: Optional[str] = None
    risk_percent: int
    trust_rate: int
    trust_key_points: List[str]
    analysis: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class AnalysisListItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    company_name: str
    country: Optional[str] = None
    risk_percent: int
    trust_rate: int
    created_at: str


# --- Routes ---

@api_router.get("/")
async def root():
    return {"message": "Trade Risk Intelligence API"}


@api_router.post("/analyze", response_model=AnalysisResult)
async def analyze_company(request: AnalysisRequest):
    """Run AI analysis on a company and store the result."""
    from services.ai_service import analyze_company as ai_analyze

    try:
        ai_result = await ai_analyze(request.model_dump())
    except ValueError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        logger.error(f"AI analysis failed: {e}")
        raise HTTPException(status_code=500, detail="Analysis service unavailable")

    analysis = AnalysisResult(
        company_name=request.company_name,
        gst_number=request.gst_number,
        iec_code=request.iec_code,
        business_description=request.business_description,
        country=request.country,
        web_signals=request.web_signals,
        risk_percent=ai_result['risk_percent'],
        trust_rate=ai_result['trust_rate'],
        trust_key_points=ai_result['trust_key_points'],
        analysis=ai_result['analysis'],
    )

    doc = analysis.model_dump()
    await db.analyses.insert_one(doc)

    return analysis


@api_router.get("/analyses", response_model=List[AnalysisListItem])
async def get_analyses():
    """Get all past analyses sorted by date descending."""
    analyses = await db.analyses.find(
        {},
        {"_id": 0, "id": 1, "company_name": 1, "country": 1, "risk_percent": 1, "trust_rate": 1, "created_at": 1}
    ).sort("created_at", -1).to_list(500)
    return analyses


@api_router.get("/analyses/{analysis_id}", response_model=AnalysisResult)
async def get_analysis(analysis_id: str):
    """Get a single analysis by ID."""
    doc = await db.analyses.find_one({"id": analysis_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return doc


@api_router.delete("/analyses/{analysis_id}")
async def delete_analysis(analysis_id: str):
    """Delete an analysis by ID."""
    result = await db.analyses.delete_one({"id": analysis_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return {"message": "Analysis deleted"}


# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
