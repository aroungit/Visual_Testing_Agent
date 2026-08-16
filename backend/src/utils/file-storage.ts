import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const REPORTS_DIR = process.env.REPORTS_DIR || './reports';

export class FileStorageService {
  /**
   * Ensure required directories exist
   */
  static async initializeDirectories(): Promise<void> {
    try {
      await mkdir(UPLOAD_DIR, { recursive: true });
      await mkdir(REPORTS_DIR, { recursive: true });
      console.log('✅ Storage directories initialized');
    } catch (error) {
      console.error('❌ Failed to initialize directories:', error);
      throw error;
    }
  }

  /**
   * Get file path for uploaded image
   */
  static getUploadPath(filename: string): string {
    if (!filename || filename.trim() === '') {
      throw new Error('Filename cannot be empty');
    }
    const fullPath = path.join(UPLOAD_DIR, filename);
    console.log(`📁 Resolving upload path: "${filename}" -> "${fullPath}"`);
    return fullPath;
  }

  /**
   * Get file path for report
   */
  static getReportPath(filename: string): string {
    return path.join(REPORTS_DIR, filename);
  }

  /**
   * Delete file
   */
  static async deleteFile(filePath: string): Promise<void> {
    try {
      await unlink(filePath);
    } catch (error) {
      console.error(`Failed to delete file ${filePath}:`, error);
      throw error;
    }
  }

  /**
   * Clean up old files (TTL-based cleanup)
   * @param directory Directory to clean
   * @param maxAgeMs Maximum age in milliseconds (default: 7 days)
   */
  static async cleanupOldFiles(
    directory: string,
    maxAgeMs: number = 7 * 24 * 60 * 60 * 1000
  ): Promise<number> {
    try {
      const files = await readdir(directory);
      const now = Date.now();
      let deletedCount = 0;

      for (const file of files) {
        const filePath = path.join(directory, file);
        const stats = await stat(filePath);

        if (stats.isFile() && now - stats.mtimeMs > maxAgeMs) {
          await this.deleteFile(filePath);
          deletedCount++;
        }
      }

      if (deletedCount > 0) {
        console.log(`🗑️  Cleaned up ${deletedCount} old files from ${directory}`);
      }

      return deletedCount;
    } catch (error) {
      console.error(`Failed to cleanup files in ${directory}:`, error);
      throw error;
    }
  }

  /**
   * Check if file exists and is a file (not a directory)
   */
  static fileExists(filePath: string): boolean {
    try {
      const stats = fs.statSync(filePath);
      const exists = stats.isFile();
      console.log(`🔍 File check: "${filePath}" - exists: ${exists}, isFile: ${stats.isFile()}, isDirectory: ${stats.isDirectory()}`);
      return exists;
    } catch (error) {
      console.log(`🔍 File check: "${filePath}" - does not exist`);
      return false;
    }
  }
}

export { UPLOAD_DIR, REPORTS_DIR };
