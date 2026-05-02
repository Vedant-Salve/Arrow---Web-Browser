# Arrow---Web-Browser
Here is a professional, complete `README.md` file tailored specifically for the "Arrow" browser we just built. You can copy this directly and paste it into your GitHub repository.

```markdown
# 🏹 Arrow Browser

A lightweight, custom-built Chromium browser powered by Electron.js. Arrow features a brutalist, terminal-inspired dark theme, a custom multi-tab management system, and aggressive, hardware-level ad and tracker blocking.

![Arrow Browser Screenshot](https://via.placeholder.com/800x450/0a0a0a/ffffff?text=Arrow+Browser+Terminal+Interface) *(Note: Replace this link with an actual screenshot of your browser!)*

## ✨ Key Features

* **Aggressive Network Ad-Blocking:** Uses the Ghostery core engine paired with maximum-aggression uBlock Origin and EasyList filters to kill trackers and banner ads before they even load.
* **YouTube "Ad Assassin":** A custom-injected script that actively monitors the DOM to instantly mute, fast-forward, and skip unskippable video ads in milliseconds.
* **Custom Tab Engine:** Built from scratch using Electron `BrowserView`, featuring dynamic tab creation, background state management, and a draggable, frameless tab bar.
* **Hacker Aesthetic:** A strict monochrome, monospace, terminal-style UI (`>_ Arrow_Ready`).
* **Smart Omnibox:** Automatically detects whether you are typing a URL or a search query and routes accordingly (defaults to Google Search).
* **Frameless Window:** Custom integrated OS window controls that blend seamlessly into the dark theme.

## 🛠️ Tech Stack

* **Core Engine:** [Electron.js](https://www.electronjs.org/) (Chromium)
* **Frontend UI:** Vanilla HTML, CSS, JavaScript
* **Ad Blocking Engine:** `@ghostery/adblocker-electron`
* **Build Tool:** `electron-builder`

## 🚀 Getting Started

### Prerequisites
You will need [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/yourusername/arrow-browser.git](https://github.com/yourusername/arrow-browser.git)
   cd arrow-browser
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Run the browser in development mode:
   ```bash
   npm start
   ```

## Building for Production

You can easily package Arrow into a standalone executable (like a `.exe` for Windows or `.dmg` for Mac) that anyone can install.

Run the build command:
```bash
npm run build
```
Once the build is complete, look inside the newly generated `dist/` folder for your installer file. 

*(Note: On Windows, you may need to run your terminal as an Administrator to allow `electron-builder` to create necessary symbolic links during the build process).*

## Architecture Overview

Unlike standard Electron apps that just load a single website, Arrow is structured like a real browser:
* `main.js`: Acts as the backend router. It initializes the ad-block lists, manages the `BrowserView` pool for tabs, and handles all IPC (Inter-Process Communication).
* `preload.js`: The secure bridge. It exposes safe navigation APIs to the frontend UI and injects the YouTube ad-skipping logic directly into the websites you visit.
* `index.html`: The frontend "dashboard". It handles the search bar, the UI rendering of the tabs, and the loading animations.

## License

This project is open-source and available under the [MIT License](LICENSE).
