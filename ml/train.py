"""Train and compare regression models for medical insurance cost prediction.

Follows the dissertation methodology:
1. Handle missing values
2. Remove duplicate records
3. Encode categorical variables (sex/smoker label-encoded, region one-hot)
4. 80/20 train/test split
5. Compare regression algorithms and persist the best model + metrics
"""

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

BASE_DIR = Path(__file__).resolve().parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"
ARTIFACTS_DIR.mkdir(exist_ok=True)

NUMERIC_FEATURES = ["age", "bmi", "children"]
BINARY_FEATURES = ["sex", "smoker"]
CATEGORICAL_FEATURES = ["region"]
TARGET = "charges"


def load_and_preprocess() -> pd.DataFrame:
    df = pd.read_csv(BASE_DIR / "insurance.csv")
    df = df.dropna()
    df = df.drop_duplicates()
    df["sex"] = df["sex"].map({"male": 0, "female": 1})
    df["smoker"] = df["smoker"].map({"no": 0, "yes": 1})
    return df


def build_models():
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERIC_FEATURES),
            ("bin", "passthrough", BINARY_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
        ]
    )
    return {
        "LinearRegression": Pipeline(
            [("prep", preprocessor), ("model", LinearRegression())]
        ),
        "RandomForestRegressor": Pipeline(
            [
                ("prep", preprocessor),
                ("model", RandomForestRegressor(n_estimators=200, random_state=42)),
            ]
        ),
        "GradientBoostingRegressor": Pipeline(
            [
                ("prep", preprocessor),
                ("model", GradientBoostingRegressor(random_state=42)),
            ]
        ),
    }


def main():
    df = load_and_preprocess()
    X = df[NUMERIC_FEATURES + BINARY_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    results = {}
    best_name, best_model, best_r2 = None, None, -np.inf
    for name, pipeline in build_models().items():
        pipeline.fit(X_train, y_train)
        preds = pipeline.predict(X_test)
        r2 = r2_score(y_test, preds)
        results[name] = {
            "r2": round(r2, 4),
            "mae": round(mean_absolute_error(y_test, preds), 2),
            "rmse": round(float(np.sqrt(mean_squared_error(y_test, preds))), 2),
        }
        print(f"{name}: {results[name]}")
        if r2 > best_r2:
            best_name, best_model, best_r2 = name, pipeline, r2

    print(f"\nBest model: {best_name} (R2={best_r2:.4f})")

    perm = permutation_importance(
        best_model, X_test, y_test, n_repeats=10, random_state=42
    )
    importances = sorted(
        zip(X.columns, perm.importances_mean.round(4)),
        key=lambda item: item[1],
        reverse=True,
    )
    feature_importance = [
        {"feature": feature, "importance": float(score)}
        for feature, score in importances
    ]
    print("Feature importance:", feature_importance)

    joblib.dump(best_model, ARTIFACTS_DIR / "model.joblib")
    metadata = {
        "best_model": best_name,
        "metrics": results,
        "feature_importance": feature_importance,
    }
    (ARTIFACTS_DIR / "metadata.json").write_text(json.dumps(metadata, indent=2))
    print(f"Saved model and metadata to {ARTIFACTS_DIR}")


if __name__ == "__main__":
    main()
