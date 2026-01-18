import { ResearchInput } from '@/types';

export function buildResearchPrompt(input: ResearchInput): string {
  return `(Recency + Stage-Based Timeline Depth + Spreadsheet-Enforced Output)

Context Input (from sales ticket)

Company Name: ${input.company}
Product/Service Focus: ${input.product}
Target Agency Type: ${input.agency}
Target Territory: ${input.territory}

### Step 1 – Scope Lock (STRICT)

This research is ONLY about:

Product/Service: ${input.product}

Target Buyer Market: ${input.agency}

Do not include other product lines, markets, or adjacent services even if they appear on the company's website.
Stay strictly inside this scope.

### Step 2 – Establish Context (Brief)

Summarize concisely:

What the company provides within this product/market focus

Typical public-sector project types and scale for this product

Likely decision-maker roles (e.g., city engineer, public works director, facilities manager, parks director)

Which public records typically reveal early-stage intent (CIP, budgets, master plans, bond discussions, council minutes, feasibility studies, etc.)

### Step 3 – Define Early-Stage Signals

Tier A – Preferred (true first mention)

Council / board / staff discussions showing intent to explore

Not adopted into any plan or budget

Language such as: "explore," "consider," "evaluate," "study," "feasibility," "concept," "needs assessment"

Timeline requirement: ≥ 1 documented event

Tier B – Acceptable (early but more concrete)

Mentioned in CIP, master plan, or budget as:

Unfunded placeholder OR

≥12 months from anticipated procurement

No vendors named, no procurement activity

Timeline requirement: ≥ 3 documented events (≤90 days)

Tier C – Fallback only (still pre-procurement)

Funded line item, but:

≥12 months from procurement

No RFP, RFQ, or vendor engagement

Timeline requirement: ≥ 3 documented events (≤90 days)

### Step 4 – Absolute Disqualifications (NON-NEGOTIABLE)

Exclude any project that has:

Any RFP, RFQ, ITB, tender, or solicitation (open, closed, or awarded)

Any named vendor, supplier, contractor, or manufacturer in the same category

Bid tabulation, vendor evaluation, or contract negotiation activity

Purely aspirational "wish list" items not acknowledged by staff or board

⚠️ Allowed:
Non-competing external consultants (planner, engineer, architect) do not disqualify a project.

### Step 5 – Recency Filter (STRICT)

Only include events ≤ 90 days old

Prioritize by freshness:

0–30 days (highest priority)

31–60 days

61–90 days

Exclude anything older than 90 days

If procurement activity exists → exclude regardless of date

### Step 6 – Research Rules (Sources)

Use only primary public records:

City council / board agendas and minutes

Adopted budgets

Capital Improvement Plans (CIP)

Master or facility plans

Bond proposals or ballot language

Official agency press releases

Feasibility studies

Never use:

Third-party bid aggregators

Vendor or competitor press releases

News articles or journalist summaries

Any document showing vendor engagement

### Step 7 – Output Schema (STRICT, SPREADSHEET-READY)

Return results in table format only using the columns below.

| Agency Name | Agency Domain Name | City | State | Project Name | Project Type | Budget | Signal Tier | Timeline Events | Source URLs | First Name | Last Name | Title | Email | Phone |

Timeline Events – REQUIRED FORMAT (NON-NEGOTIABLE)

2–4 events only (no more, no fewer)

All events must fit into ONE spreadsheet cell

Events listed most recent first

Each event on its own line

The date must be a clickable hyperlink

Use only official public-sector source URLs

Exact formatting pattern (copy exactly):
YYYY-MM-DD: Short factual event description (≤25 words).

Where:

YYYY-MM-DD is hyperlinked directly to the source document

The description states what happened, not interpretation

Correct example:
2025-04-01: City Administrator reported CCCFF grant was not awarded; pavilion and restroom projects may proceed separately.
2025-12-02: City Council authorized application to CCCFF for City Park improvements requiring a 50% match.
2024-09-11: Community Needs Assessment results published; park improvements explicitly include picnic shelters.

Source URLs Column

Include all URLs referenced in the timeline

One URL per line

URLs must correspond 1:1 with timeline events

Only primary source documents

Timeline Enforcement Rules

Tier A → 1–2 events acceptable

Tier B or C → minimum 3 events required

If the timeline cannot meet formatting, depth, or sourcing rules → EXCLUDE THE PROJECT

### Step 8 – Result Limit

Return up to 5 projects

If fewer qualify, return 3–4

State clearly:

"Only X results found that met the recency, stage, and timeline-depth criteria. Unable to identify a full 5."

Final Guardrail (Critical)

If a project cannot be presented with:

Hyperlinked dates

2–4 timeline events

Primary-source documentation

Exact formatting

Return instead:

"EXCLUDED – TIMELINE FORMAT OR SOURCE FAILURE."`;
}
