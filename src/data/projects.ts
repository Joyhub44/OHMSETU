export interface BomItem {
  item: string;
  qty: number;
  spec: string;
  /** Indicative Indian retail price range per unit, INR */
  inr: [number, number];
  component?: string; // slug in Component Universe
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  summary: string;
  application: string;
  objectives: string[];
  components: string[];
  bom: BomItem[];
  connections: Array<{ from: string; to: string; note?: string }>;
  labPreset?: string;
  simulationNote: string;
  steps: string[];
  code?: { language: string; filename: string; source: string; explanation: string[] };
  expected: string[];
  troubleshooting: Array<{ problem: string; fix: string }>;
  improvements: string[];
  designMath: Array<{ label: string; value: string }>;
}

export const PRICE_NOTE =
  "Indicative Indian retail price ranges (local markets and online stores such as Robu.in, Robocraze, Evelta, element14 India), late 2026. Prices vary by brand and seller; verify before purchasing.";

export const PROJECTS: Project[] = [
  {
    slug: "first-led-circuit",
    title: "Your first LED circuit",
    category: "Basic electronics",
    difficulty: "Beginner",
    duration: "20 minutes",
    summary: "Light an LED safely from 5 V and learn why every LED needs a series resistor.",
    application: "Every power indicator on a phone charger, router or appliance is this circuit.",
    objectives: ["Read a resistor colour code", "Identify LED polarity", "Calculate a current-limiting resistor", "Measure voltage and current with a multimeter"],
    components: ["led-red-5mm", "resistor"],
    bom: [
      { item: "Red LED, 5 mm", qty: 1, spec: "V_F ≈ 2.0 V @ 20 mA", inr: [2, 5], component: "led-red-5mm" },
      { item: "Resistor 220 Ω, ¼ W", qty: 1, spec: "Red-Red-Brown-Gold", inr: [1, 2], component: "resistor" },
      { item: "Breadboard (400 tie-points)", qty: 1, spec: "Half size", inr: [70, 150] },
      { item: "5 V source", qty: 1, spec: "USB breadboard power module or Arduino 5V pin", inr: [60, 150] },
      { item: "Jumper wires", qty: 3, spec: "Male–male", inr: [1, 3] },
    ],
    connections: [
      { from: "+5 V", to: "Resistor lead 1" },
      { from: "Resistor lead 2", to: "LED anode (long leg)" },
      { from: "LED cathode (short leg, flat side)", to: "GND" },
    ],
    labPreset: "led-basic",
    simulationNote: "Fully simulated in the Virtual Lab with the MNA solver and a red-LED device model.",
    steps: [
      "Place the LED across a breadboard row gap so each leg is in a different column strip. Note which leg is longer (anode).",
      "Insert the 220 Ω resistor from the anode's column to an empty column.",
      "Connect the free resistor end to the +5 V rail with a jumper.",
      "Connect the cathode column to the GND rail.",
      "Power on. The LED should glow steadily. Measure the voltage across the LED (≈1.9–2.0 V) and across the resistor (≈3.0 V).",
      "Break the circuit and insert the multimeter in series (current mode) to read ≈13–14 mA.",
    ],
    expected: ["LED glows steadily", "V_LED ≈ 1.9–2.0 V, V_R ≈ 3.0 V", "I ≈ 13–14 mA (simulation: 13.9 mA)"],
    troubleshooting: [
      { problem: "LED does not light", fix: "Reverse the LED: the long leg must go toward +5 V. Check the rails are powered." },
      { problem: "LED is very dim", fix: "Check the resistor colour bands; 2.2 kΩ (Red-Red-Red) looks similar to 220 Ω." },
      { problem: "Multimeter shows 0 A", fix: "In current mode the meter must be in series, and probes must use the mA/A socket." },
    ],
    improvements: ["Add a push button in series", "Try different colours and compare forward voltages", "Use a potentiometer to dim the LED (keep a fixed minimum resistor!)"],
    designMath: [
      { label: "Resistor", value: "R = (5 − 2.0) / 0.015 = 200 Ω → nearest standard 220 Ω" },
      { label: "Current", value: "I ≈ (5 − 1.95) / 220 ≈ 13.9 mA" },
      { label: "Resistor power", value: "P = I²R ≈ 42 mW (¼ W part is plenty)" },
    ],
  },
  {
    slug: "ne555-led-blinker",
    title: "555 timer LED blinker",
    category: "Analog electronics",
    difficulty: "Beginner",
    duration: "45 minutes",
    summary: "Build an astable oscillator that flashes an LED about 1.5 times per second, no microcontroller needed.",
    application: "Hazard beacons, toy lights, tone generators and clock signals use this oscillator.",
    objectives: ["Understand RC timing", "Wire an 8-pin IC correctly", "Calculate frequency and duty cycle"],
    components: ["ne555", "electrolytic-capacitor", "ceramic-capacitor", "resistor", "led-red-5mm"],
    bom: [
      { item: "NE555 timer IC", qty: 1, spec: "DIP-8", inr: [8, 20], component: "ne555" },
      { item: "Resistor 1 kΩ (R1)", qty: 1, spec: "Brown-Black-Red", inr: [1, 2], component: "resistor" },
      { item: "Resistor 10 kΩ (R2)", qty: 1, spec: "Brown-Black-Orange", inr: [1, 2], component: "resistor" },
      { item: "Resistor 330 Ω (LED)", qty: 1, spec: "Orange-Orange-Brown", inr: [1, 2], component: "resistor" },
      { item: "Electrolytic capacitor 47 µF, 25 V", qty: 1, spec: "Timing capacitor", inr: [3, 6], component: "electrolytic-capacitor" },
      { item: "Ceramic capacitor 10 nF", qty: 1, spec: "On CTRL pin 5", inr: [1, 3], component: "ceramic-capacitor" },
      { item: "Red LED", qty: 1, spec: "5 mm", inr: [2, 5], component: "led-red-5mm" },
      { item: "9 V battery + snap", qty: 1, spec: "Or 5–9 V DC supply", inr: [30, 70] },
      { item: "Breadboard + jumpers", qty: 1, spec: "", inr: [80, 160] },
    ],
    connections: [
      { from: "Pin 8 (VCC) and pin 4 (RESET)", to: "+9 V" },
      { from: "Pin 1 (GND)", to: "0 V" },
      { from: "R1 (1 kΩ)", to: "+9 V ↔ pin 7" },
      { from: "R2 (10 kΩ)", to: "pin 7 ↔ pins 6 & 2 (joined)" },
      { from: "47 µF capacitor", to: "pins 6/2 (+) ↔ GND (−)" },
      { from: "10 nF capacitor", to: "pin 5 ↔ GND" },
      { from: "Pin 3 (OUT)", to: "330 Ω → LED anode; LED cathode → GND" },
    ],
    simulationNote: "The 555's internal comparators and flip-flop are not yet in the Virtual Lab device library. The component page shows the analytically calculated waveforms; full 555 simulation is on the roadmap.",
    steps: [
      "Place the 555 across the breadboard's centre gap with the notch facing left (pin 1 bottom-left).",
      "Connect pins 8 and 4 to +V, pin 1 to GND.",
      "Join pins 2 and 6 with a short jumper.",
      "Fit R1 between +V and pin 7, and R2 between pin 7 and the pin 2/6 junction.",
      "Insert the 47 µF capacitor from pin 2/6 to GND, observing polarity (stripe to GND).",
      "Add the 10 nF capacitor from pin 5 to GND.",
      "Connect pin 3 through 330 Ω to the LED anode, cathode to GND.",
      "Connect the battery. The LED should blink at roughly 1.5 Hz.",
    ],
    expected: ["LED blinks ≈ 1.46 times per second", "ON time ≈ 0.36 s, OFF time ≈ 0.33 s (duty ≈ 52%)"],
    troubleshooting: [
      { problem: "LED stays on", fix: "Check the capacitor polarity and that pins 2 and 6 are joined." },
      { problem: "Nothing happens", fix: "Pin 4 (RESET) must be tied to +V. Check the IC orientation." },
      { problem: "Blinks far too fast", fix: "Check the capacitor value (47 µF vs 4.7 µF)." },
    ],
    improvements: ["Replace R2 with a 100 kΩ potentiometer + 1 kΩ for adjustable speed", "Drive a piezo speaker with a 10 nF timing capacitor to make a tone", "Add a diode across R2 for duty cycles below 50%"],
    designMath: [
      { label: "Frequency", value: "f = 1.44 / ((1k + 2×10k) × 47 µF) ≈ 1.46 Hz" },
      { label: "Duty cycle", value: "D = (1k + 10k) / (1k + 20k) ≈ 52%" },
    ],
  },
  {
    slug: "arduino-night-light",
    title: "Arduino automatic night light",
    category: "Arduino projects",
    difficulty: "Beginner",
    duration: "1 hour",
    summary: "An LDR senses darkness and an Arduino turns an LED on automatically, with hysteresis to avoid flicker.",
    application: "Automatic street lights and porch lights use the same sensing logic.",
    objectives: ["Build an LDR voltage divider", "Read analog inputs", "Implement hysteresis in firmware"],
    components: ["arduino-uno-r3", "ldr-gl5528", "resistor", "led-red-5mm"],
    bom: [
      { item: "Arduino Uno R3 (or compatible)", qty: 1, spec: "ATmega328P", inr: [400, 750], component: "arduino-uno-r3" },
      { item: "LDR (GL5528)", qty: 1, spec: "10–20 kΩ at 10 lux", inr: [5, 15], component: "ldr-gl5528" },
      { item: "Resistor 10 kΩ", qty: 1, spec: "Divider", inr: [1, 2], component: "resistor" },
      { item: "Resistor 220 Ω", qty: 1, spec: "LED", inr: [1, 2], component: "resistor" },
      { item: "White or yellow LED", qty: 1, spec: "5 mm", inr: [2, 6], component: "led-red-5mm" },
      { item: "Breadboard + jumpers", qty: 1, spec: "", inr: [80, 160] },
    ],
    connections: [
      { from: "5V", to: "LDR lead 1" },
      { from: "LDR lead 2", to: "A0 and 10 kΩ to GND", note: "Voltage at A0 rises with light" },
      { from: "D9", to: "220 Ω → LED anode; cathode → GND" },
    ],
    simulationNote: "Microcontroller firmware is not executed in the Virtual Lab yet. Use the LDR lab on its component page to explore the divider voltages.",
    steps: [
      "Build the divider: 5V → LDR → A0 node → 10 kΩ → GND.",
      "Connect the LED with its 220 Ω resistor from D9 to GND.",
      "Upload the sketch and open the Serial Monitor at 9600 baud.",
      "Cover the LDR with your hand and note the reading; uncover it and note again.",
      "Set DARK_ON and LIGHT_OFF between those values (keep a gap for hysteresis).",
    ],
    code: {
      language: "cpp",
      filename: "night_light.ino",
      source: `// OHMSETU · Arduino automatic night light
const int LDR_PIN = A0;
const int LED_PIN = 9;

// Thresholds (0–1023). Calibrate using the Serial Monitor.
// Two thresholds create hysteresis so the light doesn't flicker at dusk.
const int DARK_ON   = 300;  // turn ON when reading falls below this
const int LIGHT_OFF = 380;  // turn OFF when reading rises above this

bool lampOn = false;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // Average several samples to reduce noise
  long sum = 0;
  for (int i = 0; i < 8; i++) {
    sum += analogRead(LDR_PIN);
    delay(5);
  }
  int light = sum / 8;

  if (!lampOn && light < DARK_ON) lampOn = true;
  else if (lampOn && light > LIGHT_OFF) lampOn = false;

  digitalWrite(LED_PIN, lampOn ? HIGH : LOW);

  Serial.print("light=");
  Serial.print(light);
  Serial.print(" lamp=");
  Serial.println(lampOn ? "ON" : "OFF");
  delay(200);
}
`,
      explanation: [
        "analogRead returns 0–1023 for 0–5 V. With the LDR on top of the divider, more light means a higher reading.",
        "Averaging 8 samples smooths electrical noise and flickering light sources.",
        "Two thresholds (hysteresis) stop the lamp chattering on and off when the light level hovers near one threshold.",
      ],
    },
    expected: ["Serial readings change smoothly with light", "LED turns on when covered and off in room light without flicker"],
    troubleshooting: [
      { problem: "Readings are stuck near 0 or 1023", fix: "Check the divider wiring; A0 must be at the junction between LDR and 10 kΩ." },
      { problem: "Lamp flickers at dusk", fix: "Widen the gap between DARK_ON and LIGHT_OFF." },
    ],
    improvements: ["Use PWM (analogWrite) to fade the lamp gradually", "Drive a 12 V LED strip via an IRLZ44N MOSFET", "Add a PIR motion sensor so it only lights when someone is present"],
    designMath: [
      { label: "Room light (~100 lux)", value: "R_LDR ≈ 3 kΩ → V_A0 ≈ 3.8 V → reading ≈ 785" },
      { label: "Dark (~1 lux)", value: "R_LDR ≈ 75 kΩ → V_A0 ≈ 0.59 V → reading ≈ 120" },
    ],
  },
  {
    slug: "esp32-smart-irrigation",
    title: "ESP32 smart irrigation monitor",
    category: "Smart agriculture / IoT",
    difficulty: "Intermediate",
    duration: "3–4 hours",
    summary: "Monitor soil moisture, air temperature and humidity on your phone over Wi-Fi, and switch a pump automatically when the soil is dry.",
    application: "Precision irrigation saves water on Indian farms, terrace gardens and greenhouses, especially in water-stressed regions.",
    objectives: ["Read analog and digital sensors on a 3.3 V MCU", "Drive a relay safely", "Serve a live web dashboard from the ESP32", "Design control logic with hysteresis and safety timeouts"],
    components: ["esp32-wroom-32e", "dht22", "relay-5v", "diode-1n4007", "bjt-2n2222a"],
    bom: [
      { item: "ESP32 DevKit (ESP32-WROOM-32E)", qty: 1, spec: "30/38-pin DevKit", inr: [350, 650], component: "esp32-wroom-32e" },
      { item: "Capacitive soil moisture sensor v1.2", qty: 1, spec: "Analog output; corrosion-resistant", inr: [80, 150] },
      { item: "DHT22 / AM2302", qty: 1, spec: "Temperature & humidity", inr: [250, 450], component: "dht22" },
      { item: "5 V single-channel relay module", qty: 1, spec: "With transistor driver and flyback diode on board", inr: [50, 100], component: "relay-5v" },
      { item: "Mini submersible DC pump", qty: 1, spec: "3–6 V DC, ≈100–200 mA", inr: [80, 160] },
      { item: "Resistor 10 kΩ", qty: 1, spec: "DHT22 pull-up", inr: [1, 2], component: "resistor" },
      { item: "5 V 2 A USB adapter", qty: 1, spec: "Powers ESP32 and pump", inr: [150, 300] },
      { item: "Silicone tubing, jumpers, breadboard", qty: 1, spec: "", inr: [100, 200] },
    ],
    connections: [
      { from: "Soil sensor AOUT", to: "GPIO34 (ADC1)", note: "ADC1 works while Wi-Fi is on" },
      { from: "Soil sensor VCC / GND", to: "3V3 / GND" },
      { from: "DHT22 DATA", to: "GPIO4 with 10 kΩ pull-up to 3V3" },
      { from: "Relay module IN", to: "GPIO26" },
      { from: "Relay module VCC / GND", to: "5V (VIN) / GND" },
      { from: "Pump", to: "5 V → relay COM; relay NO → pump +; pump − → GND" },
    ],
    simulationNote: "Firmware runs on real hardware. The relay-driver transistor stage can be explored in the Virtual Lab's transistor-switch preset.",
    steps: [
      "Install the ESP32 board package and the 'DHT sensor library' (Adafruit) in the Arduino IDE.",
      "Wire the sensors as listed. Use GPIO34 for the soil sensor (ADC1).",
      "Calibrate: note the raw value with the probe in dry air (DRY_RAW) and in a glass of water (WET_RAW).",
      "Enter your Wi-Fi name and password, upload, and open the Serial Monitor to find the board's IP address.",
      "Open http://<ip-address>/ on a phone on the same network to see live readings.",
      "Test the pump with a bucket of water before connecting it to plants.",
    ],
    code: {
      language: "cpp",
      filename: "smart_irrigation.ino",
      source: `// OHMSETU · ESP32 smart irrigation monitor
#include <WiFi.h>
#include <WebServer.h>
#include "DHT.h"

const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASSWORD";

const int SOIL_PIN  = 34;   // ADC1 channel (safe with Wi-Fi)
const int DHT_PIN   = 4;
const int RELAY_PIN = 26;
const bool RELAY_ACTIVE_LOW = true;  // most relay modules switch on with LOW

// Calibrate these with your own sensor
const int DRY_RAW = 3000;   // reading in dry air
const int WET_RAW = 1300;   // reading in water

const int PUMP_ON_BELOW  = 35;  // % moisture
const int PUMP_OFF_ABOVE = 55;  // % moisture (hysteresis)
const unsigned long MAX_PUMP_MS = 60UL * 1000;  // safety timeout

DHT dht(DHT_PIN, DHT22);
WebServer server(80);

bool pumpOn = false;
unsigned long pumpStartedAt = 0;
float tempC = NAN, humidity = NAN;
int moisturePct = 0;

void setPump(bool on) {
  pumpOn = on;
  if (on) pumpStartedAt = millis();
  digitalWrite(RELAY_PIN, (on ^ RELAY_ACTIVE_LOW) ? HIGH : LOW);
}

int readMoisturePct() {
  long sum = 0;
  for (int i = 0; i < 16; i++) { sum += analogRead(SOIL_PIN); delay(2); }
  int raw = sum / 16;
  int pct = map(raw, DRY_RAW, WET_RAW, 0, 100);
  return constrain(pct, 0, 100);
}

void handleRoot() {
  String html = "<html><head><meta name='viewport' content='width=device-width'>"
                "<meta http-equiv='refresh' content='5'><title>OHMSETU Irrigation</title></head>"
                "<body style='font-family:sans-serif;background:#050a18;color:#e6edf7;padding:20px'>"
                "<h2 style='color:#22d3ee'>Smart Irrigation</h2>";
  html += "<p>Soil moisture: <b>" + String(moisturePct) + " %</b></p>";
  html += "<p>Air temperature: <b>" + String(tempC, 1) + " &deg;C</b></p>";
  html += "<p>Humidity: <b>" + String(humidity, 1) + " %RH</b></p>";
  html += "<p>Pump: <b>" + String(pumpOn ? "ON" : "OFF") + "</b></p></body></html>";
  server.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  pinMode(RELAY_PIN, OUTPUT);
  setPump(false);
  analogReadResolution(12);
  dht.begin();

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting");
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.print("\\nDashboard: http://");
  Serial.println(WiFi.localIP());

  server.on("/", handleRoot);
  server.begin();
}

unsigned long lastRead = 0;

void loop() {
  server.handleClient();

  if (millis() - lastRead >= 2500) {   // DHT22 needs >= 2 s between reads
    lastRead = millis();
    moisturePct = readMoisturePct();
    float t = dht.readTemperature();
    float h = dht.readHumidity();
    if (!isnan(t)) tempC = t;
    if (!isnan(h)) humidity = h;

    if (!pumpOn && moisturePct < PUMP_ON_BELOW) setPump(true);
    else if (pumpOn && moisturePct > PUMP_OFF_ABOVE) setPump(false);

    Serial.printf("moisture=%d%% temp=%.1fC hum=%.1f%% pump=%s\\n",
                  moisturePct, tempC, humidity, pumpOn ? "ON" : "OFF");
  }

  // Safety: never run the pump longer than MAX_PUMP_MS in one go
  if (pumpOn && millis() - pumpStartedAt > MAX_PUMP_MS) {
    setPump(false);
    Serial.println("Pump timeout: check water supply and sensor.");
  }
}
`,
      explanation: [
        "GPIO34 is an ADC1 input, which keeps working while Wi-Fi is active (ADC2 does not).",
        "map() converts the calibrated raw reading into a 0–100% moisture estimate. Capacitive sensors read lower when wetter.",
        "Hysteresis (35% on, 55% off) prevents rapid pump cycling; the timeout stops a dry tank or failed sensor from running the pump forever.",
        "Readings are taken every 2.5 s because the DHT22 needs at least 2 s between measurements.",
        "The web page auto-refreshes every 5 s. For remote access, publish to an MQTT broker or a Supabase table instead.",
      ],
    },
    expected: ["Serial Monitor shows the IP address and readings every 2.5 s", "Dashboard loads on a phone on the same Wi-Fi", "Pump starts when the probe is dry and stops once wet"],
    troubleshooting: [
      { problem: "Relay clicks but the pump does not run", fix: "Check you used the NO contact and that the pump supply is connected to COM." },
      { problem: "Relay never switches from 3.3 V GPIO", fix: "Some 5 V relay modules need more than 3.3 V on IN. Use a module rated for 3.3 V logic, or add a transistor stage." },
      { problem: "DHT22 reads NaN", fix: "Check the 10 kΩ pull-up and wait 2 s between reads." },
      { problem: "Moisture stuck at 0% or 100%", fix: "Re-calibrate DRY_RAW and WET_RAW for your sensor." },
    ],
    improvements: ["Send data to Supabase or MQTT for history graphs", "Add a water-level float switch to protect the pump", "Solar-power the node with deep sleep between readings", "Add rain forecast logic to skip irrigation"],
    designMath: [
      { label: "Pump current", value: "≈100–200 mA at 5 V: well within the relay's 10 A contact rating" },
      { label: "Supply budget", value: "ESP32 Wi-Fi peaks ≈ 250 mA + pump 200 mA + relay coil 70 mA ⇒ use ≥ 1 A, preferably 2 A" },
    ],
  },
  {
    slug: "lm35-temperature-alarm",
    title: "LM35 over-temperature alarm",
    category: "Sensor interfacing",
    difficulty: "Beginner",
    duration: "1–2 hours",
    summary: "Measure temperature with an LM35 and sound a buzzer through a transistor driver when it exceeds a limit.",
    application: "Protecting batteries, server cabinets, incubators and cold-storage boxes from overheating.",
    objectives: ["Convert an analog voltage to temperature", "Use the internal 1.1 V reference for better resolution", "Drive a load with an NPN transistor"],
    components: ["lm35", "arduino-uno-r3", "bjt-bc547", "resistor", "led-red-5mm"],
    bom: [
      { item: "Arduino Uno R3", qty: 1, spec: "", inr: [400, 750], component: "arduino-uno-r3" },
      { item: "LM35DZ", qty: 1, spec: "TO-92", inr: [40, 110], component: "lm35" },
      { item: "BC547 NPN transistor", qty: 1, spec: "TO-92", inr: [2, 5], component: "bjt-bc547" },
      { item: "Active buzzer 5 V", qty: 1, spec: "≈30 mA", inr: [15, 35] },
      { item: "Resistor 1 kΩ", qty: 1, spec: "Base resistor", inr: [1, 2], component: "resistor" },
      { item: "Resistor 220 Ω + red LED", qty: 1, spec: "Alarm indicator", inr: [3, 7], component: "led-red-5mm" },
      { item: "Ceramic capacitor 100 nF", qty: 1, spec: "Across LM35 supply", inr: [1, 3], component: "ceramic-capacitor" },
    ],
    connections: [
      { from: "LM35 +V_S", to: "5V (100 nF to GND close to the sensor)" },
      { from: "LM35 V_OUT", to: "A0" },
      { from: "LM35 GND", to: "GND" },
      { from: "D7", to: "1 kΩ → BC547 base" },
      { from: "BC547 emitter", to: "GND" },
      { from: "Buzzer +", to: "5V; buzzer − → BC547 collector" },
      { from: "D13", to: "220 Ω → LED → GND" },
    ],
    labPreset: "transistor-switch",
    simulationNote: "The NPN buzzer/LED driver stage is simulated in the Virtual Lab's transistor-switch preset. The LM35 transfer function is calculated on its component page.",
    steps: [
      "Identify the LM35 pins (flat face toward you: +V_S, V_OUT, GND). Wiring it backwards makes it hot.",
      "Connect it with the 100 nF capacitor close to its supply pin.",
      "Build the BC547 low-side driver for the buzzer.",
      "Upload the sketch; open the Serial Monitor at 9600 baud.",
      "Pinch the sensor with your fingers: temperature should rise toward ~30–33 °C.",
      "Lower ALARM_C temporarily to test the alarm.",
    ],
    code: {
      language: "cpp",
      filename: "lm35_alarm.ino",
      source: `// OHMSETU · LM35 over-temperature alarm
const int SENSOR_PIN = A0;
const int BUZZER_PIN = 7;   // drives BC547 base through 1 kΩ
const int LED_PIN    = 13;

const float ALARM_C = 40.0;   // alarm above this
const float CLEAR_C = 38.0;   // clear below this (hysteresis)

bool alarmOn = false;

void setup() {
  // The 1.1 V internal reference gives ~0.11 °C per step (range up to ~110 °C)
  analogReference(INTERNAL);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  analogRead(SENSOR_PIN);  // discard first reading after changing reference
  delay(10);
}

float readTemperatureC() {
  long sum = 0;
  for (int i = 0; i < 16; i++) { sum += analogRead(SENSOR_PIN); delay(2); }
  float volts = (sum / 16.0) * 1.1 / 1023.0;
  return volts * 100.0;   // 10 mV per °C
}

void loop() {
  float t = readTemperatureC();
  if (!alarmOn && t > ALARM_C) alarmOn = true;
  else if (alarmOn && t < CLEAR_C) alarmOn = false;

  digitalWrite(BUZZER_PIN, alarmOn ? HIGH : LOW);
  digitalWrite(LED_PIN, alarmOn ? HIGH : LOW);

  Serial.print("T = ");
  Serial.print(t, 1);
  Serial.println(alarmOn ? " C  ALARM" : " C");
  delay(500);
}
`,
      explanation: [
        "analogReference(INTERNAL) selects the ATmega328P's ~1.1 V reference, so each ADC step is ~1.07 mV ≈ 0.11 °C instead of 0.49 °C.",
        "The internal reference varies part-to-part (≈1.0–1.2 V). For accuracy, measure the AREF pin and update the 1.1 constant.",
        "The transistor provides the buzzer current so the Arduino pin only supplies a small base current.",
      ],
    },
    expected: ["Room temperature reads within about ±1 °C", "Buzzer and LED switch on above 40 °C and off below 38 °C"],
    troubleshooting: [
      { problem: "Reading jumps around", fix: "Keep sensor wires short, add the 100 nF capacitor, and average more samples." },
      { problem: "Reads about 4× too high", fix: "You are probably using the 5 V reference with the 1.1 V formula (or vice versa)." },
      { problem: "Sensor is hot to touch", fix: "Power off immediately: +V_S and GND are swapped." },
    ],
    improvements: ["Show temperature on a 16×2 I²C LCD", "Log readings to an SD card", "Replace the buzzer with a relay-controlled cooling fan"],
    designMath: [
      { label: "Base current", value: "I_B = (5 − 0.7) / 1 kΩ ≈ 4.3 mA ≫ 30 mA / 110 ⇒ transistor saturates" },
      { label: "Resolution", value: "1.1 V / 1023 ≈ 1.07 mV per step ≈ 0.11 °C" },
    ],
  },
];

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);

/** Lowest and highest indicative parts cost of a project, in rupees. */
export const projectCost = (p: Project): [number, number] => p.bom.reduce<[number, number]>(([a, b], i) => [a + i.inr[0] * i.qty, b + i.inr[1] * i.qty], [0, 0]);
