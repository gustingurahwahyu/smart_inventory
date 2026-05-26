/**
 * ESP32 RFID Smart Inventory System
 * 
 * Hardware Requirements:
 * - ESP32 Board
 * - RC522 RFID Reader Module (I2C or SPI)
 * - 16x2 LCD Display (I2C)
 * - Buzzer (Active or Passive)
 * - RFID Cards/Tags
 * 
 * Pin Configuration:
 * RC522 (SPI):
 *   - SCK   → GPIO 18
 *   - MOSI  → GPIO 23
 *   - MISO  → GPIO 19
 *   - SS    → GPIO 5 (CS)
 *   - RST   → GPIO 27
 * 
 * I2C (LCD & RFID Reader if using I2C):
 *   - SDA → GPIO 21
 *   - SCL → GPIO 22
 * 
 * Buzzer → GPIO 4
 * 
 * Author: Smart Inventory System
 * Date: May 2026
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <MFRC522.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <ArduinoJson.h>

// ============= CONFIGURATION =============

// WiFi Settings
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server Settings
const char* serverUrl = "http://192.168.1.100:3000/api/rfid-scan";  // Change IP to your PC
const char* secretKey = "your_rfid_secret_key_here";

// Pin Definitions
#define RST_PIN 27
#define SS_PIN 5
#define BUZZER_PIN 4

// LCD Configuration (I2C Address 0x27, 16x2)
LiquidCrystal_I2C lcd(0x27, 16, 2);

// RFID Reader
MFRC522 rfid(SS_PIN, RST_PIN);

// ============= SETUP =============

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\n========== ESP32 RFID Smart Inventory ==========");
  
  // Initialize Pins
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);
  
  // Initialize I2C
  Wire.begin(21, 22);  // SDA=21, SCL=22
  
  // Initialize LCD
  lcd.init();
  lcd.backlight();
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Smart Inventory");
  lcd.setCursor(0, 1);
  lcd.print("Initializing...");
  Serial.println("LCD initialized");
  
  // Initialize SPI & RFID
  SPI.begin(18, 19, 23, 5);  // SCK, MISO, MOSI, SS
  rfid.PCD_Init();
  Serial.println("RFID Reader initialized");
  
  // Connect WiFi
  connectToWiFi();
  
  delay(2000);
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Ready to scan");
  lcd.setCursor(0, 1);
  lcd.print("Place card...");
}

// ============= MAIN LOOP =============

void loop() {
  // Look for new cards
  if (!rfid.PICC_IsNewCardPresent()) {
    return;
  }

  // Select one of the cards
  if (!rfid.PICC_ReadCardSerial()) {
    return;
  }

  // Read UID
  String uid = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    uid += String(rfid.uid.uidByte[i] < 0x10 ? "0" : "");
    uid += String(rfid.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();

  Serial.print("Card UID: ");
  Serial.println(uid);

  // Display reading on LCD
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("UID: ");
  lcd.setCursor(5, 0);
  lcd.print(uid.substring(0, 11));
  lcd.setCursor(0, 1);
  lcd.print("Scanning...");

  // Beep when card detected
  beep(200);

  // Send to server
  sendRFIDToServer(uid);

  // Halt card
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();

  delay(2000);
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("Ready to scan");
  lcd.setCursor(0, 1);
  lcd.print("Place card...");
}

// ============= WiFi FUNCTIONS =============

void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("WiFi...");
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
    
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("WiFi OK");
    lcd.setCursor(0, 1);
    lcd.print(WiFi.localIP().toString());
    
    delay(2000);
  } else {
    Serial.println("\nFailed to connect WiFi");
    
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("WiFi FAILED");
    lcd.setCursor(0, 1);
    lcd.print("Retrying...");
    
    delay(2000);
    connectToWiFi();  // Retry
  }
}

// ============= RFID FUNCTIONS =============

void sendRFIDToServer(String uid) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected!");
    displayError("WiFi Error");
    beep(100);
    beep(100);
    return;
  }

  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");

  // Create JSON payload
  StaticJsonDocument<256> doc;
  doc["uid"] = uid;
  doc["secret_key"] = secretKey;

  String jsonString;
  serializeJson(doc, jsonString);

  Serial.print("Sending: ");
  Serial.println(jsonString);

  // Send POST request
  int httpCode = http.POST(jsonString);

  if (httpCode > 0) {
    String response = http.getString();
    Serial.print("Response: ");
    Serial.println(response);

    // Parse response
    StaticJsonDocument<512> responseDoc;
    DeserializationError error = deserializeJson(responseDoc, response);

    if (!error) {
      const char* status = responseDoc["status"];
      const char* action = responseDoc["action"];
      const char* message = responseDoc["message"];
      const char* barang_status = responseDoc["barang_status"];

      if (strcmp(status, "success") == 0) {
        if (strcmp(action, "new") == 0) {
          // New item
          Serial.println("New item detected!");
          displaySuccess("NEW ITEM", "Register in app");
          beep(150);
          beep(150);
        } else if (strcmp(action, "updated") == 0) {
          // Existing item - show status
          String displayMsg = String(barang_status);
          Serial.print("Item Status: ");
          Serial.println(displayMsg);
          displaySuccess("Success", displayMsg);
          beep(100);
        }
      } else {
        displayError("Error: " + String(message));
        beep(100);
        beep(100);
        beep(100);
      }
    } else {
      displayError("JSON Error");
      beep(100);
      beep(100);
      beep(100);
    }
  } else {
    Serial.print("HTTP Error: ");
    Serial.println(httpCode);
    displayError("Server Error");
    beep(100);
    beep(100);
    beep(100);
  }

  http.end();
}

// ============= LCD DISPLAY FUNCTIONS =============

void displaySuccess(String line1, String line2) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(line1);
  lcd.setCursor(0, 1);
  lcd.print(line2);
  delay(3000);
}

void displayError(String message) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("ERROR");
  lcd.setCursor(0, 1);
  lcd.print(message.substring(0, 16));
  delay(2000);
}

// ============= BUZZER FUNCTIONS =============

void beep(int duration) {
  digitalWrite(BUZZER_PIN, HIGH);
  delay(duration);
  digitalWrite(BUZZER_PIN, LOW);
  delay(100);
}

void errorBeep() {
  beep(100);
  delay(100);
  beep(100);
  delay(100);
  beep(100);
}

void successBeep() {
  beep(200);
  delay(100);
  beep(200);
}

// ============= DEBUG FUNCTIONS =============

void printWiFiStatus() {
  Serial.print("WiFi Status: ");
  switch (WiFi.status()) {
    case WL_IDLE_STATUS:
      Serial.println("IDLE");
      break;
    case WL_NO_SSID_AVAIL:
      Serial.println("NO_SSID_AVAILABLE");
      break;
    case WL_SCAN_COMPLETED:
      Serial.println("SCAN_COMPLETED");
      break;
    case WL_CONNECTED:
      Serial.println("CONNECTED");
      break;
    case WL_CONNECT_FAILED:
      Serial.println("CONNECT_FAILED");
      break;
    case WL_CONNECTION_LOST:
      Serial.println("CONNECTION_LOST");
      break;
    case WL_DISCONNECTED:
      Serial.println("DISCONNECTED");
      break;
    default:
      Serial.println("UNKNOWN");
  }
}
