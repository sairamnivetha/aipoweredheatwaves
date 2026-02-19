"""
Indoor Heat Stress Simulator
Calculates estimated indoor temperature based on
building material, ventilation, occupancy.
"""


BUILDING_MATERIAL_FACTORS = {
    "concrete": 1.05,
    "brick": 1.02,
    "metal_sheet": 1.15,
    "wood": 0.98,
    "mud": 0.95,
}

VENTILATION_COOLING = {
    "none": 0.0,
    "natural": 1.5,
    "fan": 2.5,
    "cooler": 5.0,
    "ac": 10.0,
}


def simulate_indoor(
    outdoor_temp: float,
    urban_heat_island: float,
    building_type: str = "concrete",
    ventilation_level: str = "fan",
    occupancy_density: float = 1.0,  # persons per sq-m
) -> dict:
    material_factor = BUILDING_MATERIAL_FACTORS.get(building_type, 1.02)
    cooling = VENTILATION_COOLING.get(ventilation_level, 2.0)

    # Occupancy adds body-heat load
    occupancy_heat = min(occupancy_density * 0.8, 3.0)

    indoor_temp = (
        outdoor_temp * material_factor
        + urban_heat_island * 0.6
        + occupancy_heat
        - cooling
    )

    # Classify risk
    if indoor_temp >= 42:
        risk = "CRITICAL"
        advice = "Evacuate immediately. Life-threatening heat stress."
    elif indoor_temp >= 38:
        risk = "HIGH"
        advice = "Seek cooling center. Hydrate frequently."
    elif indoor_temp >= 34:
        risk = "MODERATE"
        advice = "Use fans/coolers. Reduce physical activity."
    else:
        risk = "LOW"
        advice = "Stay hydrated. Comfortable conditions."

    return {
        "outdoor_temp": outdoor_temp,
        "urban_heat_island_effect": urban_heat_island,
        "building_type": building_type,
        "ventilation_level": ventilation_level,
        "occupancy_density": occupancy_density,
        "estimated_indoor_temp": round(indoor_temp, 2),
        "heat_stress_risk": risk,
        "advice": advice,
    }
