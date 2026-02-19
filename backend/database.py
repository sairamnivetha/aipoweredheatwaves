"""
Database layer – SQLite via aiosqlite for async FastAPI usage.
Creates all tables on startup and exposes helper functions.
"""

import aiosqlite
import os
import json
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "climate.db")


async def get_db():
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    return db


async def init_db():
    db = await get_db()
    await db.executescript("""
    CREATE TABLE IF NOT EXISTS citizen_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        city TEXT NOT NULL,
        report_type TEXT NOT NULL,
        severity INTEGER NOT NULL DEFAULT 3,
        description TEXT,
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        alert_id TEXT NOT NULL UNIQUE,
        city TEXT NOT NULL,
        risk_level TEXT NOT NULL,
        affected_zones TEXT,
        nearest_hospitals TEXT,
        message TEXT,
        status TEXT DEFAULT 'sent',
        created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS heatwave_memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        city TEXT NOT NULL,
        year INTEGER NOT NULL,
        severity TEXT NOT NULL,
        max_temp REAL,
        duration_days INTEGER,
        actions_taken TEXT,
        outcome TEXT,
        casualties INTEGER DEFAULT 0,
        economic_loss_cr REAL DEFAULT 0
    );
    """)
    await _seed_heatwave_memory(db)
    await db.commit()
    await db.close()


async def _seed_heatwave_memory(db):
    cursor = await db.execute("SELECT COUNT(*) FROM heatwave_memory")
    row = await cursor.fetchone()
    if row[0] > 0:
        return

    records = [
        ("Chennai", 2023, "Severe", 45.2, 8, "Opened 50 cooling centers, distributed 10k water packets",
         "200 hospitalizations, 12 fatalities", 12, 320),
        ("Chennai", 2019, "Moderate", 42.1, 5, "Public advisories issued, school closures",
         "80 hospitalizations, 3 fatalities", 3, 150),
        ("Chennai", 2016, "Extreme", 47.0, 12, "Emergency declared, army deployed",
         "500 hospitalizations, 45 fatalities", 45, 800),
        ("Delhi", 2024, "Severe", 48.5, 10, "Red alert issued, water tankers deployed",
         "350 hospitalizations, 25 fatalities", 25, 550),
        ("Delhi", 2022, "Extreme", 49.2, 14, "Schools and offices closed, night shelters opened",
         "600 hospitalizations, 60 fatalities", 60, 1200),
        ("Delhi", 2019, "Moderate", 44.8, 6, "Advisory issued, hospital readiness increased",
         "120 hospitalizations, 8 fatalities", 8, 200),
        ("Mumbai", 2023, "Moderate", 40.5, 4, "Humidity advisories, extra ambulances",
         "100 hospitalizations, 5 fatalities", 5, 180),
        ("Mumbai", 2020, "Severe", 42.0, 7, "Beach closures, water distribution camps",
         "180 hospitalizations, 10 fatalities", 10, 350),
        ("Mumbai", 2017, "Moderate", 39.8, 3, "Public awareness campaign",
         "60 hospitalizations, 2 fatalities", 2, 90),
    ]
    await db.executemany(
        """INSERT INTO heatwave_memory
           (city, year, severity, max_temp, duration_days, actions_taken, outcome, casualties, economic_loss_cr)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        records,
    )


# ──────────────────────── City Data ────────────────────────

CITY_DATA = {
    "Chennai": {
        "lat": 13.0827,
        "lon": 80.2707,
        "temperature": 43.5,
        "humidity": 72,
        "population_density": 26553,
        "elderly_pct": 9.8,
        "slum_density_index": 0.42,
        "tree_cover_index": 0.18,
        "hospitals_per_10k": 1.8,
        "urban_heat_island": 3.2,
        "infrastructure_index": 0.55,
        "response_speed_index": 0.60,
        "hospitals": [
            {"name": "Government General Hospital", "lat": 13.0604, "lon": 80.2788, "beds": 2200,
             "heat_readiness": 82},
            {"name": "Rajiv Gandhi GH", "lat": 13.0500, "lon": 80.2110, "beds": 1500, "heat_readiness": 75},
            {"name": "Apollo Hospital Greams", "lat": 13.0615, "lon": 80.2502, "beds": 700, "heat_readiness": 92},
            {"name": "SRMC Hospital", "lat": 12.9863, "lon": 80.2278, "beds": 800, "heat_readiness": 78},
            {"name": "Stanley Medical College", "lat": 13.1110, "lon": 80.2870, "beds": 1600, "heat_readiness": 70},
        ],
        "cooling_centers": [
            {"name": "Marina Beach Shelter", "lat": 13.0500, "lon": 80.2824},
            {"name": "T. Nagar Community Hall", "lat": 13.0418, "lon": 80.2341},
            {"name": "Anna Nagar Library", "lat": 13.0860, "lon": 80.2101},
            {"name": "Mylapore Temple Complex", "lat": 13.0339, "lon": 80.2695},
        ],
        "heat_zones": [
            {"name": "T. Nagar Commercial", "lat": 13.0418, "lon": 80.2341, "intensity": 0.9},
            {"name": "Parrys Corner", "lat": 13.0907, "lon": 80.2881, "intensity": 0.85},
            {"name": "Kodambakkam", "lat": 13.0524, "lon": 80.2254, "intensity": 0.75},
            {"name": "Tondiarpet", "lat": 13.1250, "lon": 80.2880, "intensity": 0.80},
            {"name": "Guindy Industrial", "lat": 13.0067, "lon": 80.2206, "intensity": 0.70},
        ],
    },
    "Delhi": {
        "lat": 28.6139,
        "lon": 77.2090,
        "temperature": 47.2,
        "humidity": 35,
        "population_density": 11312,
        "elderly_pct": 8.5,
        "slum_density_index": 0.38,
        "tree_cover_index": 0.12,
        "hospitals_per_10k": 2.5,
        "urban_heat_island": 4.5,
        "infrastructure_index": 0.62,
        "response_speed_index": 0.55,
        "hospitals": [
            {"name": "AIIMS Delhi", "lat": 28.5672, "lon": 77.2100, "beds": 2500, "heat_readiness": 95},
            {"name": "Safdarjung Hospital", "lat": 28.5687, "lon": 77.2068, "beds": 1800, "heat_readiness": 85},
            {"name": "GTB Hospital", "lat": 28.6862, "lon": 77.3105, "beds": 1500, "heat_readiness": 72},
            {"name": "Ram Manohar Lohia", "lat": 28.6264, "lon": 77.2040, "beds": 1200, "heat_readiness": 80},
            {"name": "Max Saket", "lat": 28.5274, "lon": 77.2150, "beds": 500, "heat_readiness": 93},
        ],
        "cooling_centers": [
            {"name": "India Gate Shelter", "lat": 28.6129, "lon": 77.2295},
            {"name": "Connaught Place Hub", "lat": 28.6315, "lon": 77.2167},
            {"name": "Lajpat Nagar Center", "lat": 28.5699, "lon": 77.2433},
            {"name": "Dwarka Community Hall", "lat": 28.5921, "lon": 77.0460},
        ],
        "heat_zones": [
            {"name": "Old Delhi Core", "lat": 28.6562, "lon": 77.2410, "intensity": 0.95},
            {"name": "Karol Bagh", "lat": 28.6514, "lon": 77.1907, "intensity": 0.88},
            {"name": "Connaught Place", "lat": 28.6315, "lon": 77.2167, "intensity": 0.82},
            {"name": "Shahdara Industrial", "lat": 28.6731, "lon": 77.2947, "intensity": 0.90},
            {"name": "Najafgarh", "lat": 28.6092, "lon": 76.9798, "intensity": 0.78},
        ],
    },
    "Mumbai": {
        "lat": 19.0760,
        "lon": 72.8777,
        "temperature": 39.8,
        "humidity": 82,
        "population_density": 20634,
        "elderly_pct": 10.2,
        "slum_density_index": 0.55,
        "tree_cover_index": 0.15,
        "hospitals_per_10k": 2.1,
        "urban_heat_island": 2.8,
        "infrastructure_index": 0.58,
        "response_speed_index": 0.65,
        "hospitals": [
            {"name": "KEM Hospital", "lat": 19.0002, "lon": 72.8423, "beds": 1800, "heat_readiness": 80},
            {"name": "Sion Hospital", "lat": 19.0408, "lon": 72.8637, "beds": 1200, "heat_readiness": 74},
            {"name": "JJ Hospital", "lat": 18.9640, "lon": 72.8332, "beds": 1400, "heat_readiness": 70},
            {"name": "Lilavati Hospital", "lat": 19.0509, "lon": 72.8286, "beds": 600, "heat_readiness": 90},
            {"name": "Kokilaben Hospital", "lat": 19.1309, "lon": 72.8265, "beds": 750, "heat_readiness": 92},
        ],
        "cooling_centers": [
            {"name": "Dadar Community Center", "lat": 19.0178, "lon": 72.8478},
            {"name": "Bandra Fort Shelter", "lat": 19.0430, "lon": 72.8200},
            {"name": "Juhu Beach Relief", "lat": 19.0988, "lon": 72.8267},
            {"name": "Andheri Sports Complex", "lat": 19.1197, "lon": 72.8464},
        ],
        "heat_zones": [
            {"name": "Dharavi", "lat": 19.0430, "lon": 72.8550, "intensity": 0.92},
            {"name": "BKC Commercial", "lat": 19.0660, "lon": 72.8690, "intensity": 0.80},
            {"name": "Lower Parel Mills", "lat": 18.9950, "lon": 72.8300, "intensity": 0.78},
            {"name": "Kurla Industrial", "lat": 19.0726, "lon": 72.8793, "intensity": 0.85},
            {"name": "Malad West", "lat": 19.1860, "lon": 72.8485, "intensity": 0.72},
        ],
    },
}
