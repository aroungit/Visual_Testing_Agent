import { AnalysisResult } from '../types/api.types';
import ReportViewer from './ReportViewer';

interface AnalysisDashboardProps {
  result: AnalysisResult;
  images: {
    current: string;
    baseline?: string;
  };
  onReset: () => void;
}

export default function AnalysisDashboard({ result, images, onReset }: AnalysisDashboardProps) {
  console.log('📊 AnalysisDashboard rendering:', {
    mode: result?.mode,
    findingsCount: result?.findings?.length,
    score: result?.score?.total,
    hasCurrentImage: !!images?.current,
    hasBaselineImage: !!images?.baseline,
  });
  
  return (
    <div className="analysis-dashboard">
      <div className="dashboard-header">
        <h2>Analysis Results</h2>
        <button onClick={onReset} className="btn-reset">
          ← New Analysis
        </button>
      </div>

      <ReportViewer result={result} images={images} />
    </div>
  );
}
