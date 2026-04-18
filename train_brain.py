import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestRegressor
import joblib

# ================= SETTINGS =================
DATA_FILE = "university_water_data_90_days.csv"
# ============================================

print("📚 Opening the textbook (Loading Data)...")
# Load the CSV file
df = pd.read_csv(DATA_FILE)

# Convert the timestamp string into actual date/time objects
df['Timestamp'] = pd.to_datetime(df['Timestamp'])

# Feature Engineering: Extract the hour and whether it's a weekend
df['Hour'] = df['Timestamp'].dt.hour
df['DayOfWeek'] = df['Timestamp'].dt.dayofweek
df['Is_Weekend'] = (df['DayOfWeek'] >= 5).astype(int)

# ---------------------------------------------------------
# AI MODEL 1: The Anomaly Detector (Isolation Forest)
# ---------------------------------------------------------
print("🧠 Training AI Model 1: The Guardian (Anomaly Detection)...")

# The Guardian only cares about Flow and Turbidity
anomaly_features = df[['FlowRate', 'Turbidity']]

# We tell the AI that roughly 1% of this data is a leak/contamination (contamination=0.01)
guardian_ai = IsolationForest(contamination=0.01, random_state=42)
guardian_ai.fit(anomaly_features)

# Save the trained brain to a file
joblib.dump(guardian_ai, 'guardian_model.pkl')
print("   ✅ Guardian AI saved as 'guardian_model.pkl'")


# ---------------------------------------------------------
# AI MODEL 2: The Forecaster (Random Forest Regressor)
# ---------------------------------------------------------
print("🧠 Training AI Model 2: The Planner (Usage Forecasting)...")

# The Planner looks at the Time and Day, and tries to predict the FlowRate
forecast_features = df[['Hour', 'Is_Weekend']]
forecast_target = df['FlowRate']

# Train a "Random Forest" to learn the university schedule
planner_ai = RandomForestRegressor(n_estimators=50, random_state=42)
planner_ai.fit(forecast_features, forecast_target)

# Save the trained brain to a file
joblib.dump(planner_ai, 'planner_model.pkl')
print("   ✅ Planner AI saved as 'planner_model.pkl'")

print("\n🎓 Graduation Complete! Your AI is officially trained and ready for the real world.")