"""
Climate Resilience Score Calculator (0–100).
"""

from database import CITY_DATA


def compute_resilience(city: str) -> dict:
    data = CITY_DATA.get(city)
    if not data:
        return {"error": "City not found"}

    tree = data["tree_cover_index"]               # 0-1
    infra = data["infrastructure_index"]           # 0-1
    response = data["response_speed_index"]        # 0-1
    hospital_cap = min(data["hospitals_per_10k"] / 5, 1.0)

    # Resource readiness: composite of hospital + tree + infra
    resource_readiness = (hospital_cap * 0.4 + tree * 0.3 + infra * 0.3)

    score = (
        tree * 20
        + resource_readiness * 30
        + infra * 25
        + response * 25
    )

    if score >= 70:
        classification = "RESILIENT"
    elif score >= 45:
        classification = "MODERATE"
    else:
        classification = "VULNERABLE"

    return {
        "city": city,
        "resilience_score": round(score, 2),
        "classification": classification,
        "components": {
            "tree_cover": round(tree * 100, 1),
            "resource_readiness": round(resource_readiness * 100, 1),
            "infrastructure_index": round(infra * 100, 1),
            "response_speed": round(response * 100, 1),
        },
    }
