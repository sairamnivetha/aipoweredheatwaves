"""
Economic Impact Estimator
Calculates work hours lost, energy surge, healthcare costs, total loss.
"""

from database import CITY_DATA


def estimate_economic_impact(city: str, climate_risk_probability: float) -> dict:
    data = CITY_DATA.get(city)
    if not data:
        return {"error": "City not found"}

    temp = data["temperature"]
    pop_density = data["population_density"]
    humidity = data["humidity"]

    # Work hours lost: proportional to temp above 40 and risk
    excess_temp = max(0, temp - 38)
    work_hours_lost_pct = min(excess_temp * 3.5 * climate_risk_probability, 45)
    work_hours_lost_million = round(pop_density * 0.001 * work_hours_lost_pct, 2)

    # Energy demand surge
    energy_surge_pct = round(excess_temp * 4.2 + humidity * 0.08, 2)

    # Healthcare load increase
    healthcare_surge_pct = round(excess_temp * 5.0 * climate_risk_probability + pop_density * 0.0002, 2)

    # Estimated daily economic loss (crores INR)
    daily_loss_cr = round(
        work_hours_lost_million * 0.5
        + energy_surge_pct * 1.2
        + healthcare_surge_pct * 0.8,
        2,
    )

    return {
        "city": city,
        "temperature": temp,
        "climate_risk_probability": round(climate_risk_probability, 4),
        "work_hours_lost_pct": round(work_hours_lost_pct, 2),
        "work_hours_lost_million": work_hours_lost_million,
        "energy_demand_surge_pct": energy_surge_pct,
        "healthcare_load_increase_pct": healthcare_surge_pct,
        "estimated_daily_loss_crores": daily_loss_cr,
        "weekly_projection_crores": round(daily_loss_cr * 7, 2),
    }
