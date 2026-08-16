import { useState } from 'react';
import { AnalysisResult } from '../types/api.types';

interface DownloadPdfButtonProps {
  analysisResult: AnalysisResult;
}

const API_BASE_URL = 'http://localhost:3000/api/v1';

export default function DownloadPdfButton({ analysisResult }: DownloadPdfButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string>('');

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    setError('');

    try {
      // Step 1: Generate HTML report first
      const htmlResponse = await fetch(`${API_BASE_URL}/reports/html`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(analysisResult),
      });

      if (!htmlResponse.ok) {
        const errorData = await htmlResponse.json();
        throw new Error(errorData.detail || 'Failed to generate HTML report');
      }

      const htmlData = await htmlResponse.json();
      const htmlFilename = htmlData.filename;

      // Step 2: Generate PDF from HTML
      const pdfResponse = await fetch(`${API_BASE_URL}/reports/pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ htmlFilename }),
      });

      if (!pdfResponse.ok) {
        const errorData = await pdfResponse.json();
        throw new Error(errorData.detail || 'Failed to generate PDF');
      }

      const pdfData = await pdfResponse.json();
      
      // Step 3: Download the PDF file
      const downloadUrl = `${API_BASE_URL}${pdfData.downloadUrl}`;
      const downloadResponse = await fetch(downloadUrl);
      const blob = await downloadResponse.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = pdfData.filename;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err: any) {
      console.error('PDF generation error:', err);
      setError(err.message || 'Failed to generate PDF report');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadHtml = async () => {
    setIsGenerating(true);
    setError('');

    try {
      // Generate HTML report
      const response = await fetch(`${API_BASE_URL}/reports/html`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(analysisResult),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to generate HTML');
      }

      const data = await response.json();
      
      // Download the HTML file
      const downloadUrl = `${API_BASE_URL}${data.downloadUrl}`;
      const downloadResponse = await fetch(downloadUrl);
      const htmlContent = await downloadResponse.text();
      
      // Create download link
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = data.filename;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err: any) {
      console.error('HTML generation error:', err);
      setError(err.message || 'Failed to generate HTML report');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="download-buttons">
      <button
        onClick={handleDownloadHtml}
        disabled={isGenerating}
        className="btn-download btn-html"
      >
        {isGenerating ? '⏳ Generating...' : '🌐 Download HTML'}
      </button>
      
      <button
        onClick={handleDownloadPdf}
        disabled={isGenerating}
        className="btn-download btn-pdf"
      >
        {isGenerating ? '⏳ Generating...' : '📄 Download PDF'}
      </button>

      {error && (
        <div className="download-error">
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  );
}
