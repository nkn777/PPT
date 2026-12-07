# ProposalForge AI — 100% Offline Executive PPT Automation Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Offline](https://img.shields.io/badge/Mode-100%25%20Offline-emerald.svg)](#why-100-offline)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20macOS%20%7C%20Linux-slate.svg)](#quick-start)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero%20Install-indigo.svg)](#software-requirements)

**Build boardroom-ready 16:9 IT services & consulting proposals in minutes — 100% offline, with zero data leaving your laptop.**

ProposalForge AI turns a 40-slide, 7-stage enterprise pursuit blueprint (RFI, RFP, Bid Orals, Vendor Consolidation, New Logo, Net-New Expansion, and Upsell/Cross-Sell) into an interactive studio with live WYSIWYG slide editing, Excel/CSV data visualization, gamified Deal Readiness scoring, an offline Slide Copilot, and native PowerPoint (`.pptx`) export.

---

## Key Capabilities

- **7 Pursuit Archetypes & 40-Slide Blueprint:** Automatically maps Core vs. Optional slides, buyer personas, Win Themes, and the #1 Deal-Killing Pitfall for RFI, RFP, Bid Orals, Vendor Consolidation, New Logo, Net-New, and Upsell/Cross-Sell pursuits.
- **Live Variable Sync:** Enter Client Name, Organization, Program Name, TCV, Target Savings, Region, and Presenter once — auto-injects across all 40 slides and footers.
- **3 Executive Consulting Themes:** Switch instantaneously between **Executive Ivory (Light)**, **Consulting Slate (Medium)**, and **Boardroom Obsidian (Dark)** with Executive or Consulting layout density.
- **Excel / CSV & Built-In Data Engine:** Upload local `.xlsx` or `.csv` spreadsheets (try `docs/Sample_TCO_Data.csv`) or load 5 built-in datasets to render crisp tables, bar, grouped bar, line, and doughnut charts.
- **Native 16:9 PowerPoint (`.pptx`) Export:** Pure-JavaScript offline OOXML exporter builds real `.pptx` files with vector shapes, KPI callout cards, bullets, native PowerPoint tables, and high-DPI chart graphics.
- **100% Offline Copilot + Optional Local Ollama:** Refine action titles, weave Win Themes, add proof KPIs, or defuse pitfalls instantaneously offline — or point the gear icon to a local **Ollama** model (`http://localhost:11434`) or your own Gemini API key.
- **Auto-Save & Portable Project Files (`.json`):** Work auto-saves in your local browser storage and can be exported/shared as portable `.json` project files.

---

## Why 100% Offline?

Enterprise RFPs, pricing models, and client strategies are strictly confidential. ProposalForge AI bundles every stylesheet, SVG icon, charting engine, Excel/CSV parser, and `.pptx` generator locally inside `app/lib/` — making **zero external network calls**.

---

## Quick Start

1. **Download & Unzip** the release folder `ProposalForge_AI_Offline`.
2. **Launch with one double-click** (no terminal required):
   - **Windows:** Double-click `Launch_ProposalForge_Windows.bat` *(optional: run `Create_Desktop_Shortcut_Windows.vbs` for a Desktop icon)*.
   - **macOS:** Double-click `app/index.html` (instant, zero Gatekeeper prompt) or `Launch_ProposalForge_Mac.command`.
   - **Linux:** Double-click `Launch_ProposalForge_Linux.sh` *(optional: run `Create_Desktop_Shortcut_Linux.sh` for an App Menu icon)*.
3. **Read the Guides:**
   - Full Installation Steps: [`INSTALL.md`](INSTALL.md)
   - Interactive Offline User Guide: [`docs/User_Guide.html`](docs/User_Guide.html)
   - Printable Word Guide: [`docs/User_Guide.docx`](docs/User_Guide.docx)

---

## Folder Structure

```text
ProposalForge_AI_Offline/
├── Launch_ProposalForge_Windows.bat       # Windows 1-click desktop launcher
├── Create_Desktop_Shortcut_Windows.vbs    # Windows Desktop shortcut creator
├── Launch_ProposalForge_Mac.command       # macOS 1-click desktop launcher
├── Launch_ProposalForge_Linux.sh          # Linux 1-click desktop launcher
├── Create_Desktop_Shortcut_Linux.sh       # Linux App Menu / Desktop shortcut creator
├── INSTALL.md / INSTALL.txt               # Step-by-step OS installation guides
├── README.md                              # Project overview for GitHub
├── LICENSE                                # MIT License
├── app/
│   ├── index.html                         # Main ProposalForge AI Studio application
│   └── lib/
│       ├── tailwind-offline.css           # Complete local utility stylesheet
│       ├── lucide-offline.js              # Local SVG icon library
│       ├── chart-offline.js               # Local HTML5 Canvas chart engine
│       ├── xlsx-offline.js                # Local CSV & .xlsx spreadsheet reader
│       └── pptxgen-offline.js             # Local 16:9 OOXML .pptx exporter
└── docs/
    ├── User_Guide.html                    # Offline interactive HTML user manual
    ├── User_Guide.docx                    # Formatted Microsoft Word user manual
    └── Sample_TCO_Data.csv                # Sample CSV for testing Excel/CSV charts
```

---

## Software Requirements

- **Required:** Any modern browser (Microsoft Edge, Google Chrome, Brave, Safari, or Firefox).
- **To open exported `.pptx` files:** Microsoft PowerPoint, LibreOffice Impress, Apple Keynote, or Google Slides.
- **Not required:** Python, Node.js, Docker, internet access, or administrator rights.

---

## Disclaimer & License

All default names inside the studio (`ABCD Energy`, `EFGH Consulting`, `Incumbent Vendor A–D`, `Alex Morgan`) are fictional placeholders intended for demonstration. Technology platform names (e.g., AWS, Azure, SAP, Salesforce, ServiceNow) are referenced solely as generic industry categories; all trademarks belong to their respective owners.

Released free for the community under the **MIT License** — see [`LICENSE`](LICENSE).
