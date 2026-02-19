# 🔥 Climate Intelligence & Heatwave Emergency Response Platform

AI-powered platform for heatwave prediction, vulnerability assessment, and emergency response.

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.9+**
- **Node.js 18+** (with npm)

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Train the ML model (auto-trains on first run too)
python model.py

# Start the API server
python main.py
```

Backend runs at: **http://localhost:8000**
API docs at: **http://localhost:8000/docs**

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 📁 Project Structure

```
backend/
  main.py                 # FastAPI app with all endpoints
  database.py             # SQLite + city data
  model.py                # XGBoost heatwave classifier
  vulnerability.py        # Social vulnerability scoring
  indoor_simulator.py     # Indoor heat stress calculator
  explainability.py       # SHAP feature importance
  geo_risk_engine.py      # Geospatial heat zones
  hospital_locator.py     # Hospital data per city
  resource_optimizer.py   # Resource allocation engine
  economic_model.py       # Economic impact estimator
  resilience_score.py     # Climate resilience calculator
  citizen_feedback.py     # Citizen report storage
  memory_engine.py        # Historical heatwave memory
  alert_service.py        # Emergency alert system
  chatbot_service.py      # Multilingual chatbot
  requirements.txt

frontend/
  src/
    App.jsx               # Main dashboard layout
    api.js                # Axios API client
    store.js              # Zustand state management
    components/
      CitySelector.jsx    # City dropdown
      RiskGauge.jsx       # Animated risk gauge
      VulnerabilityCard.jsx
      ResilienceScoreCard.jsx
      HeatMap.jsx         # Leaflet map with layers
      HospitalLayer.jsx   # Hospital cards
      SHAPPanel.jsx       # AI explainability chart
      EconomicImpact.jsx  # Economic impact charts
      MemoryComparison.jsx# Historical heatwave data
      IndoorSimulator.jsx # Indoor heat calculator
      ResourceSimulator.jsx
      CitizenFeedbackForm.jsx
      AlertBanner.jsx     # Emergency alert banner
      ChatBot.jsx         # Multilingual chatbot
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cities` | List all cities |
| GET | `/dashboard/{city}` | Full dashboard data |
| GET | `/predict/{city}` | Heatwave prediction |
| POST | `/predict` | Custom prediction |
| GET | `/impact-risk/{city}` | Impact risk score |
| GET | `/vulnerability/{city}` | Vulnerability breakdown |
| POST | `/indoor-simulate` | Indoor heat simulation |
| GET | `/geo-risk/{city}` | Heat zones for map |
| GET | `/hospitals/{city}` | Hospital data |
| GET | `/explain/{city}` | SHAP explainability |
| POST | `/optimize-resources` | Resource allocation |
| GET | `/economic-impact/{city}` | Economic impact |
| GET | `/memory/{city}` | Historical heatwaves |
| GET | `/resilience/{city}` | Resilience score |
| POST | `/citizen-report` | Submit citizen report |
| POST | `/trigger-alert/{city}` | Trigger emergency alert |
| POST | `/chat` | Multilingual chatbot |

---

## 🧪 Example API Calls

```bash
# Get dashboard for Chennai
curl http://localhost:8000/dashboard/Chennai

# Predict heatwave
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"temperature_anomaly": 5.5, "humidity_index": 72, "urban_heat_index": 3.2, "historical_heat_flag": 1}'

# Indoor simulation
curl -X POST http://localhost:8000/indoor-simulate \
  -H "Content-Type: application/json" \
  -d '{"outdoor_temp": 44, "urban_heat_island": 3.5, "building_type": "metal_sheet", "ventilation_level": "none", "occupancy_density": 2.0}'

# Resource optimization
curl -X POST http://localhost:8000/optimize-resources \
  -H "Content-Type: application/json" \
  -d '{"city": "Delhi", "cooling_centers_available": 15, "water_tankers": 30, "medical_teams": 12}'

# Citizen report
curl -X POST http://localhost:8000/citizen-report \
  -H "Content-Type: application/json" \
  -d '{"city": "Mumbai", "report_type": "heat_distress", "severity": 4, "description": "Severe heat in Dharavi area"}'

# Chatbot (English)
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is the heatwave risk?", "city": "Chennai", "risk_level": "HIGH"}'

# Chatbot (Tamil)
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "வெப்ப அலை ஆபத்து என்ன?", "city": "Chennai"}'

# Trigger alert
curl -X POST http://localhost:8000/trigger-alert/Delhi
```

---

## 🏙 Supported Cities
- **Chennai** – High humidity coastal heat
- **Delhi** – Extreme dry heat
- **Mumbai** – Urban heat island + humidity

---

## 🛠 Tech Stack
**Backend:** Python, FastAPI, XGBoost, SHAP, SQLite, Pandas, NumPy
**Frontend:** React (Vite), Tailwind CSS, Recharts, Framer Motion, Leaflet, Zustand, Axios
