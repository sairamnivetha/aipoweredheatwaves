"""
AI Explainability – SHAP-based feature importance.
"""

import numpy as np
import pandas as pd
import shap
from model import load_model, generate_synthetic_data


def explain_prediction(city_features: dict) -> dict:
    """Return SHAP-based feature importances for a given city feature set."""
    model = load_model()
    df = generate_synthetic_data(500)
    X_background = df.drop("heatwave_occurrence", axis=1).sample(100, random_state=42)

    explainer = shap.TreeExplainer(model, X_background)
    X_instance = pd.DataFrame([city_features])
    shap_values = explainer.shap_values(X_instance)

    feature_names = list(city_features.keys())
    importances = {}
    for i, name in enumerate(feature_names):
        importances[name] = round(float(shap_values[0][i]), 4)

    sorted_features = sorted(importances.items(), key=lambda x: abs(x[1]), reverse=True)
    top_contributors = [{"feature": f, "shap_value": v} for f, v in sorted_features]

    return {
        "feature_importance": importances,
        "top_contributors": top_contributors,
        "base_value": round(float(explainer.expected_value), 4),
    }
