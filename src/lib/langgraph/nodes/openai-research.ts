import OpenAI from 'openai';
import { ResearchState } from '../state';
import { buildResearchPrompt } from '@/lib/prompts/system-prompt';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Use o3-deep-research model for deep research
const OPENAI_MODEL = 'o3-deep-research';
const POLL_INTERVAL = 10000; // 10 seconds
const MAX_POLLS = 720; // Max 2 hours of polling (720 × 10s = 7200s = 2 hours)

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function openaiResearchNode(
  state: ResearchState
): Promise<Partial<ResearchState>> {
  console.log('[OpenAI Research] Starting deep research...');

  try {
    const prompt = buildResearchPrompt(state.input);

    console.log('[OpenAI Research] Submitting deep research request...');

    // Use the responses API with background mode and web search tool
    // Cast to any because the responses API types might not be available yet
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const openaiAny = openai as any;
    const response = await openaiAny.responses.create({
      model: OPENAI_MODEL,
      input: prompt,
      background: true,
      tools: [{ type: 'web_search_preview' }],
    });

    console.log(`[OpenAI Research] Research started: ${response.id}`);

    // Poll for completion
    for (let i = 0; i < MAX_POLLS; i++) {
      await sleep(POLL_INTERVAL);

      const result = await openaiAny.responses.retrieve(response.id);

      if (result.status === 'completed') {
        // Extract text from the response output
        let text = '';
        if (result.output && Array.isArray(result.output)) {
          for (const item of result.output) {
            if (item.type === 'message' && item.content) {
              for (const content of item.content) {
                if (content.type === 'output_text') {
                  text += content.text;
                }
              }
            }
          }
        }

        console.log('[OpenAI Research] Completed successfully');
        return {
          openaiResults: text,
        };
      } else if (result.status === 'failed' || result.status === 'cancelled') {
        console.error('[OpenAI Research] Research failed:', result.error);
        return {
          openaiResults: '',
          error: `OpenAI research failed: ${result.error?.message || 'Unknown error'}`,
        };
      }

      // Log progress every 6 polls (1 minute)
      if ((i + 1) % 6 === 0) {
        const minutesElapsed = Math.floor((i + 1) * POLL_INTERVAL / 60000);
        console.log(`[OpenAI Research] Still running... (${minutesElapsed} min elapsed, poll ${i + 1}/${MAX_POLLS})`);
      }
    }

    console.error('[OpenAI Research] Timed out after 2 hours');
    return {
      openaiResults: '',
      error: 'OpenAI research timed out after 2 hours',
    };
  } catch (error) {
    console.error('[OpenAI Research] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      openaiResults: '',
      error: `OpenAI research failed: ${errorMessage}`,
    };
  }
}
