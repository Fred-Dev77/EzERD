# 🔀 EzERD — Mermaid ER Diagram to PNG (Linux)

**EzERD** is a native Linux desktop application built with **Go** and **Wails v2** that turns Mermaid diagram code into high-resolution, export-ready PNG and SVG Entity-Relationship (ER) diagrams.

---

## 🚀 Key Features

- **⚡ Real-time Mermaid Rendering**: Live preview powered by Mermaid.js with automatic syntax validation and error feedback.
- **🖼️ High-DPI PNG Exporter**:
  - **1x** (Standard)
  - **2x** (Crisp Retina / High-DPI — default)
  - **3x** (Ultra HD / Print Quality)
  - **4x** (4K Ultra-Sharp)
- **🎨 Custom Backgrounds**:
  - Dark Slate (`#0f172a`)
  - Deep Black (`#000000`)
  - Pure White (`#ffffff`)
  - Navy Grey (`#1e293b`)
  - Transparent (with checkered preview grid)
- **🔍 Interactive Pan & Zoom Canvas**:
  - Smooth mouse-wheel zooming and click-and-drag panning.
  - Zoom reset (100%) and automatic "Fit to Screen".
- **💾 One-Click Linux Exports**:
  - **⚡ Quick Save**: Instantly writes a high-res PNG into `~/Downloads/`.
  - **💾 Export PNG...**: Native Linux Save As dialog.
  - **📋 Copy PNG**: Copies the PNG directly to your system clipboard.
  - **📐 SVG Export**: Save pure scalable vector graphics.
- **📂 File Management**: Open and save `.mmd`, `.mermaid`, `.txt`, and `.md` files directly.
- **📿 Preloaded Templates**:
  - **Bracelet Pricing App (Room SQLite)** (preloaded by default!)
  - E-Commerce & Inventory
  - User Authentication & RBAC
  - Blank ERD Starter

---

## 📦 Project Structure

```text
EzERD/
├── app.go              # Go backend: native save dialogs, file I/O, Downloads writer
├── main.go             # Wails application entrypoint & window configuration
├── wails.json          # Project configuration with Linux WebKit2GTK 4.1 tag
├── build/
│   └── bin/
│       └── EzERD       # Compiled Linux binary (standalone executable)
└── frontend/
    ├── src/
    │   ├── main.js     # Pan/zoom, SVG rasterization, clipboard, Wails bridge
    │   ├── samples.js  # ERD templates (Bracelet App, E-Commerce, RBAC)
    │   └── style.css   # Dark modern desktop styling
    └── index.html      # Desktop UI layout
```

---

## 🏃 Running EzERD

Run the compiled executable directly:

```bash
/home/frederick/Projects/SideProjects/EzERD/build/bin/EzERD
```

Or from within the project directory:

```bash
./build/bin/EzERD
```

---

## 🛠️ Development & Building

### Prerequisites
- **Go**: 1.22+ (configured via `mise`)
- **Wails CLI**: `wails v2.16+`
- **WebKit2GTK**: `webkit2gtk-4.1` (standard on Arch / Omarchy)

### Commands
- **Run in Dev Mode** (Live Vite reload + Go bindings):
  ```bash
  wails dev
  ```
- **Build Production Binary**:
  ```bash
  wails build
  ```
  *(Build tag `webkit2_41` is automatically applied via `wails.json`)*
