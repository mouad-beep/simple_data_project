import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { ResearchInput, StartResearchResponse } from '@/types';
import { createJob, updateJob, updateJobStatus } from '@/lib/store/research-store';
import { runResearchWorkflow } from '@/lib/langgraph/workflow';
import { generateExcel } from '@/lib/utils/excel-export';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { company, product, agency, territory } = body as ResearchInput;

    // Validate input
    if (!company || !product || !agency || !territory) {
      return NextResponse.json(
        { error: 'All fields are required: company, product, agency, territory' },
        { status: 400 }
      );
    }

    // Create job
    const jobId = uuidv4();
    const input: ResearchInput = { company, product, agency, territory };
    await createJob(jobId, input);

    // Start workflow in background (don't await)
    runWorkflowAsync(jobId, input);

    const response: StartResearchResponse = {
      jobId,
      status: 'pending',
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to start research' },
      { status: 500 }
    );
  }
}

async function runWorkflowAsync(jobId: string, input: ResearchInput) {
  try {
    // Update status to running
    await updateJobStatus(jobId, 'running');

    // Run the LangGraph workflow
    const result = await runResearchWorkflow(input);

    // Generate Excel file
    let excelBuffer: Buffer | null = null;
    if (result.mergedResults.length > 0) {
      excelBuffer = await generateExcel(result.mergedResults, input);
    }

    // Update job with results
    await updateJob(jobId, {
      status: result.status,
      openaiResults: result.openaiResults,
      geminiResults: result.geminiResults,
      mergedResults: result.mergedResults,
      excelBuffer,
      error: result.error,
    });
  } catch (error) {
    console.error('Workflow error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await updateJobStatus(jobId, 'error', errorMessage);
  }
}
