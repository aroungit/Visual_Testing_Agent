import resemble from 'resemblejs';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const PIXEL_DIFF_THRESHOLD = parseFloat(process.env.PIXEL_DIFF_THRESHOLD || '0.05');
const REPORTS_DIR = process.env.REPORTS_DIR || './reports';

export interface PixelDiffResult {
  mismatchPercentage: number;
  diffImagePath: string | null;
  passed: boolean;
  analysisTime: number;
  dimensionDifference: {
    width: number;
    height: number;
  } | null;
}

/**
 * Pixel Diff Service using Resemble.js
 */
export class PixelDiffService {
  /**
   * Compare two images pixel by pixel
   */
  static async compareImages(
    baselineImagePath: string,
    currentImagePath: string
  ): Promise<PixelDiffResult> {
    const startTime = Date.now();

    try {
      console.log(`🔍 Pixel comparison: baseline="${baselineImagePath}", current="${currentImagePath}"`);
      
      // Validate baseline image is a file, not a directory
      const baselineStats = fs.statSync(baselineImagePath);
      if (baselineStats.isDirectory()) {
        throw new Error(`Baseline path is a directory, not a file: ${baselineImagePath}`);
      }
      
      // Validate current image is a file, not a directory
      const currentStats = fs.statSync(currentImagePath);
      if (currentStats.isDirectory()) {
        throw new Error(`Current image path is a directory, not a file: ${currentImagePath}`);
      }
      
      // Read images
      const baselineBuffer = await promisify(fs.readFile)(baselineImagePath);
      const currentBuffer = await promisify(fs.readFile)(currentImagePath);

      // Perform comparison
      const comparison: any = await new Promise((resolve, reject) => {
        resemble(baselineBuffer)
          .compareTo(currentBuffer)
          .ignoreColors() // Focus on structure, not exact colors
          .onComplete((result: any) => {
            if (result.error) {
              reject(new Error(result.error));
            } else {
              resolve(result);
            }
          });
      });

      const mismatchPercentage = parseFloat(comparison.misMatchPercentage) / 100;
      const passed = mismatchPercentage <= PIXEL_DIFF_THRESHOLD;

      // Save diff image if there's a mismatch
      let diffImagePath: string | null = null;
      if (!passed && comparison.getImageDataUrl) {
        const diffImageName = `diff-${uuidv4()}.png`;
        diffImagePath = path.join(REPORTS_DIR, diffImageName);

        const diffImageData = comparison.getImageDataUrl();
        const base64Data = diffImageData.replace(/^data:image\/png;base64,/, '');
        await promisify(fs.writeFile)(diffImagePath, base64Data, 'base64');
      }

      // Check for dimension differences
      let dimensionDifference = null;
      if (comparison.dimensionDifference) {
        dimensionDifference = {
          width: comparison.dimensionDifference.width || 0,
          height: comparison.dimensionDifference.height || 0,
        };
      }

      const analysisTime = Date.now() - startTime;

      return {
        mismatchPercentage,
        diffImagePath: diffImagePath ? path.basename(diffImagePath) : null,
        passed,
        analysisTime,
        dimensionDifference,
      };
    } catch (error: any) {
      console.error('Pixel comparison failed:', error);
      throw new Error(`Pixel comparison failed: ${error.message}`);
    }
  }

  /**
   * Get current pixel diff threshold from environment
   */
  static getThreshold(): number {
    return PIXEL_DIFF_THRESHOLD;
  }
}
