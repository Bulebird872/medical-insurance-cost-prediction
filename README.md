# Medical Insurance Cost Prediction System

A supervised machine learning regression project that predicts annual medical insurance
charges based on personal, demographic, and health-related information (age, sex, BMI,
number of children, smoking status, and region).

## Architecture

```
User → React Frontend → Django REST API → Input Validation → Trained ML Model → Prediction
```

- **ml/** — dataset (Kaggle Medical Cost Personal Dataset), training script, and saved model artifacts
- **backend/** — Django REST API with JWT authentication, prediction endpoint, and prediction history (search/sort/filter)
- **frontend/** — React (Vite) web interface

## Machine Learning

`ml/train.py` preprocesses the data (drops missing/duplicate rows, label-encodes
sex/smoker, one-hot encodes region, standardizes numeric features), performs an 80/20
train/test split, and compares three regression algorithms:

| Model | R² | MAE | RMSE |
|---|---|---|---|
| LinearRegression | 0.8069 | $4,177 | $5,956 |
| RandomForestRegressor | 0.8834 | $2,551 | $4,630 |
| **GradientBoostingRegressor (best)** | **0.9008** | **$2,533** | **$4,270** |

Permutation feature importance confirms **smoking status**, **BMI**, and **age** are the
strongest predictors of insurance charges.

## Setup

### 1. Train the model

```bash
pip install -r backend/requirements.txt
python ml/train.py
```

This saves `ml/artifacts/model.joblib` and `ml/artifacts/metadata.json`.

### 2. Backend (Django)

```bash
cd backend
python manage.py migrate
python manage.py createsuperuser   # optional, for admin role
python manage.py runserver
```

API runs at `http://localhost:8000`.

### 3. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | Create an account |
| POST | `/api/auth/login/` | Obtain JWT access/refresh tokens |
| POST | `/api/auth/refresh/` | Refresh access token |
| GET | `/api/auth/me/` | Current user info and role |
| POST | `/api/predict/` | Predict insurance cost (saves to history) |
| GET | `/api/history/` | Paginated prediction history with `search`, `ordering`, and field filters |
| GET | `/api/model-info/` | Model comparison metrics and feature importance |

Regular users see only their own prediction history; staff (admin) users see all
predictions. Django admin is available at `/admin/`.
