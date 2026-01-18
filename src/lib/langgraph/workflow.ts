import { StateGraph, START, END } from '@langchain/langgraph';
import { ResearchStateAnnotation, ResearchState } from './state';
import { openaiResearchNode } from './nodes/openai-research';
import { geminiResearchNode } from './nodes/gemini-research';
import { mergeResultsNode } from './nodes/merge-results';
import { ResearchInput } from '@/types';

// Build the parallel research workflow
const workflow = new StateGraph(ResearchStateAnnotation)
  // Add research nodes
  .addNode('openaiResearch', openaiResearchNode)
  .addNode('geminiResearch', geminiResearchNode)
  .addNode('mergeResults', mergeResultsNode)

  // Connect START to both research nodes (parallel execution)
  .addEdge(START, 'openaiResearch')
  .addEdge(START, 'geminiResearch')

  // Both research nodes flow into merge
  .addEdge('openaiResearch', 'mergeResults')
  .addEdge('geminiResearch', 'mergeResults')

  // Merge flows to END
  .addEdge('mergeResults', END);

// Compile the workflow
export const researchWorkflow = workflow.compile();

// Helper to run the workflow with input
export async function runResearchWorkflow(
  input: ResearchInput
): Promise<ResearchState> {
  console.log('[Workflow] Starting research workflow for:', input);

  const initialState: Partial<ResearchState> = {
    input,
    openaiResults: '',
    geminiResults: '',
    mergedResults: [],
    status: 'running',
    error: null,
  };

  try {
    const result = await researchWorkflow.invoke(initialState);
    console.log('[Workflow] Completed with', result.mergedResults?.length || 0, 'results');
    return result as ResearchState;
  } catch (error) {
    console.error('[Workflow] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      input,
      openaiResults: '',
      geminiResults: '',
      mergedResults: [],
      status: 'error',
      error: `Workflow failed: ${errorMessage}`,
    };
  }
}
