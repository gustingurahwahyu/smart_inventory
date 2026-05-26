# 📱 ESP32 RFID Integration Guide

## 🎯 Overview

ESP32 RFID reader akan:
1. Membaca RFID card
2. Mengirim UID ke API `/api/rfid-scan`
3. Menerima response (Item baru / Status update)
4. Menampilkan di LCD
5. Beep buzzer sebagai notifikasi

---

## 📦 Hardware Requirements

### Components:
- **1x ESP32 Development Board** (NodeMCU or similar)
- **1x RC522 RFID Reader Module** (SPI)
- **1x 16x2 LCD Display** (I2C with PCF8574 module)
- **1x Buzzer** (Active or Passive, 5V)
- **RFID Cards/Tags** (any standard 13.56MHz)
- **Jumper wires** (male-to-female)
- **USB Cable** (micro-USB untuk programming)

### Optional:
- **Power Bank** (untuk supply ESP32 di lapangan)
- **Relay Module** (untuk control external devices)
- **Temperature/Humidity Sensor**

---

## 🔌 Wiring Diagram

```
ESP32 PIN CONFIGURATION:
═════════════════════════════════════

RC522 RFID (SPI Mode):
┌─────────────────────────────┐
│ RFID  │ ESP32 GPIO │ Notes │
├───────┼────────────┼───────┤
│ RST   │ 27         │       │
│ SS    │ 5 (CS)     │       │
│ MOSI  │ 23         │       │
│ MISO  │ 19         │       │
│ SCK   │ 18         │       │
│ GND   │ GND        │       │
│ 3.3V  │ 3.3V       │       │
└─────────────────────────────┘

I2C Devices (SDA=21, SCL=22):
┌─────────────────────────────┐
│ Device │ ESP32 GPIO │ Addr  │
├────────┼────────────┼───────┤
│ LCD    │ SDA=21     │ 0x27  │
│ LCD    │ SCL=22     │       │
│ GND    │ GND        │       │
│ VCC    │ 5V         │       │
└─────────────────────────────┘

Buzzer:
┌─────────────────────────────┐
│ Buzzer + → GPIO 4           │
│ Buzzer - → GND              │
└─────────────────────────────┘
```

---

## 🛠️ Setup Instructions

### Step 1: Install Arduino IDE
1. Download dari: https://www.arduino.cc/en/software
2. Install & buka Arduino IDE

### Step 2: Add ESP32 Board
1. File → Preferences
2. Di "Additional Boards Manager URLs", tambahkan:
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
3. Tools → Board Manager → Cari "ESP32" → Install by Espressif Systems
4. Tools → Board → Pilih "ESP32 Dev Module" (atau sesuai board Anda)

### Step 3: Install Required Libraries
1. Sketch → Include Library → Manage Libraries
2. Install libraries berikut:
   - **MFRC522** (by miguelbalboa) - RFID Reader
   - **LiquidCrystal I2C** (by Frank de Brabander) - LCD I2C
   - **ArduinoJson** (by Benoit Blanchon) - JSON parsing
   - **HTTPClient** (built-in, seharusnya sudah ada)

### Step 4: Configure Code
Di file `ESP32_RFID_Code.ino`, update konfigurasi:

```cpp
// Line 30-31: WiFi Credentials
const char* ssid = "YOUR_WIFI_SSID";           // ← Ganti dengan WiFi Anda
const char* password = "YOUR_WIFI_PASSWORD";   // ← Ganti password WiFi

// Line 34: Server URL
const char* serverUrl = "http://192.168.1.100:3000/api/rfid-scan";
// ↑ Ganti 192.168.1.100 dengan IP address PC Anda!

// Line 35: Secret Key (optional, untuk security)
const char* secretKey = "your_rfid_secret_key_here";
```

**Cara cari IP PC Anda:**
- **Windows**: Buka CMD → ketik `ipconfig` → cari "IPv4 Address"
- **Mac/Linux**: Buka Terminal → ketik `ifconfig` → cari inet address

### Step 5: Upload Sketch ke ESP32
1. Hubungkan ESP32 ke PC via USB cable
2. Tools → Port → Pilih COM port (cek di Device Manager)
3. Tools → Upload Speed → 921600 (lebih cepat)
4. Sketch → Upload (atau Ctrl+U)
5. Wait hingga "Leaving... Hard resetting via RTS pin" ✅

### Step 6: Test di Serial Monitor
1. Tools → Serial Monitor
2. Set baud rate ke **115200**
3. Amati output saat boot

---

## 🔧 Configuration Details

### WiFi Connection
```cpp
// Automatic WiFi reconnect jika putus
// Timeout: 10 detik, max retry: 20x
// Akan restart jika gagal connect
```

### RFID Reading
```cpp
// Baca card UID dalam format HEX uppercase
// Contoh: A1B2C3D4E5F6
// Auto send ke server setelah detect
```

### LCD Display
```
I2C Address: 0x27 (default)
Jika tidak display, cari address:
Tools → Serial Monitor → Ketik:
    #include <Wire.h>
    void setup() {
      Wire.begin();
      for(byte i = 8; i < 120; i++) {
        Wire.beginTransmission(i);
        if(Wire.endTransmission() == 0)
          Serial.println(i);
      }
    }
    void loop() {}
```

### Buzzer Beep Pattern
```cpp
// Success: 1 beep (100ms)
// New Item: 2 beeps (150ms each)
// Error: 3 beeps (100ms each)
```

---

## 📡 API Endpoint

### Endpoint
```
POST /api/rfid-scan
```

### Request Format
```json
{
  "uid": "A1B2C3D4",
  "secret_key": "your_rfid_secret_key_here"
}
```

### Response Success (New Item)
```json
{
  "status": "success",
  "action": "new",
  "uid": "A1B2C3D4",
  "message": "Item baru terdeteksi. Silakan daftar di aplikasi",
  "timestamp": "2026-05-27T10:00:00.000Z"
}
```

### Response Success (Existing Item)
```json
{
  "status": "success",
  "action": "updated",
  "uid": "A1B2C3D4",
  "nama_barang": "Laptop Dell",
  "barang_status": "KELUAR",
  "message": "Laptop Dell - Status: KELUAR",
  "timestamp": "2026-05-27T10:00:00.000Z"
}
```

### Response Error
```json
{
  "status": "error",
  "action": "new",
  "uid": "A1B2C3D4",
  "message": "Database error or UID invalid",
  "timestamp": "2026-05-27T10:00:00.000Z"
}
```

---

## 🧪 Testing Checklist

- [ ] ESP32 bisa connect ke WiFi
- [ ] LCD display "Ready to scan"
- [ ] RFID card bisa dibaca (UID di LCD)
- [ ] Buzzer beep saat card detected
- [ ] ESP32 bisa POST ke `/api/rfid-scan`
- [ ] Response ditampilkan di LCD
- [ ] Status item berubah di web app
- [ ] Log barang terbuat di database

---

## 🐛 Troubleshooting

### Problem 1: ESP32 tidak bisa upload
**Solution:**
- Cek USB cable (harus data cable, bukan charging only)
- Install CH340 driver (jika menggunakan board dengan CH340)
- Coba baud rate 115200

### Problem 2: WiFi tidak connect
**Solution:**
- Pastikan WiFi SSID & password benar
- Cek ESP32 suport WiFi 2.4GHz (5GHz tidak support)
- Coba restart router

### Problem 3: LCD tidak muncul apa-apa
**Solution:**
- Cek I2C address (default 0x27, bisa 0x3F juga)
- Adjust LCD contrast dengan potensio di belakang LCD module
- Cek GND & VCC connection

### Problem 4: RFID tidak baca kartu
**Solution:**
- Cek pin configuration (RST=27, SS=5, dll)
- Coba reset RFID module
- RFID card mungkin sudah rusak, coba card lain

### Problem 5: Server error 401 (Secret key invalid)
**Solution:**
- Pastikan secret_key di ESP32 sama dengan di `.env.local`
- Set environment variable:
  ```
  RFID_SECRET_KEY=your_rfid_secret_key_here
  ```

### Problem 6: Server error 404 (Endpoint not found)
**Solution:**
- Pastikan API route sudah dibuat di `/api/rfid-scan`
- Check URL di ESP32 code (IP address & port)
- Coba test endpoint pake Postman/Curl

---

## 📊 Database Integration

Setiap kali RFID card di-scan:

1. **Barang baru** (UID belum ada):
   - Status: `new`
   - Pesan: "Register di aplikasi"
   - Buzzer: 2x beep
   - LCD: "NEW ITEM"

2. **Barang existing** (UID sudah ada):
   - Status di-toggle: `ADA` ↔ `KELUAR`
   - Create log entry otomatis
   - Buzzer: 1x beep
   - LCD: Tampil nama item & status baru

---

## 🔐 Security Best Practices

1. **Ganti Default Secret Key**
   ```
   RFID_SECRET_KEY=super_secret_key_yang_kompleks_123!@#
   ```

2. **Gunakan HTTPS di Production**
   ```cpp
   // Sekarang: http://192.168.1.100:3000
   // Production: https://your-domain.com
   ```

3. **Limit API Rate** (prevent DoS):
   ```
   Implementasi di Next.js middleware
   ```

4. **Validate UID Format**:
   ```
   UID hanya HEX characters (0-9, A-F)
   Max length: 20 characters
   ```

---

## 📚 Useful Links

- ESP32 Pinout: https://randomnerdtutorials.com/esp32-pinout-reference-gpios/
- MFRC522 Library: https://github.com/miguelbalboa/rfid
- LiquidCrystal I2C: https://github.com/johnrickman/LiquidCrystal_I2C
- ArduinoJson: https://arduinojson.org/

---

## 💡 Tips & Tricks

### Tip 1: Power ESP32 dari Power Bank
Gunakan power bank 5V untuk supply ESP32 di lapangan (tidak perlu kabel USB).

### Tip 2: Add Multiple RFID Readers
Bisa menambah lebih banyak RFID reader di lokasi berbeda, semua POST ke API yang sama.

### Tip 3: Logging ke SD Card
Bisa tambahkan SD card module untuk local logging kalau internet down.

### Tip 4: Push Notification
Bisa setup Telegram bot atau WhatsApp API untuk alert saat barang keluar.

---

## 🎓 Next Steps

1. ✅ Setup ESP32 & libraries
2. ✅ Configure WiFi & server URL
3. ✅ Upload sketch ke ESP32
4. ✅ Test RFID scanning
5. ✅ Verify data di web app
6. ⬜ Deploy ke production
7. ⬜ Add more RFID readers
8. ⬜ Implement notifications

---

**Questions? Check the API documentation at http://localhost:3000/api/rfid-scan** 🚀
