export interface DatasetItem {
  id: string;
  title: string;
  description: string;
  rowCount: number;
  columns: string[];
  sampleData: Record<string, any>[];
}

export const CLEARINGHOUSE_DATASETS: DatasetItem[] = [
  {
    id: 'audit-numbers-july24',
    title: 'Audit Numbers (V2 Scan - July 2026)',
    description: 'Primary audit metrics, financial disbursements, and discrepancy calculations across municipal procurement contracts.',
    rowCount: 24,
    columns: ['Entity Name', 'Contract Reference', 'Disbursed Amount', 'Audit Status', 'Discrepancy Category', 'Date Flagged'],
    sampleData: [
      { 'Entity Name': 'Mercy House Living Centers', 'Contract Reference': 'HB-2024-SHELT-01', 'Disbursed Amount': '$4,850,000', 'Audit Status': 'UNVERIFIED LEDGER', 'Discrepancy Category': 'No Outcome Tracking', 'Date Flagged': '2026-07-20' },
      { 'Entity Name': 'Stewart Industries LLC', 'Contract Reference': 'CARES-SBA-9941', 'Disbursed Amount': '$150,000', 'Audit Status': 'ZERO EMPLOYEE MATCH', 'Discrepancy Category': 'PPP Loan Fraud', 'Date Flagged': '2026-07-22' },
      { 'Entity Name': 'City of Huntington Beach (HBNC)', 'Contract Reference': 'HBNC-17642-CONST', 'Disbursed Amount': '$11,200,000', 'Audit Status': 'UNPERMITTED CEQA', 'Discrepancy Category': 'Environmental Toxic Hazard', 'Date Flagged': '2026-07-24' },
      { 'Entity Name': 'Cal ICH Statewide Grant', 'Contract Reference': 'CAL-ICH-2025-24B', 'Disbursed Amount': '$24,000,000,000', 'Audit Status': 'STATE AUDIT FAILURE', 'Discrepancy Category': 'Oversight System Deficit', 'Date Flagged': '2026-06-18' },
      { 'Entity Name': 'CM Cleaning Solutions', 'Contract Reference': 'PPP-SBA-77102', 'Disbursed Amount': '$208,333', 'Audit Status': 'INTERLOCKING OFFICERS', 'Discrepancy Category': 'Shell LLC Cluster', 'Date Flagged': '2026-07-15' },
      { 'Entity Name': 'L2T Media Group', 'Contract Reference': 'PPP-SBA-33109', 'Disbursed Amount': '$341,000', 'Audit Status': 'DUPLICATE TAX EIN', 'Discrepancy Category': 'Lender Self-Dealing', 'Date Flagged': '2026-07-12' }
    ]
  },
  {
    id: 'regional-llc-summary',
    title: 'Regional LLC Network Breakdown (Orange County Hubs)',
    description: 'Registration cross-reference of corporate entities sharing registered agent drop suites in Fountain Valley, Newport Beach, and Seal Beach.',
    rowCount: 112,
    columns: ['LLC Entity Name', 'Registration Suite', 'City', 'Registered Agent', 'PPP Forgiveness Status', 'Linked Entities'],
    sampleData: [
      { 'LLC Entity Name': '15 Swift LLC', 'Registration Suite': '11770 Warner Ave Suite 201', 'City': 'Fountain Valley', 'Registered Agent': 'A. Verma, MD', 'PPP Forgiveness Status': 'Forgiven ($150k)', 'Linked Entities': 'Formosa Group, West Hollywood LLC' },
      { 'LLC Entity Name': 'Pacific Coast Venture LLC', 'Registration Suite': '220 Newport Center Dr #113', 'City': 'Newport Beach', 'Registered Agent': 'M. Yamada', 'PPP Forgiveness Status': 'Forgiven ($208k)', 'Linked Entities': 'Beach Blvd Group' },
      { 'LLC Entity Name': 'Harbor Clean Tech LLC', 'Registration Suite': '7561 Center Ave Suite 400', 'City': 'Huntington Beach', 'Registered Agent': 'R. Stewart', 'PPP Forgiveness Status': 'Under Review', 'Linked Entities': 'Stewart Industries' },
      { 'LLC Entity Name': 'Coastal Housing Partners', 'Registration Suite': '11770 Warner Ave Suite 205', 'City': 'Fountain Valley', 'Registered Agent': 'Mercy House Agent', 'PPP Forgiveness Status': 'Forgiven ($450k)', 'Linked Entities': 'CHDO Real Estate' }
    ]
  },
  {
    id: 'ppp-target-addresses',
    title: 'PPP Target Address Verification Matrix',
    description: 'Geocoded verification matrix comparing commercial property addresses against physical site inspection photos and zoning databases.',
    rowCount: 43,
    columns: ['Target Address', 'City / Zip', 'Zoning Type', 'Site Inspection Finding', 'Total PPP Captured', 'Risk Rating'],
    sampleData: [
      { 'Target Address': '17642 Beach Blvd', 'City / Zip': 'Huntington Beach 92647', 'Zoning Type': 'Commercial / Industrial', 'Site Inspection Finding': 'Exposed soil plume / Active shelter', 'Total PPP Captured': '$4,850,000', 'Risk Rating': 'CRITICAL' },
      { 'Target Address': '1077 Pacific Coast Hwy #247', 'City / Zip': 'Seal Beach 90740', 'Zoning Type': 'Postal Drop / UPS Store', 'Site Inspection Finding': 'Commercial Mailbox Only (No staff)', 'Total PPP Captured': '$150,000', 'Risk Rating': 'HIGH' },
      { 'Target Address': '3311 Bounty Cir', 'City / Zip': 'Huntington Beach 92649', 'Zoning Type': 'Residential Single-Family', 'Site Inspection Finding': 'Residential premises (Shell registration)', 'Total PPP Captured': '$341,000', 'Risk Rating': 'HIGH' },
      { 'Target Address': '88 Fair Dr', 'City / Zip': 'Costa Mesa 92626', 'Zoning Type': 'Fairgrounds / Civic', 'Site Inspection Finding': 'Multi-entity shell drop', 'Total PPP Captured': '$1,200,000', 'Risk Rating': 'HIGH' }
    ]
  },
  {
    id: 'system-alerts-flagged',
    title: 'Flagged System Alerts & High-Risk Anomalies',
    description: 'Automated intelligence alerts triggered by BigQuery ingestion pipelines and environmental soil sensor feeds.',
    rowCount: 8,
    columns: ['Alert ID', 'Category', 'Severity', 'Target Asset', 'Alert Description', 'Timestamp'],
    sampleData: [
      { 'Alert ID': 'ALT-2026-001', 'Category': 'Environmental', 'Severity': 'CRITICAL', 'Target Asset': 'HBNC (17642 Beach Blvd)', 'Alert Description': 'Hexavalent Chromium detected at 49x EPA threshold limit in shallow soil core.', 'Timestamp': '2026-07-24 14:22:00' },
      { 'Alert ID': 'ALT-2026-002', 'Category': 'Cybersecurity', 'Severity': 'HIGH', 'Target Asset': 'hbpd.org Domain', 'Alert Description': '41 WAN open ports detected; MS-SQL 1433 and RDP 3389 exposed externally.', 'Timestamp': '2026-07-22 09:15:00' },
      { 'Alert ID': 'ALT-2026-003', 'Category': 'Financial Flow', 'Severity': 'CRITICAL', 'Target Asset': 'Cal ICH Disbursements', 'Alert Description': '$24 Billion homelessness fund tracking failure identified in state audit log.', 'Timestamp': '2026-06-18 11:40:00' }
    ]
  }
];
