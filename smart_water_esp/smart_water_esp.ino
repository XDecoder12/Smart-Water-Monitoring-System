#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>
#include <ArduinoJson.h>
#include <Firebase_ESP_Client.h>

// ================= 1. YOUR CREDENTIALS =================
#include "config.h" 
// =======================================================

#define SENSOR_PIN 5 
#define TURBIDITY_PIN 34  // <-- NEW: Analog Pin for Turbidity

// Objects
WiFiClientSecure client;
UniversalTelegramBot bot(BOT_TOKEN, client);
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// Flow Variables
volatile int pulseCount;
float flowRate;
unsigned int flowMilliLitres;
unsigned long totalMilliLitres;

// Turbidity Variable
int turbidityValue; // <-- NEW: Variable to store water quality

// Timers
unsigned long oldTime = 0;
unsigned long lastFirebaseTime = 0;
unsigned long lastAlertTime = 0;
const unsigned long firebaseInterval = 10000; // 10 seconds
const unsigned long alertInterval = 10000;    // 10 seconds
float alertThreshold = 20.0; 

// --- REVERTED TO PHASE 1: Pure, unfiltered pulse counting ---
void IRAM_ATTR pulseCounter() {
  pulseCount++;
}

void setup() {
  Serial.begin(115200);
  pinMode(SENSOR_PIN, INPUT_PULLUP);
  // Note: D34 is an input-only pin by hardware design, no pinMode needed!
  
  pulseCount = 0; flowRate = 0; flowMilliLitres = 0; totalMilliLitres = 0; 

  // Connect Wi-Fi
  Serial.print("Connecting to Wi-Fi...");
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { Serial.print("."); delay(500); }
  Serial.println("\nWi-Fi Connected!");

  // Setup Telegram
  client.setInsecure(); 
  bot.sendMessage(CHAT_ID, "✅ Water Monitor Online! Flow and Quality logging started.", "");

  // Setup Firebase (With Anonymous Auth)
  Serial.printf("Connecting to Firebase...\n");
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;
  
  if (Firebase.signUp(&config, &auth, "", "")){
    Serial.println("Firebase Auth Successful!");
  } else {
    Serial.printf("Firebase Auth Error: %s\n", config.signer.signupError.message.c_str());
  }
  
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  // Start Sensor
  attachInterrupt(digitalPinToInterrupt(SENSOR_PIN), pulseCounter, FALLING);
}

void loop() {
  // --- EVERY 1 SECOND: Calculate Flow & Read Turbidity ---
  if ((millis() - oldTime) > 1000) { 
    detachInterrupt(digitalPinToInterrupt(SENSOR_PIN));

    // 1. Calculate Flow
    flowRate = ((1000.0 / (millis() - oldTime)) * pulseCount) / 4.5;
    oldTime = millis();
    flowMilliLitres = (flowRate / 60) * 1000;
    totalMilliLitres += flowMilliLitres;

    // 2. Read Turbidity (NEW)
    turbidityValue = analogRead(TURBIDITY_PIN);

    // Print to Serial Monitor
    Serial.print("Flow: "); Serial.print(flowRate); Serial.print(" L/min | ");
    Serial.print("Total: "); Serial.print(totalMilliLitres / 1000.0); Serial.print(" L | ");
    Serial.print("Turbidity: "); Serial.println(turbidityValue); // <-- NEW

    // --- EMERGENCY ALERT LOGIC ---
    if (flowRate > alertThreshold && (millis() - lastAlertTime > alertInterval)) {
      Serial.println("🚨 EMERGENCY! Sending Telegram Alert...");
      String msg = "🚨 *EMERGENCY ALERT* 🚨\nMassive flow: " + String(flowRate) + " L/min";
      bot.sendMessage(CHAT_ID, msg, "Markdown");
      lastAlertTime = millis(); 
    }

    pulseCount = 0;
    attachInterrupt(digitalPinToInterrupt(SENSOR_PIN), pulseCounter, FALLING);
  }

  // --- EVERY 10 SECONDS: Push to Firebase ---
  if (millis() - lastFirebaseTime > firebaseInterval) {
    if (Firebase.ready()) {
      Serial.print("☁️ Pushing data to Firebase... ");
      
      // Push Flow Rate
      if (Firebase.RTDB.pushFloat(&fbdo, "/WaterData/FlowRate", flowRate)) {
        Serial.print("Success! ");
      } else {
        Serial.print("FAILED: "); Serial.print(fbdo.errorReason());
      }
      
      // Push Total Volume & Turbidity
      Firebase.RTDB.pushFloat(&fbdo, "/WaterData/TotalVolume", (totalMilliLitres / 1000.0));
      Firebase.RTDB.pushInt(&fbdo, "/WaterData/Turbidity", turbidityValue); // <-- NEW
      
      Serial.println();
    }
    lastFirebaseTime = millis();
  }
}