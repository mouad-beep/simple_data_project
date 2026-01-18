import ExcelJS from 'exceljs';
import { ResearchResult, ResearchInput } from '@/types';

// Column headers matching the exact schema from system prompt:
// | Agency Name | Agency Domain Name | City | State | Project Name | Project Type | Budget | Signal Tier | Timeline Events | Source URLs | First Name | Last Name | Title | Email | Phone |
const COLUMN_HEADERS = [
  { header: 'Agency Name', key: 'agencyName', width: 30 },
  { header: 'Agency Domain Name', key: 'agencyDomainName', width: 30 },
  { header: 'City', key: 'city', width: 18 },
  { header: 'State', key: 'state', width: 10 },
  { header: 'Project Name', key: 'projectName', width: 35 },
  { header: 'Project Type', key: 'projectType', width: 20 },
  { header: 'Budget', key: 'budget', width: 18 },
  { header: 'Signal Tier', key: 'signalTier', width: 12 },
  { header: 'Timeline Events', key: 'timelineEvents', width: 60 },
  { header: 'Source URLs', key: 'sourceUrls', width: 50 },
  { header: 'First Name', key: 'firstName', width: 15 },
  { header: 'Last Name', key: 'lastName', width: 15 },
  { header: 'Title', key: 'title', width: 25 },
  { header: 'Email', key: 'email', width: 30 },
  { header: 'Phone', key: 'phone', width: 18 },
];

export async function generateExcel(
  results: ResearchResult[],
  input: ResearchInput
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Sales Intelligence Deep Research';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Research Results');

  // Set up columns
  worksheet.columns = COLUMN_HEADERS;

  // Style header row
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2563EB' },
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 25;

  // Add data rows
  for (const result of results) {
    const row = worksheet.addRow({
      agencyName: result.agencyName,
      agencyDomainName: result.agencyDomainName,
      city: result.city,
      state: result.state,
      projectName: result.projectName,
      projectType: result.projectType,
      budget: result.budget,
      signalTier: result.signalTier,
      timelineEvents: result.timelineEvents,
      sourceUrls: result.sourceUrls,
      firstName: result.firstName,
      lastName: result.lastName,
      title: result.title,
      email: result.email,
      phone: result.phone,
    });

    // Style alternating rows
    if (row.number % 2 === 0) {
      row.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF3F4F6' },
      };
    }

    // Make email clickable
    if (result.email) {
      const emailCell = row.getCell('email');
      emailCell.value = {
        text: result.email,
        hyperlink: `mailto:${result.email}`,
      };
      emailCell.font = { color: { argb: 'FF2563EB' }, underline: true };
    }

    // Make agency domain clickable (website)
    if (result.agencyDomainName) {
      const domainCell = row.getCell('agencyDomainName');
      const url = result.agencyDomainName.startsWith('http')
        ? result.agencyDomainName
        : `https://${result.agencyDomainName}`;
      domainCell.value = {
        text: result.agencyDomainName,
        hyperlink: url,
      };
      domainCell.font = { color: { argb: 'FF2563EB' }, underline: true };
    }

    // Word wrap for long text fields
    row.getCell('timelineEvents').alignment = { wrapText: true, vertical: 'top' };
    row.getCell('sourceUrls').alignment = { wrapText: true, vertical: 'top' };
    row.getCell('projectName').alignment = { wrapText: true };

    // Set row height for timeline events (they can be multi-line)
    if (result.timelineEvents && result.timelineEvents.includes('\n')) {
      const lineCount = result.timelineEvents.split('\n').length;
      row.height = Math.max(20, lineCount * 15);
    }
  }

  // Add metadata sheet
  const metaSheet = workbook.addWorksheet('Research Info');
  metaSheet.columns = [
    { header: 'Field', key: 'field', width: 20 },
    { header: 'Value', key: 'value', width: 50 },
  ];

  const metaHeaderRow = metaSheet.getRow(1);
  metaHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  metaHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2563EB' },
  };

  metaSheet.addRows([
    { field: 'Company', value: input.company },
    { field: 'Product/Service', value: input.product },
    { field: 'Target Agency Type', value: input.agency },
    { field: 'Target Territory', value: input.territory },
    { field: 'Generated At', value: new Date().toISOString() },
    { field: 'Total Results', value: results.length },
    { field: 'Recency Filter', value: '≤90 days' },
  ]);

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
