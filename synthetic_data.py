import csv
import random
from datetime import datetime, timedelta

# ================= SETTINGS =================
DAYS_TO_SIMULATE = 90  # 3 Months of data
FILE_NAME = "university_water_data_90_days.csv"

# Your exact sensor calibration limits
TURB_CLEAN_MIN, TURB_CLEAN_MAX = 1900, 2100
TURB_DIRTY_MIN, TURB_DIRTY_MAX = 900, 1200
# ============================================

start_time = datetime.now() - timedelta(days=DAYS_TO_SIMULATE)

print(f"Generating {DAYS_TO_SIMULATE} days of randomized University water data...")
print("This might take a few seconds, please wait...")

# --- STATE VARIABLES FOR RANDOM EVENTS ---
# These allow events to last for realistic amounts of time once they start
leak_minutes_remaining = 0
contamination_minutes_remaining = 0

with open(FILE_NAME, mode='w', newline='') as file:
    writer = csv.writer(file)
    writer.writerow(["Timestamp", "FlowRate", "TotalVolume", "Turbidity", "Event_Label"])

    total_vol = 0.0

    # Generate data minute-by-minute (90 days * 24 hours * 60 mins = 129,600 rows)
    for i in range(DAYS_TO_SIMULATE * 24 * 60): 
        current_time = start_time + timedelta(minutes=i)
        hour = current_time.hour
        minute = current_time.minute
        weekday = current_time.weekday() # 0 is Monday, 6 is Sunday

        is_weekend = weekday >= 5

        # Default: Everything is off and clean
        flow = 0.0
        turb = random.uniform(TURB_CLEAN_MIN, TURB_CLEAN_MAX)
        label = "Normal"

        # --- 1. NORMAL USAGE (The Forecasting Base) ---
        if not is_weekend:
            # Class-Change Surge: Added random jitter so it's not strictly on the hour
            if hour in [10, 12, 14, 16] and 0 <= minute <= 15 and random.random() < 0.8:
                flow = random.uniform(10.0, 25.0) 
            
            # General Lab/Building Usage
            elif 8 <= hour <= 18 and random.random() < 0.2:
                flow = random.uniform(2.0, 8.0)
        else:
            # Weekends: Very sparse usage
            if 10 <= hour <= 16 and random.random() < 0.05:
                flow = random.uniform(1.0, 5.0)

        # --- 2. PURE RANDOM ANOMALIES (The Anomaly Detection Base) ---
        
        # A. The Micro-Leak
        # Roughly a 1-in-20,000 chance per minute to start a new leak
        if leak_minutes_remaining <= 0 and random.random() < 0.00005:
            # When a leak starts, it lasts between 2 and 8 hours before being fixed
            leak_minutes_remaining = random.randint(120, 480) 
            
        # B. The Contamination Event
        # Roughly a 1-in-40,000 chance per minute to dump chemicals/dirt
        if contamination_minutes_remaining <= 0 and random.random() < 0.000025:
            # Contamination lasts between 15 and 60 minutes
            contamination_minutes_remaining = random.randint(15, 60)

        # --- APPLY THE ACTIVE EVENTS ---
        
        if leak_minutes_remaining > 0:
            flow += random.uniform(0.5, 2.0) # Add a constant trickle
            if label == "Normal": 
                label = "Leak"
            leak_minutes_remaining -= 1

        if contamination_minutes_remaining > 0:
            turb = random.uniform(TURB_DIRTY_MIN, TURB_DIRTY_MAX) # Turbidity drops heavily
            if flow == 0:
                flow = random.uniform(3.0, 7.0) # Water has to be flowing to be dirty
            
            if label == "Normal":
                label = "Contamination"
            elif label == "Leak":
                label = "Leak + Contamination"
            contamination_minutes_remaining -= 1

        # Keep a running tally of total liters used
        total_vol += (flow / 60) 

        # Write the row
        writer.writerow([
            current_time.strftime("%Y-%m-%d %H:%M:%S"),
            round(flow, 2),
            round(total_vol, 2),
            int(turb),
            label
        ])

print(f"✅ Success! Generated {DAYS_TO_SIMULATE * 24 * 60} data points.")
print(f"Dataset saved as '{FILE_NAME}'. Your AI is going to love this.")