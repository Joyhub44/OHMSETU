/**
 * Hardware updates: news about boards, microcontrollers and sensors.
 *
 * Rules for adding an entry (enforced where possible by src/data/updates.test.ts):
 * - Every fact must come from the linked sources. Leave a detail out rather than guess it.
 * - `date` is when the news was announced or, if `dateKind` is "reported", published by the source.
 * - `status` is what the sources said on `checked`. Re-check it before changing `checked`.
 */
export type UpdateCategory = "board" | "mcu" | "sensor";
export type UpdateStatus = "available" | "preorder" | "samples" | "announced";

export interface HardwareUpdate {
  id: string;
  title: string;
  maker: string;
  category: UpdateCategory;
  status: UpdateStatus;
  /** ISO date, YYYY-MM-DD */
  date: string;
  dateKind: "announced" | "reported";
  /** ISO date the status was last checked against the sources */
  checked: string;
  summary: string;
  facts: string[];
  /** Short plain-language note for learners. */
  why: string;
  madeInIndia?: boolean;
  sources: { label: string; url: string }[];
  /** Related OHMSETU component profile */
  related?: { slug: string; label: string };
}

export const UPDATE_CATEGORIES: Record<UpdateCategory, string> = {
  board: "Boards",
  mcu: "MCUs and chips",
  sensor: "Sensors",
};

export const UPDATE_STATUS: Record<UpdateStatus, { label: string; upcoming: boolean }> = {
  available: { label: "Available", upcoming: false },
  preorder: { label: "Pre-order", upcoming: true },
  samples: { label: "Samples only", upcoming: true },
  announced: { label: "Announced", upcoming: true },
};

const CHECKED = "2026-12-27";

const ENTRIES: HardwareUpdate[] = [
  {
    id: "xiao-ch32x035",
    title: "XIAO CH32X035: a $1 RISC-V board",
    maker: "Seeed Studio",
    category: "board",
    status: "preorder",
    date: "2026-12-23",
    dateKind: "announced",
    checked: CHECKED,
    summary: "A thumb-sized USB-C board built on WCH's CH32X035 RISC-V microcontroller. The first 1,000 units sold out and pre-orders are open.",
    facts: ["32-bit RISC-V core, up to 48 MHz", "20 KB SRAM, 62 KB flash", "18 GPIO, 10 ADC inputs (12-bit)", "No Wi-Fi or Bluetooth", "$1.00 before shipping and duties"],
    why: "It works with the Arduino IDE and PlatformIO, so it is a very cheap way to try a RISC-V chip.",
    sources: [
      { label: "Seeed Studio blog", url: "https://www.seeedstudio.com/blog/2026/12/23/meet-the-seeed-studio-xiao-ch32x035-a-risc-v-development-board-for-just-1/" },
      { label: "Product page", url: "https://www.seeedstudio.com/Seeed-Studio-XIAO-CH32X035-p-7083.html" },
    ],
  },
  {
    id: "waveshare-esp32-p4-wifi6-db",
    title: "ESP32-P4-WIFI6-DB: ESP32-P4 with dual-band Wi-Fi 6",
    maker: "Waveshare",
    category: "board",
    status: "available",
    date: "2026-12-23",
    dateKind: "reported",
    checked: CHECKED,
    summary: "A compact ESP32-P4 board that adds an ESP32-C5 module for wireless, with optional touch display, camera and speaker bundles.",
    facts: ["Dual-core RISC-V, up to 400 MHz", "32 MB PSRAM, 32 MB flash", "Dual-band Wi-Fi 6, Bluetooth LE, 802.15.4", "MIPI display and camera connectors"],
    why: "The ESP32-P4 has no radio of its own, so boards pair it with a second chip for Wi-Fi.",
    sources: [{ label: "CNX Software", url: "https://www.cnx-software.com/2026/12/23/waveshare-esp32-p4-wifi6-db-board-gains-dual-band-wifi-6-ships-with-optional-touch-display-camera-and-speaker/" }],
    related: { slug: "esp32-wroom-32e", label: "ESP32 profile" },
  },
  {
    id: "sabarmati-s1",
    title: "Sabarmati S1: a 64-bit RISC-V microcontroller from India",
    maker: "IndieSemiC",
    category: "mcu",
    status: "announced",
    date: "2026-12-21",
    dateKind: "reported",
    checked: CHECKED,
    summary: "A 200 MHz, 64-bit RISC-V microcontroller. The design was sent for manufacture in November 2026 and silicon wafers are expected in February 2027.",
    facts: ["64-bit RISC-V, 200 MHz", "55 nm GlobalFoundries process", "AES-256 encryption and eFuse keys"],
    why: "Development kits and lab kits for institutions are planned first, so colleges may see it early.",
    madeInIndia: true,
    sources: [{ label: "Electronics For You", url: "https://www.electronicsforu.com/news/64-bit-risc-v-chip-targets-industrial-iot" }],
  },
  {
    id: "arduino-student-kit-r4",
    title: "Arduino Student Kit moves to the UNO R4 Minima",
    maker: "Arduino",
    category: "board",
    status: "available",
    date: "2026-12-16",
    dateKind: "announced",
    checked: CHECKED,
    summary: "The Student Kit and Education Starter Kit now ship with the UNO R4 Minima instead of the UNO Rev3.",
    facts: ["Projects, course content and pricing unchanged", "Older kits can be used alongside new ones"],
    why: "If you learn on an UNO R3 today, the same kit projects carry over to the newer board.",
    sources: [
      { label: "Arduino Store", url: "https://store.arduino.cc/products/student-kit" },
      { label: "FOSSwire", url: "https://fosswire.org/news/arduino-student-kit-and-education-starter-kit-swap-uno-rev3" },
    ],
    related: { slug: "arduino-uno-r3", label: "Arduino UNO R3 profile" },
  },
  {
    id: "dfrobot-gravity-sfa40",
    title: "Gravity SFA40: a formaldehyde sensor module",
    maker: "DFRobot and Sensirion",
    category: "sensor",
    status: "available",
    date: "2026-11-12",
    dateKind: "announced",
    checked: CHECKED,
    summary: "A plug-in module around Sensirion's SFA40 formaldehyde sensor, with temperature and humidity sensing on the same board.",
    facts: ["Range 0 to 1000 ppb", "Accuracy ±20 ppb or ±20% of reading (0 to 200 ppb)", "I2C, 3.3 to 5 V supply", "Arduino and Python libraries"],
    why: "Sensirion states under 0.3% cross-sensitivity to ethanol, so alcohol vapour is less likely to fool the reading.",
    sources: [
      { label: "Sensirion press release", url: "https://sensirion.com/company/news/press-releases-and-news/article/dfrobot-sfa40" },
      { label: "DFRobot product page", url: "https://www.dfrobot.com/product-3020.html" },
    ],
  },
  {
    id: "sparkfun-redboard-esp32-p4",
    title: "IoT RedBoard ESP32-P4: UNO-shaped, with Wi-Fi 6 or PoE",
    maker: "SparkFun",
    category: "board",
    status: "available",
    date: "2026-11-09",
    dateKind: "reported",
    checked: CHECKED,
    summary: "Two ESP32-P4 boards in the Arduino UNO R3 footprint: one with Wi-Fi 6 and Bluetooth LE, one with Ethernet and Power over Ethernet.",
    facts: ["Dual-core RISC-V, up to 400 MHz", "32 MB PSRAM, 16 MB flash, microSD slot", "$49.95 (wireless) or $55.95 (PoE)"],
    why: "It takes the familiar UNO outline. Check that a shield suits the board's logic voltage before you plug it in.",
    sources: [
      { label: "CNX Software", url: "https://www.cnx-software.com/2026/11/09/sparkfun-iot-redboard-esp32-p4-arduino-uno-like-esp32-p4-v3-x-development-boards-with-wifi-6-or-poe-options/" },
    ],
    related: { slug: "esp32-wroom-32e", label: "ESP32 profile" },
  },
  {
    id: "sensirion-sen68-sen69c",
    title: "SEN68 and SEN69C: all-in-one air quality modules",
    maker: "Sensirion",
    category: "sensor",
    status: "available",
    date: "2026-09-22",
    dateKind: "announced",
    checked: CHECKED,
    summary: "Single modules that measure particulate matter, humidity, temperature, VOC, NOx and formaldehyde. The SEN69C adds CO₂.",
    facts: ["Up to ten environmental parameters", "New MEMS-based particulate sensor inside", "Evaluation kit: SEK-SEN69C"],
    why: "One module can replace several separate sensors in an indoor air quality project.",
    sources: [{ label: "Sensirion press release", url: "https://sensirion.com/company/news/press-releases-and-news/article/sensirion-launches-sen68-and-sen69c-for-comprehensive-indoor-air-quality-monitoring" }],
    related: { slug: "dht22", label: "DHT22 profile" },
  },
  {
    id: "isc-vega-som",
    title: "ISC-VEGA-SOM: C-DAC's THEJAS32 with LoRa on one module",
    maker: "IndieSemiC",
    category: "board",
    status: "announced",
    date: "2026-09-19",
    dateKind: "reported",
    checked: CHECKED,
    summary: "A system-on-module that combines C-DAC's VEGA THEJAS32 processor with a LoRa radio, launched at SEMICON India 2026. The sources give no price or sales date.",
    facts: ["C-DAC VEGA THEJAS32 processor", "FCC and CE certified LoRa module", "LoRaWAN network card version for smart meters"],
    why: "THEJAS32 is the Indian RISC-V chip also used on C-DAC's ARIES boards.",
    madeInIndia: true,
    sources: [
      { label: "TimesTech", url: "https://timestech.in/indiesemic-launches-indias-first-indigenous-vega-based-som/" },
      { label: "C-DAC on ARIES and THEJAS32", url: "https://www.cdac.in/index.aspx?id=pk_pr_prs_rl252" },
      { label: "DeshGujarat", url: "https://deshgujarat.com/2026/09/21/gujarat-semiconductor-startup-indiesemic-unveils-indias-first-indigenous-vega-based-lora-module/" },
    ],
  },
  {
    id: "arduino-ventuno-q",
    title: "VENTUNO Q: Arduino's AI and robotics computer",
    maker: "Arduino",
    category: "board",
    status: "available",
    date: "2026-08-25",
    dateKind: "announced",
    checked: CHECKED,
    summary: "A large board that pairs a Qualcomm Dragonwing processor running Ubuntu with an STM32H5 microcontroller for real-time control.",
    facts: ["Dragonwing IQ-8275, up to 40 dense TOPS", "STM32H5 (Arm Cortex-M33, 250 MHz)", "16 GB LPDDR5, 64 GB eMMC", "€419.55 with VAT on Arduino's EU store"],
    why: "This is an advanced board for vision and robotics. Beginners do not need it to learn electronics.",
    sources: [
      { label: "Qualcomm press release", url: "https://www.qualcomm.com/news/releases/2026/08/arduino-ventuno-q-is-here--bringing-agentic-ai-to-the-physical-w" },
      { label: "Arduino Store", url: "https://store.arduino.cc/products/ventuno-q" },
    ],
  },
  {
    id: "agni-board",
    title: "AGNI: a school board built on an Indian chip",
    maker: "Mindgrove and AtumX",
    category: "board",
    status: "announced",
    date: "2026-07-29",
    dateKind: "reported",
    checked: CHECKED,
    summary: "A developer board using Mindgrove's Secure IoT chip, starting in five government schools in Chennai with about 1,000 students. The sources do not mention public sale.",
    facts: ["64-bit RISC-V (SHAKTI C-Class core), up to 700 MHz", "Learning IDE from block coding to AI", "Supported by the Atal Innovation Mission"],
    why: "Students can learn to code on a chip designed in India.",
    madeInIndia: true,
    sources: [
      { label: "Circuit Digest", url: "https://circuitdigest.com/news/mindgrove-atumx-to-put-dev-boards-built-on-indian-chips-in-hands-of-1000-chennai-students" },
      { label: "TimesTech", url: "https://timestech.in/mindgrove-atumx-launch-indias-first-indigenous-chip-developer-board/" },
    ],
  },
  {
    id: "esp32-s31",
    title: "ESP32-S31 enters mass production",
    maker: "Espressif",
    category: "mcu",
    status: "available",
    date: "2026-07-27",
    dateKind: "announced",
    checked: CHECKED,
    summary: "Espressif's dual-core RISC-V chip with Wi-Fi 6, Bluetooth 5.4, Thread, Zigbee and a Gigabit Ethernet MAC can now be bought.",
    facts: ["Dual-core RISC-V, up to 320 MHz", "512 KB on-chip SRAM", "Up to 60 GPIO, 14 touch channels", "Bluetooth Classic and LE Audio"],
    why: "It brings back Bluetooth Classic, which most newer ESP32 chips left out.",
    sources: [{ label: "Espressif announcement", url: "https://www.espressif.com/en/news/ESP32_S31_Mass_Production" }],
    related: { slug: "esp32-wroom-32e", label: "ESP32 profile" },
  },
  {
    id: "esp32-h4",
    title: "ESP32-H4: low-power Bluetooth LE chip",
    maker: "Espressif",
    category: "mcu",
    status: "samples",
    date: "2026-03-27",
    dateKind: "announced",
    checked: CHECKED,
    summary: "A dual-core RISC-V chip for battery-powered wireless devices. Espressif announced samples on request; we found no mass-production announcement.",
    facts: ["Dual-core RISC-V, up to 96 MHz", "384 KB SRAM, 128 KB ROM", "Up to 40 GPIO, 15 touch-sensing", "Integrated DC-DC converter"],
    why: "Lower power use means longer battery life in wearables and small sensors.",
    sources: [{ label: "Espressif announcement", url: "https://www.espressif.com/en/news/ESP32_H4_Sample" }],
  },
  {
    id: "esp32-e22",
    title: "ESP32-E22: Wi-Fi 6E co-processor",
    maker: "Espressif",
    category: "mcu",
    status: "samples",
    date: "2026-01-19",
    dateKind: "announced",
    checked: CHECKED,
    summary: "A tri-band Wi-Fi 6E and Bluetooth chip that adds fast wireless to another processor. Espressif announced engineering samples in January and Wi-Fi 6E certification in June 2026.",
    facts: ["2.4, 5 and 6 GHz Wi-Fi", "Up to 2.4 Gbps peak data rate", "PCIe 2.1 and SDIO 3.0 host interfaces"],
    why: "It is a companion chip, not a replacement for the ESP32 on your breadboard.",
    sources: [
      { label: "Espressif announcement", url: "https://www.espressif.com/en/news/ESP32_E22_Announcement" },
      { label: "Certification news", url: "https://www.espressif.com/en/news/E22_Wi-Fi_6E_Certificate" },
    ],
  },
  {
    id: "bosch-bmi423",
    title: "BMI423: motion sensor with a wider range",
    maker: "Bosch Sensortec",
    category: "sensor",
    status: "announced",
    date: "2026-01-06",
    dateKind: "announced",
    checked: CHECKED,
    summary: "An accelerometer and gyroscope in one package, for wearables and hearables. Distributor sales were planned from Q3 2026, but Bosch's page showed no distributor stock when we checked.",
    facts: ["Accelerometer up to ±32 g", "Gyroscope up to ±4000 °/s", "I3C, I²C and SPI", "2.5 × 3.0 mm package"],
    why: "A bare chip this small needs a breakout board before you can use it on a breadboard.",
    sources: [
      { label: "Bosch product page", url: "https://www.bosch-sensortec.com/products/motion-sensors/imus/bmi423/" },
      { label: "EE Journal", url: "https://www.eejournal.com/industry_news/precision-sensing-for-the-always-on-era-bosch-sensortec-launches-bmi423-imu/" },
    ],
  },
];

/** Newest first. */
export const UPDATES: HardwareUpdate[] = [...ENTRIES].sort((a, b) => b.date.localeCompare(a.date));

/** Latest date on which any entry was checked against its sources. */
export const UPDATES_CHECKED = UPDATES.reduce((d, u) => (u.checked > d ? u.checked : d), "");

/** Format an ISO date without time-zone drift, e.g. "23 Dec 2026". */
export function formatUpdateDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
