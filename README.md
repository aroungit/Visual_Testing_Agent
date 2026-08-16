# Visual QA AI Agent System 🎨🤖

An AI-powered visual quality assurance system that validates UI implementations against design expectations using Vision-LLM analysis, pixel-level comparison, and automated severity scoring.

## 🌟 Key Features

### Core Capabilities
- **🔍 Vision-LLM Analysis**: Powered by Jina AI vision model for intelligent UI validation
- **📊 Dual Analysis Modes**:
  - **Current Sprint**: Checklist-based validation for new features
  - **Regression**: Compare baseline vs current with pixel/text/hybrid modes
- **🎯 Pixel-Perfect Comparison**: Resemble.js engine with configurable threshold (default: 5%)
- **⚖️ Automated Scoring**: Weighted severity system (Critical=10, High=5, Medium=3, Low=1)
- **📄 Professional Reporting**: HTML and PDF reports with AI-generated executive summaries
- **🎨 Theme System**: Light/Dark/System modes with full accessibility
- **🛡️ RFC 7807 Error Handling**: Standardized API error responses
- **📦 File Management**: Automatic cleanup with TTL-based retention

### Advanced Features
- **Multi-image Support**: Upload and compare multiple UI screenshots
- **Smart JSON Parsing**: 4-strategy fallback for LLM response parsing
- **Dual Validation**: MIME type and file extension validation for Windows compatibility
- **Real-time Updates**: Live analysis feedback with detailed logging
- **Responsive Design**: Mobile-friendly interface with adaptive layouts
- **Interactive Charts**: Chart.js pie charts with theme-aware legends

## 🏗️ Technology Stack

### Backend (Node.js + TypeScript)
| Technology | Purpose | Version |
|------------|---------|---------|
| **Express.js** | Web framework | Latest |
| **Jina AI API** | Vision analysis | `jina-vlm` |
| **Groq SDK** | Report generation | `llama-3.3-70b-versatile` |
| **Resemble.js** | Pixel comparison | Latest |
| **Puppeteer** | PDF generation | Latest |
| **Multer** | File uploads | Latest |
| **Axios** | HTTP client | v1.6.2 |
| **TypeScript** | Type safety | v5.x |

### Frontend (React + TypeScript)
| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | UI framework | v18.3.1 |
| **Vite** | Build tool | v5.4.21 |
| **Chart.js** | Data visualization | Latest |
| **TypeScript** | Type safety | v5.x |
| **CSS Variables** | Theming | Native |

## 📋 Prerequisites

- **Node.js**: v20.18.3 or higher
- **npm**: v9 or higher
- **Jina AI API Key**: [Get one at Jina AI](https://jina.ai/) (Required for vision analysis)
- **Groq API Key**: [Get one here](https://console.groq.com/) (Required for report summaries)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Visual_Testing_Agent
```

### 2. Backend Setup

```bash
cd backend
npm install
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Environment Configuration

Create a `.env` file in the **backend** directory:

```bash
cd backend
```

Create `backend/.env` with the following configuration:

```env
# === Vision Model Configuration ===
# Vision model for image analysis (Jina AI)
VISION_MODEL=jina-vlm

# === Groq Model Configuration (for report generation) ===
REPORTING_LLM_MODEL=llama-3.3-70b-versatile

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

# === API Keys ===
# Jina AI API Key for vision analysis (REQUIRED)
# Get your API key at: https://jina.ai/
JINA_API_KEY=your-jina-api-key-here

# Groq API Key for report generation (REQUIRED)
# Get your API key at: https://console.groq.com/
GROQ_API_KEY=your-groq-api-key-here

# === File Storage ===
UPLOAD_DIR=./uploads
REPORTS_DIR=./reports
```

**⚠️ Important Notes:**
- **JINA_API_KEY** is REQUIRED for all vision analysis features
- **GROQ_API_KEY** is REQUIRED for AI-generated report summaries
- Never commit the `.env` file to version control
- Timeout for Jina AI is set to 120 seconds (handles complex images)

### 5. Start the Application

#### Terminal 1: Start Backend Server

```bash
cd backend
npm run dev
```

✅ Server will start at `http://localhost:3000`

#### Terminal 2: Start Frontend Server

```bash
cd frontend
npm run dev
```

✅ Frontend will start at `http://localhost:5173`

### 6. Open in Browser

Navigate to `http://localhost:5173` and start analyzing!

## 📡 API Reference

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication
Currently no authentication required (add in production).

---

### 1. Health Check

```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

---

### 2. Upload Images

```http
POST /api/v1/upload
Content-Type: multipart/form-data
```

**Form Data Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `currentImage` | File | ✅ Yes | Current UI screenshot (JPEG, PNG, WebP) |
| `baselineImage` | File | Conditional | Required for regression mode |
| `mode` | String | ✅ Yes | `"current-sprint"` or `"regression"` |
| `regressionMode` | String | Conditional | `"pixel"`, `"text"`, or `"hybrid"` (required for regression) |
| `checklist` | JSON String | Conditional | Array of checklist items (required for current-sprint) |

**Example Checklist Format:**
```json
[
  {
    "category": "Typography",
    "criteria": "All text uses Inter font family"
  },
  {
    "category": "Colors",
    "criteria": "Primary button uses #0066cc background"
  }
]
```

**Success Response (200):**
```json
{
  "uploadId": "550e8400-e29b-41d4-a716-446655440000",
  "mode": "current-sprint",
  "files": {
    "currentImage": "550e8400-e29b-41d4-a716-446655440001.png"
  },
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

**Error Response (400):**
```json
{
  "type": "validation-error",
  "title": "Invalid File Type",
  "status": 400,
  "detail": "Only JPEG, PNG, and WebP images are allowed",
  "instance": "/api/v1/upload"
}
```

---

### 3. Analyze Images

```http
POST /api/v1/analyze
Content-Type: application/json
```

**Request Body (Current Sprint Mode):**
```json
{
  "mode": "current-sprint",
  "currentImage": "550e8400-e29b-41d4-a716-446655440001.png",
  "checklist": [
    {
      "category": "Typography",
      "criteria": "All text uses Inter font family"
    },
    {
      "category": "Layout",
      "criteria": "Submit button is centered"
    }
  ]
}
```

**Request Body (Regression Mode - Pixel):**
```json
{
  "mode": "regression",
  "regressionMode": "pixel",
  "currentImage": "current-550e8400.png",
  "baselineImage": "baseline-550e8400.png"
}
```

**Request Body (Regression Mode - Hybrid):**
```json
{
  "mode": "regression",
  "regressionMode": "hybrid",
  "currentImage": "current-550e8400.png",
  "baselineImage": "baseline-550e8400.png"
}
```

**Success Response (200):**
```json
{
  "mode": "current-sprint",
  "findings": [
    {
      "id": "issue-1",
      "severity": "high",
      "category": "Typography",
      "description": "Submit button text is using Arial instead of Inter font",
      "confidence": 0.95
    },
    {
      "id": "issue-2",
      "severity": "medium",
      "category": "Layout",
      "description": "Submit button is slightly off-center (2px to the left)",
      "confidence": 0.88
    }
  ],
  "score": {
    "total": 8,
    "breakdown": {
      "critical": 0,
      "high": 5,
      "medium": 3,
      "low": 0
    },
    "counts": {
      "critical": 0,
      "high": 1,
      "medium": 1,
      "low": 0
    }
  },
  "metadata": {
    "visionModel": "jina-vlm",
    "checklistItems": 2,
    "severityWeights": {
      "critical": 10,
      "high": 5,
      "medium": 3,
      "low": 1
    }
  },
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

**Response (Regression Mode with Pixel Diff):**
```json
{
  "mode": "regression",
  "regressionMode": "pixel",
  "findings": [...],
  "score": {...},
  "metadata": {
    "visionModel": "jina-vlm",
    "pixelDiffResult": {
      "mismatchPercentage": 0.023,
      "threshold": 0.05,
      "passed": true,
      "diffImagePath": "diff-550e8400.png"
    }
  },
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

---

### 4. Generate HTML Report

```http
POST /api/v1/reports/html
Content-Type: application/json
```

**Request Body:**
Send the complete analysis result from `/analyze` endpoint.

```json
{
  "mode": "current-sprint",
  "findings": [...],
  "score": {...},
  "metadata": {...},
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

**Success Response (201):**
```json
{
  "reportId": "report-550e8400-e29b-41d4-a716-446655440002",
  "filename": "report-550e8400-e29b-41d4-a716-446655440002.html",
  "type": "html",
  "downloadUrl": "/reports/report-550e8400-e29b-41d4-a716-446655440002.html",
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

---

### 5. Generate PDF Report

```http
POST /api/v1/reports/pdf
Content-Type: application/json
```

**Request Body:**
```json
{
  "htmlFilename": "report-550e8400-e29b-41d4-a716-446655440002.html"
}
```

**⚠️ Important:** You must generate the HTML report first before creating a PDF.

**Success Response (201):**
```json
{
  "reportId": "report-550e8400-e29b-41d4-a716-446655440002",
  "filename": "report-550e8400-e29b-41d4-a716-446655440002.pdf",
  "type": "pdf",
  "downloadUrl": "/reports/report-550e8400-e29b-41d4-a716-446655440002.pdf",
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

---

### 6. Download Report

```http
GET /api/v1/reports/:filename
```

**Example:**
```bash
GET /api/v1/reports/report-550e8400-e29b-41d4-a716-446655440002.pdf
```

**Response:**
- Content-Type: `application/pdf` or `text/html`
- Content-Disposition: `attachment; filename="report-550e8400.pdf"`
- Binary file download

**Error Response (404):**
```json
{
  "type": "file-not-found",
  "title": "Report Not Found",
  "status": 404,
  "detail": "Report \"report-550e8400.html\" not found",
  "instance": "/api/v1/reports/report-550e8400.html"
}
```

## 🎯 Usage Guide

### Using the Web Interface

1. **Navigate to** `http://localhost:5173`

2. **Select Analysis Mode:**
   - **Current Sprint**: Validate new features against checklist
   - **Regression**: Compare against baseline image

3. **Upload Images:**
   - Current sprint: Upload current UI screenshot
   - Regression: Upload both baseline and current screenshots

4. **Configure Analysis:**
   - **Current Sprint**: Add checklist items (category + criteria)
   - **Regression**: Choose pixel/text/hybrid mode

5. **Click "Analyze Images"** and wait for results (may take up to 2 minutes)

6. **View Results:**
   - Quality score and severity breakdown
   - Interactive pie chart (theme-aware)
   - Detailed findings table
   - Image comparison gallery

7. **Download Reports:**
   - Click "🌐 Download HTML" for browser-viewable report
   - Click "📄 Download PDF" for shareable document

### CLI Usage Examples

#### Example 1: Current Sprint Validation

```bash
# Step 1: Upload image with checklist
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=current-sprint" \
  -F "currentImage=@screenshots/login-page.png" \
  -F 'checklist=[{"category":"Typography","criteria":"Uses Inter font"},{"category":"Colors","criteria":"Primary button #0066cc"}]'

# Response will include filename, e.g., "550e8400.png"

# Step 2: Analyze
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "current-sprint",
    "currentImage": "550e8400.png",
    "checklist": [
      {"category": "Typography", "criteria": "All text uses Inter font family"},
      {"category": "Colors", "criteria": "Primary button uses #0066cc background"},
      {"category": "Layout", "criteria": "Submit button is centered"}
    ]
  }'

# Step 3: Generate HTML report
curl -X POST http://localhost:3000/api/v1/reports/html \
  -H "Content-Type: application/json" \
  -d @analysis-result.json

# Step 4: Generate PDF
curl -X POST http://localhost:3000/api/v1/reports/pdf \
  -H "Content-Type: application/json" \
  -d '{"htmlFilename": "report-550e8400.html"}'

# Step 5: Download PDF
curl -O http://localhost:3000/api/v1/reports/report-550e8400.pdf
```

#### Example 2: Regression Testing (Pixel Mode)

```bash
# Upload both images
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=regression" \
  -F "regressionMode=pixel" \
  -F "currentImage=@current-ui.png" \
  -F "baselineImage=@baseline-ui.png"

# Analyze for pixel differences
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "regression",
    "regressionMode": "pixel",
    "currentImage": "current-550e8400.png",
    "baselineImage": "baseline-550e8400.png"
  }'
```

#### Example 3: Hybrid Regression (Pixel + Vision)

```bash
# Upload images
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=regression" \
  -F "regressionMode=hybrid" \
  -F "currentImage=@new-version.png" \
  -F "baselineImage=@old-version.png"

# Analyze with both pixel diff and AI vision
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "regression",
    "regressionMode": "hybrid",
    "currentImage": "new-version-550e8400.png",
    "baselineImage": "old-version-550e8400.png"
  }'
```

## 🔧 Advanced Configuration

### Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `VISION_MODEL` | `jina-vlm` | Jina AI vision model identifier |
| `REPORTING_LLM_MODEL` | `llama-3.3-70b-versatile` | Groq model for report summaries |
| `PIXEL_DIFF_THRESHOLD` | `0.05` | Acceptable pixel mismatch (5%) |
| `SEVERITY_CRITICAL_WEIGHT` | `10` | Score multiplier for critical issues |
| `SEVERITY_HIGH_WEIGHT` | `5` | Score multiplier for high issues |
| `SEVERITY_MEDIUM_WEIGHT` | `3` | Score multiplier for medium issues |
| `SEVERITY_LOW_WEIGHT` | `1` | Score multiplier for low issues |
| `PORT` | `3000` | Backend server port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin |
| `UPLOAD_DIR` | `./uploads` | Directory for uploaded images |
| `REPORTS_DIR` | `./reports` | Directory for generated reports |

### Adjusting Severity Scoring

To make scoring more/less strict:

```env
# Strict scoring (larger gaps between severities)
SEVERITY_CRITICAL_WEIGHT=20
SEVERITY_HIGH_WEIGHT=10
SEVERITY_MEDIUM_WEIGHT=5
SEVERITY_LOW_WEIGHT=1

# Lenient scoring (smaller gaps)
SEVERITY_CRITICAL_WEIGHT=4
SEVERITY_HIGH_WEIGHT=3
SEVERITY_MEDIUM_WEIGHT=2
SEVERITY_LOW_WEIGHT=1
```

### Pixel Diff Sensitivity

```env
# Very strict (0.5% tolerance)
PIXEL_DIFF_THRESHOLD=0.005

# Standard (5% tolerance) - Default
PIXEL_DIFF_THRESHOLD=0.05

# Lenient (10% tolerance)
PIXEL_DIFF_THRESHOLD=0.10
```

## 🗂️ Project Structure

```
Visual_Testing_Agent/
├── backend/
│   ├── src/
│   │   ├── controllers/           # HTTP request handlers
│   │   │   ├── analysis.controller.ts
│   │   │   ├── reports.controller.ts
│   │   │   └── upload.controller.ts
│   │   ├── routes/                # Express route definitions
│   │   │   ├── analysis.routes.ts
│   │   │   ├── reports.routes.ts
│   │   │   └── upload.routes.ts
│   │   ├── services/              # Business logic layer
│   │   │   ├── vision-llm.service.ts      # Jina AI integration
│   │   │   ├── pixel-diff.service.ts      # Resemble.js wrapper
│   │   │   ├── scoring.service.ts         # Severity calculation
│   │   │   └── report-generator.service.ts # HTML/PDF generation
│   │   ├── middleware/            # Express middleware
│   │   │   ├── error-handler.middleware.ts
│   │   │   └── validation.middleware.ts
│   │   ├── utils/                 # Utility modules
│   │   │   ├── jina-client.ts     # Jina AI API wrapper
│   │   │   ├── groq-client.ts     # Groq API wrapper
│   │   │   └── file-storage.ts    # File management
│   │   └── index.ts               # Application entry point
│   ├── uploads/                   # Uploaded images (auto-created)
│   ├── reports/                   # Generated reports (auto-created)
│   ├── .env                       # Environment configuration
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/            # React components
│   │   │   ├── AnalysisDashboard.tsx
│   │   │   ├── DownloadPdfButton.tsx
│   │   │   ├── FindingsTable.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── ImageGallery.tsx
│   │   │   ├── ReportViewer.tsx
│   │   │   ├── SeverityPieChart.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   └── UploadScreen.tsx
│   │   ├── context/               # React Context providers
│   │   │   └── ThemeContext.tsx
│   │   ├── styles/                # CSS stylesheets
│   │   │   ├── main.css
│   │   │   └── variables.css
│   │   ├── types/                 # TypeScript type definitions
│   │   │   └── api.types.ts
│   │   ├── App.tsx                # Root component
│   │   └── main.tsx               # Application entry
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/
│   ├── API_REFERENCE.md
│   ├── QUICK_START.md
│   └── TESTING.md
├── Architecture_visual_testing_Agent.md
├── README.md                      # This file
└── Visual_QA_API.postman_collection.json
```

## 🧪 Testing

### Manual Testing with Postman

Import `Visual_QA_API.postman_collection.json` into Postman:

1. Open Postman
2. Click "Import" → Select file
3. Collection includes all endpoints with example payloads
4. Set environment variables if needed

### Testing Workflow

```bash
# 1. Health check
curl http://localhost:3000/health

# 2. Upload test image
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=current-sprint" \
  -F "currentImage=@test-image.png" \
  -F 'checklist=[{"category":"Test","criteria":"Sample test"}]'

# 3. Verify file upload
ls backend/uploads/

# 4. Run analysis
# (Use filename from upload response)

# 5. Generate report
# (Use analysis result)

# 6. Verify report generation
ls backend/reports/
```

### Automated Testing

```bash
# Backend unit tests (if implemented)
cd backend
npm test

# Frontend component tests (if implemented)
cd frontend
npm test
```

## 🐛 Troubleshooting

### Common Issues and Solutions

#### 1. Port Already in Use

**Error:** `EADDRINUSE: address already in use :::3000`

**Solution:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Repeat for port 5173 if needed
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

#### 2. Backend Won't Start

**Symptoms:**
- Server crashes on startup
- "Cannot find module" errors
- Environment variable errors

**Solutions:**
```bash
# Verify Node.js version (must be 20.18.3+)
node --version

# Reinstall dependencies
cd backend
rm -rf node_modules package-lock.json
npm install

# Check .env file exists and has required keys
cat .env

# Ensure required directories exist
mkdir -p uploads reports
```

#### 3. Vision Analysis Timeout/Errors

**Error:** `Vision-LLM analysis failed: timeout of 60000ms exceeded`

**Solutions:**
- ✅ **Fixed in current version** - Timeout increased to 120 seconds
- Check internet connection
- Verify `JINA_API_KEY` is correct
- Try again (Jina AI free tier has concurrency limits)
- Wait 30 seconds between requests

**Error:** `Invalid API key`

**Solutions:**
```bash
# Verify API key format
echo $JINA_API_KEY  # Should start with "jina_"

# Get new key from https://jina.ai/
# Update .env file
```

#### 4. Download Buttons Return 500 Error

**Error:** `500 Internal Server Error` when downloading reports

**Solutions:**
- ✅ **Fixed in current version** - Download URLs corrected
- Verify report was generated first
- Check `backend/reports/` directory has the file
- Ensure absolute path resolution is working

**Debug:**
```bash
# Check if report file exists
ls backend/reports/

# Check backend logs for full path
# Should show absolute path like: D:\...\reports\report-xxx.pdf
```

#### 5. PDF Won't Open / Corrupted

**Error:** Adobe Acrobat says "file is damaged"

**Solutions:**
- ✅ **Fixed in current version** - Proper URL routing implemented
- Always generate HTML first, then PDF
- Verify file size is > 0 bytes
```bash
ls -lh backend/reports/*.pdf
```

#### 6. Text Not Visible in UI

**Symptoms:**
- Quality Score section shows blank text
- Metadata hard to read
- Pie chart legends invisible in dark mode

**Solutions:**
- ✅ **All fixed in current version**
- Score card uses forced white text (`!important`)
- Dark theme text improved (`#cccccc` instead of `#b3b3b3`)
- Pie chart legends use pure white (`#ffffff`) in dark mode

#### 7. File Upload Fails on Windows

**Error:** `Invalid file type` even with PNG/JPEG

**Solutions:**
- ✅ **Fixed in current version** - Dual validation (MIME + extension)
- Windows may send `application/octet-stream` MIME type
- Backend now validates by file extension as fallback
- Supported: `.jpg`, `.jpeg`, `.png`, `.webp`

#### 8. Vision-LLM Returns Malformed JSON

**Error:** `Vision-LLM returned malformed JSON`

**Solutions:**
- ✅ **Fixed in current version** - 4-strategy fallback parser
- Parser handles:
  1. Direct JSON
  2. JSON in markdown code blocks
  3. Regex extraction of arrays
  4. "No issues" keyword detection

#### 9. Frontend Build Fails

**Error:** Module errors or TypeScript errors

**Solutions:**
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json .vite
npm install

# Verify TypeScript version
npm list typescript

# Check for errors
npm run build
```

#### 10. CORS Errors in Browser

**Error:** `Access-Control-Allow-Origin` errors

**Solutions:**
```env
# Verify CORS_ORIGIN in backend/.env matches frontend URL
CORS_ORIGIN=http://localhost:5173

# For production, set to actual domain
CORS_ORIGIN=https://your-domain.com
```

### Debug Mode

Enable detailed logging:

```bash
# Backend
cd backend
npm run dev
# Watch console for detailed logs with emojis:
# 📁 File operations
# 🔍 API calls
# ✅ Success
# ❌ Errors
```

### Getting Help

1. Check console logs (browser DevTools + backend terminal)
2. Review error messages (RFC 7807 format provides details)
3. Verify all prerequisites are met
4. Check API key quotas on provider dashboards
5. Try with sample images first

## 📝 RFC 7807 Error Format

All API errors follow the RFC 7807 standard:

```json
{
  "type": "validation-error",
  "title": "Validation Error",
  "status": 400,
  "detail": "The 'mode' field is required and must be 'current-sprint' or 'regression'",
  "instance": "/api/v1/analyze"
}
```

### Common Error Types

| Type | Status | Description |
|------|--------|-------------|
| `validation-error` | 400 | Invalid request parameters |
| `file-not-found` | 404 | Uploaded file doesn't exist |
| `not-found` | 404 | Route not found |
| `upload-error` | 500 | File upload failed |
| `analysis-error` | 500 | Vision-LLM or pixel diff failed |
| `report-generation-error` | 500 | Report creation failed |
| `download-error` | 500 | File download failed |

## 🔐 Security Best Practices

### Development

- ✅ Never commit `.env` files to version control
- ✅ Use `.gitignore` to exclude sensitive files
- ✅ Rotate API keys regularly (monthly recommended)
- ✅ Keep dependencies updated: `npm audit fix`

### Production

- 🔒 Implement authentication (JWT, OAuth, etc.)
- 🔒 Add rate limiting (express-rate-limit)
- 🔒 Enable HTTPS (use nginx/Cloudflare)
- 🔒 Set proper CORS origins (no wildcards)
- 🔒 Implement file size limits (already in place)
- 🔒 Add input sanitization
- 🔒 Use environment-specific API keys
- 🔒 Enable API key rotation
- 🔒 Set up monitoring and alerting

### Recommended Security Headers

```javascript
// Add to backend/src/index.ts
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
```

## 🚀 Production Deployment

### Build for Production

#### Backend

```bash
cd backend

# Install production dependencies
npm ci --production

# Build TypeScript
npm run build

# Start with PM2 (process manager)
npm install -g pm2
pm2 start dist/index.js --name visual-qa-api

# Save PM2 configuration
pm2 save
pm2 startup
```

#### Frontend

```bash
cd frontend

# Build for production
npm run build

# Output will be in dist/ directory
# Serve with nginx, Apache, or CDN
```

### Environment Configuration

Create separate `.env` files:

```env
# .env.production
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://your-domain.com
JINA_API_KEY=production-jina-key
GROQ_API_KEY=production-groq-key

# Enable production optimizations
LOG_LEVEL=error
MAX_FILE_SIZE=10485760  # 10MB
```

### Nginx Configuration

```nginx
# /etc/nginx/sites-available/visual-qa
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /var/www/visual-qa/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Docker Deployment (Optional)

```dockerfile
# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    env_file:
      - ./backend/.env
    volumes:
      - ./backend/uploads:/app/uploads
      - ./backend/reports:/app/reports

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
```

## 🎉 Key Improvements & Fixes

### ✅ Recently Implemented

1. **Jina AI Integration**
   - Migrated from Groq vision to Jina AI (`jina-vlm`)
   - 120-second timeout for complex image analysis
   - Proper base64 data URL conversion

2. **Robust Error Handling**
   - 4-strategy JSON parsing fallback
   - RFC 7807 standardized errors
   - Detailed logging throughout

3. **Windows Compatibility**
   - Dual file validation (MIME + extension)
   - Handles `application/octet-stream` MIME type
   - Proper directory vs file detection

4. **Download System**
   - Fixed duplicate URL paths (was `/api/v1/api/v1/reports/`)
   - Absolute path resolution for `sendFile()`
   - HTML → PDF workflow enforced

5. **Theme Compatibility**
   - Pure white (`#ffffff`) text in score cards
   - Improved dark theme contrast (`#cccccc`)
   - Theme-aware pie chart legends
   - Forced color overrides with `!important`

6. **Chart Enhancements**
   - PieController registration fixed
   - MutationObserver for theme changes
   - Dynamic legend color updates

7. **Data Structure Alignment**
   - Nested score breakdown (`score.breakdown.critical`)
   - Separate counts object (`score.counts.critical`)
   - Backend/frontend type consistency

## 📊 Features Summary

| Feature | Status | Description |
|---------|--------|-------------|
| Current Sprint Analysis | ✅ Working | Checklist-based validation |
| Regression Analysis | ✅ Working | Pixel/Text/Hybrid modes |
| Vision-LLM (Jina AI) | ✅ Working | AI-powered image analysis |
| Pixel Comparison | ✅ Working | Resemble.js integration |
| Severity Scoring | ✅ Working | Weighted calculation system |
| HTML Reports | ✅ Working | Beautiful HTML output |
| PDF Generation | ✅ Working | Puppeteer-based PDFs |
| Executive Summaries | ✅ Working | Groq LLM-generated |
| Theme System | ✅ Working | Light/Dark/System modes |
| Interactive Charts | ✅ Working | Chart.js pie charts |
| File Uploads | ✅ Working | Multer with validation |
| Error Handling | ✅ Working | RFC 7807 standard |
| CORS Support | ✅ Working | Configurable origins |
| TypeScript | ✅ Working | Full type safety |

## 📚 Additional Resources

- [Jina AI Documentation](https://jina.ai/docs)
- [Groq API Documentation](https://console.groq.com/docs)
- [Chart.js Documentation](https://www.chartjs.org/)
- [RFC 7807 Specification](https://tools.ietf.org/html/rfc7807)
- [Resemble.js Documentation](https://github.com/rsmbl/Resemble.js)

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write meaningful commit messages
- Add tests for new features
- Update documentation
- Follow existing code style

## 📜 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- **Jina AI** for vision model API
- **Groq** for fast LLM inference
- **Chart.js** for beautiful data visualization
- **Resemble.js** for pixel comparison
- **Puppeteer** for PDF generation

## 📧 Contact & Support

- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)
- **Email**: support@your-domain.com

---

**Built with ❤️ using Node.js, TypeScript, React, and AI**
npm run preview
```

### Environment Variables for Production
- Set `NODE_ENV=production`
- Update `CORS_ORIGIN` to your frontend domain
- Use process manager like PM2 for backend
- Deploy frontend build to CDN or static hosting

## 📄 License

MIT License

## 👥 Contributing

Contributions welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check existing documentation
- Review Groq API documentation

## 🙏 Acknowledgments

- **Groq** for Vision-LLM API
- **Resemble.js** for pixel comparison
- **Puppeteer** for PDF generation
- **Vite** for fast frontend development

---

**Built with ❤️ using TypeScript, React, and Groq Vision-LLM**
