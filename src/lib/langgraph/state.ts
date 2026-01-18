import { Annotation } from '@langchain/langgraph';
import { ResearchInput, ResearchResult, JobStatus } from '@/types';

// State annotation for the research workflow
export const ResearchStateAnnotation = Annotation.Root({
  // Input from the user
  input: Annotation<ResearchInput>({
    reducer: (_, y) => y,
    default: () => ({ company: '', product: '', agency: '', territory: '' }),
  }),

  // Results from OpenAI deep research
  openaiResults: Annotation<string>({
    reducer: (_, y) => y,
    default: () => '',
  }),

  // Results from Gemini deep research
  geminiResults: Annotation<string>({
    reducer: (_, y) => y,
    default: () => '',
  }),

  // Merged and deduplicated results
  mergedResults: Annotation<ResearchResult[]>({
    reducer: (_, y) => y,
    default: () => [],
  }),

  // Current status of the workflow
  status: Annotation<JobStatus>({
    reducer: (_, y) => y,
    default: () => 'pending',
  }),

  // Error message if any
  error: Annotation<string | null>({
    reducer: (_, y) => y,
    default: () => null,
  }),
});

// Type helper for the state
export type ResearchState = typeof ResearchStateAnnotation.State;
