# Architecture.md — Visual QA AI Agent System

## System Overview

This document specifies an AI-powered visual quality assurance system that validates UI implementations against design expectations using Vision-LLM analysis, pixel-level comparison, and automated severity scoring. The system supports two primary workflows: **Current Sprint** (new feature validation via Vision-LLM checklist) and **Regression** (existing feature comparison via pixel diff, text extraction, or hybrid modes).

**Tech Stack:**
- **Frontend:** React.js + TypeScript
- **Backend:** Node.js + Express
- **Pixel Comparison:** Resemble.js (deterministic library)
- **Vision-LLM:** Groq API (configurable model via `.env`)
- **Reporting Model:** Groq API (separate configurable model via `.env`)
- **PDF Generation:** Puppeteer (server-side HTML-to-PDF)
- **Charts:** Chart.js with custom legend plugin
- **Theming:** CSS custom properties + React Context

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Environment Configuration](#environment-configuration)
3. [API Specification](#api-specification)
4. [Frontend Architecture](#frontend-architecture)
5. [Vision-LLM Integration](#vision-llm-integration)
6. [Pixel Diff Engine](#pixel-diff-engine)
7. [Scoring Mechanism](#scoring-mechanism)
8. [Report Generation](#report-generation)
9. [Theme System](#theme-system)
10. [Error Handling](#error-handling)
11. [File Structure](#file-structure)

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + TS)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ Image Upload │  │ Analysis     │  │ Report       │       │
│  │ Component    │  │ Dashboard    │  │ Viewer       │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                          │                                   │
│                    REST API Calls                            │
└──────────────────────────┼───────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend (Node.js + Express)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ Upload       │  │ Analysis     │  │ Report       │       │
│  │ Controller   │  │ Service      │  │ Generator    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│         │                   │                   │            │
│         ▼                   ▼                   ▼            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ File Storage │  │ Groq API     │  │ Puppeteer    │       │
│  │ (Multer)     │  │ (Vision +    │  │ (PDF Gen)    │       │
│  │              │  │  Reporting)  │  │              │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                          │                                   │
│                    Resemble.js                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Environment Configuration

All configurable values must be defined in `.env` file. **Nothing is hardcoded.**

```env
# === Groq Model Configuration ===
VISION_LLM_MODEL=llama-3.2-90b-vision-preview
REPORTING_LLM_MODEL=llama-3.1-8b-instant

# === Pixel Diff Threshold ===
PIXEL_DIFF_THRESHOLD=0.05

# === Scoring Weights (Severity Levels) ===
SEVERITY_CRITICAL_WEIGHT=10
SEVERITY_HIGH_WEIGHT=5
SEVERITY_MEDIUM_WEIGHT=3
SEVERITY_LOW_WEIGHT=1

# === API Configuration ===
API_VERSION=v1
PORT=3000
CORS_ORIGIN=http://localhost:5173

# === Groq API Key ===
GROQ_API_KEY=your_groq_api_key_here

# === File Storage ===
UPLOAD_DIR=./uploads
REPORTS_DIR=./reports
```

---

## API Specification

### Base URL
```
GET/POST /api/v1/*
```

### Endpoints

#### 1. Upload Image(s)
```
POST /api/v1/upload
Content-Type: multipart/form-data

Request Body:
- mode: "current" | "regression" (required)
- baselineImage: File (required if mode=regression)
- currentImage: File (required)

Response (200 OK):
{
  "uploadId": "uuid-string",
  "mode": "current" | "regression",
  "baselineImagePath": "/uploads/baseline-uuid.png",
  "currentImagePath": "/uploads/current-uuid.png",
  "timestamp": "2026-08-15T03:34:00.000Z"
}

Error (400 Bad Request):
{
  "type": "https://api.visualqa.io/errors/invalid-upload",
  "title": "Invalid Upload Request",
  "status": 400,
  "detail": "Missing required field: currentImage",
  "instance": "/api/v1/upload"
}
```

#### 2. Analyze Images
```
POST /api/v1/analyze
Content-Type: application/json

Request Body:
{
  "uploadId": "uuid-string",
  "regressionMode": "pixel" | "text" | "hybrid" | null (required if mode=regression)
}

Response (200 OK):
{
  "analysisId": "uuid-string",
  "mode": "current" | "regression",
  "findings": [
    {
      "category": "layout" | "alignment" | "text" | "spacing" | "colour" | "missing" | "extra",
      "severity": "critical" | "high" | "medium" | "low",
      "description": "Button misaligned by 12px from design spec",
      "boundingBox": { "x": 100, "y": 200, "width": 80, "height": 40 },
      "confidence": 0.94
    }
  ],
  "score": {
    "total": 23,
    "breakdown": {
      "critical": 1,
      "high": 2,
      "medium": 3,
      "low": 4
    }
  },
  "pixelDiff": {
    "mismatchPercentage": 2.3,
    "diffImagePath": "/reports/diff-uuid.png"
  } | null,
  "timestamp": "2026-08-15T03:34:00.000Z"
}

Error (422 Unprocessable Entity):
{
  "type": "https://api.visualqa.io/errors/analysis-failed",
  "title": "Analysis Failed",
  "status": 422,
  "detail": "Vision-LLM returned invalid response format",
  "instance": "/api/v1/analyze"
}
```

#### 3. Get Analysis Results
```
GET /api/v1/analysis/:analysisId

Response (200 OK):
{
  "analysisId": "uuid-string",
  "mode": "current" | "regression",
  "status": "completed" | "processing" | "failed",
  "findings": [...],
  "score": {...},
  "pixelDiff": {...} | null,
  "timestamp": "2026-08-15T03:34:00.000Z"
}
```

#### 4. Generate HTML Report
```
GET /api/v1/reports/:analysisId/html

Response (200 OK):
Content-Type: text/html

[HTML document with embedded CSS, Chart.js canvas, findings table, images, metadata]
```

#### 5. Generate PDF Report
```
GET /api/v1/reports/:analysisId/pdf

Response (200 OK):
Content-Type: application/pdf
Content-Disposition: attachment; filename="report-uuid.pdf"

[Binary PDF data]

Error (500 Internal Server Error):
{
  "type": "https://api.visualqa.io/errors/pdf-generation-failed",
  "title": "PDF Generation Failed",
  "status": 500,
  "detail": "Puppeteer failed to render HTML template",
  "instance": "/api/v1/reports/:analysisId/pdf"
}
```

#### 6. Download Report (HTML or PDF)
```
GET /api/v1/reports/:analysisId/download?format=html|pdf

Response:
[File download based on format parameter]
```

---

## Frontend Architecture

### Component Hierarchy

```
App
├── ThemeProvider
│   └── (manages Light/Dark/System Default via localStorage)
├── Header
│   └── ThemeToggle (Light | Dark | System)
├── Main
│   ├── UploadScreen
│   │   ├── ModeSelector (Current Sprint | Regression)
│   │   ├── ImageUploader (single or two-step)
│   │   └── UploadButton
│   ├── AnalysisDashboard
│   │   ├── RegressionModeSelector (pixel | text | hybrid) [if regression]
│   │   ├── AnalysisStatus (loading spinner + progress)
│   │   └── ResultsPreview
│   └── ReportViewer
│       ├── ScoreCard (numeric score + severity breakdown)
│       ├── FindingsTable (sortable, filterable)
│       ├── PieChart (Chart.js with data labels + right-aligned legend)
│       ├── ImageGallery (baseline, current, diff)
│       ├── ModelMetadata (Vision-LLM model, Reporting model, thresholds)
│       ├── DownloadButtons (HTML, PDF with loading/disabled/error states)
│       └── TimestampDisplay
└── Footer
```

### Theme System Implementation

**`src/context/ThemeContext.tsx`:**
```typescript
type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
}

// Persists to localStorage, applies CSS class to <html>
// Prevents flashing via inline script in index.html
```

**`src/styles/variables.css`:**
```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --text-primary: #1a1a1a;
  --text-secondary: #666666;
  --border-color: #e0e0e0;
  --chart-color-critical: #dc3545;
  --chart-color-high: #fd7e14;
  --chart-color-medium: #ffc107;
  --chart-color-low: #28a745;
}

[data-theme='dark'] {
  --bg-primary: #1a1a1a;
  --bg-secondary: #2d2d2d;
  --text-primary: #f5f5f5;
  --text-secondary: #b0b0b0;
  --border-color: #404040;
}

@media (prefers-color-scheme: dark) {
  :root[data-theme='system'] {
    --bg-primary: #1a1a1a;
    --bg-secondary: #2d2d2d;
    --text-primary: #f5f5f5;
    --text-secondary: #b0b0b0;
    --border-color: #404040;
  }
}
```

**Prevent Theme Flashing (`public/index.html`):**
```html
<script>
  (function() {
    const saved = localStorage.getItem('theme') || 'system';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved = saved === 'system' ? (prefersDark ? 'dark' : 'light') : saved;
    document.documentElement.setAttribute('data-theme', saved);
    document.documentElement.classList.add(resolved);
  })();
</script>
```

---

## Vision-LLM Integration

### Vision-LLM Prompt Template (Current Sprint Mode)

```typescript
const visionPrompt = `
You are a UI/UX quality assurance expert. Analyze the provided screenshot and validate against design best practices.

Checklist (report each finding with severity: critical/high/medium/low):
1. Layout: Overall structure matches expected component hierarchy
2. Alignment: Elements properly aligned (left, center, right, baseline)
3. Text: Font family, size, weight, line-height match design spec
4. Spacing: Margins, padding, gaps between elements
5. Colour: Background, text, border, accent colours
6. Missing/Extra Elements: Components present or absent unexpectedly

Respond in JSON format:
{
  "findings": [
    {
      "category": "layout|alignment|text|spacing|colour|missing|extra",
      "severity": "critical|high|medium|low",
      "description": "Clear description of issue",
      "boundingBox": { "x": number, "y": number, "width": number, "height": number },
      "confidence": number (0-1)
    }
  ]
}

Be precise. Only report actual issues, not suggestions.
`;
```

### Vision-LLM API Call (Backend)

```typescript
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function analyzeWithVisionLLM(imagePath: string): Promise<VisionFinding[]> {
  const imageBuffer = fs.readFileSync(imagePath);
  const base64Image = imageBuffer.toString('base64');

  const response = await groq.chat.completions.create({
    model: process.env.VISION_LLM_MODEL!,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: visionPrompt },
          {
            type: 'image_url',
            image_url: { url: `data:image/png;base64,${base64Image}` }
          }
        ]
      }
    ],
    response_format: { type: 'json_object' }
  });

  const result = JSON.parse(response.choices[0].message.content!);
  return result.findings;
}
```

---

## Pixel Diff Engine

### Resemble.js Integration (Backend)

```typescript
import resemble from 'resemblejs';

async function comparePixels(
  baselinePath: string,
  currentPath: string
): Promise<PixelDiffResult> {
  const baseline = fs.readFileSync(baselinePath);
  const current = fs.readFileSync(currentPath);

  const result = await new Promise<PixelDiffResult>((resolve) => {
    resemble(baseline)
      .compareTo(current)
      .ignoreNothing() // Strict comparison
      .onComplete((data) => {
        resolve({
          mismatchPercentage: data.misMatchPercentage,
          diffImageBuffer: Buffer.from(data.getImageBuffer())
        });
      });
  });

  // Validate against threshold
  const threshold = parseFloat(process.env.PIXEL_DIFF_THRESHOLD!);
  if (result.mismatchPercentage > threshold * 100) {
    // Flag as finding
  }

  return result;
}
```

### Regression Mode Logic

```typescript
async function analyzeRegression(
  uploadId: string,
  mode: 'pixel' | 'text' | 'hybrid'
): Promise<AnalysisResult> {
  const upload = await getUpload(uploadId);

  if (mode === 'pixel' || mode === 'hybrid') {
    const pixelResult = await comparePixels(
      upload.baselineImagePath,
      upload.currentImagePath
    );
    // Add pixel findings to results
  }

  if (mode === 'text' || mode === 'hybrid') {
    const textFindings = await extractAndCompareText(
      upload.baselineImagePath,
      upload.currentImagePath
    );
    // Add text diff findings to results
  }

  return aggregateFindings();
}
```

---

## Scoring Mechanism

### Severity Weight Calculation

```typescript
interface SeverityWeights {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

const weights: SeverityWeights = {
  critical: parseInt(process.env.SEVERITY_CRITICAL_WEIGHT!),
  high: parseInt(process.env.SEVERITY_HIGH_WEIGHT!),
  medium: parseInt(process.env.SEVERITY_MEDIUM_WEIGHT!),
  low: parseInt(process.env.SEVERITY_LOW_WEIGHT!)
};

function calculateScore(findings: Finding[]): Score {
  const breakdown = {
    critical: findings.filter(f => f.severity === 'critical').length,
    high: findings.filter(f => f.severity === 'high').length,
    medium: findings.filter(f => f.severity === 'medium').length,
    low: findings.filter(f => f.severity === 'low').length
  };

  const total =
    breakdown.critical * weights.critical +
    breakdown.high * weights.high +
    breakdown.medium * weights.medium +
    breakdown.low * weights.low;

  return { total, breakdown };
}
```

---

## Report Generation

### HTML Report Template Structure

```html
<!DOCTYPE html>
<html data-theme="${theme}">
<head>
  <meta charset="UTF-8" />
  <title>Visual QA Report - ${analysisId}</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2"></script>
  <style>
    /* Embedded CSS variables from theme system */
  </style>
</head>
<body>
  <header>
    <h1>Visual QA Report</h1>
    <p>Generated: ${timestamp}</p>
  </header>

  <section id="executive-summary">
    <h2>Executive Summary</h2>
    <div class="score-card">
      <span class="score-value">${score.total}</span>
      <span class="score-label">Total Severity Score</span>
    </div>
  </section>

  <section id="findings-table">
    <h2>Findings</h2>
    <table>
      <thead>
        <tr>
          <th>Category</th>
          <th>Severity</th>
          <th>Description</th>
          <th>Confidence</th>
        </tr>
      </thead>
      <tbody>
        ${findings.map(f => `
          <tr>
            <td>${f.category}</td>
            <td><span class="severity-${f.severity}">${f.severity}</span></td>
            <td>${f.description}</td>
            <td>${(f.confidence * 100).toFixed(0)}%</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </section>

  <section id="pie-chart">
    <h2>Severity Distribution</h2>
    <div class="chart-container">
      <canvas id="severityChart"></canvas>
      <div class="chart-legend" id="severityLegend">
        <!-- Right-aligned legend -->
      </div>
    </div>
  </section>

  <section id="image-gallery">
    <h2>Images</h2>
    <div class="image-grid">
      <img src="data:image/png;base64,${baselineImage}" alt="Baseline" />
      <img src="data:image/png;base64,${currentImage}" alt="Current" />
      ${diffImage ? `<img src="data:image/png;base64,${diffImage}" alt="Diff" />` : ''}
    </div>
  </section>

  <section id="model-metadata">
    <h2>Analysis Configuration</h2>
    <ul>
      <li><strong>Vision-LLM Model:</strong> ${process.env.VISION_LLM_MODEL}</li>
      <li><strong>Reporting Model:</strong> ${process.env.REPORTING_LLM_MODEL}</li>
      <li><strong>Pixel Threshold:</strong> ${process.env.PIXEL_DIFF_THRESHOLD}</li>
      <li><strong>Mode:</strong> ${analysisMode}</li>
      <li><strong>Regression Sub-mode:</strong> ${regressionMode || 'N/A'}</li>
    </ul>
  </section>

  <script>
    // Chart.js initialization with data labels + right-aligned legend
    const ctx = document.getElementById('severityChart').getContext('2d');
    new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Critical', 'High', 'Medium', 'Low'],
        datasets: [{
          data: [${breakdown.critical}, ${breakdown.high}, ${breakdown.medium}, ${breakdown.low}],
          backgroundColor: ['#dc3545', '#fd7e14', '#ffc107', '#28a745']
        }]
      },
      options: {
        plugins: {
          datalabels: {
            display: true,
            color: '#fff',
            font: { weight: 'bold' }
          },
          legend: {
            position: 'right',
            align: 'center'
          }
        }
      }
    });
  </script>
</body>
</html>
```

### PDF Generation Endpoint (Backend)

```typescript
import puppeteer from 'puppeteer';

async function generatePdf(analysisId: string): Promise<Buffer> {
  const htmlContent = await generateHtmlReport(analysisId);

  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' }
    });

    return pdfBuffer;
  } finally {
    await browser.close();
  }
}

// Express route
app.get('/api/v1/reports/:analysisId/pdf', async (req, res) => {
  try {
    const pdfBuffer = await generatePdf(req.params.analysisId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="report-${req.params.analysisId}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({
      type: 'https://api.visualqa.io/errors/pdf-generation-failed',
      title: 'PDF Generation Failed',
      status: 500,
      detail: error.message,
      instance: `/api/v1/reports/${req.params.analysisId}/pdf`
    });
  }
});
```

---

## Theme System

### Theme Toggle Component (Frontend)

```typescript
// src/components/ThemeToggle.tsx
import { useTheme } from '../context/ThemeContext';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="theme-toggle">
      <button
        onClick={() => setTheme('light')}
        className={theme === 'light' ? 'active' : ''}
        aria-label="Light theme"
      >
        ☀️ Light
      </button>
      <button
        onClick={() => setTheme('dark')}
        className={theme === 'dark' ? 'active' : ''}
        aria-label="Dark theme"
      >
        🌙 Dark
      </button>
      <button
        onClick={() => setTheme('system')}
        className={theme === 'system' ? 'active' : ''}
        aria-label="System default"
      >
        💻 System
      </button>
    </div>
  );
}
```

### Theme Impact on Charts

Charts must remain readable in all themes. Chart colors are defined in CSS variables and do not change based on theme (severity colors are semantic, not thematic).

```css
.chart-color-critical { color: var(--chart-color-critical); }
.chart-color-high { color: var(--chart-color-high); }
.chart-color-medium { color: var(--chart-color-medium); }
.chart-color-low { color: var(--chart-color-low); }
```

---

## Error Handling

### RFC 7807 Problem Details Format

All API errors follow RFC 7807 structure:

```json
{
  "type": "https://api.visualqa.io/errors/error-code",
  "title": "Human-readable title",
  "status": 400,
  "detail": "Specific error message",
  "instance": "/api/v1/endpoint"
}
```

### Common Error Types

| Status | Type | Description |
|--------|------|-------------|
| 400 | `invalid-upload` | Missing required fields or invalid file type |
| 404 | `analysis-not-found` | Provided analysisId does not exist |
| 422 | `analysis-failed` | Vision-LLM or pixel diff failed |
| 500 | `pdf-generation-failed` | Puppeteer rendering error |
| 503 | `groq-service-unavailable` | Groq API rate limit or outage |

### Frontend Error States (Download PDF Button)

```typescript
// src/components/DownloadPdfButton.tsx
function DownloadPdfButton({ analysisId }: { analysisId: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');

  const handleDownload = async () => {
    setState('loading');
    try {
      const response = await fetch(`/api/v1/reports/${analysisId}/pdf`);
      if (!response.ok) throw new Error('PDF generation failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${analysisId}.pdf`;
      a.click();

      setState('idle');
    } catch {
      setState('error');
      // Show toast notification
      setTimeout(() => setState('idle'), 3000);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={state === 'loading'}
      className={`btn-download-pdf ${state}`}
    >
      {state === 'idle' && 'Download PDF'}
      {state === 'loading' && 'Generating...'}
      {state === 'error' && 'Retry'}
    </button>
  );
}
```

---

## File Structure

```
visual-qa-system/
├── .env
├── .env.example
├── package.json
├── tsconfig.json
│
├── backend/
│   ├── src/
│   │   ├── index.ts (Express app entry)
│   │   ├── routes/
│   │   │   ├── upload.routes.ts
│   │   │   ├── analysis.routes.ts
│   │   │   └── reports.routes.ts
│   │   ├── controllers/
│   │   │   ├── upload.controller.ts
│   │   │   ├── analysis.controller.ts
│   │   │   └── reports.controller.ts
│   │   ├── services/
│   │   │   ├── vision-llm.service.ts
│   │   │   ├── pixel-diff.service.ts
│   │   │   ├── scoring.service.ts
│   │   │   └── report-generator.service.ts
│   │   ├── middleware/
│   │   │   ├── error-handler.middleware.ts
│   │   │   └── validation.middleware.ts
│   │   └── utils/
│   │       ├── groq-client.ts
│   │       └── file-storage.ts
│   ├── uploads/
│   └── reports/
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   ├── UploadScreen.tsx
│   │   │   ├── AnalysisDashboard.tsx
│   │   │   ├── ReportViewer.tsx
│   │   │   ├── FindingsTable.tsx
│   │   │   ├── SeverityPieChart.tsx
│   │   │   ├── ImageGallery.tsx
│   │   │   └── DownloadPdfButton.tsx
│   │   ├── context/
│   │   │   └── ThemeContext.tsx
│   │   ├── styles/
│   │   │   └── variables.css
│   │   └── types/
│   │       └── api.types.ts
│   ├── package.json
│   └── tsconfig.json
│
└── docs/
    └── Architecture.md
```

---

## Implementation Notes for Coding Agents

1. **API-First Development:** Implement all backend endpoints before building frontend components. Use OpenAPI/Swagger for documentation if needed.

2. **Environment Validation:** Add runtime validation for `.env` variables on server startup. Fail fast if required variables are missing.

3. **Idempotent Operations:** All analysis operations should be idempotent. Re-running analysis with same `uploadId` should produce identical results.

4. **File Cleanup:** Implement TTL-based cleanup for uploaded images and generated reports (e.g., delete files older than 7 days).

5. **Rate Limiting:** Add rate limiting to `/api/v1/analyze` and `/api/v1/reports/:id/pdf` endpoints to prevent Groq API quota exhaustion.

6. **Accessibility:** Ensure all interactive elements (buttons, dropdowns, charts) are keyboard-navigable and screen-reader compatible.

7. **Theme Testing:** Test all screens in Light, Dark, and System Default modes. Verify chart readability and contrast ratios meet WCAG AA standards.

8. **Error Recovery:** If Vision-LLM returns malformed JSON, retry once with stricter prompt, then fail with clear error message.

---

## Next Steps for Development Team

1. Initialize backend with Express + TypeScript
2. Create `.env` file with all configuration variables
3. Implement upload endpoint with Multer
4. Integrate Groq SDK for Vision-LLM calls
5. Implement Resemble.js pixel comparison
6. Build scoring service with configurable weights
7. Create HTML report template with Chart.js
8. Add Puppeteer PDF generation endpoint
9. Build frontend React app with Vite
10. Implement theme system with Context + CSS variables
11. Connect frontend to backend API
12. Add loading, disabled, and error states to all interactive elements
13. Test all workflows (Current Sprint, Regression pixel/text/hybrid)
14. Deploy with environment-specific `.env` configurations

---

**This specification is complete and implementation-ready. Any coding agent (Claude, GitHub Copilot, Cursor, or IDE-integrated LLM) can build this system without further clarification.**
