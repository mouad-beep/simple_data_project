import { NextRequest, NextResponse } from 'next/server';
import { getJob } from '@/lib/store/research-store';
import { StatusResponse } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      );
    }

    const job = await getJob(id);

    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    const response: StatusResponse = {
      jobId: job.id,
      status: job.status,
      resultsCount: job.mergedResults.length,
      results: job.status === 'completed' ? job.mergedResults : undefined,
      error: job.error,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Status API Error:', error);
    return NextResponse.json(
      { error: 'Failed to get job status' },
      { status: 500 }
    );
  }
}
