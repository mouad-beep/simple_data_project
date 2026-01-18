'use client';

import { JobStatus } from '@/types';

interface StatusDisplayProps {
  status: JobStatus;
  jobId: string | null;
}

export default function StatusDisplay({ status, jobId }: StatusDisplayProps) {
  if (!jobId) return null;

  const getStatusLabel = (status: JobStatus) => {
    switch (status) {
      case 'pending':
        return 'Queued';
      case 'running':
        return 'Researching';
      case 'completed':
        return 'Completed';
      case 'error':
        return 'Error';
      default:
        return status;
    }
  };

  const getStatusDescription = (status: JobStatus) => {
    switch (status) {
      case 'pending':
        return 'Your research request is queued and will start shortly...';
      case 'running':
        return 'Running parallel deep research with OpenAI and Gemini. This may take a few minutes...';
      case 'completed':
        return 'Research complete! Your results are ready for download.';
      case 'error':
        return 'An error occurred during research. Please try again.';
      default:
        return '';
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 className="card-header" style={{ margin: 0 }}>
          Research Status
        </h2>
        <span className={`status-badge status-${status}`}>
          {getStatusLabel(status)}
        </span>
      </div>

      <p style={{ color: 'var(--secondary)', marginTop: '0.75rem' }}>
        {getStatusDescription(status)}
      </p>

      {status === 'running' && (
        <div className="progress-bar">
          <div className="progress-fill indeterminate" />
        </div>
      )}

      <p style={{ fontSize: '0.875rem', color: 'var(--secondary)', marginTop: '1rem' }}>
        Job ID: <code style={{ background: 'var(--muted)', padding: '0.125rem 0.5rem', borderRadius: '4px' }}>{jobId}</code>
      </p>
    </div>
  );
}
