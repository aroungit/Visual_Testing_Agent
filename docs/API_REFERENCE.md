# API Reference

## Base Information

- **Base URL**: `http://localhost:3000/api/v1`
- **Content-Type**: `application/json` (except upload endpoint)
- **Authentication**: None (add in production)

---

## Endpoints

### 1. Health Check

Check if server is running.

```http
GET /health
```

**Response** `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

---

### 2. Upload Images

Upload images for analysis.

```http
POST /api/v1/upload
Content-Type: multipart/form-data
```

**Form Parameters**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `mode` | string | ✅ | `"current-sprint"` or `"regression"` |
| `currentImage` | file | ✅ | Current UI screenshot (PNG/JPEG/WebP, max 10MB) |
| `baselineImage` | file | ⚠️ | Baseline screenshot (required for regression) |
| `regressionMode` | string | ⚠️ | `"pixel"`, `"text"`, or `"hybrid"` (required for regression) |

**Response** `201 Created`
```json
{
  "uploadId": "550e8400-e29b-41d4-a716-446655440000",
  "mode": "regression",
  "regressionMode": "hybrid",
  "files": {
    "currentImage": "a1b2c3d4.png",
    "baselineImage": "e5f6g7h8.png"
  },
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

**Error Responses**

`400 Bad Request` - Invalid mode or missing files
```json
{
  "type": "validation-error",
  "title": "Missing Required Field",
  "status": 400,
  "detail": "The 'mode' field is required",
  "instance": "/api/v1/upload"
}
```

---

### 3. Analyze Images

Perform visual analysis on uploaded images.

```http
POST /api/v1/analyze
Content-Type: application/json
```

#### Current Sprint Mode

**Request Body**
```json
{
  "mode": "current-sprint",
  "currentImage": "a1b2c3d4.png",
  "checklist": [
    {
      "category": "Typography",
      "criteria": "All headings use Inter font family"
    },
    {
      "category": "Colors",
      "criteria": "Primary button uses #0066cc background"
    }
  ]
}
```

**Parameters**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `mode` | string | ✅ | Must be `"current-sprint"` |
| `currentImage` | string | ✅ | Filename from upload response |
| `checklist` | array | ✅ | Array of checklist items |
| `checklist[].category` | string | ✅ | Category name (e.g., "Typography") |
| `checklist[].criteria` | string | ✅ | Specific validation criteria |

**Response** `200 OK`
```json
{
  "mode": "current-sprint",
  "findings": [
    {
      "id": "issue-1",
      "severity": "high",
      "category": "Typography",
      "description": "Submit button is using Arial instead of Inter font",
      "confidence": 0.95
    }
  ],
  "score": {
    "total": 5,
    "critical": 0,
    "high": 5,
    "medium": 0,
    "low": 0,
    "counts": {
      "critical": 0,
      "high": 1,
      "medium": 0,
      "low": 0
    }
  },
  "metadata": {
    "visionModel": "llama-3.2-90b-vision-preview",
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

#### Regression Mode

**Request Body**
```json
{
  "mode": "regression",
  "regressionMode": "hybrid",
  "currentImage": "a1b2c3d4.png",
  "baselineImage": "e5f6g7h8.png"
}
```

**Parameters**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `mode` | string | ✅ | Must be `"regression"` |
| `regressionMode` | string | ✅ | `"pixel"`, `"text"`, or `"hybrid"` |
| `currentImage` | string | ✅ | Current image filename |
| `baselineImage` | string | ✅ | Baseline image filename |

**Response** `200 OK`
```json
{
  "mode": "regression",
  "regressionMode": "hybrid",
  "findings": [
    {
      "id": "diff-1",
      "severity": "high",
      "category": "Layout",
      "description": "Submit button moved 20px to the right",
      "confidence": 0.92
    }
  ],
  "score": {
    "total": 5,
    "critical": 0,
    "high": 5,
    "medium": 0,
    "low": 0,
    "counts": {
      "critical": 0,
      "high": 1,
      "medium": 0,
      "low": 0
    }
  },
  "pixelDiff": {
    "mismatchPercentage": 0.078,
    "passed": false,
    "threshold": 0.05,
    "diffImagePath": "diff-abc123.png",
    "analysisTime": 245
  },
  "metadata": {
    "visionModel": "llama-3.2-90b-vision-preview",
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

**Error Responses**

`400 Bad Request` - Missing checklist or invalid mode
`404 Not Found` - Image file not found
`500 Internal Server Error` - Analysis failed

---

### 4. Generate HTML Report

Generate HTML report with AI summary.

```http
POST /api/v1/reports/html
Content-Type: application/json
```

**Request Body**

Send the complete analysis result object from `/analyze` endpoint.

```json
{
  "mode": "current-sprint",
  "findings": [...],
  "score": {...},
  "metadata": {...},
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

**Response** `201 Created`
```json
{
  "reportId": "report-550e8400-e29b-41d4-a716-446655440002",
  "filename": "report-550e8400-e29b-41d4-a716-446655440002.html",
  "type": "html",
  "downloadUrl": "/api/v1/reports/report-550e8400-e29b-41d4-a716-446655440002.html",
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

---

### 5. Generate PDF Report

Convert HTML report to PDF.

```http
POST /api/v1/reports/pdf
Content-Type: application/json
```

**Request Body**
```json
{
  "htmlFilename": "report-550e8400-e29b-41d4-a716-446655440002.html"
}
```

**Response** `201 Created`
```json
{
  "reportId": "report-550e8400-e29b-41d4-a716-446655440002",
  "filename": "report-550e8400-e29b-41d4-a716-446655440002.pdf",
  "type": "pdf",
  "downloadUrl": "/api/v1/reports/report-550e8400-e29b-41d4-a716-446655440002.pdf",
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

**Error Responses**

`400 Bad Request` - Missing HTML filename
`404 Not Found` - HTML report not found
`500 Internal Server Error` - PDF generation failed

---

### 6. Download Report

Download generated report file.

```http
GET /api/v1/reports/:filename
```

**Path Parameters**

| Parameter | Type | Description |
|-----------|------|-------------|
| `filename` | string | Report filename (HTML or PDF) |

**Response** `200 OK`

Returns file with appropriate Content-Type:
- HTML: `text/html`
- PDF: `application/pdf`

**Error Responses**

`404 Not Found` - Report file not found

---

## Data Models

### Finding Object

```typescript
{
  id: string              // Unique identifier
  severity: 'critical' | 'high' | 'medium' | 'low'
  category: string        // Issue category
  description: string     // Detailed description
  confidence: number      // 0.0 to 1.0
  metadata?: object       // Optional additional data
}
```

### Score Breakdown Object

```typescript
{
  total: number           // Total weighted score
  critical: number        // Critical severity points
  high: number           // High severity points
  medium: number         // Medium severity points
  low: number            // Low severity points
  counts: {
    critical: number     // Count of critical findings
    high: number         // Count of high findings
    medium: number       // Count of medium findings
    low: number          // Count of low findings
  }
}
```

### Pixel Diff Result Object

```typescript
{
  mismatchPercentage: number  // 0.0 to 1.0
  passed: boolean             // Whether threshold was met
  threshold: number           // Configured threshold
  diffImagePath: string | null  // Diff image filename
  analysisTime: number        // Milliseconds
}
```

---

## Error Handling

All errors follow RFC 7807 format:

```json
{
  "type": "error-type",
  "title": "Human Readable Title",
  "status": 400,
  "detail": "Detailed error message",
  "instance": "/api/v1/endpoint"
}
```

### Common Error Types

| Type | Status | Description |
|------|--------|-------------|
| `validation-error` | 400 | Invalid request parameters |
| `file-not-found` | 404 | Requested file doesn't exist |
| `upload-error` | 400 | File upload failed |
| `analysis-error` | 500 | Vision-LLM or pixel diff failed |
| `report-generation-error` | 500 | Report creation failed |
| `not-found` | 404 | Route doesn't exist |

---

## Rate Limits

Currently no rate limiting (add in production).

**Recommended for Production:**
- Upload: 10 requests/minute
- Analyze: 5 requests/minute (Groq API limits)
- Reports: 20 requests/minute

---

## File Size Limits

- **Images**: 10MB maximum
- **Supported Formats**: PNG, JPEG, JPG, WebP

---

## Webhooks

Not currently supported. Feature request welcome!

---

## Changelog

### Version 1.0.0 (2026-08-15)
- Initial release
- Current sprint mode
- Regression mode (pixel/text/hybrid)
- HTML/PDF report generation
- Groq Vision-LLM integration
