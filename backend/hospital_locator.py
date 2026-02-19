"""
Hospital Locator – returns hospital data for each city.
"""

from database import CITY_DATA


def get_hospitals(city: str) -> dict:
    data = CITY_DATA.get(city)
    if not data:
        return {"error": "City not found"}

    hospitals = []
    for h in data["hospitals"]:
        hospitals.append({
            "name": h["name"],
            "lat": h["lat"],
            "lon": h["lon"],
            "beds": h["beds"],
            "heat_readiness_score": h["heat_readiness"],
        })

    return {
        "city": city,
        "total_hospitals": len(hospitals),
        "hospitals": hospitals,
    }
