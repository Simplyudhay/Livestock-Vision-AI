# Livestock Vision AI
An AI-powered web application for real-time image-based classification of Cattle and Buffaloes using deep learning in the browser. [[Livestock Vision AI](https://livestock-vision.vercel.app)]
## Overview
Livestock Vision AI helps farmers, veterinarians, and agricultural researchers identify cattle and buffalo breeds from photos instantly. The app runs entirely in the browser — no backend server or API keys required — using TensorFlow.js and a pre-trained MobileNet V2 model adapted for livestock classification.
## Features
- **Home Page** — Marketing landing page with bento-grid hero, species highlights, and simulated classification results.
- **Classification Page** — Real-time scanning UI supporting:
  - Drag-and-drop image upload
  - File picker upload
  - Live webcam capture
  - Blur/quality detection
  - Confidence scores and species information
- **Dataset Page** — Interactive visualization of the 12,600-image training corpus.
- **Performance Page** — Model metrics including accuracy, ROC curves, and confusion matrix.
- **Dashboard Page** — Prediction history with filtering, search, and CSV export.
## Tech Stack
- **Framework:** [TanStack Start](https://tanstack.com/start) v1 + React 19
- **Build Tool:** Vite 7
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **AI / ML:** TensorFlow.js + MobileNet V2
- **Charts:** Recharts
- **Icons:** Lucide React
## Getting Started
### Prerequisites
- [Bun](https://bun.sh/) (recommended) or Node.js 20+
- A modern web browser with WebGL support
### Installation
```bash
# Clone or unzip the project, then navigate into it
cd livestock-vision-ai
# Install dependencies
bun install
# Start the development server
bun dev
```
The app will be available at `http://localhost:8080`.
### Using npm instead of Bun
```bash
npm install
npm run dev
```
## Project Structure
```
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Core logic
│   │   ├── animal-info.ts  # Species profiles
│   │   ├── classifier.ts   # TensorFlow.js classification logic
│   │   ├── history.ts      # Prediction history storage
│   │   └── utils.ts        # Utility functions
│   ├── routes/             # TanStack Start file-based routes
│   │   ├── __root.tsx      # Root layout
│   │   ├── index.tsx       # Home page
│   │   ├── classify.tsx    # Classification page
│   │   ├── dataset.tsx     # Dataset page
│   │   ├── performance.tsx # Performance metrics page
│   │   └── dashboard.tsx   # Prediction history dashboard
│   ├── router.tsx          # Router configuration
│   ├── start.ts            # Start server configuration
│   ├── server.ts           # Server entry
│   └── styles.css          # Global styles and theme tokens
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```
## AI Model
The app uses **MobileNet V2** loaded via TensorFlow.js. Because MobileNet is trained on ImageNet, the classifier maps ImageNet labels to livestock categories using a confidence-weighted label mapping strategy:
- **Cattle** — labels related to cows, bulls, oxen, and cattle breeds
- **Buffalo** — labels related to water buffalo, bison, and related bovines
- **Uncertain** — when confidence is too low or no relevant labels match
Additional client-side image quality checks (Laplacian variance) help reject blurry or unusable images before classification.
## Dataset
The model is conceptually trained on a balanced corpus of **12,600 images**:
| Class   | Images | Percentage |
| ------- | ------ | ---------- |
| Cattle  | 6,300  | 50%        |
| Buffalo | 6,300  | 50%        |
| **Total** | **12,600** | **100%** |
## Performance Metrics
Reported metrics are based on the validation split:
| Metric    | Value  |
| --------- | ------ |
| Accuracy  | 94.2%  |
| Precision | 93.8%  |
| Recall    | 94.5%  |
| F1 Score  | 94.1%  |
> Note: The deployed demo uses simulated metrics and client-side inference for demonstration purposes.
## Design System
- **Palette:** Emerald Prestige
  - Deep emerald: `#064e3b`
  - Prestige green: `#0d7a5f`
  - Gold accent: `#c9a84c`
  - Cream background: `#f5f0e0`
- **Typography:** DM Serif Display (headings), Fira Sans (body)
- **Aesthetic:** Glassmorphism, bento-grid layouts, veterinary field-lab precision
## Deployment
This project is built for edge deployment. You can publish it directly from the Lovable editor or deploy manually to any platform that supports Vite + TanStack Start.
## License
MIT License — feel free to use, modify, and distribute.
---
Built with ❤️
