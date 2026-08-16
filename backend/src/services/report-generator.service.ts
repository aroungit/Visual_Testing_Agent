import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import puppeteer from 'puppeteer';
import { v4 as uuidv4 } from 'uuid';
import { getGroqClient, getReportingModel } from '../utils/groq-client';

const writeFile = promisify(fs.writeFile);
const REPORTS_DIR = process.env.REPORTS_DIR || './reports';

export interface ReportData {
  mode: 'current-sprint' | 'regression';
  findings: any[];
  score: any;
  metadata: any;
  timestamp: string;
  regressionMode?: string;
  pixelDiff?: any;
}

/**
 * Report Generator Service - HTML and PDF generation
 */
export class ReportGeneratorService {
  /**
   * Generate HTML report
   */
  static async generateHTMLReport(reportData: ReportData): Promise<string> {
    const reportId = uuidv4();
    const reportFilename = `report-${reportId}.html`;
    const reportPath = path.join(REPORTS_DIR, reportFilename);

    // Generate executive summary using Reporting-LLM
    const summary = await this.generateExecutiveSummary(reportData);

    const html = this.buildHTMLTemplate(reportData, summary);

    await writeFile(reportPath, html, 'utf-8');
    console.log(`📄 HTML report generated: ${reportFilename}`);

    return reportFilename;
  }

  /**
   * Generate PDF report from HTML
   */
  static async generatePDFReport(htmlFilename: string): Promise<string> {
    const htmlPath = path.join(REPORTS_DIR, htmlFilename);
    const pdfFilename = htmlFilename.replace('.html', '.pdf');
    const pdfPath = path.join(REPORTS_DIR, pdfFilename);

    const htmlContent = await promisify(fs.readFile)(htmlPath, 'utf-8');

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm',
        },
      });

      console.log(`📄 PDF report generated: ${pdfFilename}`);
      return pdfFilename;
    } finally {
      await browser.close();
    }
  }

  /**
   * Generate executive summary using Reporting-LLM
   */
  private static async generateExecutiveSummary(reportData: ReportData): Promise<string> {
    try {
      const model = getReportingModel();
      const findingsCount = reportData.findings.length;
      const totalScore = reportData.score.total;

      const prompt = `You are a QA report writer. Generate a concise 2-3 sentence executive summary for this visual QA analysis.

MODE: ${reportData.mode}
TOTAL FINDINGS: ${findingsCount}
SEVERITY SCORE: ${totalScore} (Critical: ${reportData.score.counts.critical}, High: ${reportData.score.counts.high}, Medium: ${reportData.score.counts.medium}, Low: ${reportData.score.counts.low})

${findingsCount > 0 ? `KEY FINDINGS:\n${reportData.findings.slice(0, 3).map((f: any) => `- ${f.severity.toUpperCase()}: ${f.description}`).join('\n')}` : 'No issues found.'}

Write a professional summary highlighting the overall quality assessment and key concerns if any. Keep it brief and actionable.`;

      const response = await getGroqClient().chat.completions.create({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 200,
      });

      return response.choices[0]?.message?.content?.trim() || 'Analysis completed successfully.';
    } catch (error) {
      console.error('Failed to generate summary:', error);
      return `Analysis completed with ${reportData.findings.length} findings and a total severity score of ${reportData.score.total}.`;
    }
  }

  /**
   * Build HTML template
   */
  private static buildHTMLTemplate(reportData: ReportData, summary: string): string {
    const severityColors = {
      critical: '#dc3545',
      high: '#fd7e14',
      medium: '#ffc107',
      low: '#28a745',
    };

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Visual QA Report - ${new Date(reportData.timestamp).toLocaleString()}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
      line-height: 1.6;
      color: #333;
      padding: 2rem;
      background: #f5f5f5;
    }
    .container { max-width: 1200px; margin: 0 auto; background: white; padding: 2rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .header { border-bottom: 3px solid #0066cc; padding-bottom: 1rem; margin-bottom: 2rem; }
    .header h1 { color: #0066cc; font-size: 2rem; }
    .header .meta { color: #666; font-size: 0.9rem; margin-top: 0.5rem; }
    .summary { background: #e3f2fd; padding: 1.5rem; border-radius: 6px; margin-bottom: 2rem; border-left: 4px solid #0066cc; }
    .score-card { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
    .score-item { background: #f8f9fa; padding: 1rem; border-radius: 6px; text-align: center; }
    .score-item .label { font-size: 0.85rem; color: #666; text-transform: uppercase; }
    .score-item .value { font-size: 2rem; font-weight: bold; margin: 0.5rem 0; }
    .findings { margin-top: 2rem; }
    .finding { background: white; border: 1px solid #ddd; border-left: 4px solid; padding: 1rem; margin-bottom: 1rem; border-radius: 4px; }
    .finding.critical { border-left-color: ${severityColors.critical}; }
    .finding.high { border-left-color: ${severityColors.high}; }
    .finding.medium { border-left-color: ${severityColors.medium}; }
    .finding.low { border-left-color: ${severityColors.low}; }
    .finding-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
    .severity-badge { display: inline-block; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; font-weight: bold; text-transform: uppercase; color: white; }
    .severity-badge.critical { background: ${severityColors.critical}; }
    .severity-badge.high { background: ${severityColors.high}; }
    .severity-badge.medium { background: ${severityColors.medium}; }
    .severity-badge.low { background: ${severityColors.low}; }
    .category { font-weight: 600; color: #555; }
    .description { color: #666; margin-top: 0.5rem; }
    .confidence { font-size: 0.85rem; color: #888; }
    .footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #ddd; color: #888; font-size: 0.85rem; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Visual QA Analysis Report</h1>
      <div class="meta">
        <strong>Mode:</strong> ${reportData.mode}${reportData.regressionMode ? ` (${reportData.regressionMode})` : ''} | 
        <strong>Generated:</strong> ${new Date(reportData.timestamp).toLocaleString()} |
        <strong>Vision Model:</strong> ${reportData.metadata.visionModel || 'N/A'}
      </div>
    </div>

    <div class="summary">
      <h3>Executive Summary</h3>
      <p>${summary}</p>
    </div>

    <div class="score-card">
      <div class="score-item">
        <div class="label">Total Score</div>
        <div class="value" style="color: ${reportData.score.total > 20 ? severityColors.critical : reportData.score.total > 10 ? severityColors.high : severityColors.low}">${reportData.score.total}</div>
      </div>
      <div class="score-item">
        <div class="label">Critical</div>
        <div class="value" style="color: ${severityColors.critical}">${reportData.score.breakdown?.critical || 0} (${reportData.score.counts?.critical || 0})</div>
      </div>
      <div class="score-item">
        <div class="label">High</div>
        <div class="value" style="color: ${severityColors.high}">${reportData.score.breakdown?.high || 0} (${reportData.score.counts?.high || 0})</div>
      </div>
      <div class="score-item">
        <div class="label">Medium</div>
        <div class="value" style="color: ${severityColors.medium}">${reportData.score.breakdown?.medium || 0} (${reportData.score.counts?.medium || 0})</div>
      </div>
      <div class="score-item">
        <div class="label">Low</div>
        <div class="value" style="color: ${severityColors.low}">${reportData.score.breakdown?.low || 0} (${reportData.score.counts?.low || 0})</div>
      </div>
    </div>

    <div class="findings">
      <h2>Findings (${reportData.findings.length})</h2>
      ${reportData.findings.length === 0 ? '<p style="color: #28a745; font-weight: 600; margin-top: 1rem;">✅ No issues found. Implementation looks great!</p>' : ''}
      ${reportData.findings.map((finding: any) => `
        <div class="finding ${finding.severity}">
          <div class="finding-header">
            <span class="category">${finding.category}</span>
            <span class="severity-badge ${finding.severity}">${finding.severity}</span>
          </div>
          <div class="description">${finding.description}</div>
          ${finding.confidence ? `<div class="confidence">Confidence: ${(finding.confidence * 100).toFixed(0)}%</div>` : ''}
        </div>
      `).join('')}
    </div>

    ${reportData.pixelDiff ? `
      <div class="summary" style="background: #fff3cd; border-left-color: ${severityColors.medium}; margin-top: 2rem;">
        <h3>Pixel Difference Analysis</h3>
        <p><strong>Mismatch:</strong> ${(reportData.pixelDiff.mismatchPercentage * 100).toFixed(2)}%</p>
        <p><strong>Threshold:</strong> ${(reportData.pixelDiff.threshold * 100).toFixed(0)}%</p>
        <p><strong>Status:</strong> ${reportData.pixelDiff.passed ? '✅ Passed' : '❌ Failed'}</p>
      </div>
    ` : ''}

    <div class="footer">
      Generated by Visual QA AI Agent System | Powered by Groq Vision-LLM
    </div>
  </div>
</body>
</html>`;
  }
}
