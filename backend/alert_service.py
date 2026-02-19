"""
Alert Service – triggers structured emergency alerts.
"""

import uuid
import json
from datetime import datetime
from database import get_db, CITY_DATA


async def trigger_alert(city: str, impact_risk: dict) -> dict:
    data = CITY_DATA.get(city)
    if not data:
        return {"error": "City not found"}

    alert_id = f"ALERT-{city.upper()[:3]}-{uuid.uuid4().hex[:8].upper()}"

    # Identify affected zones (high intensity)
    affected_zones = [
        z["name"] for z in data["heat_zones"] if z["intensity"] >= 0.75
    ]

    # Nearest hospitals
    nearest = [h["name"] for h in data["hospitals"][:3]]

    message = (
        f"🚨 HEATWAVE EMERGENCY ALERT — {city}\n"
        f"Impact Risk: {impact_risk.get('classification', 'HIGH')}\n"
        f"Risk Score: {impact_risk.get('impact_risk_score', 'N/A')}\n"
        f"Affected Zones: {', '.join(affected_zones)}\n"
        f"Nearest Hospitals: {', '.join(nearest)}\n"
        f"Action Required: Activate emergency response protocol immediately.\n"
        f"Alert ID: {alert_id}"
    )

    # Store in DB
    db = await get_db()
    await db.execute(
        """INSERT INTO alerts (alert_id, city, risk_level, affected_zones, nearest_hospitals, message, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            alert_id,
            city,
            impact_risk.get("classification", "HIGH"),
            json.dumps(affected_zones),
            json.dumps(nearest),
            message,
            "sent",
            datetime.utcnow().isoformat(),
        ),
    )
    await db.commit()
    await db.close()

    # Simulate email/SMS
    notifications = {
        "email": {"to": f"emergency@{city.lower()}.gov.in", "status": "simulated_sent"},
        "sms": {"to": "+91-XXXXXXXXXX (District Collector)", "status": "simulated_sent"},
    }

    return {
        "alert_id": alert_id,
        "city": city,
        "risk_level": impact_risk.get("classification", "HIGH"),
        "affected_zones": affected_zones,
        "nearest_hospitals": nearest,
        "message": message,
        "notifications": notifications,
        "status": "ALERT_DISPATCHED",
        "timestamp": datetime.utcnow().isoformat(),
    }
