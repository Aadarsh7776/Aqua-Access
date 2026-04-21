import os
import joblib
import pandas as pd
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import warnings

warnings.filterwarnings("ignore", category=UserWarning)

# Globals to hold models
models = {}
encoders = {}
feature_cols = []

# Regional hydro-geological mapping to populate missing features expected by the model
ENVIRONMENTAL_MAP = {
    "navi_mumbai": {"annual_rainfall_mm": 2800, "aquifer_class": "hard_rock", "gw_depth_m": 8.0, "gw_trend": "stable", "soil_type": "laterite"},
    "mumbai_city": {"annual_rainfall_mm": 2500, "aquifer_class": "coastal", "gw_depth_m": 5.0, "gw_trend": "declining", "soil_type": "sandy_loam"},
    "thane": {"annual_rainfall_mm": 2600, "aquifer_class": "hard_rock", "gw_depth_m": 10.0, "gw_trend": "stable", "soil_type": "alluvial"},
    "mumbai_suburbs": {"annual_rainfall_mm": 2700, "aquifer_class": "coastal", "gw_depth_m": 6.0, "gw_trend": "declining", "soil_type": "black_cotton"}
}

# Input mapping
ROOF_MAP = {
    "rcc_concrete": "RCC",
    "asbestos": "asbestos",
    "metal": "metal",
    "clay_tile": "clay_tile"
}

@asynccontextmanager
async def lifespan(app: FastAPI):
    global models, encoders, feature_cols
    print("INFO:     Loading models...")
    model_dir = "models"
    try:
        models['structure'] = joblib.load(os.path.join(model_dir, "aquaaccess_model_structure.joblib"))
        models['feasibility'] = joblib.load(os.path.join(model_dir, "aquaaccess_model_feasibility.joblib"))
        models['harvest'] = joblib.load(os.path.join(model_dir, "aquaaccess_model_harvest.joblib"))
        models['cost'] = joblib.load(os.path.join(model_dir, "aquaaccess_model_cost.joblib"))
        encoders = joblib.load(os.path.join(model_dir, "aquaaccess_encoders.joblib"))
        feature_cols = joblib.load(os.path.join(model_dir, "aquaaccess_feature_cols.joblib"))
        print("INFO:     All models loaded.")
    except Exception as e:
        print(f"Error loading models: {e}")
    yield
    models.clear()

app = FastAPI(title="AquaAccess API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    zone: str
    roof_area_sqm: float
    roof_material: str
    num_dwellers: int
    open_space_sqm: float


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/predict")
def predict(req: PredictRequest):
    try:
        env_data = ENVIRONMENTAL_MAP.get(req.zone, ENVIRONMENTAL_MAP["mumbai_city"])
        
        # Prepare data dictionary
        data_dict = {
            "zone": req.zone,
            "annual_rainfall_mm": env_data["annual_rainfall_mm"],
            "aquifer_class": env_data["aquifer_class"],
            "gw_depth_m": env_data["gw_depth_m"],
            "gw_trend": env_data["gw_trend"],
            "soil_type": env_data["soil_type"],
            "roof_area_sqm": req.roof_area_sqm,
            "roof_material": ROOF_MAP.get(req.roof_material, "RCC"), # default to RCC if unknown
            "num_dwellers": req.num_dwellers,
            "open_space_sqm": req.open_space_sqm
        }

        # Create DataFrame containing only the expected columns in the right order
        df = pd.DataFrame([data_dict])[feature_cols]

        # Apply Encoders
        for col in ['zone', 'aquifer_class', 'gw_trend', 'soil_type', 'roof_material']:
            if col in df.columns:
                df[col] = encoders[col].transform(df[col])

        # Make Predictions
        structure_pred = models['structure'].predict(df)[0]
        feasibility_pred = models['feasibility'].predict(df)[0]
        harvest_pred = models['harvest'].predict(df)[0]
        cost_pred = models['cost'].predict(df)[0]

        # Inverse transform categorical predictions
        structure = encoders['target_structure'].inverse_transform([structure_pred])[0]
        feasibility = encoders['target_feasibility'].inverse_transform([feasibility_pred])[0]

        return {
            "structure": structure,
            "feasibility": feasibility,
            "harvest_litres_yr": int(harvest_pred),
            "cost_rs": int(cost_pred)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
