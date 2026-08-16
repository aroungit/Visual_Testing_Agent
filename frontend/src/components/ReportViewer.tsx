import { AnalysisResult } from '../types/api.types';
import FindingsTable from './FindingsTable';
import ImageGallery from './ImageGallery';
import SeverityPieChart from './SeverityPieChart';
import DownloadPdfButton from './DownloadPdfButton';

interface ReportViewerProps {
  result: AnalysisResult;
  images: {
    current: string;
    baseline?: string;
  };
}

export default function ReportViewer({ result, images }: ReportViewerProps) {
  console.log('📄 ReportViewer rendering:', {
    hasResult: !!result,
    hasImages: !!images,
    mode: result?.mode,
    findingsCount: result?.findings?.length,
  });
  
  if (!result || !images) {
    console.error('❌ ReportViewer: Missing required props', { result, images });
    return (
      <div className="report-error">
        <h2>Error Loading Report</h2>
        <p>Missing required data. Please try analyzing again.</p>
      </div>
    );
  }
  
  const getDiffImage = () => {
    if (result.metadata?.pixelDiffResult?.diffImagePath) {
      return `http://localhost:3000/reports/${result.metadata.pixelDiffResult.diffImagePath}`;
    }
    return undefined;
  };

  return (
    <div className="report-viewer">
      {/* Score Card */}
      <section className="score-card">
        <div className="score-header">
          <h2>Quality Score</h2>
          <div className="score-value">
            <span className="score-number">{result.score?.total ?? 0}</span>
            <span className="score-label">points</span>
          </div>
        </div>
        <div className="score-breakdown">
          <div className="score-item critical">
            <span className="score-count">{result.score?.breakdown?.critical ?? 0}</span>
            <span className="score-severity">Critical</span>
          </div>
          <div className="score-item high">
            <span className="score-count">{result.score?.breakdown?.high ?? 0}</span>
            <span className="score-severity">High</span>
          </div>
          <div className="score-item medium">
            <span className="score-count">{result.score?.breakdown?.medium ?? 0}</span>
            <span className="score-severity">Medium</span>
          </div>
          <div className="score-item low">
            <span className="score-count">{result.score?.breakdown?.low ?? 0}</span>
            <span className="score-severity">Low</span>
          </div>
        </div>
      </section>

      {/* Metadata */}
      <section className="metadata-section">
        <h3>Analysis Details</h3>
        <div className="metadata-grid">
          <div className="metadata-item">
            <span className="metadata-label">Mode:</span>
            <span className="metadata-value">{result.mode}</span>
          </div>
          {result.regressionMode && (
            <div className="metadata-item">
              <span className="metadata-label">Regression Type:</span>
              <span className="metadata-value">{result.regressionMode}</span>
            </div>
          )}
          {result.metadata.visionModel && (
            <div className="metadata-item">
              <span className="metadata-label">Vision Model:</span>
              <span className="metadata-value">{result.metadata.visionModel}</span>
            </div>
          )}
          {result.metadata.checklistItems && (
            <div className="metadata-item">
              <span className="metadata-label">Checklist Items:</span>
              <span className="metadata-value">{result.metadata.checklistItems}</span>
            </div>
          )}
          {result.metadata.pixelDiffResult && (
            <div className="metadata-item">
              <span className="metadata-label">Pixel Mismatch:</span>
              <span className="metadata-value">
                {(result.metadata.pixelDiffResult.mismatchPercentage * 100).toFixed(2)}%
              </span>
            </div>
          )}
          <div className="metadata-item">
            <span className="metadata-label">Timestamp:</span>
            <span className="metadata-value">
              {new Date(result.timestamp).toLocaleString()}
            </span>
          </div>
        </div>
      </section>

      {/* Severity Chart */}
      <section className="chart-section">
        <SeverityPieChart scoreBreakdown={result.score} />
      </section>

      {/* Findings Table */}
      <section className="findings-section">
        <h3>Findings ({result.findings.length})</h3>
        <FindingsTable findings={result.findings} />
      </section>

      {/* Image Gallery */}
      <section className="images-section">
        <h3>Images</h3>
        <ImageGallery
          currentImage={images.current}
          baselineImage={images.baseline}
          diffImage={getDiffImage()}
        />
      </section>

      {/* Download Section */}
      <section className="download-section">
        <h3>Export Report</h3>
        <DownloadPdfButton analysisResult={result} />
      </section>
    </div>
  );
}
