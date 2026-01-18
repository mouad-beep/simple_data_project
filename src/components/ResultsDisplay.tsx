'use client';

import { ResearchResult } from '@/types';

interface ResultsDisplayProps {
  results: ResearchResult[];
  jobId: string;
  error?: string | null;
}

export default function ResultsDisplay({ results, jobId, error }: ResultsDisplayProps) {
  const handleDownload = async () => {
    try {
      const response = await fetch(`/api/download/${jobId}`);
      if (!response.ok) {
        throw new Error('Failed to download file');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `research-results-${jobId}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download error:', err);
      alert('Failed to download file. Please try again.');
    }
  };

  if (error) {
    return (
      <div className="card">
        <h2 className="card-header">Research Results</h2>
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="card">
        <h2 className="card-header">Research Results</h2>
        <div className="success-message">
          Research completed, but no results matched the criteria. This could mean:
          <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
            <li>No projects found within the 90-day recency filter</li>
            <li>All found projects were disqualified (RFP/RFQ already issued)</li>
            <li>No early-stage signals matching the specified criteria</li>
          </ul>
          Try adjusting your search parameters or territory.
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="card-header">Research Results</h2>

      <div className="download-section">
        <span className="results-count">
          Found {results.length} project{results.length !== 1 ? 's' : ''} matching criteria
        </span>
        <button onClick={handleDownload} className="btn btn-success">
          Download Excel
        </button>
      </div>

      <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
        <table className="results-table">
          <thead>
            <tr>
              <th>Agency Name</th>
              <th>City</th>
              <th>State</th>
              <th>Project Name</th>
              <th>Signal Tier</th>
              <th>Contact</th>
            </tr>
          </thead>
          <tbody>
            {results.slice(0, 10).map((result, index) => (
              <tr key={index}>
                <td>
                  {result.agencyDomainName ? (
                    <a
                      href={result.agencyDomainName.startsWith('http') ? result.agencyDomainName : `https://${result.agencyDomainName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--primary)' }}
                    >
                      {result.agencyName || '-'}
                    </a>
                  ) : (
                    result.agencyName || '-'
                  )}
                </td>
                <td>{result.city || '-'}</td>
                <td>{result.state || '-'}</td>
                <td>{result.projectName || '-'}</td>
                <td>
                  <span
                    className={`status-badge ${
                      result.signalTier?.includes('A')
                        ? 'status-completed'
                        : result.signalTier?.includes('B')
                        ? 'status-running'
                        : 'status-pending'
                    }`}
                  >
                    {result.signalTier || '-'}
                  </span>
                </td>
                <td>
                  {result.firstName || result.lastName ? (
                    <span>
                      {`${result.firstName} ${result.lastName}`.trim()}
                      {result.title && (
                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--secondary)' }}>
                          {result.title}
                        </span>
                      )}
                      {result.email && (
                        <a
                          href={`mailto:${result.email}`}
                          style={{ display: 'block', fontSize: '0.875rem', color: 'var(--primary)' }}
                        >
                          {result.email}
                        </a>
                      )}
                    </span>
                  ) : (
                    '-'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {results.length > 10 && (
        <p style={{ textAlign: 'center', color: 'var(--secondary)', marginTop: '1rem' }}>
          Showing 10 of {results.length} results. Download the Excel file for all results.
        </p>
      )}
    </div>
  );
}
