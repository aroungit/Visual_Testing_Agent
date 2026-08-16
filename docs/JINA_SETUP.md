# Jina AI Setup Guide

## Getting Your Jina AI API Key

### Step 1: Sign Up for Jina AI

1. Visit [https://jina.ai/](https://jina.ai/)
2. Click on "Sign Up" or "Get Started"
3. Create an account using:
   - Email and password
   - Or sign up with Google/GitHub

### Step 2: Access API Keys Dashboard

1. After logging in, go to your dashboard
2. Navigate to "API Keys" section
3. Click "Create New API Key"
4. Give it a name (e.g., "Visual QA Agent")
5. Copy the generated API key

### Step 3: Configure Your Backend

1. Open `backend/.env` file
2. Replace `your-jina-api-key-here` with your actual API key:

```env
JINA_API_KEY=jina_xxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 4: Verify Configuration

Restart your backend server:
```bash
cd backend
npm run dev
```

You should see:
```
✅ Server running on http://localhost:3000
✅ Storage directories initialized
```

## Supported Models

Jina AI supports various vision models:

- **gpt-4o** (Recommended, Default)
  - Latest GPT-4 with vision capabilities
  - Best performance for UI analysis
  
- **gpt-4-turbo**
  - Faster processing
  - Lower cost
  
- **gpt-4o-mini**
  - Most cost-effective
  - Good for simple analyses

To change the model, update `VISION_MODEL` in your `.env` file:

```env
VISION_MODEL=gpt-4o-mini  # or gpt-4-turbo, gpt-4o
```

## Pricing

Jina AI offers:
- **Free Tier**: Limited requests per month (check current limits on their website)
- **Pay-as-you-go**: Charged per API call
- **Enterprise**: Custom pricing for high volume

Visit [https://jina.ai/pricing](https://jina.ai/pricing) for current rates.

## Troubleshooting

### Error: "JINA_API_KEY environment variable is required"

**Solution**: Make sure you've:
1. Created the `.env` file in the `backend` directory
2. Added your API key to the file
3. Restarted the server

### Error: "Jina AI analysis failed: 401"

**Solution**: Your API key is invalid or expired
1. Check that you copied the full API key
2. Verify the key hasn't been revoked in your Jina AI dashboard
3. Generate a new API key if needed

### Error: "Jina AI analysis failed: 429"

**Solution**: Rate limit exceeded
1. You've exceeded your free tier limits
2. Wait for the rate limit to reset
3. Or upgrade your Jina AI plan

### Error: "Model not supported"

**Solution**: The model you specified isn't available
1. Check your `VISION_MODEL` setting in `.env`
2. Use one of: `gpt-4o`, `gpt-4-turbo`, `gpt-4o-mini`
3. Verify your Jina AI plan supports the model

## API Limits

Default limits (check Jina AI docs for current values):
- Requests per minute: 60
- Requests per day: 1000 (free tier)
- Max image size: 20MB
- Concurrent requests: 5

## Need Help?

- **Jina AI Documentation**: [https://docs.jina.ai/](https://docs.jina.ai/)
- **Jina AI Support**: [https://jina.ai/support](https://jina.ai/support)
- **Community Discord**: Check Jina AI website for invite link
