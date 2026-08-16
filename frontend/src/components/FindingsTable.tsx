import { useState } from 'react';
import { Finding } from '../types/api.types';

interface FindingsTableProps {
  findings: Finding[];
}

export default function FindingsTable({ findings }: FindingsTableProps) {
  const [sortBy, setSortBy] = useState<'severity' | 'category' | 'confidence'>('severity');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  console.log('📋 FindingsTable rendering:', {
    findingsCount: findings?.length ?? 0,
    hasFindingsArray: Array.isArray(findings),
  });

  if (!findings || !Array.isArray(findings)) {
    console.warn('⚠️ FindingsTable: findings is not an array', findings);
    return <div className="findings-empty">No findings data available</div>;
  }

  const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };

  const sortedFindings = [...findings]
    .filter(f => filterSeverity === 'all' || f.severity === filterSeverity)
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'severity') {
        comparison = severityOrder[a.severity] - severityOrder[b.severity];
      } else if (sortBy === 'category') {
        comparison = a.category.localeCompare(b.category);
      } else {
        comparison = a.confidence - b.confidence;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  const handleSort = (column: 'severity' | 'category' | 'confidence') => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDirection('desc');
    }
  };

  const getSeverityClass = (severity: string) => {
    return `severity-badge severity-${severity}`;
  };

  return (
    <div className="findings-table-container">
      <div className="table-controls">
        <label>
          Filter by Severity:
          <select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)}>
            <option value="all">All</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>
      </div>

      <table className="findings-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('category')} className="sortable">
              Category {sortBy === 'category' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('severity')} className="sortable">
              Severity {sortBy === 'severity' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th>Description</th>
            <th onClick={() => handleSort('confidence')} className="sortable">
              Confidence {sortBy === 'confidence' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedFindings.length === 0 ? (
            <tr>
              <td colSpan={4} className="no-findings">
                {findings.length === 0 ? '✅ No issues found!' : 'No findings match the filter'}
              </td>
            </tr>
          ) : (
            sortedFindings.map((finding) => (
              <tr key={finding.id}>
                <td>{finding.category}</td>
                <td>
                  <span className={getSeverityClass(finding.severity)}>
                    {finding.severity}
                  </span>
                </td>
                <td>{finding.description}</td>
                <td>{(finding.confidence * 100).toFixed(0)}%</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
