import json
from functools import lru_cache

import joblib
import pandas as pd
from django.conf import settings


@lru_cache(maxsize=1)
def get_model():
    return joblib.load(settings.ML_ARTIFACTS_DIR / 'model.joblib')


@lru_cache(maxsize=1)
def get_metadata():
    with open(settings.ML_ARTIFACTS_DIR / 'metadata.json') as f:
        return json.load(f)


def predict_charges(age, sex, bmi, children, smoker, region):
    frame = pd.DataFrame(
        [
            {
                'age': age,
                'bmi': bmi,
                'children': children,
                'sex': 0 if sex == 'male' else 1,
                'smoker': 0 if smoker == 'no' else 1,
                'region': region,
            }
        ]
    )
    return float(get_model().predict(frame)[0])
