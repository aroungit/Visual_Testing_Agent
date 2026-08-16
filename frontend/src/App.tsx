import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import UploadScreen from './components/UploadScreen';
import AnalysisDashboard from './components/AnalysisDashboard';
import { AnalysisResult } from './types/api.types';

function App() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [images, setImages] = useState<{ current: string; baseline?: string } | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult, resultImages: { current: string; baseline?: string }) => {
    console.log('🔄 App.tsx: handleAnalysisComplete called', {
      hasResult: !!result,
      hasImages: !!resultImages,
      resultMode: result?.mode,
      findingsCount: result?.findings?.length,
    });
    
    setAnalysisResult(result);
    setImages(resultImages);
    
    console.log('✅ App.tsx: State updated');
  };

  const handleReset = () => {
    console.log('🔄 App.tsx: Resetting to upload screen');
    setAnalysisResult(null);
    setImages(null);
  };

  const shouldShowResults = analysisResult && images;
  
  console.log('🎨 App.tsx render:', {
    hasAnalysisResult: !!analysisResult,
    hasImages: !!images,
    shouldShowResults,
  });

  return (
    <ThemeProvider>
      <div className="app">
        <Header />
        <main className="main-content">
          {!shouldShowResults ? (
            <UploadScreen onAnalysisComplete={handleAnalysisComplete} />
          ) : (
            <AnalysisDashboard
              result={analysisResult}
              images={images}
              onReset={handleReset}
            />
          )}
        </main>
        <footer className="app-footer">
          <p>Visual QA AI Agent System © 2026</p>
        </footer>
      </div>
    </ThemeProvider>
  );
}

export default App;
