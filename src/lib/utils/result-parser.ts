import { ResearchResult } from '@/types';

// Expected column headers from system prompt (case-insensitive matching)
// | Agency Name | Agency Domain Name | City | State | Project Name | Project Type | Budget | Signal Tier | Timeline Events | Source URLs | First Name | Last Name | Title | Email | Phone |
const COLUMN_MAPPINGS: { [key: string]: keyof ResearchResult } = {
  'agency name': 'agencyName',
  'agency domain name': 'agencyDomainName',
  'agency domain': 'agencyDomainName',
  'domain name': 'agencyDomainName',
  'domain': 'agencyDomainName',
  'city': 'city',
  'state': 'state',
  'project name': 'projectName',
  'project': 'projectName',
  'project type': 'projectType',
  'type': 'projectType',
  'budget': 'budget',
  'signal tier': 'signalTier',
  'tier': 'signalTier',
  'timeline events': 'timelineEvents',
  'timeline': 'timelineEvents',
  'events': 'timelineEvents',
  'source urls': 'sourceUrls',
  'source url': 'sourceUrls',
  'sources': 'sourceUrls',
  'urls': 'sourceUrls',
  'first name': 'firstName',
  'firstname': 'firstName',
  'last name': 'lastName',
  'lastname': 'lastName',
  'title': 'title',
  'email': 'email',
  'e-mail': 'email',
  'phone': 'phone',
  'telephone': 'phone',
  'tel': 'phone',
};

export function parseMarkdownTable(markdown: string): ResearchResult[] {
  const results: ResearchResult[] = [];

  if (!markdown || markdown.trim() === '') {
    console.log('[Parser] Empty markdown input');
    return results;
  }

  // Find markdown tables in the response
  const tableRegex = /\|[^\n]+\|[\s\S]*?(?=\n\n|\n[^|]|$)/g;
  const tables = markdown.match(tableRegex);

  if (!tables) {
    console.log('[Parser] No tables found in response');
    return results;
  }

  for (const table of tables) {
    const lines = table.split('\n').filter((line) => line.trim().startsWith('|'));

    if (lines.length < 3) continue; // Need header, separator, and at least one data row

    // Parse header row
    const headerLine = lines[0];
    const headers = headerLine
      .split('|')
      .map((h) => h.trim().toLowerCase())
      .filter((h) => h.length > 0);

    // Check if this looks like our expected table format
    const isValidTable = headers.some(
      (h) =>
        h.includes('agency') ||
        h.includes('project') ||
        h.includes('city') ||
        h.includes('state') ||
        h.includes('budget') ||
        h.includes('tier')
    );

    if (!isValidTable) continue;

    // Map headers to field names
    const headerToField: (keyof ResearchResult | null)[] = headers.map((h) => {
      // Try exact match first
      if (COLUMN_MAPPINGS[h]) return COLUMN_MAPPINGS[h];

      // Try partial match
      for (const [key, field] of Object.entries(COLUMN_MAPPINGS)) {
        if (h.includes(key) || key.includes(h)) return field;
      }
      return null;
    });

    // Skip separator row (index 1) and parse data rows
    for (let i = 2; i < lines.length; i++) {
      const row = lines[i];
      const cells = row
        .split('|')
        .map((c) => c.trim())
        .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1); // Remove empty first/last from split

      if (cells.length < 3) continue; // Need at least some data

      const result = createEmptyResult();

      // Map cells to fields
      for (let j = 0; j < cells.length && j < headerToField.length; j++) {
        const field = headerToField[j];
        if (field) {
          result[field] = cells[j] || '';
        }
      }

      // Only add if we have at least agency name
      if (result.agencyName && result.agencyName !== '-' && result.agencyName !== 'N/A') {
        results.push(result);
      }
    }
  }

  console.log(`[Parser] Parsed ${results.length} results from markdown`);
  return results;
}

function createEmptyResult(): ResearchResult {
  return {
    agencyName: '',
    agencyDomainName: '',
    city: '',
    state: '',
    projectName: '',
    projectType: '',
    budget: '',
    signalTier: '',
    timelineEvents: '',
    sourceUrls: '',
    firstName: '',
    lastName: '',
    title: '',
    email: '',
    phone: '',
  };
}

export function deduplicateResults(results: ResearchResult[]): ResearchResult[] {
  const seen = new Set<string>();
  const deduplicated: ResearchResult[] = [];

  for (const result of results) {
    // Create a unique key based on agency name, project name, and city
    const key = `${result.agencyName.toLowerCase()}-${result.projectName.toLowerCase()}-${result.city.toLowerCase()}`;

    if (!seen.has(key)) {
      seen.add(key);
      deduplicated.push(result);
    }
  }

  console.log(
    `[Dedup] Deduplicated from ${results.length} to ${deduplicated.length} results`
  );
  return deduplicated;
}
