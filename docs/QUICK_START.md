# Visual QA AI Agent - Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (optional)
cd ../frontend
npm install
```

### 2. Configure Environment

Create `.env` file in root directory:

```env
GROQ_API_KEY=your_groq_api_key_here
VISION_LLM_MODEL=llama-3.2-90b-vision-preview
REPORTING_LLM_MODEL=llama-3.1-8b-instant
PORT=3000
```

Get your Groq API key: https://console.groq.com/

### 3. Start Backend

```bash
cd backend
npm run dev
```

✅ Server running at `http://localhost:3000`

## 🎯 Test Your First Analysis

### Option 1: Using cURL

```bash
# 1. Upload an image
curl -X POST http://localhost:3000/api/v1/upload \
  -F "mode=current-sprint" \
  -F "currentImage=@your-screenshot.png"

# Copy the "currentImage" filename from response

# 2. Analyze it
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "current-sprint",
    "currentImage": "PASTE_FILENAME_HERE",
    "checklist": [
      {
        "category": "Layout",
        "criteria": "All elements are properly aligned"
      }
    ]
  }'
```

### Option 2: Using Postman

1. Import `Visual_QA_API.postman_collection.json`
2. Navigate to "Complete Workflows" → "Complete Flow - Current Sprint"
3. Run requests in sequence

### Option 3: Using the Frontend

```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173` and use the UI.

## 📊 Common Use Cases

### Use Case 1: Validate New Feature Against Checklist

```json
{
  "mode": "current-sprint",
  "currentImage": "new-login-page.png",
  "checklist": [
    {"category": "Branding", "criteria": "Logo is visible in top-left corner"},
    {"category": "Forms", "criteria": "Email and password fields are present"},
    {"category": "Accessibility", "criteria": "Contrast ratio meets WCAG AA"}
  ]
}
```

### Use Case 2: Detect Visual Regression (Pixel Mode)

```json
{
  "mode": "regression",
  "regressionMode": "pixel",
  "currentImage": "current-dashboard.png",
  "baselineImage": "baseline-dashboard.png"
}
```

Perfect for detecting:
- Layout shifts
- Missing elements
- Size changes
- Positioning issues

### Use Case 3: Detect Visual Regression (Hybrid Mode)

```json
{
  "mode": "regression",
  "regressionMode": "hybrid",
  "currentImage": "current-page.png",
  "baselineImage": "baseline-page.png"
}
```

Combines:
- Pixel-level comparison (5% threshold)
- AI semantic understanding (Vision-LLM)

## 🎨 Understanding Severity Scores

| Severity | Weight | When to Use |
|----------|--------|-------------|
| **Critical** | 10 | Broken functionality, invisible content |
| **High** | 5 | Major visual issues, wrong colors/fonts |
| **Medium** | 3 | Noticeable differences, minor misalignment |
| **Low** | 1 | Cosmetic issues, minor spacing |

**Total Score** = Sum of all weighted findings

Example:
- 1 Critical (10) + 2 High (10) + 1 Medium (3) = **23 points**

## 🔍 Regression Modes Comparison

| Mode | Speed | Accuracy | Best For |
|------|-------|----------|----------|
| **Pixel** | ⚡⚡⚡ Fast | Exact match | Layout changes, positioning |
| **Text** | ⚡⚡ Medium | Semantic | Font changes, color issues |
| **Hybrid** | ⚡ Slower | Best | Comprehensive testing |

## 📝 Checklist Writing Tips

✅ **Good Checklist Items:**
```json
{
  "category": "Typography",
  "criteria": "Primary heading uses Inter font family, 32px size, 700 weight"
}
```

❌ **Avoid Vague Criteria:**
```json
{
  "category": "Typography",
  "criteria": "Text looks good"  // Too vague!
}
```

**Best Practices:**
- Be specific (colors, sizes, fonts)
- Use measurable criteria
- Reference design system values
- Include WCAG standards for accessibility

## 🚨 Troubleshooting

### "GROQ_API_KEY is required"
- Ensure `.env` file exists in root directory
- Verify API key is valid and active

### "Vision-LLM analysis failed"
- Check Groq API rate limits
- Verify image is under 10MB
- Ensure image format is PNG/JPEG/WebP

### "Pixel comparison failed"
- Both images must be same dimensions
- Verify files exist in `backend/uploads/`
- Check threshold setting (default: 5%)

### "PDF generation failed"
- Puppeteer requires Chromium download on first run
- Ensure sufficient memory (1GB+ free)
- Generate HTML report first

## 🎯 Production Checklist

Before deploying:

- [ ] Set `NODE_ENV=production`
- [ ] Update `CORS_ORIGIN` to production domain
- [ ] Rotate API keys regularly
- [ ] Set up rate limiting
- [ ] Configure file cleanup (TTL)
- [ ] Add authentication
- [ ] Set up monitoring/logging
- [ ] Configure reverse proxy (nginx)
- [ ] Use PM2 or similar for process management

## 📚 Next Steps

1. ✅ **Learn the API**: Review [README.md](README.md)
2. ✅ **Test Endpoints**: Use Postman collection
3. ✅ **Customize Config**: Adjust weights and thresholds
4. ✅ **Integrate CI/CD**: Add to your pipeline
5. ✅ **Build Frontend**: Complete React app (optional)

## 💡 Pro Tips

**Tip 1: Batch Processing**
```bash
# Upload multiple images at once
for img in screenshots/*.png; do
  curl -X POST http://localhost:3000/api/v1/upload \
    -F "mode=current-sprint" \
    -F "currentImage=@$img"
done
```

**Tip 2: Custom Thresholds per Test**
Edit `.env` before running critical tests:
```env
PIXEL_DIFF_THRESHOLD=0.01  # Strict 1% for critical pages
PIXEL_DIFF_THRESHOLD=0.10  # Relaxed 10% for dynamic content
```

**Tip 3: Automated Reporting**
```bash
# Script to analyze and generate report
RESULT=$(curl -X POST http://localhost:3000/api/v1/analyze -d @analysis-request.json)
curl -X POST http://localhost:3000/api/v1/reports/html -d "$RESULT"
```

## 🆘 Getting Help

- 📖 **Documentation**: [README.md](README.md)
- 🐛 **Issues**: GitHub Issues
- 💬 **Discussions**: GitHub Discussions
- 📧 **Email**: support@example.com

---

**Ready to start testing? Import the Postman collection and run your first analysis!** 🚀
