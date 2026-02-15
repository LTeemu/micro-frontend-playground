# Micro-Frontend Experimentation Hub

A demonstration of micro-frontend integration using various frameworks within a cohesive application. This project explores architectural patterns suitable for diverse UI development. It aims to create an AI/Vibe experience.

## 🏗 Architecture Overview

This project uses **Web Components (Custom Elements)** as the integration layer, allowing the host application to remain framework-agnostic.

- **Host:** React (Vite)
- **Microfrontends:** 
  - **React 19** (@mfe/react)
  - **Vue 3** (@mfe/vue)
  - **Lit 3** (@mfe/lit)
  - **Angular 19** (@mfe/angular)
- **Shared Utilities:** Vanilla JS (@mfe/shared)



### 1. Dynamic (Lazy) Loading
Widgets are not loaded on the initial page hit. Instead, the Host uses dynamic `import()` to fetch only the necessary JavaScript bundles when the widget is needed. This ensures a fast "Time to Interactive" even as the number of micro-frontends grows.

### 2. Shared Dependencies (React)
The Host and the React Microfrontend use a shared instance of React 19. By externalizing `react` and `react-dom` in the widget's build, we prevent duplicate library downloads and avoid "Multiple React Instances" errors.

### 3. Framework-Agnostic Shared State
We implemented a **Shared Store** in vanilla JavaScript (`@mfe/shared`). This allows all widgets—regardless of framework—to stay in sync.
- **Host (React):** Uses a custom hook `useSharedCount`.
- **Vue:** Uses a reactive `ref` subscribed to the store.
- **Lit:** Subscribes via lifecycle methods.
- **Angular:** Uses **Angular Signals** for reactive updates.

## 📁 Project Structure

```text
├── host/               # React Host application
├── shared/             # Vanilla JS Shared Logic (@mfe/shared)
├── microfrontends/     # Individual Framework Widgets
│   ├── react/          # React + Web Component wrapper
│   ├── vue/            # Vue (.ce.vue) + Shadow DOM
│   ├── lit/            # Native Web Component with Lit
│   └── angular/        # Angular Elements
└── package.json        # Root npm workspaces config
```

## 🎨 Design System Architecture

The project uses a **3-Layer Design System** to ensure visual consistency while respecting Shadow DOM boundaries:

### 1. Global Tokens (`shared/theme.css`)
The **Single Source of Truth** for the visual identity.
- **Variables**: Colors, blur values, radii, and transitions.
- **Structural Utilities**: Defines logic for `.glass-panel` and `.framework-watermark`.
- **Theme Logic**: Scoped variables for `Light`, `Dark`, and `Aurora` themes using `[data-theme]` attributes.

### 2. App Shell Context (`host/src/App.css` & `index.css`)
Handles the orchestration and high-level layout.
- **index.css**: Manages the "Canvas" (animated mesh gradients, global typography).
- **App.css**: Manages the "Grid" (dashboard layout, component spacing).

### 3. Component Branding (MFE Shadow Roots)
Isolated styling that consumes the design system while maintaining framework identity.
- **Shadow DOM Reliability**: Due to the nature of separate builds and Shadow Roots, components use a **Self-Contained Layout** pattern. Structural CSS (positioning and sizing) is defined within the component to ensure stability.
- **Shared Tokens**: Components consume the design system by utilizing global CSS variables for colors, transitions, and theme states (e.g., `--wm-opacity`, `--wm-rotate`).
- **Branding Hooks**: Components define local brand overrides (e.g., `--wm-svg-size: 65%` for dense logos) to normalize visual weight across the galaxy.

---

## 🚀 Getting Started

1. **Install Dependencies** (from the root)
   ```bash
   npm install
   ```

2. **Run All in Dev Mode**
   ```bash
   npm run dev
   ```

3. **Build Everything**
   ```bash
   npm run build:all
   ```

## 🛠 Tech Stack Details

- **Module Federation Alternative:** While not using Webpack Module Federation, we achieve similar results using Vite's externalization and npm workspaces.
- **Encapsulation:** Vue and Lit widgets use **Shadow DOM** to prevent CSS leakage between microfrontends.
- **TypeScript:** Strict type checking across the entire monorepo, including shared types.

---
*Created as a playground for evaluating Micro-Frontend strategies.*
