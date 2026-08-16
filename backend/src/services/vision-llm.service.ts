import {
  getVisionModel,
  imageToBase64DataUrl,
  analyzeImageWithJina,
  compareImagesWithJina,
} from '../utils/jina-client';

export interface VisionAnalysisResult {
  findings: Finding[];
  rawResponse: string;
  modelUsed: string;
}

export interface Finding {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  description: string;
  confidence: number;
}

export interface ChecklistItem {
  category: string;
  criteria: string;
}

/**
 * Vision-LLM Service for analyzing UI images
 */
export class VisionLLMService {
  /**
   * Analyze image for current sprint mode (Vision-LLM checklist validation)
   */
  static async analyzeCurrentSprint(
    imagePath: string,
    checklist: ChecklistItem[]
  ): Promise<VisionAnalysisResult> {
    try {
      const model = getVisionModel();
      const imageDataUrl = await imageToBase64DataUrl(imagePath);

      // Construct checklist prompt
      const checklistText = checklist
        .map((item, idx) => `${idx + 1}. ${item.category}: ${item.criteria}`)
        .join('\n');

      const prompt = `You are a visual QA expert analyzing a UI implementation against design requirements.

CHECKLIST TO VALIDATE:
${checklistText}

Analyze the provided UI screenshot and identify any issues based on the checklist above.

For each issue found, provide a JSON object with:
- id: unique identifier (use format "issue-<number>")
- severity: "critical" | "high" | "medium" | "low"
- category: which checklist item this relates to
- description: clear description of the issue
- confidence: 0.0 to 1.0 (how confident you are about this finding)

Return ONLY a valid JSON array of findings. If no issues found, return empty array [].

Example output:
[
  {
    "id": "issue-1",
    "severity": "high",
    "category": "Typography",
    "description": "Button text is using Arial instead of the required Inter font",
    "confidence": 0.95
  }
]`;

      const rawResponse = await analyzeImageWithJina(imageDataUrl, prompt);
      
      // Parse JSON response with multiple fallback strategies
      let findings: Finding[] = [];
      let cleanedResponse = rawResponse.trim();
      
      try {
        // Try direct parse first
        findings = JSON.parse(cleanedResponse);
      } catch (parseError) {
        console.log('Direct JSON parse failed, trying fallback strategies...');
        
        // Strategy 1: Extract from markdown code blocks
        const codeBlockMatch = cleanedResponse.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/);
        if (codeBlockMatch) {
          try {
            findings = JSON.parse(codeBlockMatch[1]);
            console.log('✅ Extracted JSON from code block');
          } catch (e) {
            console.error('Code block JSON parse failed');
          }
        }
        
        // Strategy 2: Find JSON array anywhere in response
        if (findings.length === 0) {
          const arrayMatch = cleanedResponse.match(/(\[\s*\{[\s\S]*?\}\s*\])/);
          if (arrayMatch) {
            try {
              findings = JSON.parse(arrayMatch[1]);
              console.log('✅ Extracted JSON array from text');
            } catch (e) {
              console.error('Array extraction parse failed');
            }
          }
        }
        
        // Strategy 3: Check if LLM said no issues
        if (findings.length === 0 && (cleanedResponse.toLowerCase().includes('no issues') || 
                                      cleanedResponse.toLowerCase().includes('no differences') ||
                                      cleanedResponse.toLowerCase().includes('identical'))) {
          console.log('✅ LLM found no issues');
          findings = [];
        } else if (findings.length === 0) {
          console.error('❌ All parse strategies failed. Raw response:', rawResponse);
          throw new Error('Vision-LLM returned malformed JSON. Please try again.');
        }
      }

      return {
        findings,
        rawResponse,
        modelUsed: model,
      };
    } catch (error: any) {
      console.error('Vision-LLM analysis failed:', error);
      throw new Error(`Vision-LLM analysis failed: ${error.message}`);
    }
  }

  /**
   * Analyze regression using Vision-LLM (text-based or hybrid mode)
   */
  static async analyzeRegression(
    baselineImagePath: string,
    currentImagePath: string,
    mode: 'text' | 'hybrid'
  ): Promise<VisionAnalysisResult> {
    try {
      const model = getVisionModel();
      const baselineDataUrl = await imageToBase64DataUrl(baselineImagePath);
      const currentDataUrl = await imageToBase64DataUrl(currentImagePath);

      const prompt = `You are a visual QA expert comparing two UI screenshots for regression testing.

TASK: Compare the BASELINE image (first) with the CURRENT implementation (second).

Identify any visual differences, regressions, or improvements:
- Layout changes (positioning, spacing, alignment)
- Typography changes (font, size, weight, color)
- Color changes (backgrounds, text, borders)
- Component changes (missing/added elements, size changes)
- Visual quality issues (rendering problems, artifacts)

For each difference found, provide a JSON object with:
- id: unique identifier (use format "diff-<number>")
- severity: "critical" | "high" | "medium" | "low"
  - critical: Major functionality broken or invisible
  - high: Significant visual regression
  - medium: Noticeable difference but minor impact
  - low: Cosmetic change or improvement
- category: type of change (Layout, Typography, Color, Component, Quality)
- description: clear description of the difference
- confidence: 0.0 to 1.0

Return ONLY a valid JSON array. If images are identical, return [].

Example:
[
  {
    "id": "diff-1",
    "severity": "high",
    "category": "Layout",
    "description": "Submit button moved 20px to the right, breaking alignment with form fields",
    "confidence": 0.92
  }
]`;

      const rawResponse = await compareImagesWithJina(baselineDataUrl, currentDataUrl, prompt);
      
      let findings: Finding[] = [];
      let cleanedResponse = rawResponse.trim();
      
      try {
        findings = JSON.parse(cleanedResponse);
      } catch (parseError) {
        console.log('Direct JSON parse failed, trying fallback strategies...');
        
        const codeBlockMatch = cleanedResponse.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/);
        if (codeBlockMatch) {
          try {
            findings = JSON.parse(codeBlockMatch[1]);
            console.log('✅ Extracted JSON from code block');
          } catch (e) {
            console.error('Code block JSON parse failed');
          }
        }
        
        if (findings.length === 0) {
          const arrayMatch = cleanedResponse.match(/(\[\s*\{[\s\S]*?\}\s*\])/);
          if (arrayMatch) {
            try {
              findings = JSON.parse(arrayMatch[1]);
              console.log('✅ Extracted JSON array from text');
            } catch (e) {
              console.error('Array extraction parse failed');
            }
          }
        }
        
        if (findings.length === 0 && (cleanedResponse.toLowerCase().includes('no differences') || 
                                      cleanedResponse.toLowerCase().includes('identical') ||
                                      cleanedResponse.toLowerCase().includes('no changes'))) {
          console.log('✅ Images are identical');
          findings = [];
        } else if (findings.length === 0) {
          console.error('❌ All parse strategies failed. Raw response:', rawResponse);
          throw new Error('Vision-LLM returned malformed JSON. Please try again.');
        }
      }

      return {
        findings,
        rawResponse,
        modelUsed: model,
      };
    } catch (error: any) {
      console.error('Vision-LLM regression analysis failed:', error);
      throw new Error(`Vision-LLM regression analysis failed: ${error.message}`);
    }
  }
}
