
#include <WiFi.h>
#include <HTTPClient.h>

// ================================
// WIFI CONFIGURATION
// ================================

const char* ssid = "vivo Y03";
const char* password = "buqax8upkzbss";

// FastAPI endpoint
const char* serverUrl =
  "http://10.40.142.113:8000/api/v1/sensor-readings";

// ================================
// SENSOR PINS
// ================================

#define SOIL_PIN 34
#define WATER_PIN 35

// ================================
// CALIBRATION VALUES
// ================================

// Soil moisture
const int SOIL_DRY = 1000;
const int SOIL_WET = 200;

// Water level
const int WATER_EMPTY = 0;
const int WATER_FULL = 2000;

// ================================
// READ SENSOR AVERAGE
// ================================

int readAverage(int pin) {
  int total = 0;

  for (int i = 0; i < 10; i++) {
    total += analogRead(pin);
    delay(50);
  }

  return total / 10;
}

// ================================
// CALCULATE SOIL MOISTURE
// ================================

float calculateSoilMoisture(int raw) {
  float percentage =
    ((float)(SOIL_DRY - raw) /
    (SOIL_DRY - SOIL_WET)) * 100.0;

  return constrain(percentage, 0.0, 100.0);
}

// ================================
// CALCULATE WATER LEVEL
// ================================

float calculateWaterLevel(int raw) {
  float percentage =
    ((float)(raw - WATER_EMPTY) /
    (WATER_FULL - WATER_EMPTY)) * 100.0;

  return constrain(percentage, 0.0, 100.0);
}

// ================================
// SETUP
// ================================

void setup() {
  Serial.begin(115200);

  Serial.println();
  Serial.println("AgroSense - ESP32");

  WiFi.begin(ssid, password);

  Serial.print("Connecting to Wi-Fi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("Wi-Fi connected!");

  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());
}

// ================================
// MAIN LOOP
// ================================

void loop() {

  // Read sensors
  int soilValue = readAverage(SOIL_PIN);
  int waterValue = readAverage(WATER_PIN);

  // Calculate percentages
  float soilMoisture = calculateSoilMoisture(soilValue);
  float waterLevel = calculateWaterLevel(waterValue);

  // Display readings
  Serial.println("---------------------------");

  Serial.print("Soil raw: ");
  Serial.println(soilValue);

  Serial.print("Soil moisture: ");
  Serial.print(soilMoisture, 2);
  Serial.println("%");

  Serial.print("Water raw: ");
  Serial.println(waterValue);

  Serial.print("Water level: ");
  Serial.print(waterLevel, 2);
  Serial.println("%");

  // Send data to FastAPI
  if (WiFi.status() == WL_CONNECTED) {

    WiFiClient client;
    HTTPClient http;

    http.begin(client, serverUrl);
    http.addHeader("Content-Type", "application/json");

    String payload = "{";

    payload += "\"soil_raw\":" + String(soilValue) + ",";
    payload += "\"soil_moisture\":" + String(soilMoisture, 2) + ",";
    payload += "\"water_raw\":" + String(waterValue) + ",";
    payload += "\"water_level\":" + String(waterLevel, 2);

    payload += "}";

    Serial.println("Sending data to FastAPI...");

    int httpResponseCode = http.POST(payload);

    if (httpResponseCode > 0) {
      Serial.print("HTTP response: ");
      Serial.println(httpResponseCode);

      Serial.println(http.getString());
    } else {
      Serial.print("HTTP error: ");
      Serial.println(http.errorToString(httpResponseCode));
    }

    http.end();

  } else {
    Serial.println("Wi-Fi disconnected!");
  }

  Serial.println("---------------------------");

  // Send readings every 10 seconds
  delay(10000);
}
