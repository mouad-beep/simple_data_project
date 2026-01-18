import { ResearchJob, ResearchInput, JobStatus, ResearchResult } from '@/types';

// Use global to persist across hot module reloading in development
// This is necessary because Next.js API routes may run in different module instances
declare global {
  // eslint-disable-next-line no-var
  var __researchJobStore: Map<string, ResearchJob> | undefined;
}

// In-memory job storage using global to survive HMR
// Note: This will be cleared on server restart
// For production, use a database or Redis
const jobStore = global.__researchJobStore || new Map<string, ResearchJob>();
global.__researchJobStore = jobStore;

export function createJob(id: string, input: ResearchInput): ResearchJob {
  const job: ResearchJob = {
    id,
    input,
    status: 'pending',
    openaiResults: null,
    geminiResults: null,
    mergedResults: [],
    excelBuffer: null,
    error: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  jobStore.set(id, job);
  console.log(`[Store] Created job ${id}, total jobs: ${jobStore.size}`);
  return job;
}

export function getJob(id: string): ResearchJob | undefined {
  const job = jobStore.get(id);
  console.log(`[Store] Getting job ${id}: ${job ? 'found' : 'not found'}, total jobs: ${jobStore.size}`);
  return job;
}

export function updateJob(
  id: string,
  updates: Partial<ResearchJob>
): ResearchJob | undefined {
  const job = jobStore.get(id);
  if (!job) {
    console.log(`[Store] Cannot update job ${id}: not found`);
    return undefined;
  }

  const updatedJob = {
    ...job,
    ...updates,
    updatedAt: new Date(),
  };
  jobStore.set(id, updatedJob);
  console.log(`[Store] Updated job ${id}, status: ${updatedJob.status}`);
  return updatedJob;
}

export function updateJobStatus(
  id: string,
  status: JobStatus,
  error?: string | null
): ResearchJob | undefined {
  return updateJob(id, { status, error: error ?? null });
}

export function updateJobResults(
  id: string,
  results: {
    openaiResults?: string;
    geminiResults?: string;
    mergedResults?: ResearchResult[];
    excelBuffer?: Buffer;
  }
): ResearchJob | undefined {
  return updateJob(id, results);
}

export function deleteJob(id: string): boolean {
  return jobStore.delete(id);
}

export function getAllJobs(): ResearchJob[] {
  return Array.from(jobStore.values());
}

// Cleanup old jobs (older than 1 hour)
export function cleanupOldJobs(): number {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  let deleted = 0;

  const entries = Array.from(jobStore.entries());
  for (const [id, job] of entries) {
    if (job.createdAt < oneHourAgo) {
      jobStore.delete(id);
      deleted++;
    }
  }

  return deleted;
}
