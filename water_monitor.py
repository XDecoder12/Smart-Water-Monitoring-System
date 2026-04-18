import firebase_admin
from firebase_admin import credentials
from firebase_admin import db
import time
from datetime import datetime
import joblib
import warnings
import os
from dotenv import load_dotenv
load_dotenv()

# Ignore harmless AI warning messages to keep the terminal clean
warnings.filterwarnings("ignore")

# ================= YOUR CREDENTIALS =================
KEY_FILE = "smart-water-ai-firebase-key.json" 
DATABASE_URL = os.getenv("DATABASE_URL")
# ====================================================

# Calibration Numbers
TURBIDITY_CLEAN = 2000.0  
TURBIDITY_DIRTY = 1000.0  

print("🧠 Loading AI Brains into Memory...")
try:
    # Load your trained models!
    guardian_ai = joblib.load('guardian_model.pkl')
    planner_ai = joblib.load('planner_model.pkl')
    print("✅ AI Models Loaded Successfully!\n")
except Exception as e:
    print("❌ ERROR: Could not find .pkl files. Make sure they are in the same folder!")
    exit()

print("Connecting to Firebase...")
cred = credentials.Certificate(KEY_FILE)
firebase_admin.initialize_app(cred, {'databaseURL': DATABASE_URL})
ref = db.reference('/WaterData')

def get_latest(firebase_node):
    if isinstance(firebase_node, dict):
        latest_key = list(firebase_node.keys())[-1]
        return float(firebase_node[latest_key])
    elif firebase_node is not None:
        return float(firebase_node)
    return 0.0

print("✅ Connected! System Armed and Monitoring.")
print("-" * 70)

try:
    while True:
        data = ref.get()

        if data:
            flow_rate = get_latest(data.get('FlowRate'))
            total_vol = get_latest(data.get('TotalVolume'))
            raw_turbidity = get_latest(data.get('Turbidity'))
            
            # Standard Math: Calculate Purity %
            purity_pct = ((raw_turbidity - TURBIDITY_DIRTY) / (TURBIDITY_CLEAN - TURBIDITY_DIRTY)) * 100
            purity_pct = max(0.0, min(100.0, purity_pct))
            
            # --- 🧠 PREPARE DATA FOR AI ---
            # Get current time and check if it's a weekend (0=Mon, 6=Sun)
            now = datetime.now()
            current_hour = now.hour
            is_weekend = 1 if now.weekday() >= 5 else 0

            # 1. Ask the Forecaster what the flow *should* be right now
            # Note: We pass the data in as a 2D array [[Hour, Is_Weekend]]
            expected_flow = planner_ai.predict([[current_hour, is_weekend]])[0]

            # 2. Ask the Guardian if current flow & turbidity look dangerous
            # Note: We pass the data as [[FlowRate, Turbidity]]
            is_anomaly = guardian_ai.predict([[flow_rate, raw_turbidity]])[0]
            
            # --- 📊 SMART DASHBOARD OUTPUT ---
            print(f"💧 LIVE FLOW: {flow_rate:>5.2f} L/min  (AI Predicts: ~{expected_flow:>5.2f} L/min)")
            print(f"📦 TOTAL VOL: {total_vol:>6.2f} L     |  ✨ PURITY: {purity_pct:>5.1f}%")
            
            # --- 🚨 AI ALARM LOGIC ---
            # IsolationForest returns -1 for an anomaly, and 1 for normal
            if is_anomaly == -1:
                print("   🚨 [AI GUARDIAN ALERT] Anomaly Detected in the network!")
                
                # Let's have Python guess exactly *why* the AI got mad:
                if purity_pct < 70.0:
                    print("      -> DIAGNOSIS: Critical Water Contamination.")
                elif flow_rate > (expected_flow + 5.0):
                    print("      -> DIAGNOSIS: Massive Unscheduled Water Surge (Pipe Burst?)")
                elif flow_rate > 0 and expected_flow < 2.0:
                    print("      -> DIAGNOSIS: Off-hours flow detected (Slow Leak)")
            else:
                print("   ✅ AI Status: Network Stable")

            print("-" * 70)

        else:
            print("Waiting for data from ESP32...")

        time.sleep(10)

except KeyboardInterrupt:
    print("\nStopping Smart Brain monitor. Goodbye!")