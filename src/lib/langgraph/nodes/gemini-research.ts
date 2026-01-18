import { GoogleGenAI } from '@google/genai';
import { ResearchState } from '../state';
import { buildResearchPrompt } from '@/lib/prompts/system-prompt';

const client = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY || '',
});

// Use the deep research agent
const GEMINI_AGENT = 'deep-research-pro-preview-12-2025';
const POLL_INTERVAL = 10000; // 10 seconds
const MAX_POLLS = 720; // Max 2 hours of polling (720 × 10s = 7200s = 2 hours)

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function geminiResearchNode(
  state: ResearchState
): Promise<Partial<ResearchState>> {
  console.log('[Gemini Research] Starting deep research...');

  try {
    const prompt = buildResearchPrompt(state.input);

    // Start the deep research interaction in background mode
    console.log('[Gemini Research] Submitting deep research request...');

    // Use the interactions API as per user specification
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const clientAny = client as any;
    const interaction = await clientAny.interactions.create({
      input: prompt,
      agent: GEMINI_AGENT,
      background: true,
    });

    console.log(`[Gemini Research] Research started: ${interaction.id}`);

    // Poll for completion
    for (let i = 0; i < MAX_POLLS; i++) {
      await sleep(POLL_INTERVAL);

      const result = await clientAny.interactions.get(interaction.id);

      if (result.status === 'completed') {
        const outputs = result.outputs || [];
        const text = outputs.length > 0 ? outputs[outputs.length - 1]?.text || '' : '';
        console.log('[Gemini Research] Completed successfully');
        return {
          geminiResults: text,
        };
      } else if (result.status === 'failed') {
        console.error('[Gemini Research] Research failed:', result.error);
        return {
          geminiResults: '',
          error: `Gemini research failed: ${result.error || 'Unknown error'}`,
        };
      }

      // Log progress every 6 polls (1 minute)
      if ((i + 1) % 6 === 0) {
        const minutesElapsed = Math.floor((i + 1) * POLL_INTERVAL / 60000);
        console.log(`[Gemini Research] Still running... (${minutesElapsed} min elapsed, poll ${i + 1}/${MAX_POLLS})`);
      }
    }

    console.error('[Gemini Research] Timed out after 2 hours');
    return {
      geminiResults: '',
      error: 'Gemini research timed out after 2 hours',
    };
  } catch (error) {
    console.error('[Gemini Research] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      geminiResults: '',
      error: `Gemini research failed: ${errorMessage}`,
    };
  }
}
