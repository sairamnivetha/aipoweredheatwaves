"""
Citizen Feedback Module – stores reports and adjusts local risk.
"""

from datetime import datetime
from database import get_db


async def store_citizen_report(city: str, report_type: str, severity: int, description: str = "") -> dict:
    db = await get_db()
    await db.execute(
        "INSERT INTO citizen_reports (city, report_type, severity, description, created_at) VALUES (?, ?, ?, ?, ?)",
        (city, report_type, severity, description, datetime.utcnow().isoformat()),
    )
    await db.commit()

    # Count recent high-severity reports for this city
    cursor = await db.execute(
        "SELECT COUNT(*) FROM citizen_reports WHERE city = ? AND severity >= 4",
        (city,),
    )
    row = await cursor.fetchone()
    high_count = row[0]
    await db.close()

    # Risk adjustment: each high-severity report adds 0.5% (max 10%)
    risk_adjustment = min(high_count * 0.5, 10.0)

    return {
        "city": city,
        "report_type": report_type,
        "severity": severity,
        "stored": True,
        "risk_adjustment_pct": risk_adjustment,
        "message": f"Report recorded. Local risk adjusted by +{risk_adjustment}%",
    }


async def get_citizen_reports(city: str) -> list:
    db = await get_db()
    cursor = await db.execute(
        "SELECT * FROM citizen_reports WHERE city = ? ORDER BY created_at DESC LIMIT 50",
        (city,),
    )
    rows = await cursor.fetchall()
    await db.close()
    return [dict(r) for r in rows]
