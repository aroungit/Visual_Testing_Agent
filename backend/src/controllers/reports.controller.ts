import { Request, Response } from 'express';
import { ReportGeneratorService } from '../services/report-generator.service';
import { FileStorageService } from '../utils/file-storage';
import path from 'path';

/**
 * Generate HTML report from analysis results
 */
export async function generateHTMLReport(req: Request, res: Response): Promise<void> {
  const reportData = req.body;

  try {
    const filename = await ReportGeneratorService.generateHTMLReport(reportData);

    res.status(201).json({
      reportId: filename.replace('.html', ''),
      filename,
      type: 'html',
      downloadUrl: `/reports/${filename}`,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('HTML report generation failed:', error);
    res.status(500).json({
      type: 'report-generation-error',
      title: 'Report Generation Failed',
      status: 500,
      detail: error.message || 'Failed to generate HTML report',
      instance: req.path,
    });
  }
}

/**
 * Generate PDF report from existing HTML report
 */
export async function generatePDFReport(req: Request, res: Response): Promise<void> {
  const { htmlFilename } = req.body;

  if (!htmlFilename) {
    res.status(400).json({
      type: 'validation-error',
      title: 'Missing HTML Filename',
      status: 400,
      detail: 'htmlFilename is required',
      instance: req.path,
    });
    return;
  }

  try {
    const htmlPath = FileStorageService.getReportPath(htmlFilename);

    if (!FileStorageService.fileExists(htmlPath)) {
      res.status(404).json({
        type: 'file-not-found',
        title: 'HTML Report Not Found',
        status: 404,
        detail: `HTML report "${htmlFilename}" not found`,
        instance: req.path,
      });
      return;
    }

    const pdfFilename = await ReportGeneratorService.generatePDFReport(htmlFilename);

    res.status(201).json({
      reportId: pdfFilename.replace('.pdf', ''),
      filename: pdfFilename,
      type: 'pdf',
      downloadUrl: `/reports/${pdfFilename}`,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('PDF report generation failed:', error);
    res.status(500).json({
      type: 'report-generation-error',
      title: 'PDF Generation Failed',
      status: 500,
      detail: error.message || 'Failed to generate PDF report',
      instance: req.path,
    });
  }
}

/**
 * Download report file
 */
export async function downloadReport(req: Request, res: Response): Promise<void> {
  const { filename } = req.params;

  console.log(`📥 Download request for: "${filename}"`);

  try {
    const reportPath = path.resolve(FileStorageService.getReportPath(filename));
    console.log(`📂 Resolved report path: "${reportPath}"`);

    if (!FileStorageService.fileExists(reportPath)) {
      console.error(`❌ Report file not found: "${reportPath}"`);
      res.status(404).json({
        type: 'file-not-found',
        title: 'Report Not Found',
        status: 404,
        detail: `Report "${filename}" not found at "${reportPath}"`,
        instance: req.path,
      });
      return;
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType = ext === '.pdf' ? 'application/pdf' : 'text/html';

    console.log(`✅ Serving file: ${filename} (${contentType})`);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.sendFile(reportPath);
  } catch (error: any) {
    console.error('Report download failed:', error);
    res.status(500).json({
      type: 'download-error',
      title: 'Download Failed',
      status: 500,
      detail: error.message || 'Failed to download report',
      instance: req.path,
    });
  }
}
