import Groq from 'groq-sdk';

let _groqClient: Groq | null = null;

/**
 * Get Groq client singleton instance (lazy initialization)
 */
export function getGroqClient(): Groq {
  if (!_groqClient) {
    const GROQ_API_KEY = process.env.GROQ_API_KEY;
    
    if (!GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY environment variable is required');
    }
    
    _groqClient = new Groq({
      apiKey: GROQ_API_KEY,
    });
  }
  
  return _groqClient;
}

/**
 * Get Vision-LLM model name from environment
 */
export function getVisionModel(): string {
  return process.env.VISION_LLM_MODEL || 'llama-3.2-90b-vision-preview';
}

/**
 * Get Reporting-LLM model name from environment
 */
export function getReportingModel(): string {
  return process.env.REPORTING_LLM_MODEL || 'llama-3.1-8b-instant';
}

/**
 * Convert image file to base64 data URL
 */
export async function imageToBase64DataUrl(imagePath: string): Promise<string> {
  const fs = require('fs').promises;
  const path = require('path');
  
  const imageBuffer = await fs.readFile(imagePath);
  const ext = path.extname(imagePath).toLowerCase();
  
  let mimeType = 'image/jpeg';
  if (ext === '.png') mimeType = 'image/png';
  else if (ext === '.webp') mimeType = 'image/webp';
  
  const base64 = imageBuffer.toString('base64');
  return `data:${mimeType};base64,${base64}`;
}
