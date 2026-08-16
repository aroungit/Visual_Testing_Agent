# Testing Guide

Complete guide to test the Visual QA AI Agent System.

## Prerequisites

✅ Backend server running (`npm run dev`)  
✅ Groq API key configured in `.env`  
✅ Sample images prepared  
✅ Postman collection imported (optional)

---

## Test Suite

### Phase 1: Server Health Check

**Test 1.1: Server is Running**

```bash
curl http://localhost:3000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

✅ Pass Criteria: Status 200, `status: "ok"`

---

### Phase 2: File Upload Tests

**Test 2.1: Upload Image for Current Sprint**

```bash
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=current-sprint" \
  -F "currentImage=@test-images/screenshot.png"
```

**Expected Response:**
```json
{
  "uploadId": "uuid-here",
  "mode": "current-sprint",
  "files": {
    "currentImage": "filename.png"
  },
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

✅ Pass Criteria:
- Status 201
- `uploadId` is a valid UUID
- `files.currentImage` exists
- File saved to `backend/uploads/`

**Test 2.2: Upload Images for Regression**

```bash
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=regression" \
  -F "regressionMode=hybrid" \
  -F "currentImage=@test-images/current.png" \
  -F "baselineImage=@test-images/baseline.png"
```

**Expected Response:**
```json
{
  "uploadId": "uuid-here",
  "mode": "regression",
  "regressionMode": "hybrid",
  "files": {
    "currentImage": "filename1.png",
    "baselineImage": "filename2.png"
  }
}
```

✅ Pass Criteria:
- Status 201
- Both filenames returned
- Both files saved to `backend/uploads/`

**Test 2.3: Upload with Invalid Mode (Negative Test)**

```bash
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=invalid-mode" \
  -F "currentImage=@test-images/screenshot.png"
```

**Expected Response:**
```json
{
  "type": "validation-error",
  "status": 400,
  "detail": "Invalid mode. Must be 'current-sprint' or 'regression'"
}
```

✅ Pass Criteria: Status 400, validation error

**Test 2.4: Upload with Missing File (Negative Test)**

```bash
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=current-sprint"
```

**Expected Response:**
```json
{
  "type": "validation-error",
  "status": 400,
  "detail": "No current image file uploaded"
}
```

✅ Pass Criteria: Status 400, validation error

---

### Phase 3: Analysis Tests

**Test 3.1: Current Sprint Analysis**

```bash
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "current-sprint",
    "currentImage": "YOUR_FILENAME_FROM_UPLOAD",
    "checklist": [
      {
        "category": "Typography",
        "criteria": "All headings use Inter font family"
      },
      {
        "category": "Colors",
        "criteria": "Primary button uses blue color (#0066cc)"
      },
      {
        "category": "Layout",
        "criteria": "Form fields are properly aligned"
      }
    ]
  }'
```

**Expected Response:**
```json
{
  "mode": "current-sprint",
  "findings": [
    {
      "id": "issue-1",
      "severity": "high" | "medium" | "low" | "critical",
      "category": "Typography",
      "description": "Detailed finding description",
      "confidence": 0.95
    }
  ],
  "score": {
    "total": 11,
    "critical": 0,
    "high": 5,
    "medium": 3,
    "low": 3,
    "counts": {...}
  },
  "metadata": {
    "visionModel": "llama-3.2-90b-vision-preview",
    "checklistItems": 3
  }
}
```

✅ Pass Criteria:
- Status 200
- `findings` array exists
- Each finding has: id, severity, category, description, confidence
- `score` breakdown present
- Vision model in metadata

**Test 3.2: Regression Analysis (Pixel Mode)**

```bash
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "regression",
    "regressionMode": "pixel",
    "currentImage": "YOUR_CURRENT_FILENAME",
    "baselineImage": "YOUR_BASELINE_FILENAME"
  }'
```

**Expected Response:**
```json
{
  "mode": "regression",
  "regressionMode": "pixel",
  "findings": [],
  "score": {...},
  "pixelDiff": {
    "mismatchPercentage": 0.023,
    "passed": true,
    "threshold": 0.05,
    "diffImagePath": "diff-abc123.png",
    "analysisTime": 245
  }
}
```

✅ Pass Criteria:
- Status 200
- `pixelDiff` object present
- `mismatchPercentage` is a number
- `diffImagePath` exists if mismatch > 0
- Diff image saved to `backend/uploads/`

**Test 3.3: Regression Analysis (Hybrid Mode)**

```bash
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "regression",
    "regressionMode": "hybrid",
    "currentImage": "YOUR_CURRENT_FILENAME",
    "baselineImage": "YOUR_BASELINE_FILENAME"
  }'
```

**Expected Response:**
```json
{
  "mode": "regression",
  "regressionMode": "hybrid",
  "findings": [...],  // Vision-LLM findings
  "score": {...},
  "pixelDiff": {...}  // Pixel comparison results
}
```

✅ Pass Criteria:
- Status 200
- Both `findings` and `pixelDiff` present
- Combines Vision-LLM + pixel analysis

**Test 3.4: Analysis with Missing Checklist (Negative Test)**

```bash
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "current-sprint",
    "currentImage": "filename.png"
  }'
```

**Expected Response:**
```json
{
  "type": "validation-error",
  "status": 400,
  "detail": "Checklist is required for current-sprint mode"
}
```

✅ Pass Criteria: Status 400, validation error

**Test 3.5: Analysis with Non-existent File (Negative Test)**

```bash
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "current-sprint",
    "currentImage": "nonexistent.png",
    "checklist": [...]
  }'
```

**Expected Response:**
```json
{
  "type": "file-not-found",
  "status": 404,
  "detail": "Current image file not found"
}
```

✅ Pass Criteria: Status 404, file not found error

---

### Phase 4: Report Generation Tests

**Test 4.1: Generate HTML Report**

Save analysis result to `analysis-result.json`, then:

```bash
curl -X POST http://localhost:3000/api/v1/reports/html \
  -H "Content-Type: application/json" \
  -d @analysis-result.json
```

**Expected Response:**
```json
{
  "reportId": "report-uuid",
  "filename": "report-uuid.html",
  "type": "html",
  "downloadUrl": "/api/v1/reports/report-uuid.html",
  "timestamp": "2026-08-15T10:30:00.000Z"
}
```

✅ Pass Criteria:
- Status 201
- `filename` ends with `.html`
- File saved to `backend/reports/`
- Download URL is valid

**Test 4.2: Download HTML Report**

```bash
curl http://localhost:3000/api/v1/reports/YOUR_HTML_FILENAME \
  -o downloaded-report.html
```

✅ Pass Criteria:
- Status 200
- Content-Type: `text/html`
- File downloads successfully
- HTML contains executive summary
- HTML contains findings table
- HTML is properly formatted

**Test 4.3: Generate PDF Report**

```bash
curl -X POST http://localhost:3000/api/v1/reports/pdf \
  -H "Content-Type: application/json" \
  -d '{
    "htmlFilename": "YOUR_HTML_FILENAME"
  }'
```

**Expected Response:**
```json
{
  "reportId": "report-uuid",
  "filename": "report-uuid.pdf",
  "type": "pdf",
  "downloadUrl": "/api/v1/reports/report-uuid.pdf"
}
```

✅ Pass Criteria:
- Status 201
- `filename` ends with `.pdf`
- PDF file saved to `backend/reports/`

**Test 4.4: Download PDF Report**

```bash
curl http://localhost:3000/api/v1/reports/YOUR_PDF_FILENAME \
  -o downloaded-report.pdf
```

✅ Pass Criteria:
- Status 200
- Content-Type: `application/pdf`
- PDF opens correctly
- Contains all report sections

**Test 4.5: PDF Generation with Missing HTML (Negative Test)**

```bash
curl -X POST http://localhost:3000/api/v1/reports/pdf \
  -H "Content-Type: application/json" \
  -d '{
    "htmlFilename": "nonexistent.html"
  }'
```

**Expected Response:**
```json
{
  "type": "file-not-found",
  "status": 404,
  "detail": "HTML report file not found"
}
```

✅ Pass Criteria: Status 404, file not found error

---

### Phase 5: Integration Tests

**Test 5.1: Complete Current Sprint Workflow**

```bash
# Step 1: Upload
UPLOAD_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/upload \
  -F "mode=current-sprint" \
  -F "currentImage=@test-images/screenshot.png")

CURRENT_IMAGE=$(echo $UPLOAD_RESPONSE | jq -r '.files.currentImage')

# Step 2: Analyze
ANALYSIS_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d "{
    \"mode\": \"current-sprint\",
    \"currentImage\": \"$CURRENT_IMAGE\",
    \"checklist\": [
      {\"category\": \"Layout\", \"criteria\": \"All elements aligned\"}
    ]
  }")

# Step 3: Generate HTML Report
HTML_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/reports/html \
  -H "Content-Type: application/json" \
  -d "$ANALYSIS_RESPONSE")

HTML_FILENAME=$(echo $HTML_RESPONSE | jq -r '.filename')

# Step 4: Generate PDF Report
PDF_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/reports/pdf \
  -H "Content-Type: application/json" \
  -d "{\"htmlFilename\": \"$HTML_FILENAME\"}")

PDF_FILENAME=$(echo $PDF_RESPONSE | jq -r '.filename')

# Step 5: Download PDF
curl http://localhost:3000/api/v1/reports/$PDF_FILENAME \
  -o final-report.pdf

echo "✅ Complete workflow successful! Report: final-report.pdf"
```

✅ Pass Criteria: All steps complete without errors

**Test 5.2: Complete Regression Workflow**

Similar to 5.1, but with:
- Upload: 2 images (current + baseline)
- Analyze: regression mode
- Verify diff image is generated

---

### Phase 6: Postman Collection Tests

1. Import `Visual_QA_API.postman_collection.json`
2. Navigate to "Complete Workflows"
3. Run "Complete Flow - Current Sprint" folder
4. Run "Complete Flow - Regression" folder

✅ Pass Criteria: All requests return successful responses

---

## Test Data Preparation

### Create Test Images

**Option 1: Use Existing Screenshots**
- Screenshot any web page
- Save as PNG format
- Create 2 versions (one slightly modified for regression)

**Option 2: Use Sample UI**
```bash
cd frontend
npm run dev
# Screenshot the app in browser
```

**Option 3: Generate Test Images**
```python
# simple-test-image.py
from PIL import Image, ImageDraw, ImageFont

# Create base image
img = Image.new('RGB', (800, 600), 'white')
draw = ImageDraw.Draw(img)

# Add elements
draw.rectangle([50, 50, 750, 100], fill='#0066cc')
draw.text((60, 65), 'Heading', fill='white')
draw.rectangle([50, 150, 750, 200], outline='black', width=2)

img.save('baseline.png')

# Create slightly modified version
img2 = img.copy()
draw2 = ImageDraw.Draw(img2)
draw2.rectangle([50, 50, 750, 100], fill='#0055aa')  # Slightly different color
img2.save('current.png')
```

---

## Performance Benchmarks

| Operation | Expected Time | Max Acceptable |
|-----------|---------------|----------------|
| Upload | < 100ms | 500ms |
| Pixel Comparison | < 300ms | 1000ms |
| Vision-LLM Analysis | 2-5s | 15s |
| HTML Report Generation | 1-3s | 10s |
| PDF Generation | 2-4s | 15s |

---

## Automated Testing Script

```bash
#!/bin/bash
# test-all.sh

echo "🧪 Running Visual QA Agent Test Suite"
echo "======================================"

BASE_URL="http://localhost:3000"
PASS=0
FAIL=0

# Test 1: Health Check
echo "Test 1: Health Check..."
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $BASE_URL/health)
if [ $RESPONSE -eq 200 ]; then
  echo "✅ PASS"
  ((PASS++))
else
  echo "❌ FAIL (HTTP $RESPONSE)"
  ((FAIL++))
fi

# Test 2: Upload Current Sprint
echo "Test 2: Upload (Current Sprint)..."
RESPONSE=$(curl -s -X POST $BASE_URL/api/v1/upload \
  -F "mode=current-sprint" \
  -F "currentImage=@test-images/screenshot.png" \
  -o /dev/null -w "%{http_code}")
if [ $RESPONSE -eq 201 ]; then
  echo "✅ PASS"
  ((PASS++))
else
  echo "❌ FAIL (HTTP $RESPONSE)"
  ((FAIL++))
fi

# Add more tests...

echo ""
echo "======================================"
echo "Results: $PASS passed, $FAIL failed"
```

Make executable: `chmod +x test-all.sh`  
Run: `./test-all.sh`

---

## Common Issues

### Issue: "GROQ_API_KEY is required"
**Solution**: Create `.env` file with valid API key

### Issue: "Vision-LLM analysis failed"
**Solution**: Check Groq API rate limits, verify API key

### Issue: Upload fails with 413 (Payload Too Large)
**Solution**: Ensure image is under 10MB

### Issue: Pixel comparison always passes
**Solution**: Verify images are actually different, check threshold

### Issue: PDF generation fails
**Solution**: Wait for Puppeteer to download Chromium on first run

---

## Manual Verification Checklist

After running automated tests:

- [ ] Uploaded files exist in `backend/uploads/`
- [ ] Diff images generated for regression mode
- [ ] HTML reports contain executive summary
- [ ] PDF reports are formatted correctly
- [ ] Finding severities are accurate
- [ ] Score calculations are correct
- [ ] Timestamps are present in all responses
- [ ] Error responses follow RFC 7807 format
- [ ] CORS headers allow frontend requests
- [ ] Files auto-cleanup after TTL (7 days)

---

## Next Steps

1. ✅ Run all tests from this guide
2. ✅ Verify with Postman collection
3. ✅ Test with your actual UI screenshots
4. ✅ Adjust `.env` configuration as needed
5. ✅ Report any issues on GitHub

**Ready for production? See [README.md](../README.md) for deployment guide!**
