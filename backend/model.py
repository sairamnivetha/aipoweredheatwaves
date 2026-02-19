"""
ML Model – XGBoost heatwave classifier.
Trains on synthetic data, saves as pickle, exposes predict().
"""

import os
import numpy as np
import pandas as pd
import joblib
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

MODEL_PATH = os.path.join(os.path.dirname(__file__), "heatwave_model.pkl")


def generate_synthetic_data(n: int = 2000) -> pd.DataFrame:
    """Generate a realistic synthetic heatwave dataset."""
    rng = np.random.RandomState(42)
    temp_anomaly = rng.uniform(-2, 8, n)
    humidity_index = rng.uniform(10, 95, n)
    urban_heat_index = rng.uniform(0, 6, n)
    historical_heat_flag = rng.choice([0, 1], n, p=[0.6, 0.4])

    # Heatwave if temp anomaly high, urban heat high, with noise
    prob = 1 / (1 + np.exp(-(0.8 * temp_anomaly + 0.5 * urban_heat_index
                              + 0.3 * historical_heat_flag
                              - 0.01 * humidity_index - 2.5)))
    heatwave = (rng.random(n) < prob).astype(int)

    return pd.DataFrame({
        "temperature_anomaly": temp_anomaly,
        "humidity_index": humidity_index,
        "urban_heat_index": urban_heat_index,
        "historical_heat_flag": historical_heat_flag,
        "heatwave_occurrence": heatwave,
    })


def train_model() -> XGBClassifier:
    df = generate_synthetic_data()
    X = df.drop("heatwave_occurrence", axis=1)
    y = df["heatwave_occurrence"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = XGBClassifier(
        n_estimators=150,
        max_depth=5,
        learning_rate=0.1,
        use_label_encoder=False,
        eval_metric="logloss",
        random_state=42,
    )
    model.fit(X_train, y_train)
    acc = accuracy_score(y_test, model.predict(X_test))
    print(f"[Model] Accuracy on test set: {acc:.4f}")
    joblib.dump(model, MODEL_PATH)
    print(f"[Model] Saved to {MODEL_PATH}")
    return model


def load_model() -> XGBClassifier:
    if not os.path.exists(MODEL_PATH):
        return train_model()
    return joblib.load(MODEL_PATH)


def predict_heatwave(model: XGBClassifier, features: dict) -> dict:
    """
    features: temperature_anomaly, humidity_index, urban_heat_index, historical_heat_flag
    """
    X = pd.DataFrame([features])
    proba = model.predict_proba(X)[0]
    risk_prob = float(proba[1])
    confidence = float(max(proba)) * 100

    if risk_prob >= 0.7:
        risk_level = "HIGH"
    elif risk_prob >= 0.4:
        risk_level = "MODERATE"
    else:
        risk_level = "LOW"

    return {
        "climate_risk_probability": round(risk_prob, 4),
        "risk_level": risk_level,
        "confidence_score": round(confidence, 2),
    }


if __name__ == "__main__":
    train_model()
