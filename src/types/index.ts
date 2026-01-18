// Research input from the user
export interface ResearchInput {
  company: string;
  product: string;
  agency: string;
  territory: string;
}

// Single research result row - matches exact output schema from system prompt:
// | Agency Name | Agency Domain Name | City | State | Project Name | Project Type | Budget | Signal Tier | Timeline Events | Source URLs | First Name | Last Name | Title | Email | Phone |
export interface ResearchResult {
  agencyName: string;
  agencyDomainName: string;
  city: string;
  state: string;
  projectName: string;
  projectType: string;
  budget: string;
  signalTier: string;
  timelineEvents: string;
  sourceUrls: string;
  firstName: string;
  lastName: string;
  title: string;
  email: string;
  phone: string;
}

// Job status enum
export type JobStatus = 'pending' | 'running' | 'completed' | 'error';

// Research job stored in memory
export interface ResearchJob {
  id: string;
  input: ResearchInput;
  status: JobStatus;
  openaiResults: string | null;
  geminiResults: string | null;
  mergedResults: ResearchResult[];
  excelBuffer: Buffer | null;
  error: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// API response types
export interface StartResearchResponse {
  jobId: string;
  status: JobStatus;
}

export interface StatusResponse {
  jobId: string;
  status: JobStatus;
  resultsCount?: number;
  results?: ResearchResult[];
  error?: string | null;
}

// LangGraph workflow state
export interface WorkflowState {
  input: ResearchInput;
  openaiResults: string;
  geminiResults: string;
  mergedResults: ResearchResult[];
  status: JobStatus;
  error: string | null;
}
