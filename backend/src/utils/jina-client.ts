import axios from 'axios';
import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';

/**
 * Get Jina AI API key from environment
 */
export function getJinaApiKey(): string {
  const apiKey = process.env.JINA_API_KEY;
  
  if (!apiKey) {
    throw new Error('JINA_API_KEY environment variable is required. Get your API key from https://jina.ai/');
  }
  
  return apiKey;
}

/**
 * Get Vision model name from environment
 */
export function getVisionModel(): string {
  return process.env.VISION_MODEL || 'jina-vlm';
}

/**
 * Convert image file to base64 data URL
 */
export async function imageToBase64DataUrl(imagePath: string): Promise<string> {
  console.log(`📷 Converting image to base64: "${imagePath}"`);
  
  // Validate the path exists and is a file, not a directory
  try {
    const stats = fsSync.statSync(imagePath);
    if (stats.isDirectory()) {
      throw new Error(`Path is a directory, not a file: ${imagePath}`);
    }
    if (!stats.isFile()) {
      throw new Error(`Path is not a regular file: ${imagePath}`);
    }
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      throw new Error(`Image file not found: ${imagePath}`);
    }
    throw error;
  }
  
  const imageBuffer = await fs.readFile(imagePath);
  const ext = path.extname(imagePath).toLowerCase();
  
  let mimeType = 'image/jpeg';
  if (ext === '.png') mimeType = 'image/png';
  else if (ext === '.webp') mimeType = 'image/webp';
  
  const base64 = imageBuffer.toString('base64');
  return `data:${mimeType};base64,${base64}`;
}

/**
 * Call Jina AI vision API for image analysis
 */
export async function analyzeImageWithJina(
  imageDataUrl: string,
  prompt: string
): Promise<string> {
  const apiKey = getJinaApiKey();
  const model = getVisionModel();

  console.log(`🔍 Calling Jina AI with model: ${model}`);
  console.log(`🔑 API Key present: ${apiKey ? 'Yes' : 'No'}, Length: ${apiKey?.length || 0}`);

  try {
    const response = await axios.post(
      'https://api.jina.ai/v1/chat/completions',
      {
        model: model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: { url: imageDataUrl },
              },
            ],
          },
        ],
        temperature: 0.3,
        max_tokens: 2048,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        timeout: 120000,
      }
    );

    console.log('✅ Jina AI response received');
    return response.data.choices?.[0]?.message?.content || '[]';
  } catch (error: any) {
    console.error('❌ Jina AI API error details:');
    console.error('Status:', error.response?.status);
    console.error('Data:', JSON.stringify(error.response?.data, null, 2));
    console.error('Headers:', error.response?.headers);
    
    throw new Error(
      `Jina AI analysis failed: ${error.response?.data?.detail || error.response?.data?.error?.message || error.message}`
    );
  }
}

/**
 * Call Jina AI vision API for multi-image comparison
 */
export async function compareImagesWithJina(
  baselineDataUrl: string,
  currentDataUrl: string,
  prompt: string
): Promise<string> {
  const apiKey = getJinaApiKey();
  const model = getVisionModel();

  console.log(`🔍 Calling Jina AI comparison with model: ${model}`);

  try {
    const response = await axios.post(
      'https://api.jina.ai/v1/chat/completions',
      {
        model: model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: { url: baselineDataUrl },
              },
              {
                type: 'image_url',
                image_url: { url: currentDataUrl },
              },
            ],
          },
        ],
        temperature: 0.3,
        max_tokens: 2048,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        timeout: 120000,
      }
    );

    console.log('✅ Jina AI comparison response received');
    return response.data.choices?.[0]?.message?.content || '[]';
  } catch (error: any) {
    console.error('❌ Jina AI comparison error details:');
    console.error('Status:', error.response?.status);
    console.error('Data:', JSON.stringify(error.response?.data, null, 2));
    
    throw new Error(
      `Jina AI comparison failed: ${error.response?.data?.detail || error.response?.data?.error?.message || error.message}`
    );
  }
}
