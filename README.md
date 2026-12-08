# 🎲 Random & Password Generator for HUAWEI WATCH (Lite Wearable)

A convenient standalone generator app for **HUAWEI WATCH GT 4 / GT 5** smartwatches (and other HarmonyOS Lite Wearable models with a `466×466 px` circular display). It combines a random number generator with a no-repeat mode, a flexible password generator, as well as a coin flipper and dice roller with haptic feedback.

---

## ✨ Features

### 1. 🔢 Random Number Generator

* **Customizable range ("From" and "To"):** A convenient large numeric keypad with support for **negative numbers** (`+/-`), smart clear on input start, and character-by-character editing (`←`).
* **"No Repeats" mode:** Excludes previously drawn numbers until all options within the specified range have been rolled.
* **Progress counter:** Clearly displays how many numbers have already been drawn out of the total count (e.g., `No repeats: 14 / 100`).
* **History:** Saves up to the **last 10** generated numbers along with their specified range.

### 2. 🔐 Password Generator

* **Customizable length (from 1 to 16 characters):** Adjust using the `-` / `+` buttons or enter the exact number directly via the numeric keypad by tapping the length counter.
* **Character set selection:** Independently toggle digits (`123`), lowercase (`abc`), uppercase (`ABC`) English letters, and special characters (`#$@`).
* **History:** Stores up to the **last 5** generated passwords.

### 3. 🎲 Coin & Dice Roller

* **4 modes in a single tap:** Coin flip (**Heads / Tails**) and dice rolls (**1×D6**, **2×D6** showing both the total sum and each individual die, and **D20**).
* **Haptic feedback:** Optional short vibration when tapping the "Roll" button (disabled by default; state is remembered).
* **History:** Saves up to the **last 10** rolls.

### 💾 Full State Persistence

The app automatically saves the last opened tab, all settings, current results, "No Repeats" mode progress, and history lists to the watch's local storage (`@system.file`) — when you reopen the app, you pick up right where you left off.

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="120"><b>Numbers</b></td>
    <td align="center" width="120"><b>Input</b></td>
    <td align="center" width="120"><b>Passwords</b></td>
    <td align="center" width="120"><b>Roll</b></td>
    <td align="center" width="120"><b>History</b></td>
  </tr>
  <tr>
    <td align="center" width="120"><img src="https://i.postimg.cc/Prt2BSkn/Watch-Screenshot-20261207-181031.png" width="125" alt="Числа"></td>
    <td align="center" width="120"><img src="https://i.postimg.cc/28z2P0fk/Watch-Screenshot-20261207-181100.png" width="125" alt="Клавиатура"></td>
    <td align="center" width="120"><img src="https://i.postimg.cc/7YxmpKyw/Watch-Screenshot-20261207-181037.png" width="125" alt="Пароли"></td>
    <td align="center" width="120"><img src="https://i.postimg.cc/659YDMNN/Watch-Screenshot-20261207-181042.png" width="125" alt="Кубики"></td>
    <td align="center" width="120"><img src="https://i.postimg.cc/KvZJd0ym/Watch-Screenshot-20261207-181051.png" width="125" alt="История"></td>
  </tr>
</table>

---

## 🧭 Navigation & Controls

* **Swipe left / right:** Switch between pages (`Numbers` ↔ `Passwords` ↔ `Coin & Dice`).
* **Swipe right on the first page:** Exit the application.
* **Swipe right on the keypad or history screen:** Return to the previous screen.
* **Tap on the result card:** Instantly regenerate a number, password, or re-roll.

---

## 🛠 Building & Installation

### Requirements

* **DevEco Studio** (with Lite Wearable SDK / API 10 support).
* A signed development profile (`.p7b`) and certificate (`.cer`) generated in AppGallery Connect for your device.

### Build Instructions

1. Clone the repository:

   ```bash
   git clone https://github.com/mpstln-HuaweiWatchApps/HuaweiWatchGT4RandomGenerator
   ```

2. Open the project folder in **DevEco Studio**.
3. Configure app signing in **File → Project Structure → Signing Configs** (specify your `.p12`, `.cer`, and `.p7b` files).
4. Build the installation package: **Build → Build Hap(s)/APP(s) → Build Hap(s)**.
5. The compiled `entry-default-signed.hap` file will be located in:

   ```text
   entry/build/default/outputs/default/entry-default-signed.hap
   ```

6. Transfer the `.hap` file to your smartphone (into the `haps` folder) and install it on your watch via **DevEco Assistant**.

---

## 📂 Project Structure

```text
├── entry/src/main/
│   ├── config.json                                 # App configuration and permissions (vibrate)
│   └── js/MainAbility/pages/index/
│       ├── index.hml                               # Layout for all screens and history lists
│       ├── index.css                               # Responsive styles for 466×466 px circular screen
│       └── index.js                                # Generators, keypad, and file storage logic
└── .gitignore                                      # Build artifacts and signing files exclusions
```
