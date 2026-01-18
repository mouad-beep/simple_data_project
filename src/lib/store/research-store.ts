import { Redis } from '@upstash/redis';
import { ResearchJob, ResearchInput, JobStatus, ResearchResult } from '@/types';

// Initialize Redis client for Vercel/production
// Falls back to in-memory for local development if no Redis URL configured
const redis = process.env.UPSTASH_REDIS_REST_URL
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
    })
  : null;

// In-memory fallback for local development
declare global {
  // eslint-disable-next-line no-var
  var __researchJobStore: Map<string, ResearchJob> | undefined;
}
const memoryStore = global.__researchJobStore || new Map<string, ResearchJob>();
global.__researchJobStore = memoryStore;

// Job TTL: 24 hours (in seconds)
const JOB_TTL = 24 * 60 * 60;

// Helper to serialize job for Redis (Buffer can't be stored directly)
function serializeJob(job: ResearchJob): Record<string, unknown> {
  return {
    ...job,
    excelBuffer: job.excelBuffer ? job.excelBuffer.toString('base64') : null,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
  };
}

// Helper to deserialize job from Redis
function deserializeJob(data: Record<string, unknown>): ResearchJob {
  return {
    ...data,
    excelBuffer: data.excelBuffer ? Buffer.from(data.excelBuffer as string, 'base64') : null,
    createdAt: new Date(data.createdAt as string),
    updatedAt: new Date(data.updatedAt as string),
  } as ResearchJob;
}

export async function createJob(id: string, input: ResearchInput): Promise<ResearchJob> {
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

  if (redis) {
    await redis.set(`job:${id}`, JSON.stringify(serializeJob(job)), { ex: JOB_TTL });
    console.log(`[Store/Redis] Created job ${id}`);
  } else {
    memoryStore.set(id, job);
    console.log(`[Store/Memory] Created job ${id}, total jobs: ${memoryStore.size}`);
  }

  return job;
}

export async function getJob(id: string): Promise<ResearchJob | undefined> {
  if (redis) {
    const data = await redis.get<string>(`job:${id}`);
    if (data) {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      console.log(`[Store/Redis] Getting job ${id}: found`);
      return deserializeJob(parsed);
    }
    console.log(`[Store/Redis] Getting job ${id}: not found`);
    return undefined;
  } else {
    const job = memoryStore.get(id);
    console.log(`[Store/Memory] Getting job ${id}: ${job ? 'found' : 'not found'}, total jobs: ${memoryStore.size}`);
    return job;
  }
}

export async function updateJob(
  id: string,
  updates: Partial<ResearchJob>
): Promise<ResearchJob | undefined> {
  const job = await getJob(id);
  if (!job) {
    console.log(`[Store] Cannot update job ${id}: not found`);
    return undefined;
  }

  const updatedJob: ResearchJob = {
    ...job,
    ...updates,
    updatedAt: new Date(),
  };

  if (redis) {
    await redis.set(`job:${id}`, JSON.stringify(serializeJob(updatedJob)), { ex: JOB_TTL });
    console.log(`[Store/Redis] Updated job ${id}, status: ${updatedJob.status}`);
  } else {
    memoryStore.set(id, updatedJob);
    console.log(`[Store/Memory] Updated job ${id}, status: ${updatedJob.status}`);
  }

  return updatedJob;
}

export async function updateJobStatus(
  id: string,
  status: JobStatus,
  error?: string | null
): Promise<ResearchJob | undefined> {
  return updateJob(id, { status, error: error ?? null });
}

export async function updateJobResults(
  id: string,
  results: {
    openaiResults?: string;
    geminiResults?: string;
    mergedResults?: ResearchResult[];
    excelBuffer?: Buffer;
  }
): Promise<ResearchJob | undefined> {
  return updateJob(id, results);
}

export async function deleteJob(id: string): Promise<boolean> {
  if (redis) {
    const result = await redis.del(`job:${id}`);
    return result > 0;
  } else {
    return memoryStore.delete(id);
  }
}
