'use client';

import { useState, useEffect, useCallback } from 'react';
import ChatInput from '@/components/ChatInput';
import StatusDisplay from '@/components/StatusDisplay';
import ResultsDisplay from '@/components/ResultsDisplay';
import { ResearchInput, JobStatus, ResearchResult, StatusResponse } from '@/types';

export default function Home() {
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<JobStatus>('pending');
  const [results, setResults] = useState<ResearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Poll for status updates
  const pollStatus = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/status/${id}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Status API error:', response.status, errorText);
        // Don't throw on 404, just continue polling (job might not be ready yet)
        if (response.status === 404) {
          return false;
        }
        throw new Error('Failed to get status');
      }

      const data: StatusResponse = await response.json();
      setStatus(data.status);

      if (data.error) {
        setError(data.error);
      }

      // If completed, set results
      if (data.status === 'completed') {
        if (data.results && data.results.length > 0) {
          setResults(data.results);
        }
        setIsLoading(false);
        return true; // Stop polling
      }

      if (data.status === 'error') {
        setIsLoading(false);
        return true; // Stop polling
      }

      return false; // Continue polling
    } catch (err) {
      console.error('Polling error:', err);
      return false;
    }
  }, []);

  // Polling effect
  useEffect(() => {
    if (!jobId || status === 'completed' || status === 'error') {
      return;
    }

    const interval = setInterval(async () => {
      const shouldStop = await pollStatus(jobId);
      if (shouldStop) {
        clearInterval(interval);
      }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [jobId, status, pollStatus]);

  const handleSubmit = async (input: ResearchInput) => {
    setIsLoading(true);
    setJobId(null);
    setStatus('pending');
    setResults([]);
    setError(null);

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to start research');
      }

      const data = await response.json();
      setJobId(data.jobId);
      setStatus(data.status);
    } catch (err) {
      console.error('Submit error:', err);
      setError(err instanceof Error ? err.message : 'Failed to start research');
      setIsLoading(false);
    }
  };

  return (
    <main className="container">
      <header className="header">
        <h1>Sales Intelligence Deep Research</h1>
        <p>
          AI-powered parallel research using OpenAI and Gemini to find
          early-stage procurement opportunities.
        </p>
      </header>

      <ChatInput onSubmit={handleSubmit} isLoading={isLoading} />

      {jobId && <StatusDisplay status={status} jobId={jobId} />}

      {(status === 'completed' || status === 'error') && jobId && (
        <ResultsDisplay results={results} jobId={jobId} error={error} />
      )}
    </main>
  );
}
