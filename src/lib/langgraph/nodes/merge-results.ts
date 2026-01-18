import { ResearchState } from '../state';
import { parseMarkdownTable, deduplicateResults } from '@/lib/utils/result-parser';

export async function mergeResultsNode(
  state: ResearchState
): Promise<Partial<ResearchState>> {
  console.log('[Merge Results] Starting merge...');

  try {
    // Parse results from both sources
    const openaiResults = parseMarkdownTable(state.openaiResults || '');
    const geminiResults = parseMarkdownTable(state.geminiResults || '');

    console.log(`[Merge Results] OpenAI found ${openaiResults.length} results`);
    console.log(`[Merge Results] Gemini found ${geminiResults.length} results`);

    // Combine all results
    const allResults = [...openaiResults, ...geminiResults];

    // Deduplicate based on agency name + project + city
    const mergedResults = deduplicateResults(allResults);

    console.log(`[Merge Results] Final merged count: ${mergedResults.length}`);

    // Determine final status
    const hasError = state.error !== null;
    const hasResults = mergedResults.length > 0;

    return {
      mergedResults,
      status: hasResults ? 'completed' : hasError ? 'error' : 'completed',
      error: hasResults ? null : state.error || 'No results found from either source',
    };
  } catch (error) {
    console.error('[Merge Results] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      mergedResults: [],
      status: 'error',
      error: `Merge failed: ${errorMessage}`,
    };
  }
}
