import { NextRequest, NextResponse } from 'next/server';
import { getJob } from '@/lib/store/research-store';
import { generateExcel } from '@/lib/utils/excel-export';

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

    if (job.status !== 'completed') {
      return NextResponse.json(
        { error: 'Job is not completed yet' },
        { status: 400 }
      );
    }

    // Use cached Excel buffer or generate new one
    let excelBuffer = job.excelBuffer;
    if (!excelBuffer && job.mergedResults.length > 0) {
      excelBuffer = await generateExcel(job.mergedResults, job.input);
    }

    if (!excelBuffer) {
      return NextResponse.json(
        { error: 'No results to download' },
        { status: 400 }
      );
    }

    // Return Excel file - convert Buffer to Uint8Array for NextResponse compatibility
    const uint8Array = new Uint8Array(excelBuffer);
    return new NextResponse(uint8Array, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="research-results-${id}.xlsx"`,
      },
    });
  } catch (error) {
    console.error('Download API Error:', error);
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    );
  }
}
