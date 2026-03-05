#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <time.h>
#include <math.h>

// =====================
// 1. CREDENTIALS
// =====================
#define WIFI_SSID "giri"
#define WIFI_PASSWORD "11223344"

#define API_KEY "AIzaSyBdkNV2OoJYHzgaHYKmAkvqfPBVE4BraAo"
#define DATABASE_URL "https://ats-monitoring-c0e46-default-rtdb.firebaseio.com"
#define DATABASE_SECRET "vEyLUPiIVGuS8fdykAu5bdyCyqz7k3OBqGLLdg7W"

// =====================
// 2. PINS
// =====================
#define FSR_PIN     34
#define MIC_PIN     35
#define THERM_PIN   32   // 🔥 Thermistor ADC pin
#define BUTTON_PIN  26

#define STATUS_LED_PIN   14
#define RECORD_LED_PIN   13

// =====================
// GRIP CALIBRATION
// =====================
float gripMinV = 0.15;
float gripMaxV = 2.90;

// =====================
// FIREBASE
// =====================
FirebaseData fbdo;
FirebaseConfig config;

// =====================
// GLOBALS
// =====================
bool timeValid = false;


// =====================
// STABLE GRIP READ
// =====================
float readGripVoltage() {

  analogRead(FSR_PIN);
  analogRead(FSR_PIN);
  delay(5);

  long sum = 0;
  for (int i = 0; i < 20; i++) {
    sum += analogRead(FSR_PIN);
    delay(2);
  }

  float volts = (sum / 20.0) * (3.3 / 4095.0);
  if (volts < gripMinV) volts = gripMinV;
  return volts;
}


// =====================
// THERMISTOR READ
// =====================
float readTemperature() {

  const float SERIES_RESISTOR = 10000.0;
  const float NOMINAL_RESISTANCE = 10000.0;
  const float NOMINAL_TEMPERATURE = 25.0;
  const float BETA = 3950.0;

  long sum = 0;
  for (int i = 0; i < 20; i++) {
    sum += analogRead(THERM_PIN);
    delay(2);
  }

  float adc = sum / 20.0;
  float voltage = adc * (3.3 / 4095.0);

  // Avoid divide-by-zero
  if (voltage <= 0.01) return -100.0;

  float resistance = SERIES_RESISTOR * (3.3 / voltage - 1.0);

  float steinhart;
  steinhart = resistance / NOMINAL_RESISTANCE;
  steinhart = log(steinhart);
  steinhart /= BETA;
  steinhart += 1.0 / (NOMINAL_TEMPERATURE + 273.15);
  steinhart = 1.0 / steinhart;
  steinhart -= 273.15;

  return steinhart;  // °C
}


// =====================
// SETUP
// =====================
void setup() {

  Serial.begin(115200);

  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(STATUS_LED_PIN, OUTPUT);
  pinMode(RECORD_LED_PIN, OUTPUT);

  digitalWrite(STATUS_LED_PIN, LOW);
  digitalWrite(RECORD_LED_PIN, LOW);

  analogSetAttenuation(ADC_11db);

  // ---- WiFi ----
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(300);
  }
  Serial.println("\nConnected!");

  // ---- Time Sync (IST) ----
  configTime(19800, 0, "time.google.com", "time.cloudflare.com");

  Serial.print("Syncing time");
  time_t now;
  int retry = 0;

  while ((now = time(nullptr)) < 1700000000 && retry < 30) {
    Serial.print(".");
    delay(500);
    retry++;
  }

  if (now >= 1700000000) {
    timeValid = true;
    Serial.println("\nTime synced successfully!");
  } else {
    Serial.println("\nNTP FAILED");
    timeValid = false;
  }

  // ---- Firebase ----
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;
  config.signer.tokens.legacy_token = DATABASE_SECRET;

  Firebase.begin(&config, nullptr);
  Firebase.reconnectWiFi(true);

  digitalWrite(STATUS_LED_PIN, HIGH);
  Serial.println("System Ready");
}


// =====================
// LOOP
// =====================
void loop() {

  if (digitalRead(BUTTON_PIN) == LOW) {
    delay(50);

    if (digitalRead(BUTTON_PIN) == LOW) {

      Serial.println("Recording Started");
      digitalWrite(RECORD_LED_PIN, HIGH);

      // ---- Grip ----
      float gripVoltage = readGripVoltage() * 2;

      float gripPct;
      if (gripVoltage >= gripMaxV) {
        gripPct = 100.0;
      } else {
        gripPct = (gripVoltage - gripMinV) /
                  (gripMaxV - gripMinV) * 100.0;
      }

      gripPct = sqrt(gripPct / 100.0) * 100.0;
      if (gripPct > 100.0) gripPct = 100.0;

      // ---- Mic (~3s) ----
      long micSum = 0;
      int samples = 2000;
      for (int i = 0; i < samples; i++) {
        micSum += abs(analogRead(MIC_PIN) - 1800);
        delay(1);
      }
      float avgMicLevel = micSum / (float)samples;

      // ---- Temperature ----
      float temperature = readTemperature();

      // ---- Timestamp ----
      int timestamp;
      time_t now = time(nullptr);

      if (timeValid && now > 1700000000) {
        timestamp = (int)now;
      } else {
        timestamp = millis();
      }

      // ---- Firebase JSON ----
      FirebaseJson json;
      json.set("timestamp", timestamp);
      json.set("time_valid", timeValid);
      json.set("grip_volts", gripVoltage);
      json.set("grip_pct", gripPct);
      json.set("mic_level", avgMicLevel);
      json.set("temperature_c", temperature);
      json.set("status", "pending");

      if (Firebase.RTDB.pushJSON(&fbdo, "/als_data", &json)) {
        Serial.println("Data Sent");
      } else {
        Serial.println(fbdo.errorReason());
      }

      digitalWrite(RECORD_LED_PIN, LOW);
      Serial.println("Recording Finished");

      while (digitalRead(BUTTON_PIN) == LOW);
      delay(5000);
    }
  }
}