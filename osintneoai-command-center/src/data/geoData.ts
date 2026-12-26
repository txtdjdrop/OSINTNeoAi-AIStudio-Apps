export interface MapLocation {
  id: string;
  name: string;
  category: 'HAZARD_SITE' | 'REGISTRATION_HUB' | 'SURVEILLANCE' | 'PPP_TARGET' | 'MUNICIPAL';
  lat: number;
  lng: number;
  address: string;
  description: string;
  riskScore: number;
  details?: Record<string, any>;
}

export const MAP_LOCATIONS: MapLocation[] = [
  {
    id: 'hbnc-site',
    name: 'Huntington Beach Navigation Center (HBNC)',
    category: 'HAZARD_SITE',
    lat: 33.7022,
    lng: -118.0022,
    address: '17642 Beach Blvd, Huntington Beach, CA',
    description: '49x EPA threshold Hexavalent Chromium soil plume. Unpermitted construction site bypassed CEQA public notification.',
    riskScore: 98,
    details: {
      contaminant: 'Hexavalent Chromium & VOCs',
      epa_limit_ratio: '4900%',
      permit_status: 'Unpermitted CEQA Bypass',
      facility_type: 'Municipal Shelter'
    }
  },
  {
    id: 'fountain-valley-hub',
    name: 'Fountain Valley High-Density Hub',
    category: 'REGISTRATION_HUB',
    lat: 33.7081,
    lng: -117.9431,
    address: '11770 Warner Ave, Fountain Valley, CA',
    description: 'High-density corporate registration hub anchoring 84 shell LLCs capturing $12.4M in PPP CARES Act funds.',
    riskScore: 89,
    details: {
      registered_llcs: 84,
      total_ppp_captured: '$12,400,000',
      hub_type: 'Virtual Suite Drop'
    }
  },
  {
    id: 'newport-center-hub',
    name: 'Newport Beach Corporate Drop',
    category: 'REGISTRATION_HUB',
    lat: 33.6189,
    lng: -117.8765,
    address: '220 Newport Center Dr, Newport Beach, CA',
    description: 'Corporate drop hub with 112 registered corporate entities sharing statutory agent profiles across non-operational nonprofits.',
    riskScore: 85,
    details: {
      entities_count: 112,
      agent_overlap: 'High'
    }
  },
  {
    id: 'tijuana-safehouse',
    name: 'Tijuana Relator Sanctuary Location',
    category: 'SURVEILLANCE',
    lat: 32.5149,
    lng: -117.0382,
    address: 'Tijuana Border Zone, BC, Mexico',
    description: 'Whistleblower sanctuary location under active surveillance and federal protection logging.',
    riskScore: 65,
    details: {
      witness_status: 'Protected Relator',
      log_reference: 'WB-2026-001-CA'
    }
  },
  {
    id: 'seal-beach-stewart',
    name: 'Stewart Industries Corporate Mailbox',
    category: 'PPP_TARGET',
    lat: 33.7414,
    lng: -118.1048,
    address: '1077 Pacific Coast Hwy #247, Seal Beach, CA',
    description: 'Primary mailbox cluster node for Stewart Industries LLC loan origination.',
    riskScore: 92,
    details: {
      ppp_loan_val: '$150,000+',
      lender: 'Banc of California'
    }
  },
  {
    id: 'center-ave-hub',
    name: '7561 Center Ave Cluster Hub',
    category: 'REGISTRATION_HUB',
    lat: 33.7348,
    lng: -117.9942,
    address: '7561 Center Ave, Huntington Beach, CA',
    description: 'Huntington Beach cluster address tied to housing procurement vendor contracts.',
    riskScore: 82,
    details: {
      vendor_type: 'Housing Procurement'
    }
  },
  {
    id: 'hb-city-hall',
    name: 'Huntington Beach Civic Center',
    category: 'MUNICIPAL',
    lat: 33.6595,
    lng: -117.9988,
    address: '2000 Main St, Huntington Beach, CA',
    description: 'Municipal city hall and administration headquarters subject to CPRA public records requests.',
    riskScore: 70,
    details: {
      cpra_requests_pending: 14,
      department: 'City Council / Planning'
    }
  }
];
