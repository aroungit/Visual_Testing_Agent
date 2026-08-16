import { Request, Response } from 'express';
import { VisionLLMService, ChecklistItem } from '../services/vision-llm.service';
import { PixelDiffService } from '../services/pixel-diff.service';
import { ScoringService } from '../services/scoring.service';
import { FileStorageService } from '../utils/file-storage';

/**
 * Analyze images based on mode (current-sprint or regression)
 */
export async function analyzeImages(req: Request, res: Response): Promise<void> {
  const { mode, regressionMode, checklist: checklistJson } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };

  try {
    // Extract uploaded files
    const currentImageFile = files?.currentImage?.[0];
    const baselineImageFile = files?.baselineImage?.[0];

    if (!currentImageFile) {
      res.status(400).json({
        type: 'validation-error',
        title: 'Missing Current Image',
        status: 400,
        detail: 'Current image file is required',
        instance: req.path,
      });
      return;
    }

    const currentImage = currentImageFile.filename;
    const baselineImage = baselineImageFile?.filename;
    
    console.log('📦 Analysis request received:');
    console.log('  - Mode:', mode);
    console.log('  - Current image:', currentImage);
    console.log('  - Baseline image:', baselineImage || 'none');

    const currentImagePath = FileStorageService.getUploadPath(currentImage);

    // Validate current image exists
    if (!FileStorageService.fileExists(currentImagePath)) {
      res.status(404).json({
        type: 'file-not-found',
        title: 'Image Not Found',
        status: 404,
        detail: `Current image "${currentImage}" not found`,
        instance: req.path,
      });
      return;
    }

    // ==== CURRENT SPRINT MODE ====
    if (mode === 'current-sprint') {
      // Parse checklist from JSON string
      let checklist: ChecklistItem[] = [];
      
      if (checklistJson) {
        try {
          checklist = typeof checklistJson === 'string' 
            ? JSON.parse(checklistJson) 
            : checklistJson;
        } catch (error) {
          res.status(400).json({
            type: 'validation-error',
            title: 'Invalid Checklist Format',
            status: 400,
            detail: 'Checklist must be valid JSON',
            instance: req.path,
          });
          return;
        }
      }

      if (!checklist || checklist.length === 0) {
        res.status(400).json({
          type: 'validation-error',
          title: 'Missing Checklist',
          status: 400,
          detail: 'Checklist is required for current-sprint mode',
          instance: req.path,
        });
        return;
      }

      console.log(`🔍 Analyzing current sprint with ${checklist.length} checklist items...`);

      const visionResult = await VisionLLMService.analyzeCurrentSprint(
        currentImagePath,
        checklist
      );

      const scoreBreakdown = ScoringService.calculateScore(visionResult.findings);

      res.json({
        mode: 'current-sprint',
        findings: visionResult.findings,
        score: scoreBreakdown,
        metadata: {
          visionModel: visionResult.modelUsed,
          checklistItems: checklist.length,
          severityWeights: ScoringService.getWeights(),
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // ==== REGRESSION MODE ====
    if (mode === 'regression') {
      if (!baselineImage) {
        res.status(400).json({
          type: 'validation-error',
          title: 'Missing Baseline Image',
          status: 400,
          detail: 'Baseline image is required for regression mode',
          instance: req.path,
        });
        return;
      }

      const baselineImagePath = FileStorageService.getUploadPath(baselineImage);

      if (!FileStorageService.fileExists(baselineImagePath)) {
        res.status(404).json({
          type: 'file-not-found',
          title: 'Baseline Image Not Found',
          status: 404,
          detail: `Baseline image "${baselineImage}" not found`,
          instance: req.path,
        });
        return;
      }

      console.log(`🔍 Analyzing regression (${regressionMode} mode)...`);

      let findings: any[] = [];
      let pixelDiffResult = null;
      let visionResult = null;

      // Pixel comparison (for pixel or hybrid mode)
      if (regressionMode === 'pixel' || regressionMode === 'hybrid') {
        pixelDiffResult = await PixelDiffService.compareImages(
          baselineImagePath,
          currentImagePath
        );

        // If pixel diff detected changes, add a finding
        if (!pixelDiffResult.passed) {
          findings.push({
            id: 'pixel-diff-1',
            severity: pixelDiffResult.mismatchPercentage > 0.1 ? 'high' : 'medium',
            category: 'Pixel Difference',
            description: `Detected ${(pixelDiffResult.mismatchPercentage * 100).toFixed(2)}% pixel difference (threshold: ${(PixelDiffService.getThreshold() * 100).toFixed(0)}%)`,
            confidence: 1.0,
            metadata: {
              mismatchPercentage: pixelDiffResult.mismatchPercentage,
              diffImagePath: pixelDiffResult.diffImagePath,
            },
          });
        }
      }

      // Vision-LLM comparison (for text or hybrid mode)
      if (regressionMode === 'text' || regressionMode === 'hybrid') {
        visionResult = await VisionLLMService.analyzeRegression(
          baselineImagePath,
          currentImagePath,
          regressionMode
        );

        findings.push(...visionResult.findings);
      }

      const scoreBreakdown = ScoringService.calculateScore(findings);

      res.json({
        mode: 'regression',
        regressionMode,
        findings,
        score: scoreBreakdown,
        pixelDiff: pixelDiffResult
          ? {
              mismatchPercentage: pixelDiffResult.mismatchPercentage,
              passed: pixelDiffResult.passed,
              threshold: PixelDiffService.getThreshold(),
              diffImagePath: pixelDiffResult.diffImagePath,
              analysisTime: pixelDiffResult.analysisTime,
            }
          : null,
        metadata: {
          visionModel: visionResult?.modelUsed || null,
          severityWeights: ScoringService.getWeights(),
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Invalid mode (should never reach here due to validation)
    res.status(400).json({
      type: 'validation-error',
      title: 'Invalid Mode',
      status: 400,
      detail: 'Mode must be either "current-sprint" or "regression"',
      instance: req.path,
    });
  } catch (error: any) {
    console.error('Analysis failed:', error);
    res.status(500).json({
      type: 'analysis-error',
      title: 'Analysis Failed',
      status: 500,
      detail: error.message || 'An error occurred during analysis',
      instance: req.path,
    });
  }
}
