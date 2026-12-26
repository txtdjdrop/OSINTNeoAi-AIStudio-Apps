export interface GraphNode {
  id: string;
  name: string;
  type: 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'TECHNOLOGY' | 'PROPERTY' | 'ADDRESS' | 'FINANCIAL';
  description?: string;
  properties?: Record<string, any>;
  riskLevel?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO';
  location?: { lat: number; lng: number };
}

export interface GraphEdge {
  source: string;
  target: string;
  label: string;
  type?: string;
  amount?: string;
}

export const NETWORK_NODES: GraphNode[] = [
  {
    id: 'ironman',
    name: 'Anthony DiMarcello (Ironman)',
    type: 'PERSON',
    riskLevel: 'INFO',
    description: 'Federal Witness & Relator (31 U.S.C. § 3730). Former environmental analyst who uncovered HBNC soil contamination and PPP anomalies.',
    properties: { role: 'Whistleblower / Relator', status: 'Active Federal Protection' }
  },
  {
    id: 'hbnc',
    name: 'Huntington Beach Navigation Center (HBNC)',
    type: 'LOCATION',
    riskLevel: 'CRITICAL',
    description: '17642 Beach Blvd, Huntington Beach. Major site of soil contamination (Hexavalent Chromium at 49x EPA limit) built without CEQA review.',
    location: { lat: 33.7022, lng: -118.0022 },
    properties: { address: '17642 Beach Blvd', hazard: 'Hexavalent Chromium (49x Limit)', status: 'Active Site' }
  },
  {
    id: 'mercy_house',
    name: 'Mercy House Living Centers',
    type: 'ORGANIZATION',
    riskLevel: 'HIGH',
    description: 'Regional shelter operator contracted by Huntington Beach. Subject of audit investigations regarding PPP funds and procurement contracts.',
    properties: { role: 'Shelter Operator Vendor', ppp_status: 'Cross-Referenced' }
  },
  {
    id: 'huntington_beach',
    name: 'City of Huntington Beach',
    type: 'ORGANIZATION',
    riskLevel: 'HIGH',
    description: 'Municipal government entity under audit for unpermitted CEQA bypasses and vendor contract oversight failures.',
    location: { lat: 33.6595, lng: -117.9988 },
    properties: { jurisdiction: 'Orange County, CA', audit_status: 'Under Investigation' }
  },
  {
    id: 'stewart_industries',
    name: 'Stewart Industries LLC',
    type: 'ORGANIZATION',
    riskLevel: 'CRITICAL',
    description: 'Primary corporate node in loan origination cluster. Registered at 1077 Pacific Coast Hwy #247, Seal Beach.',
    properties: { ppp_amount: '$150,000+', address: '1077 Pacific Coast Hwy #247' }
  },
  {
    id: 'fountain_valley_hub',
    name: '11770 Warner Ave Registration Hub',
    type: 'ADDRESS',
    riskLevel: 'HIGH',
    description: 'Fountain Valley virtual suite hub with over 84 registered shell LLCs capturing $12.4M in PPP loans.',
    location: { lat: 33.7081, lng: -117.9431 },
    properties: { city: 'Fountain Valley', cluster_count: '84 LLCs', total_ppp: '$12,400,000' }
  },
  {
    id: 'newport_beach_hub',
    name: '220 Newport Center Dr Registration Hub',
    type: 'ADDRESS',
    riskLevel: 'HIGH',
    description: 'Newport Beach corporate drop hub with 112 registered corporate entities sharing statutory agent profiles.',
    location: { lat: 33.6189, lng: -117.8765 },
    properties: { city: 'Newport Beach', cluster_count: '112 LLCs' }
  },
  {
    id: 'cal_ich',
    name: 'Cal ICH (CA Interagency Council on Homelessness)',
    type: 'ORGANIZATION',
    riskLevel: 'CRITICAL',
    description: 'State governing council identified in state audit for failing to track $24 Billion in homelessness disbursements.',
    properties: { budget: '$24,000,000,000', audit_issue: 'Missing Ledger Outcomes' }
  },
  {
    id: 'hbpd',
    name: 'Huntington Beach Police Department',
    type: 'ORGANIZATION',
    riskLevel: 'HIGH',
    description: 'Municipal police agency. Cyber port scan revealed 41 WAN-exposed ports and 147 credential breach exposures.',
    properties: { domain: 'hbpd.org', open_ports: 41, compromised_creds: 147 }
  },
  {
    id: 'tijuana_safehouse',
    name: 'Tijuana Safe House Location',
    type: 'LOCATION',
    riskLevel: 'MEDIUM',
    description: 'Secure secondary location recorded in whistleblower protection logs.',
    location: { lat: 32.5149, lng: -117.0382 },
    properties: { status: 'Monitored Sanctuary' }
  },
  {
    id: 'banc_of_california',
    name: 'Banc of California',
    type: 'FINANCIAL',
    riskLevel: 'HIGH',
    description: 'Primary originating financial institution for 68% of identified cluster PPP loan approvals.',
    properties: { role: 'PPP Lender Node', loan_volume: '$45,000,000+' }
  },
  {
    id: 'century_housing',
    name: 'Century Housing Corporation',
    type: 'FINANCIAL',
    riskLevel: 'MEDIUM',
    description: 'Affordable housing lender linked to cross-referenced borrower mortgages in Orange and LA counties.',
    properties: { role: 'Secondary Lender' }
  }
];

export const NETWORK_EDGES: GraphEdge[] = [
  { source: 'ironman', target: 'hbnc', label: 'Investigated Hazard', type: 'WHISTLEBLOWER' },
  { source: 'ironman', target: 'tijuana_safehouse', label: 'Relocated To', type: 'LOCATION' },
  { source: 'hbnc', target: 'mercy_house', label: 'Contracted Operator', type: 'VENDOR' },
  { source: 'hbnc', target: 'huntington_beach', label: 'City Facility', type: 'JURISDICTION' },
  { source: 'huntington_beach', target: 'mercy_house', label: 'Awarded Sole-Source Contract', type: 'FINANCIAL' },
  { source: 'cal_ich', target: 'huntington_beach', label: 'Disbursed $24B Grant Funds', type: 'GRANT' },
  { source: 'stewart_industries', target: 'banc_of_california', label: 'Received PPP Loan', type: 'PPP_LOAN', amount: '$150,000+' },
  { source: 'stewart_industries', target: 'fountain_valley_hub', label: 'Registered Suite', type: 'ADDRESS' },
  { source: 'mercy_house', target: 'newport_beach_hub', label: 'Shared Statutory Agent', type: 'CORPORATE' },
  { source: 'huntington_beach', target: 'hbpd', label: 'Municipal Department', type: 'GOVERNMENT' },
  { source: 'banc_of_california', target: 'century_housing', label: 'Mortgage Co-Lender', type: 'FINANCIAL' }
];
