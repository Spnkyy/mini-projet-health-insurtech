from __future__ import annotations
from pathlib import Path
import json
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import numpy as np

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_PATH = BASE_DIR / "data" / "insurance_data.csv"
MODEL_PATH = BASE_DIR / "artifacts" / "model.joblib"
METRICS_PATH = BASE_DIR / "artifacts" / "metrics.json"

MODEL_FEATURES = ["age", "bmi", "children", "smoker", "region"]

def load_dataset() -> pd.DataFrame:
    return pd.read_csv(DATA_PATH)

def get_training_dataset() -> pd.DataFrame:
    df = load_dataset()
    # Ethic-by-design: only rows with explicit consent are used for training.
    return df[df["consentement_rgpd"].eq("Oui")].copy()

def build_pipeline() -> Pipeline:
    num = ["age", "bmi", "children"]
    cat = ["smoker", "region"]
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", Pipeline([
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler())
            ]), num),
            ("cat", Pipeline([
                ("imputer", SimpleImputer(strategy="most_frequent")),
                ("onehot", OneHotEncoder(drop="first", handle_unknown="ignore"))
            ]), cat)
        ]
    )
    return Pipeline([
        ("preprocessor", preprocessor),
        ("regressor", LinearRegression())
    ])

def train_and_save_model() -> tuple[Pipeline, dict]:
    df = get_training_dataset()
    X = df[MODEL_FEATURES]
    y = df["charges"]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    model = build_pipeline()
    model.fit(X_train, y_train)
    preds = model.predict(X_test)

    metrics = {
        "mae": float(mean_absolute_error(y_test, preds)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, preds))),
        "r2": float(r2_score(y_test, preds)),
        "n_rows_total": int(len(load_dataset())),
        "n_rows_consented": int(len(df)),
    }
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2, ensure_ascii=False)
    joblib.dump(model, MODEL_PATH)
    return model, metrics

def load_model() -> Pipeline:
    if not MODEL_PATH.exists():
        train_and_save_model()
    return joblib.load(MODEL_PATH)

def load_metrics() -> dict:
    if not METRICS_PATH.exists():
        _, metrics = train_and_save_model()
        return metrics
    return json.loads(METRICS_PATH.read_text(encoding="utf-8"))

def predict_charge(age: int, bmi: float, children: int, smoker: str, region: str) -> float:
    model = load_model()
    input_df = pd.DataFrame([{
        "age": age,
        "bmi": bmi,
        "children": children,
        "smoker": smoker,
        "region": region
    }])
    prediction = float(model.predict(input_df)[0])
    return max(prediction, 0.0)
