# ProposalForge AI — Installation Guide (Windows, macOS & Linux)

**ProposalForge AI** is a **100% offline, zero-dependency** executive PowerPoint (`.pptx`) automation studio. It runs directly on your machine with **no Python, no Node.js, no Docker, no internet connection, and no terminal commands required**.

---

## Software Requirements

| Requirement | Details |
| :--- | :--- |
| **Operating System** | Windows 10 / 11, macOS 12+ (Monterey through Sequoia 15+), or any modern Linux desktop (Ubuntu, Fedora, Mint, Debian, etc.) |
| **Web Browser (Required)** | Any modern browser already installed on your system: **Microsoft Edge**, **Google Chrome**, **Brave**, **Chromium**, **Safari**, or **Firefox**. *(Edge/Chrome/Brave enable a clean frameless desktop-app window.)* |
| **Slide Viewer (To Open Exports)** | Microsoft PowerPoint, LibreOffice Impress (free), Apple Keynote, or Google Slides to open exported `.pptx` decks. |
| **Internet / Runtime / Admin Rights** | **None required.** No admin privileges, no package installs, no cloud accounts. |
| **Optional Local LLM** | If you want generative LLM rewrites 100% offline, install [Ollama](https://ollama.com) (`ollama pull llama3.1`) and enable **Local Ollama** via the gear icon inside the Copilot panel. |

---

## Step-by-Step Installation

### Windows 10 / 11
1. **Download & Extract:** Right-click `ProposalForge_AI_Offline.zip` -> **Extract All...** -> save to a permanent folder such as `Documents\ProposalForge_AI_Offline`.
   > **Important:** Do not launch scripts directly from inside the unextracted `.zip` preview window.
2. **Launch Immediately:** Double-click **`Launch_ProposalForge_Windows.bat`**.
   - If Windows SmartScreen prompts *"Windows protected your PC"* on first run, click **More info** -> **Run anyway**.
   - ProposalForge AI opens in a clean standalone desktop app window (via Edge or Chrome).
3. **Create Desktop Icon (Optional):** Double-click **`Create_Desktop_Shortcut_Windows.vbs`** once to place a **ProposalForge AI** shortcut on your Windows Desktop.
4. **Zero-Script Fallback:** You can also double-click `app\index.html` directly at any time.

---

### macOS (Intel & Apple Silicon)
1. **Download & Extract:** Double-click `ProposalForge_AI_Offline.zip` in Finder to unzip into a permanent folder (e.g., `Documents/ProposalForge_AI_Offline` or `Applications/ProposalForge_AI_Offline`).
2. **Option A — Zero-Prompt Instant Launch (Recommended on macOS Sequoia 15+):**
   - Open the `app` folder and double-click **`index.html`**. It opens instantly in Safari, Chrome, or Edge with zero Gatekeeper prompts.
3. **Option B — Desktop App Window Launcher (`.command`):**
   - Double-click **`Launch_ProposalForge_Mac.command`**.
   - Because downloaded shell scripts are unsigned, macOS Sequoia (15.x+) Gatekeeper may block the first launch. To approve it once:
     1. Close the warning dialog.
     2. Open **Apple Menu -> System Settings -> Privacy & Security**.
     3. Scroll to the **Security** section and click **Open Anyway** next to `Launch_ProposalForge_Mac.command`.
     4. Confirm with Touch ID or your password. After this one-time approval, double-clicking works cleanly every time.
   - *(Power-user alternative: run `xattr -dr com.apple.quarantine /path/to/ProposalForge_AI_Offline` once in Terminal.)*

---

### Linux (Ubuntu, Fedora, Debian, Mint, Pop!_OS)
1. **Download & Extract:** Right-click `ProposalForge_AI_Offline.zip` -> **Extract Here**, or unzip to `~/ProposalForge_AI_Offline`.
2. **Launch Immediately:**
   - Double-click **`Launch_ProposalForge_Linux.sh`** (choose *Run* if prompted by your file manager), **OR** double-click `app/index.html`.
   - If your file manager opens `.sh` files in a text editor instead of running them, right-click `Launch_ProposalForge_Linux.sh` -> **Properties -> Permissions -> Allow executing file as program**.
3. **Add to Applications Menu & Desktop (Optional):**
   - Run **`Create_Desktop_Shortcut_Linux.sh`** once to register **ProposalForge AI** in your Applications menu (`~/.local/share/applications/proposalforge-ai.desktop`) and `~/Desktop`.

---

## Verifying 100% Offline Operation
1. Disconnect Wi-Fi / enable Airplane Mode.
2. Launch ProposalForge AI.
3. Confirm the green **`100% Offline`** badge appears in the top bar, icons render cleanly, live charts draw on slides **B5** / **G1**, and clicking **Export PPTX** downloads a valid 16:9 `.pptx` deck.

---

## Uninstallation
Simply delete the `ProposalForge_AI_Offline` folder (and the Desktop shortcut if you created one). No system registry keys or background services are ever installed.
