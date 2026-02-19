"""
Resource Allocation Optimizer
Allocates cooling centers, water tankers, medical teams by zone priority.
"""

from database import CITY_DATA


def optimize_resources(
    city: str,
    cooling_centers_available: int,
    water_tankers: int,
    medical_teams: int,
    impact_risk_score: float = 50.0,
) -> dict:
    data = CITY_DATA.get(city)
    if not data:
        return {"error": "City not found"}

    zones = data["heat_zones"]
    # Sort zones by intensity descending (higher = more urgent)
    sorted_zones = sorted(zones, key=lambda z: z["intensity"], reverse=True)

    total_intensity = sum(z["intensity"] for z in sorted_zones)
    allocations = []

    for zone in sorted_zones:
        share = zone["intensity"] / total_intensity
        alloc = {
            "zone": zone["name"],
            "lat": zone["lat"],
            "lon": zone["lon"],
            "intensity": zone["intensity"],
            "priority": "CRITICAL" if zone["intensity"] >= 0.85 else "HIGH" if zone["intensity"] >= 0.75 else "MODERATE",
            "cooling_centers_assigned": max(1, round(cooling_centers_available * share)),
            "water_tankers_assigned": max(1, round(water_tankers * share)),
            "medical_teams_assigned": max(1, round(medical_teams * share)),
        }
        allocations.append(alloc)

    return {
        "city": city,
        "impact_risk_score": impact_risk_score,
        "total_resources": {
            "cooling_centers": cooling_centers_available,
            "water_tankers": water_tankers,
            "medical_teams": medical_teams,
        },
        "deployment_plan": allocations,
        "recommendation": _gen_recommendation(impact_risk_score, allocations),
    }


def _gen_recommendation(risk: float, allocs: list) -> str:
    critical = [a for a in allocs if a["priority"] == "CRITICAL"]
    if risk >= 60:
        return (
            f"URGENT: Deploy all medical teams to {len(critical)} critical zones first. "
            "Activate emergency cooling shelters. Request additional resources from neighboring districts."
        )
    elif risk >= 30:
        return (
            "Moderate risk. Pre-position water tankers in high-intensity zones. "
            "Keep medical teams on standby."
        )
    return "Low risk. Standard monitoring sufficient. Maintain readiness."
