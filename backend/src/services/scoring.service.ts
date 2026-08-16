import { Finding } from './vision-llm.service';

// Load severity weights from environment
const WEIGHTS = {
  critical: parseInt(process.env.SEVERITY_CRITICAL_WEIGHT || '10', 10),
  high: parseInt(process.env.SEVERITY_HIGH_WEIGHT || '5', 10),
  medium: parseInt(process.env.SEVERITY_MEDIUM_WEIGHT || '3', 10),
  low: parseInt(process.env.SEVERITY_LOW_WEIGHT || '1', 10),
};

export interface ScoreBreakdown {
  total: number;
  breakdown: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  counts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

/**
 * Scoring Service - Calculate weighted severity scores
 */
export class ScoringService {
  /**
   * Calculate score from findings
   */
  static calculateScore(findings: Finding[]): ScoreBreakdown {
    const counts = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    const scores = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    // Count findings by severity and calculate weighted scores
    findings.forEach((finding) => {
      const severity = finding.severity;
      counts[severity]++;
      scores[severity] += WEIGHTS[severity];
    });

    const total = scores.critical + scores.high + scores.medium + scores.low;

    return {
      total,
      breakdown: {
        critical: scores.critical,
        high: scores.high,
        medium: scores.medium,
        low: scores.low,
      },
      counts,
    };
  }

  /**
   * Get severity weights configuration
   */
  static getWeights() {
    return { ...WEIGHTS };
  }

  /**
   * Normalize score to 0-100 scale (optional utility)
   * Lower is better (0 = perfect, 100 = worst)
   */
  static normalizeScore(score: number, maxPossibleScore: number = 100): number {
    if (maxPossibleScore === 0) return 0;
    return Math.min(100, (score / maxPossibleScore) * 100);
  }
}
