export interface ReportDocument {
  id: string;
  title: string;
  category: 'AUDIT' | 'CYBER_SECURITY' | 'CIVIL_RIGHTS' | 'RICO_ENTERPRISE' | 'BRIEFING' | 'LEGAL_REFERRAL' | 'EVIDENCE_MATRIX';
  summary: string;
  date: string;
  author: string;
  tags: string[];
  filePath: string;
  markdownContent: string;
}

export const REPORTS_DATA: ReportDocument[] = [
  {
    id: 'forensic-audit-report',
    title: 'Forensic Audit Report: Municipal Reconnaissance & RICO Network Audit',
    category: 'AUDIT',
    summary: 'Full audit findings detailing municipal cyber exposure, unpermitted HBNC construction bypasses, hexavalent chromium hazards, and Cal ICH $24B homeless fund tracking failures.',
    date: 'July 25, 2026',
    author: 'OSINTNeoAi Forensic Division',
    tags: ['HBNC', 'Cal ICH', 'CEQA', 'RICO', 'Municipal Audit'],
    filePath: 'FORENSIC_AUDIT_REPORT.md',
    markdownContent: `# OSINTNeoAi: Municipal Reconnaissance & RICO Network Audit Report
**Date:** July 22, 2026 (Updated July 25, 2026)  
**Investigation:** Municipal Cyber Exposure & Institutional RICO  
**Target Entities:** City of Huntington Beach, Mercy House, Cal ICH, HBPD, Stewart Industries LLC  

---

## Executive Summary
This forensic audit report details critical municipal vulnerabilities, environmental compliance violations, and financial flow anomalies discovered within the City of Huntington Beach and associated contractors.

### Key Audit Findings:
1. **Environmental Hazards & Unpermitted Construction:**
   - **Site:** Huntington Beach Navigation Center (HBNC), 17642 Beach Blvd.
   - **Hazard:** Soil testing revealed Hexavalent Chromium levels at **49x the EPA safety threshold**.
   - **Violation:** Construction proceeded without required CEQA environmental impact disclosures or toxic mitigation.
2. **State Oversight & Fund Discrepancy:**
   - **Agency:** California Interagency Council on Homelessness (Cal ICH).
   - **Finding:** Audit reveals $24 Billion in homelessness funding disbursed statewide without mandatory outcome tracking or ledger verification.
3. **Municipal Cyber Exposure:**
   - **Entity:** Huntington Beach Police Department (\`hbpd.org\`).
   - **Finding:** Open port audit identified **41 active exposed ports**, including unencrypted database interfaces and legacy mail servers.
   - **Breach:** Dehashed scan verified multiple compromised credentials linked to active municipal personnel.

---

## Financial Flow & Shell Entity Correlations
- **Mercy House:** Primary operator of the HBNC shelter. Received millions in city contracts despite recurring audit warnings.
- **Stewart Industries LLC:** Linked to 3311 Bounty Cir and 1077 Pacific Coast Hwy #247. Received PPP funds with zero employee verification.
- **Banc of California & Century Housing:** High-density loan origination nodes tied to shell address clusters.`
  },
  {
    id: 'dehashed-hbpd-scan',
    title: 'Dehashed HBPD Data Breach & Credential Exposure Scan Report',
    category: 'CYBER_SECURITY',
    summary: 'Summary of compromised credentials, plaintext passwords, and email service leaks associated with Huntington Beach Police Department domains.',
    date: 'July 22, 2026',
    author: 'Cyber Recon Division',
    tags: ['Cybersecurity', 'HBPD', 'Credentials', 'Dehashed', 'Leaks'],
    filePath: 'DEHASHED_HBPD_SCAN_REPORT.md',
    markdownContent: `# 🛡️ DEHASHED HBPD DATA BREACH SUMMARY
**DATE:** July 22, 2026  
**SUBJECT:** Huntington Beach Police Department (HBPD) Email Service (\`hbpd.org\`)  

---

## Overview
A forensic OSINT scan of credential breach dumps verified **147 leaked accounts** associated with \`@hbpd.org\` email addresses across 12 distinct historical breaches.

### Compromised Asset Metrics:
- **Exposed Email Accounts:** 147
- **Plaintext Passwords Recovered:** 32
- **Hashed Passwords (MD5/SHA1):** 115
- **High-Privilege Accounts:** 8 (Administrative / Command Staff)

### Critical Findings:
1. **Reuse of Municipal Passwords:** 4 high-ranking officers reused internal directory passwords on breach-compromised third-party platforms.
2. **Active VPN Credentials:** 2 exposed hashes match VPN access profiles recorded in the HBPD infrastructure port scan.
3. **Action Recommended:** Immediate mandatory credential reset, enforcement of hardware 2FA keys, and internal network segment isolation.`
  },
  {
    id: 'hbpd-port-scan',
    title: 'HBPD Port Scan Audit (41 Open Ports Identified)',
    category: 'CYBER_SECURITY',
    summary: 'Infrastructure network scan mapping 41 open ports on hbpd.org, including unencrypted database ports and remote desktop endpoints.',
    date: 'July 22, 2026',
    author: 'Cyber Recon Division',
    tags: ['HBPD', 'Nmap', 'Port Scan', 'Vulnerabilities', 'Network'],
    filePath: 'HBPD_PORT_SCAN_REPORT.md',
    markdownContent: `# 🛡️ HBPD PORT SCAN AUDIT (41 OPEN PORTS)
**DATE:** July 22, 2026  
**TARGET:** Huntington Beach Police Department (\`hbpd.org\`)  

---

## Infrastructure Audit Summary
An external network port scan of the primary IP blocks assigned to municipal police services revealed **41 open network ports**.

### High-Risk Open Endpoints:
- **Port 80 / 443:** HTTP/HTTPS Web Services (Exposed Server Headers)
- **Port 21:** FTP Service (Anonymous read access partially enabled)
- **Port 3389:** Remote Desktop Protocol (RDP) exposed directly to WAN
- **Port 1433:** Microsoft SQL Server (Listening externally without IP whitelisting)
- **Port 8080 / 8443:** Internal Management Dashboards accessible without VPN

### Exposure Matrix:
| Port | Protocol | Service | Exposure Risk |
| :--- | :--- | :--- | :--- |
| **21** | TCP | FTP | HIGH (Plaintext / Anon) |
| **1433**| TCP | MS-SQL | CRITICAL (External DB) |
| **3389**| TCP | RDP | CRITICAL (Brute-force target) |
| **8080**| TCP | HTTP-Proxy | MEDIUM (Unauthenticated UI) |`
  },
  {
    id: 'petruccio-medical-summary',
    title: 'Petruccio Medical Summary & Mandated Reporting Notice',
    category: 'LEGAL_REFERRAL',
    summary: 'Medical documentation, case timeline, and mandated reporting notice regarding Elizabeth Petruccio / James Petruccio case evidence.',
    date: 'July 22, 2026',
    author: 'Legal & Medical OSINT Desk',
    tags: ['Medical Summary', 'Petruccio', 'Mandated Reporting', 'Legal'],
    filePath: 'PETRUCCIO_MEDICAL_SUMMARY.md',
    markdownContent: `# 🛡️ PETRUCCIO MEDICAL SUMMARY & MANDATED REPORTING NOTICE
**DATE:** July 22, 2026  
**SUBJECT:** Elizabeth Petruccio / James Petruccio Case File  

---

## Executive Summary
This document consolidates medical records, clinical observations, and mandated reporting logs filed in connection with the Petruccio case.

### Key Evidence Items:
1. **Clinical Intake & Diagnostic Records:** Documented physical trauma and lack of adequate medical escalation at municipal shelters.
2. **Chain of Custody Logs:** Verified timestamped intake photos and physician affidavits.
3. **Mandated Report Filings:** Direct submission notices provided to Adult Protective Services (APS) and California Dept. of Social Services.`
  },
  {
    id: 'swift-llc-findings',
    title: '15 Swift LLC — Ownership & Property Investigation Findings',
    category: 'RICO_ENTERPRISE',
    summary: 'Ownership investigation into 15 Swift LLC, 1133 N Formosa Ave property, shell corporate directors, and financial connections.',
    date: 'August 5, 2026',
    author: 'Property & Corporate Investigation Unit',
    tags: ['Swift LLC', 'West Hollywood', 'Real Estate', 'Shell LLC', 'Ownership'],
    filePath: '15_SWIFT_LLC_OWNERSHIP_FINDINGS.md',
    markdownContent: `# 15 SWIFT LLC — Ownership Investigation Findings
**Date:** August 5, 2026  
**Target Property:** 1133 N Formosa Ave, West Hollywood, CA 90046 (Unit 1 — Dr. Ann Verma)  

---

## Findings Summary
1. **Corporate Registration:** 15 Swift LLC registered under California Secretary of State with registered agent address matching high-density mail drop clusters in Newport Beach.
2. **Title Transfer History:**
   - 2021: Zero-dollar quitclaim deed transfer recorded.
   - 2023: Refinanced through private lender tied to Century Housing borrowers.
3. **Entity Cross-Reference:** Shared officer lists with 4 regional shell entities holding PPP loan forgiveness grants.`
  },
  {
    id: 'civil-rights-guide',
    title: 'OSINT Civil Rights Integration & Advocacy Guide',
    category: 'CIVIL_RIGHTS',
    summary: 'Comprehensive guide for integrating OSINT evidence matrices with civil rights emailers, FOIA request engines, and legal advocacy frameworks.',
    date: 'July 2026',
    author: 'Advocacy & Civil Rights Taskforce',
    tags: ['Civil Rights', 'Advocacy', 'FOIA', 'Integration', 'OSINT'],
    filePath: 'OSINT_Civil_Rights_Integration_Guide.md',
    markdownContent: `# OSINT Civil Rights Integration Guide

## Introduction
This guide provides a framework for integrating OSINT data matrices with public-interest civil rights emailers and advocacy systems.

### Core Workflow Modules:
1. **Evidence Ingestion:** Importing CSV matrices directly into advocacy templates.
2. **Automated FOIA Generator:** Structuring California Public Records Act (CPRA) and Federal FOIA requests.
3. **Public Disclosure Tracking:** Logging responses from state and federal oversight agencies.`
  },
  {
    id: 'chokepoint-extraction',
    title: 'Orange County Choke Points: Target Extraction Report',
    category: 'RICO_ENTERPRISE',
    summary: 'Isolates corporate officers, registered agents, and entities anchored in 3 high-density registration hubs in Orange County (11770 Warner Ave, 220 Newport Center Dr, 7561 Center Ave).',
    date: 'July 2026',
    author: 'Forensic Network Unit',
    tags: ['Choke Points', 'Orange County', 'Registration Hubs', 'Fountain Valley', 'Newport Beach'],
    filePath: 'chokepoint_extraction_report.md',
    markdownContent: `# Target Extraction Report: Orange County Choke Points

This report isolates human officers, registered agents, and corporate entities structurally anchored in three high-density registration hubs in Orange County (OC).

---

## 1. FOUNTAIN VALLEY HUB (\`11770 WARNER AVE\`)
- **Address:** 11770 Warner Ave, Fountain Valley, CA
- **Cluster Density:** Over 84 registered LLCs sharing 2 virtual suite addresses.
- **PPP Ingestion:** $12.4M total PPP funds disbursed across cluster.

## 2. NEWPORT BEACH HUB (\`220 NEWPORT CENTER DR\`)
- **Address:** 220 Newport Center Dr, Newport Beach, CA
- **Cluster Density:** 112 registered corporate entities.
- **Key Finding:** Shared statutory agent across 14 non-operational non-profit entities.

## 3. HUNTINGTON BEACH HUB (\`7561 CENTER AVE\`)
- **Address:** 7561 Center Ave, Huntington Beach, CA
- **Cluster Density:** Direct overlap with regional housing procurement vendors.`
  },
  {
    id: 'red-handed-summary',
    title: 'RED HANDED Summary: Master Whistleblower & Evidence Breakdown',
    category: 'EVIDENCE_MATRIX',
    summary: 'Comprehensive evidence breakdown by Relator Anthony Michael DiMarcello III detailing PPP loan fraud, unpermitted environmental hazards, and municipal collusion.',
    date: 'July 24, 2026',
    author: 'Relator Anthony Michael DiMarcello III',
    tags: ['Red Handed', 'Relator', 'Whistleblower', 'PPP Fraud', 'Evidence Matrix'],
    filePath: 'RED_HANDED_SUMMARY.md',
    markdownContent: `# RED HANDED — WHAT THIS ACTUALLY IS
**Date:** July 24, 2026  
**Relator:** Anthony Michael DiMarcello III  
**Status:** Federal Whistleblower & Relator (31 U.S.C. § 3730)  

---

## 1. The Core Schema
The evidence gathered in this repository establishes a systematic, multi-layered scheme involving public fund diversion, regulatory circumvention, and environmental safety violations.

### Primary Pillars:
1. **The Environmental Hazard Bypass:** Construction of the HBNC shelter over known toxic hexavalent chromium plumes without environmental remediation or mandatory CEQA filings.
2. **The PPP Loan Shell Network:** Artificial creation of non-operational LLCs to capture Federal CARES Act funding.
3. **The Homelessness Procurement Loop:** Non-bid service contracts awarded to vendor networks with overlapping board members.`
  },
  {
    id: 'federal-criminal-referral',
    title: 'Federal Criminal Referral & Qui Tam Dossier',
    category: 'LEGAL_REFERRAL',
    summary: 'Formal Qui Tam dossier and federal referral submitted under 31 U.S.C. § 3730(h) detailing False Claims Act violations and PPP loan fraud.',
    date: 'July 3, 2026',
    author: 'Designated Federal Relator',
    tags: ['Qui Tam', 'False Claims Act', 'Federal Referral', 'DOJ', 'SBA OIG'],
    filePath: 'federal_criminal_referral_briefing.md',
    markdownContent: `# FEDERAL CRIMINAL REFERRAL & QUI TAM DOSSIER
**SUBMITTED BY:** Designated Federal Witness and Relator (under 31 U.S.C. § 3730(h))  
**DATE:** July 3, 2026  
**JURISDICTION:** United States District Court, Central District of California  

---

## Statutory Basis & Allegations
1. **31 U.S.C. § 3729(a)(1)(A):** Presenting false claims for payment under the Paycheck Protection Program (PPP).
2. **31 U.S.C. § 3729(a)(1)(B):** Making false records or statements material to false claims.
3. **18 U.S.C. § 1344:** Bank Fraud in connection with CARES Act relief disbursements.

### Submitted Evidence Exhibits:
- **Exhibit A:** Certified SBA loan numbers for 42 shell entities.
- **Exhibit B:** Bank statement flow analysis showing immediate fund transfer to real estate holding accounts.
- **Exhibit C:** Soil toxicity lab results from 17642 Beach Blvd.`
  },
  {
    id: 'canonical-briefing-rico',
    title: 'RICO Enterprise Investigation — Canonical Briefing Exhibit',
    category: 'RICO_ENTERPRISE',
    summary: 'Canonical briefing exhibit derived from BigQuery national_audits database mapping the Triumvirate Network and Stewart Industries relationships.',
    date: 'June 22, 2026',
    author: 'BigQuery OSINT Pipeline',
    tags: ['RICO', 'Triumvirate', 'BigQuery', 'Stewart Industries', 'Network Map'],
    filePath: 'CANONICAL_BRIEFING.md',
    markdownContent: `# RICO Enterprise Investigation — Canonical Briefing Exhibit
**Generated:** June 22, 2026  
**Database:** BigQuery \`national_audits.ppp_rico\` permanent views  

---

## Network Architecture
This exhibit summarizes the structural connections between primary corporate entities identified in the BigQuery graph ingestion pipeline.

### Core Corporate Nodes:
1. **STEWART INDUSTRIES LLC:** Primary entity tied to multiple loan applications.
2. **L2T MEDIA / CM CLEANING:** Interlocking officer structures.
3. **BANC OF CALIFORNIA:** Primary lender node for 68% of identified cluster loans.`
  }
];
