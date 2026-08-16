import { useState, ChangeEvent, FormEvent } from 'react';
import { ChecklistItem, AnalysisResult } from '../types/api.types';

interface UploadScreenProps {
  onAnalysisComplete: (result: AnalysisResult, images: { current: string; baseline?: string }) => void;
}

const API_BASE_URL = 'http://localhost:3000/api/v1';

export default function UploadScreen({ onAnalysisComplete }: UploadScreenProps) {
  const [mode, setMode] = useState<'current-sprint' | 'regression'>('current-sprint');
  const [regressionMode, setRegressionMode] = useState<'pixel' | 'text' | 'hybrid'>('hybrid');
  const [currentImage, setCurrentImage] = useState<File | null>(null);
  const [baselineImage, setBaselineImage] = useState<File | null>(null);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { category: 'Layout', criteria: 'Elements are properly aligned and positioned' },
    { category: 'Typography', criteria: 'Font family, size, and weight match specifications' },
    { category: 'Colors', criteria: 'All colors match the design system palette' },
    { category: 'Spacing', criteria: 'Padding and margins are consistent' },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [currentImagePreview, setCurrentImagePreview] = useState<string>('');
  const [baselineImagePreview, setBaselineImagePreview] = useState<string>('');

  const handleCurrentImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCurrentImage(file);
      setCurrentImagePreview(URL.createObjectURL(file));
    }
  };

  const handleBaselineImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setBaselineImage(file);
      setBaselineImagePreview(URL.createObjectURL(file));
    }
  };

  const addChecklistItem = () => {
    setChecklist([...checklist, { category: '', criteria: '' }]);
  };

  const removeChecklistItem = (index: number) => {
    if (checklist.length > 1) {
      setChecklist(checklist.filter((_, i) => i !== index));
    }
  };

  const handleModeChange = (newMode: 'current-sprint' | 'regression') => {
    setMode(newMode);
    // Clear images when switching modes to avoid confusion
    setCurrentImage(null);
    setBaselineImage(null);
    setCurrentImagePreview('');
    setBaselineImagePreview('');
    setError('');
  };

  const updateChecklistItem = (index: number, field: 'category' | 'criteria', value: string) => {
    const newChecklist = [...checklist];
    newChecklist[index][field] = value;
    setChecklist(newChecklist);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!currentImage) {
        throw new Error('Current image is required');
      }

      if (mode === 'regression' && !baselineImage) {
        throw new Error('Baseline image is required for regression mode');
      }

      if (mode === 'current-sprint' && checklist.some(item => !item.category || !item.criteria)) {
        throw new Error('All checklist items must have category and criteria');
      }

      // Create form data for analysis
      const formData = new FormData();
      formData.append('mode', mode);
      formData.append('currentImage', currentImage);
      
      if (mode === 'regression' && baselineImage) {
        formData.append('baselineImage', baselineImage);
        formData.append('regressionMode', regressionMode);
      }

      if (mode === 'current-sprint') {
        formData.append('checklist', JSON.stringify(checklist));
      }

      // Call analyze endpoint directly
      const response = await fetch(`${API_BASE_URL}/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Analysis failed');
      }

      const result: AnalysisResult = await response.json();
      
      console.log('✅ Analysis successful:', {
        mode,
        findings: result.findings?.length || 0,
        score: result.score?.total,
        timestamp: result.timestamp
      });
      
      // Pass result and images to parent
      const imageData = {
        current: currentImagePreview,
        baseline: mode === 'regression' ? baselineImagePreview : undefined,
      };
      
      console.log('📸 Passing images to dashboard:', {
        hasCurrent: !!imageData.current,
        hasBaseline: !!imageData.baseline,
      });
      
      onAnalysisComplete(result, imageData);
      
      console.log('🎯 Analysis complete callback executed');

    } catch (err: any) {
      console.error('Analysis error:', err);
      setError(err.message || 'Failed to analyze images');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="upload-screen">
      <div className="upload-container">
        <h2>Visual QA Analysis</h2>

        <form onSubmit={handleSubmit}>
          {/* Mode Selector */}
          <div className="form-section">
            <label className="section-label">Analysis Mode</label>
            <div className="mode-selector">
              <button
                type="button"
                className={`mode-btn ${mode === 'current-sprint' ? 'active' : ''}`}
                onClick={() => handleModeChange('current-sprint')}
                title="Validate current UI against design checklist"
              >
                🎯 Current Sprint
              </button>
              <button
                type="button"
                className={`mode-btn ${mode === 'regression' ? 'active' : ''}`}
                onClick={() => handleModeChange('regression')}
                title="Compare current UI with baseline screenshot"
              >
                🔍 Regression
              </button>
            </div>
          </div>

          {/* Mode Description */}
          {mode === 'current-sprint' && (
            <div className="mode-description">
              <p><strong>📋 Current Sprint Mode:</strong> Upload a screenshot and define validation criteria to check if your UI meets design requirements.</p>
            </div>
          )}
          {mode === 'regression' && (
            <div className="mode-description">
              <p><strong>🔄 Regression Mode:</strong> Compare two screenshots (baseline vs. current) to detect visual differences.</p>
              <ul className="mode-tips">
                <li><strong>Pixel:</strong> Pixel-perfect comparison (fast, detects any visual changes)</li>
                <li><strong>Text (Vision):</strong> AI analyzes visual differences (slower, provides context)</li>
                <li><strong>Hybrid:</strong> Both pixel + AI analysis (recommended)</li>
              </ul>
            </div>
          )}

          {/* Regression Mode Selector */}
          {mode === 'regression' && (
            <div className="form-section">
              <label className="section-label">Regression Type</label>
              <div className="regression-mode-selector">
                <button
                  type="button"
                  className={`regression-btn ${regressionMode === 'pixel' ? 'active' : ''}`}
                  onClick={() => setRegressionMode('pixel')}
                >
                  Pixel
                </button>
                <button
                  type="button"
                  className={`regression-btn ${regressionMode === 'text' ? 'active' : ''}`}
                  onClick={() => setRegressionMode('text')}
                >
                  Text (Vision)
                </button>
                <button
                  type="button"
                  className={`regression-btn ${regressionMode === 'hybrid' ? 'active' : ''}`}
                  onClick={() => setRegressionMode('hybrid')}
                >
                  Hybrid
                </button>
              </div>
            </div>
          )}

          {/* Image Uploads */}
          <div className="form-section">
            {mode === 'regression' && (
              <div className="upload-group">
                <label className="section-label">📷 Baseline Image (Expected)</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleBaselineImageChange}
                  id="baseline-upload"
                  className="file-input"
                  required
                />
                <label htmlFor="baseline-upload" className="file-label">
                  {baselineImage ? baselineImage.name : '📁 Choose baseline image...'}
                </label>
                {baselineImagePreview && (
                  <img src={baselineImagePreview} alt="Baseline preview" className="image-preview" />
                )}
              </div>
            )}

            <div className="upload-group">
              <label className="section-label">📸 Current Image {mode === 'regression' ? '(Actual)' : ''}</label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleCurrentImageChange}
                id="current-upload"
                className="file-input"
                required
              />
              <label htmlFor="current-upload" className="file-label">
                {currentImage ? currentImage.name : '📁 Choose current image...'}
              </label>
              {currentImagePreview && (
                <img src={currentImagePreview} alt="Current preview" className="image-preview" />
              )}
            </div>
          </div>

          {/* Checklist for Current Sprint */}
          {mode === 'current-sprint' && (
            <div className="form-section">
              <label className="section-label">✅ Validation Checklist</label>
              <p className="checklist-help">
                Define what to validate in your UI. Examples: Typography, Colors, Layout, Spacing, Accessibility, Responsiveness
              </p>
              <div className="checklist-container">
                {checklist.map((item, index) => (
                  <div key={index} className="checklist-item">
                    <div className="checklist-number">{index + 1}</div>
                    <input
                      type="text"
                      placeholder="Category (e.g., Typography, Colors)"
                      value={item.category}
                      onChange={(e) => updateChecklistItem(index, 'category', e.target.value)}
                      className="checklist-input"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Criteria (e.g., Font is Inter 16px, Primary color is #0066FF)"
                      value={item.criteria}
                      onChange={(e) => updateChecklistItem(index, 'criteria', e.target.value)}
                      className="checklist-input checklist-input-wide"
                      required
                    />
                    {checklist.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeChecklistItem(index)}
                        className="btn-remove"
                        title="Remove this checklist item"
                        aria-label="Remove checklist item"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addChecklistItem} className="btn-add">
                  ➕ Add Checklist Item
                </button>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button type="submit" className="btn-submit" disabled={isLoading}>
            {isLoading ? 'Analyzing...' : 'Analyze Images'}
          </button>

          {/* Error Display */}
          {error && (
            <div className="error-message">
              <strong>Error:</strong> {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
