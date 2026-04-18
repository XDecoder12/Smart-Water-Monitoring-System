import streamlit as st
import firebase_admin
from firebase_admin import credentials
from firebase_admin import db
import pandas as pd
import plotly.express as px
import time
import joblib
from datetime import datetime
import os
import requests # <-- NEW IMPORT FOR TELEGRAM
from dotenv import load_dotenv
load_dotenv()

# ================= YOUR CREDENTIALS =================
KEY_FILE = "smart-water-ai-firebase-key.json" 
DATABASE_URL = os.getenv("DATABASE_URL")

# --- NEW TELEGRAM CREDENTIALS ---
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID")
# ====================================================

st.set_page_config(page_title="AquaSmart Uni", page_icon="💧", layout="wide")

# --- CACHE FIREBASE & MODELS ---
@st.cache_resource
def init_firebase():
    if not firebase_admin._apps:
        cred = credentials.Certificate(KEY_FILE)
        firebase_admin.initialize_app(cred, {'databaseURL': DATABASE_URL})
    return db.reference('/')

@st.cache_resource
def load_models():
    return joblib.load('guardian_model.pkl'), joblib.load('planner_model.pkl')

db_root = init_firebase()
water_ref = db_root.child('WaterData')
alert_ref = db_root.child('AlertHistory') # New reference for storing alerts

guardian_ai, planner_ai = load_models()

# --- TELEGRAM FUNCTION ---
def send_telegram_alert(message):
    if TELEGRAM_BOT_TOKEN == "YOUR_TELEGRAM_BOT_TOKEN_HERE":
        return # Skip if credentials aren't set
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {"chat_id": TELEGRAM_CHAT_ID, "text": message}
    try:
        requests.post(url, json=payload)
    except Exception as e:
        print(f"Telegram error: {e}")

# --- SIDEBAR ---
with st.sidebar:
    if os.path.exists("gsfc-logo.png"):
        st.image("gsfc-logo.png", use_container_width=True)
        
    st.divider()
    page = st.radio("Navigation", [
        "🏢 Main Dashboard", 
        "📊 Sensor Analytics", 
        "🚨 Alerts",
        "📞 Contact"
    ])
    st.markdown("<br>", unsafe_allow_html=True)
    st.caption("System v1.1. Live AI Telemetry.")

# ================= GLOBAL DATA FETCH & AI INFERENCE =================
raw_data = water_ref.get()

latest_flow, latest_vol, latest_turb = 0.0, 0.0, 2000.0
purity_pct = 100.0
is_anomaly = 1 
expected_flow = 0.0
df = pd.DataFrame()

if raw_data:
    flow_dict = raw_data.get('FlowRate', {'0': 0})
    vol_dict = raw_data.get('TotalVolume', {'0': 0})
    turb_dict = raw_data.get('Turbidity', {'0': 2000})
    
    latest_flow = float(list(flow_dict.values())[-1])
    latest_vol = float(list(vol_dict.values())[-1])
    latest_turb = float(list(turb_dict.values())[-1])
    
    purity_pct = max(0.0, min(100.0, ((latest_turb - 1000.0) / (2000.0 - 1000.0)) * 100))
    
    now = datetime.now()
    expected_flow = planner_ai.predict([[now.hour, 1 if now.weekday() >= 5 else 0]])[0]
    is_anomaly = guardian_ai.predict([[latest_flow, latest_turb]])[0]

    min_len = min(len(flow_dict), len(vol_dict), len(turb_dict), 50) 
    df = pd.DataFrame({
        'FlowRate': list(flow_dict.values())[-min_len:],
        'TotalVolume': list(vol_dict.values())[-min_len:],
        'Turbidity': list(turb_dict.values())[-min_len:]
    })
    df['PurityPct'] = df['Turbidity'].apply(lambda x: max(0.0, min(100.0, ((x - 1000.0) / 1000.0) * 100)))

# ================= ALERTS & NOTIFICATIONS LOGIC =================
current_alert_type = None
alert_msg = ""

# Determine the specific type of anomaly
if is_anomaly == -1:
    if purity_pct < 70.0:
        current_alert_type = "Contamination"
        alert_msg = f"🚨 QUALITY ALERT: Purity dropped to {purity_pct:.1f}% (Turbidity: {latest_turb:.0f}mV)."
    elif latest_flow > (expected_flow + 5.0):
        current_alert_type = "Surge"
        alert_msg = f"🚨 FLOW SURGE: High flow ({latest_flow:.1f} L/min). AI Expected: {expected_flow:.1f} L/min."
    elif latest_flow > 0 and expected_flow < 2.0:
        current_alert_type = "Leak"
        alert_msg = f"🚨 LEAK DETECTED: Unscheduled off-hours flow ({latest_flow:.1f} L/min)."

# Initialize session state for anti-spam
if 'last_alert_type' not in st.session_state:
    st.session_state.last_alert_type = None

# If an alert is active and it's DIFFERENT from the last sent alert
if current_alert_type and current_alert_type != st.session_state.last_alert_type:
    # 1. Send Telegram Notification
    send_telegram_alert(alert_msg)
    
    # 2. Store Alert in Firebase
    try:
        alert_ref.push({
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            'type': current_alert_type,
            'message': alert_msg,
            'flow_rate': latest_flow,
            'purity_pct': purity_pct
        })
    except Exception as e:
        print(f"Database error: {e}")
        
    # 3. Update session state so it doesn't spam
    st.session_state.last_alert_type = current_alert_type

# Reset the spam blocker if things go back to normal
elif is_anomaly == 1:
    st.session_state.last_alert_type = None


# ================= PAGE ROUTING =================

if page == "🏢 Main Dashboard":
    st.title("🏢 Main Dashboard")
    
    if is_anomaly == 1:
        st.success("✅ Overall Network Status: Stable and Online")
    else:
        st.error(f"🚨 ACTIVE ALERT: {alert_msg}")
        
    col1, col2, col3 = st.columns(3)
    col1.metric("Live Network Flow", f"{latest_flow:.1f} L/min")
    col2.metric("Network Water Purity", f"{purity_pct:.1f}%")
    
    # --- NEW FORECASTING METRIC ---
    col3.metric("AI Flow Forecast", f"{expected_flow:.1f} L/min", 
                help="What the AI predicts the flow should be right now based on historical time/day data.")
    
    st.divider()

    if not df.empty:
        st.subheader("Network Live Telemetry")
        chart_col1, chart_col2 = st.columns(2)
        
        with chart_col1:
            # We add an expected flow line to the chart for visual forecasting comparison
            df['ExpectedFlow'] = expected_flow 
            fig1 = px.line(df, y=['FlowRate', 'ExpectedFlow'], title="Actual Flow vs AI Forecast (L/min)", template="plotly_white")
            fig1.update_layout(showlegend=False)
            st.plotly_chart(fig1, use_container_width=True)
            
        with chart_col2:
            fig2 = px.line(df, y='PurityPct', title="Network Purity (%)", template="plotly_white")
            fig2.update_traces(line_color="#2ca02c")
            fig2.update_yaxes(range=[0, 105])
            st.plotly_chart(fig2, use_container_width=True)

elif page == "📊 Sensor Analytics":
    st.title("📊 Sensor Analytics")
    st.markdown("Deep-dive into individual monitoring nodes across the campus infrastructure.")
    
    # Create tabs for separate sensor views
    tab1, tab2 = st.tabs(["Water Flow (YF-S201)", "Turbidity Sensor"])

    with tab1:
        if not df.empty:
            st.subheader("LIVE STATUS")
            col1, col2 = st.columns(2)
            col1.metric("LIVE FLOW", f"{latest_flow:.1f} L/min")
            col2.metric("Total Volume", f"{latest_vol:.1f} L")
            
            # Line chart for the last 50 entries
            fig = px.line(df, y='FlowRate', title="Water Flow Over Time (Last 50 Entries)", template="plotly_white")
            fig.update_traces(line_color="#1f77b4", line_width=3)
            fig.update_xaxes(showticklabels=False, title_text="Time")
            st.plotly_chart(fig, use_container_width=True, key="flow_chart_tab")
            
            st.subheader("Detailed Flow Logs (Newest First)")
            # iloc[::-1] reverses the dataframe so the newest entry is at the top
            display_df = df[['FlowRate', 'TotalVolume']].copy()
            st.dataframe(display_df.iloc[::-1], use_container_width=True)
        else:
            st.info("Awaiting telemetry data...")

    with tab2:
        if not df.empty:
            st.subheader("LIVE STATUS")
            col1, col2 = st.columns(2)
            col1.metric("WATER PURITY", f"{purity_pct:.1f}%")
            col2.metric("Raw Optical Voltage", f"{latest_turb:.0f} mV")
            
            # Line chart for the last 50 entries
            fig2 = px.line(df, y='PurityPct', title="Water Purity Over Time (Last 50 Entries)", template="plotly_white")
            fig2.update_traces(line_color="#2ca02c", line_width=3) 
            fig2.update_yaxes(range=[0, 105]) 
            fig2.update_xaxes(showticklabels=False, title_text="Time")
            st.plotly_chart(fig2, use_container_width=True, key="turb_chart_tab")
            
            st.subheader("Detailed Purity Logs (Newest First)")
            turb_df = df[['Turbidity', 'PurityPct']].copy()
            turb_df['Health'] = turb_df['PurityPct'].apply(lambda x: "Clean" if x > 80 else "Contaminated")
            st.dataframe(turb_df.iloc[::-1], use_container_width=True)
        else:
            st.info("Awaiting telemetry data...")

elif page == "🚨 Alerts":
    st.title("🚨 System Alerts & History")
    
    # Display Current Status
    if is_anomaly == -1:
        st.error(f"### CURRENTLY ACTIVE: {alert_msg}")
    else:
        st.success("### ✅ Network is Stable. No active anomalies.")
    
    st.divider()
    
    # --- NEW ALERT HISTORY TABLE ---
    st.subheader("Historical Alert Log")
    raw_alerts = alert_ref.get()
    
    if raw_alerts:
        # Convert Firebase nested dictionary into a Pandas DataFrame
        alert_list = []
        for key, val in raw_alerts.items():
            val['id'] = key
            alert_list.append(val)
            
        alert_df = pd.DataFrame(alert_list)
        # Sort by timestamp, newest first
        alert_df = alert_df.sort_values(by='timestamp', ascending=False).drop(columns=['id'])
        
        # Display as a clean table
        st.dataframe(alert_df, use_container_width=True, hide_index=True)
    else:
        st.info("No historical alerts logged yet.")

elif page == "📞 Contact":
    st.title("📞 Contact & Support")
    st.markdown("For system maintenance, AI recalibration or hardware deployment, please contact the engineering team below.")
    
    st.divider()
    
    # Use columns to lay out the contact info like a business card
    contact_col1, contact_col2 = st.columns(2)
    
    with contact_col1:
        st.markdown("### 🛠️ Student Team")
        st.info("""
        *Leader:* Manthan Chawda (8780082654, 24bt04015@gsfcuniversity.ac.in)    
        *Member-1:* Krishay Shah (24bt04058@gsfcuniversity.ac.in)      
        *Member-2:* Esha Khan (24bt04051@gsfcuniversity.ac.in)       
        *Member-3:* Kathan Chauhan (24bt04013@gsfcuniversity.ac.in)
        """)

time.sleep(5)
st.rerun()