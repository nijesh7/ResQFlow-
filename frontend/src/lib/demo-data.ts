import {
  AidRequest,
  SupplyOffer,
  AllocationRecord,
  AuditLogEntry,
  Organisation,
  EmergencyBroadcast,
  ShelterCensus,
  DisasterScenario
} from "@/types";

export const DEMO_ORGANISATIONS: Organisation[] = [
  {
    organisationId: "ORG-001",
    name: "Coastal Disaster Relief Volunteers",
    organisationType: "NGO",
    verificationStatus: "Verified",
    serviceArea: "North Zone & Flood Prone Basins",
    contactEmail: "coastal.relief@example.org"
  },
  {
    organisationId: "ORG-002",
    name: "Apex Medical Humanitarian Corps",
    organisationType: "Hospital",
    verificationStatus: "Verified",
    serviceArea: "Metro Area Trauma Response",
    contactEmail: "medical.corps@example.org"
  },
  {
    organisationId: "ORG-003",
    name: "Community Food Bank Coalition",
    organisationType: "Community Group",
    verificationStatus: "Pending",
    serviceArea: "Eastern District Relief Shelters",
    contactEmail: "foodbank@example.org"
  }
];

export const INITIAL_DEMO_REQUESTS: AidRequest[] = [
  {
    request_id: "REQ-101",
    requester_id: "REQ-USR-1",
    requester_name: "St. Jude Relief Shelter (240 evacuees)",
    organisation_id: "ORG-001",
    item_category: "WATER",
    description: "Urgent potable drinking water needed for elderly evacuees and children cut off by flash floods.",
    quantity_required: 400,
    quantity_fulfilled: 200,
    unit: "liters",
    urgency: "CRITICAL",
    location: {
      lat: 13.0850,
      lng: 80.2780,
      address: "Shelter 4B, Riverview Road, Chennai",
      approximate: true
    },
    needed_by: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    status: "Partially Allocated",
    verification_status: "Verified"
  },
  {
    request_id: "REQ-102",
    requester_id: "REQ-USR-2",
    requester_name: "Suburban Community Clinic",
    organisation_id: "ORG-002",
    item_category: "MEDICINE",
    description: "Antiseptic wipes, suture kits, and trauma bandages for flood injury triage.",
    quantity_required: 60,
    quantity_fulfilled: 0,
    unit: "kits",
    urgency: "CRITICAL",
    location: {
      lat: 13.0420,
      lng: 80.2450,
      address: "Triage Outpost, Ward 12, Chennai",
      approximate: true
    },
    needed_by: new Date(Date.now() + 10 * 3600 * 1000).toISOString(),
    created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    status: "Submitted",
    verification_status: "Verified"
  },
  {
    request_id: "REQ-103",
    requester_id: "REQ-USR-3",
    requester_name: "High School Evacuation Camp",
    organisation_id: "ORG-003",
    item_category: "FOOD",
    description: "Dry rations and ready-to-eat meal packs for 120 displaced families.",
    quantity_required: 150,
    quantity_fulfilled: 0,
    unit: "boxes",
    urgency: "HIGH",
    location: {
      lat: 13.0600,
      lng: 80.2200,
      address: "Govt Higher Secondary Ground, Chennai",
      approximate: true
    },
    needed_by: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
    created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    status: "Submitted",
    verification_status: "Verified"
  },
  {
    request_id: "REQ-104",
    requester_id: "REQ-USR-1", // duplicate test pattern: same requester
    requester_name: "St. Jude Relief Shelter (Duplicate entry)",
    organisation_id: "ORG-001",
    item_category: "WATER",
    description: "Urgent potable drinking water needed for evacuees cut off by waterlogging.",
    quantity_required: 380,
    quantity_fulfilled: 0,
    unit: "liters",
    urgency: "CRITICAL",
    location: {
      lat: 13.0852,
      lng: 80.2782,
      address: "Shelter 4B, Riverview Road, Chennai",
      approximate: true
    },
    needed_by: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
    created_at: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    status: "Submitted",
    verification_status: "Pending Review"
  },
  {
    request_id: "REQ-105",
    requester_id: "REQ-USR-4",
    requester_name: "Coastal Fisherfolk Community Center",
    item_category: "SHELTER",
    description: "Heavy duty tarpaulins and waterproof rope for damaged coastal roofs.",
    quantity_required: 40,
    quantity_fulfilled: 0,
    unit: "kits",
    urgency: "NORMAL",
    location: {
      lat: 13.0100,
      lng: 80.2600,
      address: "Kottivakkam Coastal Hamlet",
      approximate: true
    },
    needed_by: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    status: "Submitted",
    verification_status: "Verified"
  }
];

export const INITIAL_DEMO_SUPPLIES: SupplyOffer[] = [
  {
    supply_id: "SUP-201",
    donor_id: "DONOR-USR-1",
    donor_name: "Metropolitan Water Supply Reserve",
    organisation_id: "ORG-001",
    item_category: "WATER",
    description: "Clean drinking water in sealed 20-liter food-grade containers.",
    total_quantity: 600,
    available_quantity: 400,
    reserved_quantity: 200,
    unit: "liters",
    location: {
      lat: 13.0900,
      lng: 80.2700,
      address: "Depot North, Central Avenue",
      approximate: true
    },
    expiry_at: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
    status: "Available",
    verification_status: "Verified"
  },
  {
    supply_id: "SUP-202",
    donor_id: "DONOR-USR-2",
    donor_name: "Apex Pharma Humanitarian Donation",
    organisation_id: "ORG-002",
    item_category: "MEDICINE",
    description: "Sterile first aid kits and trauma bandages ready for field triage.",
    total_quantity: 45, // Less than the 60 required (tests partial allocation)
    available_quantity: 45,
    reserved_quantity: 0,
    unit: "kits",
    location: {
      lat: 13.0500,
      lng: 80.2400,
      address: "Apex Medical Logistics Hub",
      approximate: true
    },
    expiry_at: new Date(Date.now() + 180 * 86400 * 1000).toISOString(),
    status: "Available",
    verification_status: "Verified"
  },
  {
    supply_id: "SUP-203",
    donor_id: "DONOR-USR-3",
    donor_name: "Central Rotary Disaster Reserve",
    item_category: "FOOD",
    description: "Fortified dry ration boxes (rice, pulses, energy biscuits, oil).",
    total_quantity: 200,
    available_quantity: 200,
    reserved_quantity: 0,
    unit: "boxes",
    location: {
      lat: 13.0650,
      lng: 80.2150,
      address: "Rotary Disaster Warehouse West",
      approximate: true
    },
    expiry_at: new Date(Date.now() + 90 * 86400 * 1000).toISOString(),
    status: "Available",
    verification_status: "Verified"
  },
  {
    supply_id: "SUP-204",
    donor_id: "DONOR-USR-4",
    donor_name: "Coastal Construction Supply Depot",
    item_category: "SHELTER",
    description: "Weather-resistant 15x12ft tarpaulin sheets and tie-down cord.",
    total_quantity: 25,
    available_quantity: 25,
    reserved_quantity: 0,
    unit: "kits",
    location: {
      lat: 13.0150,
      lng: 80.2550,
      address: "Depot South Harbor Yard",
      approximate: true
    },
    expiry_at: new Date(Date.now() + 365 * 86400 * 1000).toISOString(),
    status: "Available",
    verification_status: "Verified"
  }
];

export const INITIAL_DEMO_ALLOCATIONS: AllocationRecord[] = [
  {
    allocation_id: "ALLOC-DEMO-01",
    request_id: "REQ-101",
    supply_id: "SUP-201",
    approved_quantity: 200,
    unit: "liters",
    allocation_status: "Dispatched",
    priority_reasons: [
      "CRITICAL urgency prioritised (+100 pts)",
      "Category 'WATER' compatible with supply 'WATER' (liters)",
      "Transit distance: 1.4 km"
    ],
    approved_by: "COORDINATOR-PRIYA",
    dispatched_quantity: 200,
    received_quantity: 0,
    created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 15 * 60 * 1000).toISOString()
  }
];

export const INITIAL_DEMO_AUDIT_LOGS: AuditLogEntry[] = [
  {
    audit_id: "AUD-001",
    actor_id: "COORD-ANAND",
    action: "APPROVE_AND_RESERVE_STOCK",
    entity_type: "ALLOCATION",
    entity_id: "ALLOC-DEMO-01",
    previous_state: { available_quantity: 600, reserved_quantity: 0 },
    new_state: { available_quantity: 400, reserved_quantity: 200 },
    reason: "Disaster shelter water urgency certified by field coordinator",
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString()
  },
  {
    audit_id: "AUD-002",
    actor_id: "VOLUNTEER-RAVI",
    action: "DISPATCH_AID_SUPPLIES",
    entity_type: "ALLOCATION",
    entity_id: "ALLOC-DEMO-01",
    new_state: { dispatched_quantity: 200, status: "Dispatched" },
    reason: "Loaded onto relief pickup truck TN-01-V-8821",
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString()
  }
];

export const INITIAL_DEMO_BROADCASTS: EmergencyBroadcast[] = [
  {
    id: "BC-101",
    title: "Flash Flood Warning: Adyar & Cooum Basin Inundation",
    message: "Water levels have breached the orange warning mark. All Sector 4 relief teams divert logistics convoys via Outer Bypass. St. Jude Shelter is receiving overflow evacuees.",
    urgency: "CRITICAL",
    issuedBy: "Emergency Operations Commander",
    sector: "Coastal Coastal Zone & River Basins",
    timestamp: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    isActive: true,
  },
  {
    id: "BC-102",
    title: "Water Contamination Notice: Sector 3 Borewells Compromised",
    message: "Floodwater backflow detected. All field shelters must consume sealed bottled water or chlorine-purified supplies only.",
    urgency: "WARNING",
    issuedBy: "Public Health Relief Unit",
    sector: "Sector 3 Triage Zone",
    timestamp: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    isActive: true,
  },
  {
    id: "BC-103",
    title: "Rotary Air-Drop Scheduled at 14:00 hrs",
    message: "Indian Coast Guard helicopter drops for isolated coastal hamlets will commence near Kovalam landing pad.",
    urgency: "INFO",
    issuedBy: "Logistics Coordination Cell",
    sector: "South Coastal Corridor",
    timestamp: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
    isActive: false,
  }
];

export const INITIAL_DEMO_SHELTERS: ShelterCensus[] = [
  {
    shelterId: "SHELTER-01",
    name: "St. Jude Relief Shelter (Community Hall)",
    address: "Shelter 4B, Riverview Road, Chennai",
    lat: 13.0850,
    lng: 80.2780,
    contactPerson: "Dr. Suresh Kumar",
    contactPhone: "+91 98401 22314",
    currentOccupancy: 240,
    maxCapacity: 280,
    floorAreaSqMeters: 920,
    demographics: {
      infants: 28,
      children: 64,
      elderly: 42,
      pregnantOrLactating: 14,
      medicalCritical: 8
    },
    dailySuppliesStock: {
      waterLiters: 180, // Needs 240 * 3 = 720L/day -> Deficit of 540L!
      foodRationBoxes: 85,
      firstAidKits: 4
    },
    lastUpdated: new Date(Date.now() - 30 * 60 * 1000).toISOString()
  },
  {
    shelterId: "SHELTER-02",
    name: "High School Evacuation Camp #2",
    address: "Govt Higher Secondary Ground, Chennai",
    lat: 13.0600,
    lng: 80.2200,
    contactPerson: "Principal M. Balan",
    contactPhone: "+91 94440 91820",
    currentOccupancy: 380,
    maxCapacity: 400,
    floorAreaSqMeters: 1450,
    demographics: {
      infants: 36,
      children: 110,
      elderly: 68,
      pregnantOrLactating: 19,
      medicalCritical: 12
    },
    dailySuppliesStock: {
      waterLiters: 520, // Needs 380 * 3 = 1140L/day -> Deficit of 620L!
      foodRationBoxes: 110,
      firstAidKits: 14
    },
    lastUpdated: new Date(Date.now() - 45 * 60 * 1000).toISOString()
  },
  {
    shelterId: "SHELTER-03",
    name: "Kottivakkam Coastal Fisherfolk Sanctuary",
    address: "Kottivakkam Coastal Hamlet, Chennai",
    lat: 13.0100,
    lng: 80.2600,
    contactPerson: "V. Selvam",
    contactPhone: "+91 97908 44321",
    currentOccupancy: 115,
    maxCapacity: 160,
    floorAreaSqMeters: 580,
    demographics: {
      infants: 12,
      children: 32,
      elderly: 24,
      pregnantOrLactating: 6,
      medicalCritical: 3
    },
    dailySuppliesStock: {
      waterLiters: 310,
      foodRationBoxes: 40,
      firstAidKits: 6
    },
    lastUpdated: new Date(Date.now() - 75 * 60 * 1000).toISOString()
  },
  {
    shelterId: "SHELTER-04",
    name: "Suburban Community Clinic & Trauma Annex",
    address: "Triage Outpost, Ward 12, Chennai",
    lat: 13.0420,
    lng: 80.2450,
    contactPerson: "Dr. Kavitha Menon",
    contactPhone: "+91 94452 77123",
    currentOccupancy: 75,
    maxCapacity: 80,
    floorAreaSqMeters: 400,
    demographics: {
      infants: 8,
      children: 14,
      elderly: 30,
      pregnantOrLactating: 5,
      medicalCritical: 18
    },
    dailySuppliesStock: {
      waterLiters: 200,
      foodRationBoxes: 35,
      firstAidKits: 2 // Critical shortage
    },
    lastUpdated: new Date(Date.now() - 15 * 60 * 1000).toISOString()
  }
];

export const DISASTER_SCENARIOS: DisasterScenario[] = [
  {
    id: "SCENARIO-MICHAUNG",
    name: "Cyclone Michaung (Coastal Flood & Water Crisis)",
    disasterType: "CYCLONE",
    region: "Coastal Tamil Nadu (Chennai - Cuddalore Corridor)",
    description: "Category-3 cyclonic storm surge with intense torrential rainfall, severe urban waterlogging, and potable water contamination across coastal low-lying shelters.",
    telemetry: {
      scenarioId: "SCENARIO-MICHAUNG",
      scenarioName: "Cyclone Michaung",
      disasterType: "CYCLONE",
      location: "Chennai Metropolitan Coast",
      rainfallMmH: 64.5,
      windSpeedKmH: 98,
      waterLevelStatus: "Critical Crest",
      riverLevelMeters: 4.85,
      dangerMarkMeters: 4.20,
      evacueeCount: 14200,
      activeSheltersCount: 18,
      activeDepotsCount: 6,
      updatedAt: new Date().toISOString()
    },
    requests: INITIAL_DEMO_REQUESTS,
    supplies: INITIAL_DEMO_SUPPLIES,
    allocations: INITIAL_DEMO_ALLOCATIONS,
    broadcasts: INITIAL_DEMO_BROADCASTS,
    shelters: INITIAL_DEMO_SHELTERS
  },
  {
    id: "SCENARIO-WAYANAD",
    name: "Wayanad Highland Landslide (Trauma & Search-Rescue)",
    disasterType: "LANDSLIDE",
    region: "Western Ghats Highland Slopes (Wayanad, Kerala)",
    description: "Catastrophic debris flow and hillside rupture cutting off transport arteries. High demand for orthopedic stretchers, trauma triage packs, emergency blood plasma, and portable generators.",
    telemetry: {
      scenarioId: "SCENARIO-WAYANAD",
      scenarioName: "Wayanad Highland Landslide",
      disasterType: "LANDSLIDE",
      location: "Meppadi - Chooralmala Highland Range",
      rainfallMmH: 82.0,
      windSpeedKmH: 45,
      waterLevelStatus: "Warning",
      riverLevelMeters: 6.10,
      dangerMarkMeters: 5.50,
      evacueeCount: 8400,
      activeSheltersCount: 12,
      activeDepotsCount: 5,
      updatedAt: new Date().toISOString()
    },
    requests: [
      {
        request_id: "REQ-WAY-01",
        requester_id: "REQ-WAY-MED",
        requester_name: "Chooralmala Field Trauma Post",
        organisation_id: "ORG-002",
        item_category: "MEDICINE",
        description: "Emergency orthopedic stretchers, IV saline, tourniquets, and analgesics for crush trauma casualties.",
        quantity_required: 80,
        quantity_fulfilled: 0,
        unit: "kits",
        urgency: "CRITICAL",
        location: { lat: 11.5300, lng: 76.1300, address: "Chooralmala Bridgehead Triage, Wayanad", approximate: true },
        needed_by: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
        created_at: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
        status: "Submitted",
        verification_status: "Verified"
      },
      {
        request_id: "REQ-WAY-02",
        requester_id: "REQ-WAY-SHELTER",
        requester_name: "St. Joseph Convent Relief Camp",
        organisation_id: "ORG-001",
        item_category: "WATER",
        description: "Drinking water canisters for 320 displaced plantation workers after mountain pipeline burst.",
        quantity_required: 600,
        quantity_fulfilled: 0,
        unit: "liters",
        urgency: "CRITICAL",
        location: { lat: 11.5500, lng: 76.1200, address: "Meppadi High School & Convent, Wayanad", approximate: true },
        needed_by: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
        created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        status: "Submitted",
        verification_status: "Verified"
      },
      {
        request_id: "REQ-WAY-03",
        requester_id: "REQ-WAY-SAR",
        requester_name: "NDRF Mountain Rescue Unit 4",
        item_category: "EQUIPMENT",
        description: "High-output diesel generators and halogen floodlights for night rubble search operations.",
        quantity_required: 12,
        quantity_fulfilled: 0,
        unit: "units",
        urgency: "HIGH",
        location: { lat: 11.5200, lng: 76.1400, address: "Vellarimala Basecamp, Wayanad", approximate: true },
        needed_by: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
        created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
        status: "Submitted",
        verification_status: "Verified"
      }
    ],
    supplies: [
      {
        supply_id: "SUP-WAY-01",
        donor_id: "DONOR-WAY-1",
        donor_name: "Kerala Medical Services Corp Depot",
        organisation_id: "ORG-002",
        item_category: "MEDICINE",
        description: "Specialized mountain trauma packs, splints, suture sets, and IV glucose.",
        total_quantity: 120,
        available_quantity: 120,
        reserved_quantity: 0,
        unit: "kits",
        location: { lat: 11.6000, lng: 76.0800, address: "Kalpetta District Medical Depot", approximate: true },
        expiry_at: new Date(Date.now() + 180 * 86400 * 1000).toISOString(),
        status: "Available",
        verification_status: "Verified"
      },
      {
        supply_id: "SUP-WAY-02",
        donor_id: "DONOR-WAY-2",
        donor_name: "Wayanad District Spring Reserve",
        organisation_id: "ORG-001",
        item_category: "WATER",
        description: "20-liter sealed mineral water containers ready for 4x4 off-road transport.",
        total_quantity: 800,
        available_quantity: 800,
        reserved_quantity: 0,
        unit: "liters",
        location: { lat: 11.6100, lng: 76.0900, address: "Kalpetta Supply Hub South", approximate: true },
        expiry_at: new Date(Date.now() + 60 * 86400 * 1000).toISOString(),
        status: "Available",
        verification_status: "Verified"
      },
      {
        supply_id: "SUP-WAY-03",
        donor_id: "DONOR-WAY-3",
        donor_name: "Highland Construction Machinery Syndicate",
        item_category: "EQUIPMENT",
        description: "Heavy duty silent portable diesel generators (5kVA).",
        total_quantity: 15,
        available_quantity: 15,
        reserved_quantity: 0,
        unit: "units",
        location: { lat: 11.5900, lng: 76.1000, address: "Sulthan Bathery Equipment Yard", approximate: true },
        expiry_at: new Date(Date.now() + 365 * 86400 * 1000).toISOString(),
        status: "Available",
        verification_status: "Verified"
      }
    ],
    allocations: [],
    broadcasts: [
      {
        id: "BC-WAY-01",
        title: "CRITICAL: Chooralmala Bridge Cut Off - Use Ropeway & Air Link",
        message: "Secondary mudslide collapsed the vehicular approach. Light vehicular relief halted; deploying high-line tension ropes and 4x4 ATV shuttles.",
        urgency: "CRITICAL",
        issuedBy: "District Disaster Management Authority",
        sector: "Highland Sector B",
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        isActive: true
      }
    ],
    shelters: [
      {
        shelterId: "SHELTER-WAY-01",
        name: "St. Joseph Convent Relief Camp",
        address: "Meppadi High School & Convent, Wayanad",
        lat: 11.5500,
        lng: 76.1200,
        contactPerson: "Fr. Thomas Mathew",
        contactPhone: "+91 94471 33451",
        currentOccupancy: 320,
        maxCapacity: 350,
        floorAreaSqMeters: 1200,
        demographics: { infants: 32, children: 85, elderly: 54, pregnantOrLactating: 16, medicalCritical: 15 },
        dailySuppliesStock: { waterLiters: 250, foodRationBoxes: 120, firstAidKits: 8 },
        lastUpdated: new Date(Date.now() - 20 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: "SCENARIO-BRAHMAPUTRA",
    name: "Brahmaputra Flood Surge (Inundated River Islands)",
    disasterType: "FLOOD",
    region: "Assam River Basin (Kaziranga - Majuli Riverine Corridor)",
    description: "Severe monsoonal inundation of sandbar river islands (Chars). Massive requirement for infant nutrition/formula, water purification chlorination tablets, and inflatable rescue boats.",
    telemetry: {
      scenarioId: "SCENARIO-BRAHMAPUTRA",
      scenarioName: "Brahmaputra Flood Surge",
      disasterType: "FLOOD",
      location: "Majuli & Upper Assam Riverine Zone",
      rainfallMmH: 71.0,
      windSpeedKmH: 38,
      waterLevelStatus: "Critical Crest",
      riverLevelMeters: 106.8,
      dangerMarkMeters: 105.7,
      evacueeCount: 32000,
      activeSheltersCount: 24,
      activeDepotsCount: 7,
      updatedAt: new Date().toISOString()
    },
    requests: [
      {
        request_id: "REQ-ASM-01",
        requester_id: "REQ-ASM-1",
        requester_name: "Kamalabari Embankment Relief Camp",
        organisation_id: "ORG-001",
        item_category: "INFANT_CARE",
        description: "Infant formula milk powder, baby feeding bottles, and pediatric rehydration solution for 85 nursing mothers.",
        quantity_required: 120,
        quantity_fulfilled: 0,
        unit: "kits",
        urgency: "CRITICAL",
        location: { lat: 26.9600, lng: 94.1800, address: "Kamalabari Ghat Embankment, Majuli", approximate: true },
        needed_by: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
        created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        status: "Submitted",
        verification_status: "Verified"
      },
      {
        request_id: "REQ-ASM-02",
        requester_id: "REQ-ASM-2",
        requester_name: "Garamur Island High School",
        organisation_id: "ORG-003",
        item_category: "WATER",
        description: "Water purification units and chlorine tablets to disinfect muddy river floodwater.",
        quantity_required: 300,
        quantity_fulfilled: 0,
        unit: "kits",
        urgency: "HIGH",
        location: { lat: 26.9800, lng: 94.2200, address: "Garamur Satra Relief Shelter, Majuli", approximate: true },
        needed_by: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
        created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
        status: "Submitted",
        verification_status: "Verified"
      }
    ],
    supplies: [
      {
        supply_id: "SUP-ASM-01",
        donor_id: "DONOR-ASM-1",
        donor_name: "Assam Child Health Coalition",
        item_category: "INFANT_CARE",
        description: "Nutritional fortified infant formula tins, sterilized bottles, and baby zinc.",
        total_quantity: 150,
        available_quantity: 150,
        reserved_quantity: 0,
        unit: "kits",
        location: { lat: 26.7500, lng: 94.2100, address: "Jorhat Riverport Humanitarian Depot", approximate: true },
        expiry_at: new Date(Date.now() + 120 * 86400 * 1000).toISOString(),
        status: "Available",
        verification_status: "Verified"
      },
      {
        supply_id: "SUP-ASM-02",
        donor_id: "DONOR-ASM-2",
        donor_name: "Brahmaputra Clean Water Initiative",
        item_category: "WATER",
        description: "Gravity water filters and chemical purification tablets.",
        total_quantity: 500,
        available_quantity: 500,
        reserved_quantity: 0,
        unit: "kits",
        location: { lat: 26.7600, lng: 94.2300, address: "Nimati Ghat Water Logistics Hub", approximate: true },
        expiry_at: new Date(Date.now() + 365 * 86400 * 1000).toISOString(),
        status: "Available",
        verification_status: "Verified"
      }
    ],
    allocations: [],
    broadcasts: [
      {
        id: "BC-ASM-01",
        title: "Boat Ferry Schedule Suspended Due to Turbulent River Current",
        message: "Motorized rescue boats requisitioned exclusively for emergency medical evacuations and infant aid delivery.",
        urgency: "WARNING",
        issuedBy: "Inland Waterways Authority",
        sector: "River Corridor",
        timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
        isActive: true
      }
    ],
    shelters: [
      {
        shelterId: "SHELTER-ASM-01",
        name: "Kamalabari Embankment Relief Camp",
        address: "Kamalabari Ghat Embankment, Majuli",
        lat: 26.9600,
        lng: 94.1800,
        contactPerson: "D. Hazarika",
        contactPhone: "+91 94350 11982",
        currentOccupancy: 450,
        maxCapacity: 500,
        floorAreaSqMeters: 1600,
        demographics: { infants: 85, children: 140, elderly: 75, pregnantOrLactating: 35, medicalCritical: 20 },
        dailySuppliesStock: { waterLiters: 400, foodRationBoxes: 180, firstAidKits: 10 },
        lastUpdated: new Date(Date.now() - 30 * 60 * 1000).toISOString()
      }
    ]
  }
];

