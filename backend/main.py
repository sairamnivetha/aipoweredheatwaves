"""
Climate Intelligence & Heatwave Emergency Response Platform
Main FastAPI Application – all endpoints.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import uvicorn

from database import init_db, CITY_DATA
from model import load_model, predict_heatwave
from vulnerability import compute_vulnerability, compute_impact_risk
from indoor_simulator import simulate_indoor
from explainability import explain_prediction
from geo_risk_engine import get_geo_risk
from hospital_locator import get_hospitals
from resource_optimizer import optimize_resources
from economic_model import estimate_economic_impact
from resilience_score import compute_resilience
from citizen_feedback import store_citizen_report, get_citizen_reports
from memory_engine import get_memory
from alert_service import trigger_alert
from chatbot_service import chat

# ─── App ──────────────────────────────────────────────────
app = FastAPI(
    title="Climate Intelligence Platform",
    description="AI-powered Heatwave Emergency Response System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model reference
ml_model = None


@app.on_event("startup")
async def startup():
    global ml_model
    await init_db()
    ml_model = load_model()
    print("[Startup] Database initialized, ML model loaded.")


# ─── Pydantic Schemas ────────────────────────────────────

class PredictRequest(BaseModel):
    temperature_anomaly: float = Field(..., ge=-5, le=15)
    humidity_index: float = Field(..., ge=0, le=100)
    urban_heat_index: float = Field(..., ge=0, le=10)
    historical_heat_flag: int = Field(..., ge=0, le=1)


class IndoorSimRequest(BaseModel):
    outdoor_temp: float
    urban_heat_island: float = 3.0
    building_type: str = "concrete"
    ventilation_level: str = "fan"
    occupancy_density: float = 1.0


class ResourceRequest(BaseModel):
    city: str
    cooling_centers_available: int = 10
    water_tankers: int = 20
    medical_teams: int = 8
    impact_risk_score: float = 50.0


class CitizenReportRequest(BaseModel):
    city: str
    report_type: str
    severity: int = Field(3, ge=1, le=5)
    description: Optional[str] = ""


class ChatRequest(BaseModel):
    message: str
    city: str = "Chennai"
    risk_level: str = "MODERATE"


# ─── Endpoints ────────────────────────────────────────────

@app.get("/")
async def root():
    return {"message": "Climate Intelligence Platform API", "version": "1.0.0"}


@app.get("/cities")
async def list_cities():
    cities = []
    for name, data in CITY_DATA.items():
        cities.append({
            "name": name,
            "lat": data["lat"],
            "lon": data["lon"],
            "temperature": data["temperature"],
            "humidity": data["humidity"],
        })
    return {"cities": cities}


@app.get("/city/{city}")
async def get_city_data(city: str):
    data = CITY_DATA.get(city)
    if not data:
        raise HTTPException(404, "City not found")
    return {"city": city, **data}


# ── ML Prediction ──
@app.post("/predict")
async def predict(req: PredictRequest):
    features = req.dict()
    result = predict_heatwave(ml_model, features)
    return result


@app.get("/predict/{city}")
async def predict_city(city: str):
    """Auto-predict using city's current conditions."""
    data = CITY_DATA.get(city)
    if not data:
        raise HTTPException(404, "City not found")

    features = {
        "temperature_anomaly": max(0, data["temperature"] - 38),
        "humidity_index": data["humidity"],
        "urban_heat_index": data["urban_heat_island"],
        "historical_heat_flag": 1,
    }
    result = predict_heatwave(ml_model, features)
    result["city"] = city
    return result


# ── Vulnerability & Impact Risk ──
@app.get("/vulnerability/{city}")
async def vulnerability(city: str):
    result = compute_vulnerability(city)
    if "error" in result:
        raise HTTPException(404, result["error"])
    return result


@app.get("/impact-risk/{city}")
async def impact_risk(city: str):
    data = CITY_DATA.get(city)
    if not data:
        raise HTTPException(404, "City not found")

    features = {
        "temperature_anomaly": max(0, data["temperature"] - 38),
        "humidity_index": data["humidity"],
        "urban_heat_index": data["urban_heat_island"],
        "historical_heat_flag": 1,
    }
    pred = predict_heatwave(ml_model, features)
    result = compute_impact_risk(city, pred["climate_risk_probability"])
    result["prediction"] = pred
    return result


# ── Indoor Simulator ──
@app.post("/indoor-simulate")
async def indoor_simulate(req: IndoorSimRequest):
    return simulate_indoor(
        outdoor_temp=req.outdoor_temp,
        urban_heat_island=req.urban_heat_island,
        building_type=req.building_type,
        ventilation_level=req.ventilation_level,
        occupancy_density=req.occupancy_density,
    )


# ── Geospatial ──
@app.get("/geo-risk/{city}")
async def geo_risk(city: str):
    result = get_geo_risk(city)
    if "error" in result:
        raise HTTPException(404, result["error"])
    return result


# ── Hospitals ──
@app.get("/hospitals/{city}")
async def hospitals(city: str):
    result = get_hospitals(city)
    if "error" in result:
        raise HTTPException(404, result["error"])
    return result


# ── Explainability ──
@app.get("/explain/{city}")
async def explain(city: str):
    data = CITY_DATA.get(city)
    if not data:
        raise HTTPException(404, "City not found")

    features = {
        "temperature_anomaly": max(0, data["temperature"] - 38),
        "humidity_index": data["humidity"],
        "urban_heat_index": data["urban_heat_island"],
        "historical_heat_flag": 1,
    }
    result = explain_prediction(features)
    result["city"] = city
    return result


# ── Resource Optimization ──
@app.post("/optimize-resources")
async def opt_resources(req: ResourceRequest):
    result = optimize_resources(
        city=req.city,
        cooling_centers_available=req.cooling_centers_available,
        water_tankers=req.water_tankers,
        medical_teams=req.medical_teams,
        impact_risk_score=req.impact_risk_score,
    )
    if "error" in result:
        raise HTTPException(404, result["error"])
    return result


# ── Economic Impact ──
@app.get("/economic-impact/{city}")
async def economic_impact(city: str):
    data = CITY_DATA.get(city)
    if not data:
        raise HTTPException(404, "City not found")

    features = {
        "temperature_anomaly": max(0, data["temperature"] - 38),
        "humidity_index": data["humidity"],
        "urban_heat_index": data["urban_heat_island"],
        "historical_heat_flag": 1,
    }
    pred = predict_heatwave(ml_model, features)
    return estimate_economic_impact(city, pred["climate_risk_probability"])


# ── Heatwave Memory ──
@app.get("/memory/{city}")
async def memory(city: str):
    return await get_memory(city)


# ── Citizen Feedback ──
@app.post("/citizen-report")
async def citizen_report(req: CitizenReportRequest):
    return await store_citizen_report(req.city, req.report_type, req.severity, req.description)


@app.get("/citizen-reports/{city}")
async def citizen_reports(city: str):
    return await get_citizen_reports(city)


# ── Resilience Score ──
@app.get("/resilience/{city}")
async def resilience(city: str):
    result = compute_resilience(city)
    if "error" in result:
        raise HTTPException(404, result["error"])
    return result


# ── Alert System ──
@app.post("/trigger-alert/{city}")
async def trigger_city_alert(city: str):
    data = CITY_DATA.get(city)
    if not data:
        raise HTTPException(404, "City not found")

    features = {
        "temperature_anomaly": max(0, data["temperature"] - 38),
        "humidity_index": data["humidity"],
        "urban_heat_index": data["urban_heat_island"],
        "historical_heat_flag": 1,
    }
    pred = predict_heatwave(ml_model, features)
    impact = compute_impact_risk(city, pred["climate_risk_probability"])
    return await trigger_alert(city, impact)


# ── Chatbot ──
@app.post("/chat")
async def chatbot(req: ChatRequest):
    return chat(req.message, req.city, req.risk_level)


# ── Dashboard Summary ──
@app.get("/dashboard/{city}")
async def dashboard(city: str):
    """Single endpoint returning all key data for the frontend dashboard."""
    data = CITY_DATA.get(city)
    if not data:
        raise HTTPException(404, "City not found")

    features = {
        "temperature_anomaly": max(0, data["temperature"] - 38),
        "humidity_index": data["humidity"],
        "urban_heat_index": data["urban_heat_island"],
        "historical_heat_flag": 1,
    }
    pred = predict_heatwave(ml_model, features)
    impact = compute_impact_risk(city, pred["climate_risk_probability"])
    vuln = compute_vulnerability(city)
    resilience_data = compute_resilience(city)
    geo = get_geo_risk(city)
    hosp = get_hospitals(city)
    econ = estimate_economic_impact(city, pred["climate_risk_probability"])
    mem = await get_memory(city)

    return {
        "city": city,
        "prediction": pred,
        "impact_risk": impact,
        "vulnerability": vuln,
        "resilience": resilience_data,
        "geo_risk": geo,
        "hospitals": hosp,
        "economic_impact": econ,
        "memory": mem,
    }


# ─── Run ──────────────────────────────────────────────────
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
