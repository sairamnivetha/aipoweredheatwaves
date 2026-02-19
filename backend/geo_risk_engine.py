"""
Geospatial Risk Engine – provides heat zones and overlays for the map.
"""

from database import CITY_DATA


def get_geo_risk(city: str) -> dict:
    data = CITY_DATA.get(city)
    if not data:
        return {"error": "City not found"}

    heat_zones = []
    for zone in data["heat_zones"]:
        heat_zones.append({
            "name": zone["name"],
            "lat": zone["lat"],
            "lon": zone["lon"],
            "intensity": zone["intensity"],
            "radius_m": int(zone["intensity"] * 1500),
            "color": _intensity_color(zone["intensity"]),
        })

    return {
        "city": city,
        "center": {"lat": data["lat"], "lon": data["lon"]},
        "heat_zones": heat_zones,
        "cooling_centers": data["cooling_centers"],
    }


def _intensity_color(intensity: float) -> str:
    if intensity >= 0.85:
        return "#ff0000"
    elif intensity >= 0.75:
        return "#ff6600"
    elif intensity >= 0.60:
        return "#ffaa00"
    else:
        return "#ffdd00"
