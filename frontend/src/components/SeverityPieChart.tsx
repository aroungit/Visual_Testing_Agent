import { useEffect, useRef } from 'react';
import { Chart, ArcElement, Tooltip, Legend, PieController, ChartConfiguration } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { ScoreBreakdown } from '../types/api.types';

Chart.register(ArcElement, Tooltip, Legend, PieController, ChartDataLabels);

interface SeverityPieChartProps {
  scoreBreakdown: ScoreBreakdown;
}

export default function SeverityPieChart({ scoreBreakdown }: SeverityPieChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  console.log('📊 SeverityPieChart rendering:', {
    hasScoreBreakdown: !!scoreBreakdown,
    hasBreakdown: !!scoreBreakdown?.breakdown,
    breakdown: scoreBreakdown?.breakdown
  });

  useEffect(() => {
    const renderChart = () => {
      if (!canvasRef.current || !scoreBreakdown?.breakdown) return;

    // Destroy existing chart before creating new one
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Detect theme for legend text color
    const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
    const legendColor = isDarkTheme ? '#ffffff' : '#1a1a1a';

    const data = {
      labels: ['Critical', 'High', 'Medium', 'Low'],
      datasets: [
        {
          data: [
            scoreBreakdown.breakdown.critical,
            scoreBreakdown.breakdown.high,
            scoreBreakdown.breakdown.medium,
            scoreBreakdown.breakdown.low,
          ],
          backgroundColor: [
            'rgba(220, 53, 69, 0.8)',   // Critical - red
            'rgba(255, 193, 7, 0.8)',    // High - orange/yellow
            'rgba(13, 110, 253, 0.8)',   // Medium - blue
            'rgba(25, 135, 84, 0.8)',    // Low - green
          ],
          borderColor: [
            'rgba(220, 53, 69, 1)',
            'rgba(255, 193, 7, 1)',
            'rgba(13, 110, 253, 1)',
            'rgba(25, 135, 84, 1)',
          ],
          borderWidth: 2,
        },
      ],
    };

    const config: ChartConfiguration<'pie'> = {
      type: 'pie',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'right',
            align: 'center',
            labels: {
              padding: 15,
              font: {
                size: 13,
              },
              color: legendColor,
              generateLabels: (chart) => {
                const datasets = chart.data.datasets;
                const labels = chart.data.labels || [];
                
                return labels.map((label, i) => ({
                  text: `${label}: ${datasets[0].data[i]}`,
                  fillStyle: datasets[0].backgroundColor?.[i] as string,
                  strokeStyle: datasets[0].borderColor?.[i] as string,
                  lineWidth: datasets[0].borderWidth as number,
                  hidden: false,
                  index: i,
                }));
              },
            },
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const label = context.label || '';
                const value = context.parsed || 0;
                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0) as number;
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
                return `${label}: ${value} (${percentage}%)`;
              },
            },
          },
          datalabels: {
            color: '#fff',
            font: {
              weight: 'bold',
              size: 14,
            },
            formatter: (value: number) => {
              return value > 0 ? value : '';
            },
          },
        },
      },
      plugins: [ChartDataLabels],
    };

    try {
      chartRef.current = new Chart(ctx, config);
      console.log('✅ SeverityPieChart: Chart created successfully');
    } catch (error) {
      console.error('❌ SeverityPieChart: Failed to create chart:', error);
    }
    };

    // Initial render
    renderChart();

    // Listen for theme changes
    const observer = new MutationObserver(() => {
      renderChart();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => {
      observer.disconnect();
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [scoreBreakdown]);

  // Validate scoreBreakdown and breakdown object exist
  const hasFindings = scoreBreakdown?.breakdown 
    ? Object.values(scoreBreakdown.breakdown).some(v => v > 0)
    : false;

  return (
    <div className="severity-chart-container">
      <h3>Severity Distribution</h3>
      {hasFindings ? (
        <div className="chart-wrapper">
          <canvas ref={canvasRef} />
        </div>
      ) : (
        <div className="no-chart-data">
          <p>✅ No issues found - all checks passed!</p>
        </div>
      )}
    </div>
  );
}
