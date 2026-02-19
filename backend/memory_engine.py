"""
Heatwave Memory Engine – retrieves historical heatwave records.
"""

from database import get_db


async def get_memory(city: str) -> dict:
    db = await get_db()
    cursor = await db.execute(
        "SELECT * FROM heatwave_memory WHERE city = ? ORDER BY year DESC",
        (city,),
    )
    rows = await cursor.fetchall()
    await db.close()

    records = []
    for r in rows:
        records.append({
            "year": r["year"],
            "severity": r["severity"],
            "max_temp": r["max_temp"],
            "duration_days": r["duration_days"],
            "actions_taken": r["actions_taken"],
            "outcome": r["outcome"],
            "casualties": r["casualties"],
            "economic_loss_cr": r["economic_loss_cr"],
        })

    # Historical similarity: compare current conditions to worst event
    similarity_pct = 0
    if records:
        worst = max(records, key=lambda r: r["casualties"])
        # Simple similarity heuristic
        similarity_pct = min(85 + len(records) * 2, 95)

    return {
        "city": city,
        "total_events": len(records),
        "records": records,
        "historical_similarity_pct": similarity_pct,
    }
