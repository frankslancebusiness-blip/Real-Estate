import { z } from "zod";
import { formatCrore, formatRupees, priceInRupees } from "./loan";
import type { CategorySlug } from "./properties";

export const areaUnitValues = ["sq.ft", "sq.yd", "acres", "guntas", "cents"] as const;
export type AreaUnit = (typeof areaUnitValues)[number];

export const availabilityStatusValues = ["Available", "Under Offer", "Sold Out"] as const;
export type AvailabilityStatus = (typeof availabilityStatusValues)[number];

export const landmarkTypeValues = [
  "Metro Station",
  "School",
  "Hospital",
  "Railway Station",
  "Bus Stop",
  "Shopping Centre",
  "Airport",
  "Highway",
] as const;
export type LandmarkType = (typeof landmarkTypeValues)[number];

export const nearbyLandmarkSchema = z.object({
  category: z.enum(landmarkTypeValues),
  name: z.string().trim().min(2).max(100),
  distance: z.string().trim().max(30).optional(),
});
export type NearbyLandmark = z.infer<typeof nearbyLandmarkSchema>;

export const propertySpecsSchema = z
  .object({
    // Common
    facing: z.string().trim().max(40).optional(),
    transactionType: z.string().trim().max(40).optional(),
    ownershipType: z.string().trim().max(40).optional(),
    propertyStatus: z.string().trim().max(40).optional(),
    furnishingStatus: z.string().trim().max(40).optional(),
    propertyAge: z.string().trim().max(40).optional(),
    carParking: z.string().trim().max(50).optional(),
    liftAvailability: z.string().trim().max(40).optional(),
    gatedCommunity: z.string().trim().max(40).optional(),
    waterSupply: z.string().trim().max(60).optional(),
    electricityAvailability: z.string().trim().max(60).optional(),
    possessionStatus: z.string().trim().max(50).optional(),

    // Apartment / Villa / House
    bhk: z.string().trim().max(30).optional(),
    superBuiltUpArea: z.string().trim().max(50).optional(),
    carpetArea: z.string().trim().max(50).optional(),
    builtUpArea: z.string().trim().max(50).optional(),
    floorNumber: z.string().trim().max(30).optional(),
    totalFloors: z.string().trim().max(30).optional(),
    balconies: z.string().trim().max(30).optional(),
    maintenanceCharges: z.string().trim().max(50).optional(),
    privateGarden: z.string().trim().max(40).optional(),
    swimmingPool: z.string().trim().max(40).optional(),
    terrace: z.string().trim().max(40).optional(),
    security: z.string().trim().max(60).optional(),

    // Residential Plot
    plotArea: z.string().trim().max(50).optional(),
    plotLength: z.string().trim().max(30).optional(),
    plotWidth: z.string().trim().max(30).optional(),
    roadWidth: z.string().trim().max(40).optional(),
    cornerPlot: z.string().trim().max(30).optional(),
    boundaryWall: z.string().trim().max(40).optional(),
    openSides: z.string().trim().max(30).optional(),
    permittedFloors: z.string().trim().max(40).optional(),
    approvalAuthority: z.string().trim().max(60).optional(),

    // Agricultural / Estate Land
    totalLandArea: z.string().trim().max(50).optional(),
    areaInUnits: z.string().trim().max(50).optional(),
    landClassification: z.string().trim().max(50).optional(),
    soilType: z.string().trim().max(50).optional(),
    waterSource: z.string().trim().max(60).optional(),
    borewellAvailability: z.string().trim().max(50).optional(),
    electricityConnection: z.string().trim().max(50).optional(),
    roadAccess: z.string().trim().max(50).optional(),
    fencingAvailability: z.string().trim().max(50).optional(),
    existingCrops: z.string().trim().max(80).optional(),
    irrigationFacility: z.string().trim().max(60).optional(),
    distanceFromMainRoad: z.string().trim().max(40).optional(),
    nearbyTown: z.string().trim().max(60).optional(),

    // Commercial
    commercialType: z.string().trim().max(60).optional(),
    frontage: z.string().trim().max(40).optional(),
    washrooms: z.string().trim().max(30).optional(),
    powerBackup: z.string().trim().max(50).optional(),
    suitableBusinessTypes: z.string().trim().max(120).optional(),
  })
  .partial();

export type PropertySpecs = z.infer<typeof propertySpecsSchema>;

export type PropertyCategoryKind =
  | "apartment"
  | "residential-plot"
  | "agricultural-land"
  | "luxury-villa"
  | "independent-house"
  | "commercial";

export type CategoryFieldConfig = {
  key: keyof PropertySpecs;
  label: string;
  placeholder: string;
  options?: readonly string[];
};

export const CATEGORY_SPEC_FIELDS: Record<PropertyCategoryKind, readonly CategoryFieldConfig[]> = {
  apartment: [
    { key: "bhk", label: "BHK Configuration", placeholder: "e.g. 3 BHK" },
    { key: "superBuiltUpArea", label: "Super Built-up Area", placeholder: "e.g. 1,650 sq.ft" },
    { key: "carpetArea", label: "Carpet Area", placeholder: "e.g. 1,320 sq.ft" },
    { key: "builtUpArea", label: "Built-up Area", placeholder: "e.g. 1,480 sq.ft" },
    {
      key: "propertyStatus",
      label: "Property Status",
      placeholder: "Ready to Move",
      options: ["Ready to Move", "Under Construction", "New Launch"],
    },
    { key: "floorNumber", label: "Floor Number", placeholder: "e.g. 5" },
    { key: "totalFloors", label: "Total Floors", placeholder: "e.g. 10" },
    {
      key: "transactionType",
      label: "Transaction Type",
      placeholder: "Resale",
      options: ["Resale", "New Booking"],
    },
    {
      key: "furnishingStatus",
      label: "Furnishing Status",
      placeholder: "Semi-Furnished",
      options: ["Semi-Furnished", "Fully Furnished", "Unfurnished"],
    },
    {
      key: "facing",
      label: "Facing Direction",
      placeholder: "East",
      options: ["East", "North", "North-East", "West", "South"],
    },
    { key: "balconies", label: "Balconies", placeholder: "e.g. 2" },
    { key: "propertyAge", label: "Property Age", placeholder: "e.g. 2 Years" },
    { key: "carParking", label: "Car Parking", placeholder: "e.g. 2 Covered" },
    { key: "liftAvailability", label: "Lift Availability", placeholder: "Available", options: ["Available", "Private Lift", "No"] },
    { key: "ownershipType", label: "Ownership Type", placeholder: "Freehold", options: ["Freehold", "Leasehold"] },
    { key: "maintenanceCharges", label: "Maintenance Charges", placeholder: "e.g. ₹6,500 / month" },
  ],
  "residential-plot": [
    { key: "plotArea", label: "Total Plot Area", placeholder: "e.g. 2,400 sq.ft" },
    { key: "plotLength", label: "Plot Length (ft)", placeholder: "e.g. 60 ft" },
    { key: "plotWidth", label: "Plot Width (ft)", placeholder: "e.g. 40 ft" },
    {
      key: "facing",
      label: "Facing Direction",
      placeholder: "East",
      options: ["East", "North", "North-East", "West", "South"],
    },
    { key: "roadWidth", label: "Road Width", placeholder: "e.g. 30 ft" },
    { key: "cornerPlot", label: "Corner Plot", placeholder: "Yes / No", options: ["Yes", "No"] },
    { key: "boundaryWall", label: "Boundary Wall", placeholder: "Available", options: ["Available", "Not Built", "Compound Wall"] },
    { key: "gatedCommunity", label: "Gated Community", placeholder: "Yes / No", options: ["Yes", "No"] },
    { key: "openSides", label: "Open Sides", placeholder: "e.g. 2 Open Sides" },
    { key: "permittedFloors", label: "Permitted Construction Floors", placeholder: "e.g. G+3 Floors" },
    { key: "ownershipType", label: "Ownership Type", placeholder: "Freehold", options: ["Freehold", "GPA / Power of Attorney"] },
    { key: "approvalAuthority", label: "Approval Authority", placeholder: "e.g. BDA / BMRDA / RERA" },
    { key: "transactionType", label: "Transaction Type", placeholder: "Resale", options: ["Resale", "Developer Direct"] },
    { key: "waterSupply", label: "Water Availability", placeholder: "Available" },
    { key: "electricityAvailability", label: "Electricity Availability", placeholder: "Available" },
    { key: "possessionStatus", label: "Possession Status", placeholder: "Immediate" },
  ],
  "agricultural-land": [
    { key: "totalLandArea", label: "Total Land Area", placeholder: "e.g. 5 Acres" },
    { key: "areaInUnits", label: "Area in Acres / Guntas / Cents", placeholder: "e.g. 5 Acres (200 Guntas)" },
    { key: "landClassification", label: "Land Classification", placeholder: "e.g. Agricultural / Orchard" },
    { key: "soilType", label: "Soil Type", placeholder: "e.g. Red Soil / Loamy" },
    { key: "waterSource", label: "Water Source", placeholder: "e.g. Borewell & Canal" },
    { key: "borewellAvailability", label: "Borewell Availability", placeholder: "e.g. 2 Active Borewells" },
    { key: "electricityConnection", label: "Electricity Connection", placeholder: "Available", options: ["Available", "3-Phase BESCOM", "Pending"] },
    { key: "roadAccess", label: "Road Access", placeholder: "Available", options: ["Available", "Direct Tar Road", "Mud Road"] },
    { key: "roadWidth", label: "Road Width", placeholder: "e.g. 30 ft" },
    { key: "fencingAvailability", label: "Fencing Availability", placeholder: "Completed", options: ["Completed", "Perimeter Stone Wall", "Barbed Wire", "None"] },
    { key: "existingCrops", label: "Existing Crops", placeholder: "e.g. Mango & Coconut" },
    { key: "irrigationFacility", label: "Irrigation Facility", placeholder: "e.g. Drip Irrigation Available" },
    { key: "ownershipType", label: "Ownership Type", placeholder: "Clear Freehold Title" },
    { key: "distanceFromMainRoad", label: "Distance from Main Road", placeholder: "e.g. 350 m" },
    { key: "nearbyTown", label: "Nearby Town", placeholder: "e.g. Devanahalli" },
    { key: "transactionType", label: "Transaction Type", placeholder: "Resale", options: ["Resale", "Direct Owner"] },
  ],
  "luxury-villa": [
    { key: "bhk", label: "BHK Configuration", placeholder: "e.g. 4 BHK" },
    { key: "plotArea", label: "Plot Area", placeholder: "e.g. 4,500 sq.ft" },
    { key: "builtUpArea", label: "Built-up Area", placeholder: "e.g. 3,800 sq.ft" },
    { key: "carpetArea", label: "Carpet Area", placeholder: "e.g. 3,300 sq.ft" },
    { key: "totalFloors", label: "Total Floors", placeholder: "e.g. G+1" },
    { key: "balconies", label: "Balconies", placeholder: "e.g. 3" },
    { key: "facing", label: "Facing Direction", placeholder: "North", options: ["North", "East", "North-East", "West", "South"] },
    { key: "furnishingStatus", label: "Furnishing Status", placeholder: "Fully Furnished", options: ["Fully Furnished", "Semi-Furnished", "Unfurnished"] },
    { key: "carParking", label: "Car Parking", placeholder: "e.g. 3 Cars" },
    { key: "privateGarden", label: "Private Garden", placeholder: "Available", options: ["Available", "Landscaped Lawn", "No"] },
    { key: "swimmingPool", label: "Swimming Pool", placeholder: "Available", options: ["Available", "Private Lap Pool", "Clubhouse Pool"] },
    { key: "terrace", label: "Terrace", placeholder: "Available", options: ["Available", "Private Sky Terrace", "No"] },
    { key: "gatedCommunity", label: "Gated Community", placeholder: "Yes", options: ["Yes", "No"] },
    { key: "propertyAge", label: "Property Age", placeholder: "e.g. 1 Year" },
    { key: "security", label: "Security", placeholder: "24x7 Gated Security" },
    { key: "propertyStatus", label: "Property Status", placeholder: "Ready to Move", options: ["Ready to Move", "Under Construction"] },
    { key: "transactionType", label: "Transaction Type", placeholder: "Resale", options: ["Resale", "New Villa"] },
  ],
  "independent-house": [
    { key: "plotArea", label: "Plot Area", placeholder: "e.g. 2,400 sq.ft" },
    { key: "builtUpArea", label: "Built-up Area", placeholder: "e.g. 3,600 sq.ft" },
    { key: "bhk", label: "BHK Configuration", placeholder: "e.g. 4 BHK" },
    { key: "totalFloors", label: "Total Floors", placeholder: "e.g. G+2" },
    { key: "facing", label: "Facing Direction", placeholder: "East", options: ["East", "North", "West", "South"] },
    { key: "furnishingStatus", label: "Furnishing Status", placeholder: "Semi-Furnished", options: ["Semi-Furnished", "Fully Furnished", "Unfurnished"] },
    { key: "carParking", label: "Parking", placeholder: "e.g. 2 Covered Cars" },
    { key: "propertyAge", label: "Property Age", placeholder: "e.g. 4 Years" },
    { key: "waterSupply", label: "Water Supply", placeholder: "Cauvery & Borewell" },
    { key: "terrace", label: "Terrace Availability", placeholder: "Available", options: ["Available", "Open Roof Terrace", "No"] },
    { key: "ownershipType", label: "Ownership Type", placeholder: "Freehold", options: ["Freehold", "Khata A"] },
    { key: "transactionType", label: "Transaction Type", placeholder: "Resale", options: ["Resale", "New Construction"] },
    { key: "propertyStatus", label: "Property Status", placeholder: "Ready to Move", options: ["Ready to Move", "Under Construction"] },
  ],
  commercial: [
    { key: "commercialType", label: "Commercial Property Type", placeholder: "e.g. Grade A Office Building" },
    { key: "builtUpArea", label: "Built-up Area", placeholder: "e.g. 24,000 sq.ft" },
    { key: "carpetArea", label: "Carpet Area", placeholder: "e.g. 19,500 sq.ft" },
    { key: "floorNumber", label: "Floor Number", placeholder: "e.g. Entire Building / Floor 3" },
    { key: "totalFloors", label: "Total Floors", placeholder: "e.g. 6" },
    { key: "frontage", label: "Frontage", placeholder: "e.g. 80 ft Main Road" },
    { key: "roadWidth", label: "Road Width", placeholder: "e.g. 100 ft" },
    { key: "washrooms", label: "Washrooms", placeholder: "e.g. 12" },
    { key: "carParking", label: "Parking", placeholder: "e.g. 2 Basement Levels" },
    { key: "liftAvailability", label: "Lift Availability", placeholder: "Available", options: ["Available", "2 Passenger + Service Lift", "No"] },
    { key: "powerBackup", label: "Power Backup", placeholder: "100% DG Backup" },
    { key: "furnishingStatus", label: "Furnishing Status", placeholder: "Warm Shell", options: ["Warm Shell", "Bare Shell", "Fully Fitted"] },
    { key: "suitableBusinessTypes", label: "Suitable Business Types", placeholder: "e.g. Corporate HQ, IT Office, Flagship Retail" },
    { key: "propertyStatus", label: "Property Status", placeholder: "Ready to Move", options: ["Ready to Move", "Under Construction"] },
    { key: "ownershipType", label: "Ownership Type", placeholder: "Freehold", options: ["Freehold", "Leasehold"] },
    { key: "transactionType", label: "Transaction Type", placeholder: "Resale", options: ["Resale", "Developer Lease / Sale"] },
  ],
};

export function resolveCategoryKind(typeLabel: string, categories: readonly CategorySlug[]): PropertyCategoryKind {
  const normalized = typeLabel.toLowerCase();
  if (normalized.includes("agricultural") || normalized.includes("estate") || normalized.includes("farm")) {
    return "agricultural-land";
  }
  if (normalized.includes("commercial") || normalized.includes("office") || categories.includes("commercial-properties")) {
    return "commercial";
  }
  if (normalized.includes("villa") || categories.includes("luxury-villas")) {
    return "luxury-villa";
  }
  if (normalized.includes("independent house") || categories.includes("independent-houses")) {
    return "independent-house";
  }
  if (normalized.includes("apartment") || normalized.includes("penthouse") || normalized.includes("bhk") || categories.includes("residential-apartments")) {
    return "apartment";
  }
  if (normalized.includes("plot") || categories.includes("residential-plots")) {
    return "residential-plot";
  }
  return "residential-plot";
}

export function areaUnitLabel(unit: AreaUnit): string {
  switch (unit) {
    case "sq.yd":
      return "sq.yd";
    case "acres":
      return "Acres";
    case "guntas":
      return "Guntas";
    case "cents":
      return "Cents";
    default:
      return "sq.ft";
  }
}

export function computeAreaDisplay(areaValue: number, unit: AreaUnit = "sq.ft"): string {
  if (!Number.isFinite(areaValue) || areaValue <= 0) return "";
  if (unit === "acres") {
    const acres = areaValue >= 1000 ? Math.round((areaValue / 43_560) * 100) / 100 : areaValue;
    return `${acres.toLocaleString("en-IN")} ${acres === 1 ? "Acre" : "Acres"}`;
  }
  return `${areaValue.toLocaleString("en-IN")} ${areaUnitLabel(unit)}`;
}

export function calculatePricePerUnit(
  priceText: string,
  areaSqFt: number,
  areaUnit: AreaUnit = "sq.ft",
  specs?: PropertySpecs,
): string | null {
  const rupees = priceInRupees(priceText);
  if (!rupees || !Number.isFinite(areaSqFt) || areaSqFt <= 0) return null;

  if (areaUnit === "acres") {
    const acresMatch = specs?.totalLandArea?.match(/([\d.]+)/);
    const acres = acresMatch ? Number(acresMatch[1]) : areaSqFt / 43_560;
    if (acres > 0) {
      return `${formatCrore(Math.round(rupees / acres))} / Acre`;
    }
  }
  if (areaUnit === "sq.yd") {
    const sqYd = areaSqFt / 9;
    return `${formatRupees(Math.round(rupees / sqYd))} / sq.yd`;
  }
  if (areaUnit === "guntas") {
    const guntas = areaSqFt / 1089;
    return `${formatRupees(Math.round(rupees / guntas))} / Gunta`;
  }
  if (areaUnit === "cents") {
    const cents = areaSqFt / 435.6;
    return `${formatRupees(Math.round(rupees / cents))} / Cent`;
  }
  return `${formatRupees(Math.round(rupees / areaSqFt))} / sq.ft`;
}

export type SpecDisplayItem = {
  label: string;
  value: string;
};

function clean(value: unknown): string | undefined {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return String(value);
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return undefined;
}

export function extractSpecRows(input: {
  type: string;
  categories: readonly CategorySlug[];
  price: string;
  areaSqFt: number;
  areaUnit?: AreaUnit | undefined;
  bedrooms?: number | undefined;
  bathrooms?: number | undefined;
  specs?: PropertySpecs | undefined;
}): SpecDisplayItem[] {
  const kind = resolveCategoryKind(input.type, input.categories);
  const s = input.specs ?? {};
  const unit = input.areaUnit ?? "sq.ft";
  const areaDisplay = computeAreaDisplay(input.areaSqFt, unit);
  const pricePerUnit = calculatePricePerUnit(input.price, input.areaSqFt, unit, s);
  const rows: SpecDisplayItem[] = [];
  const push = (label: string, val: unknown) => {
    const v = clean(val);
    if (v && !rows.some((r) => r.label === label)) rows.push({ label, value: v });
  };

  if (kind === "apartment") {
    push("Configuration", s.bhk ?? (input.bedrooms ? `${input.bedrooms} BHK` : undefined));
    push("Super Area", s.superBuiltUpArea ?? areaDisplay);
    push("Status", s.propertyStatus);
    push("Floor", s.floorNumber && s.totalFloors ? `${s.floorNumber} out of ${s.totalFloors}` : s.floorNumber);
    push("Total Floors", !s.floorNumber ? s.totalFloors : undefined);
    push("Transaction", s.transactionType);
    push("Furnishing", s.furnishingStatus);
    push("Facing", s.facing);
    push("Bedrooms", input.bedrooms);
    push("Bathrooms", input.bathrooms);
    push("Balconies", s.balconies);
    push("Carpet Area", s.carpetArea);
    push("Built-up Area", s.builtUpArea);
    push("Property Age", s.propertyAge);
    push("Car Parking", s.carParking);
    push("Lift", s.liftAvailability);
    push("Ownership", s.ownershipType);
    push("Maintenance", s.maintenanceCharges);
  } else if (kind === "residential-plot") {
    push("Plot Area", s.plotArea ?? areaDisplay);
    const dims = s.plotLength && s.plotWidth ? `${s.plotLength.replace(/\s*ft$/i, "")} × ${s.plotWidth.replace(/\s*ft$/i, "")} ft` : undefined;
    push("Dimensions", dims);
    push("Facing", s.facing);
    push("Road Width", s.roadWidth);
    push("Price / sq.ft", pricePerUnit);
    push("Transaction", s.transactionType);
    push("Ownership", s.ownershipType);
    push("Corner Plot", s.cornerPlot);
    push("Boundary Wall", s.boundaryWall);
    push("Gated Community", s.gatedCommunity);
    push("Open Sides", s.openSides);
    push("Permitted Floors", s.permittedFloors);
    push("Approval", s.approvalAuthority);
    push("Water Supply", s.waterSupply);
    push("Electricity", s.electricityAvailability);
    push("Possession", s.possessionStatus);
  } else if (kind === "agricultural-land") {
    push("Land Area", s.totalLandArea ?? s.areaInUnits ?? areaDisplay);
    push("Area Details", s.areaInUnits && s.totalLandArea ? s.areaInUnits : undefined);
    push("Price / Acre", pricePerUnit);
    push("Soil Type", s.soilType);
    push("Water Source", s.waterSource);
    push("Borewell", s.borewellAvailability);
    push("Road Access", s.roadAccess);
    push("Road Width", s.roadWidth);
    push("Electricity", s.electricityConnection);
    push("Fencing", s.fencingAvailability);
    push("Land Type", s.landClassification);
    push("Irrigation", s.irrigationFacility);
    push("Existing Crops", s.existingCrops);
    push("Ownership", s.ownershipType);
    push("From Main Road", s.distanceFromMainRoad);
    push("Nearby Town", s.nearbyTown);
    push("Transaction", s.transactionType);
  } else if (kind === "luxury-villa") {
    push("Plot Area", s.plotArea ?? areaDisplay);
    push("Built-up Area", s.builtUpArea);
    push("Configuration", s.bhk ?? (input.bedrooms ? `${input.bedrooms} BHK` : undefined));
    push("Carpet Area", s.carpetArea);
    push("Furnishing", s.furnishingStatus);
    push("Facing", s.facing);
    push("Floors", s.totalFloors);
    push("Bedrooms", input.bedrooms);
    push("Bathrooms", input.bathrooms);
    push("Balconies", s.balconies);
    push("Parking", s.carParking);
    push("Private Pool", s.swimmingPool);
    push("Garden", s.privateGarden);
    push("Terrace", s.terrace);
    push("Gated Community", s.gatedCommunity);
    push("Property Age", s.propertyAge);
    push("Security", s.security);
    push("Status", s.propertyStatus);
    push("Transaction", s.transactionType);
  } else if (kind === "independent-house") {
    push("Plot Area", s.plotArea);
    push("Built-up Area", s.builtUpArea ?? areaDisplay);
    push("Configuration", s.bhk ?? (input.bedrooms ? `${input.bedrooms} BHK` : undefined));
    push("Bedrooms", input.bedrooms);
    push("Bathrooms", input.bathrooms);
    push("Floors", s.totalFloors);
    push("Facing", s.facing);
    push("Furnishing", s.furnishingStatus);
    push("Parking", s.carParking);
    push("Property Age", s.propertyAge);
    push("Water Supply", s.waterSupply);
    push("Terrace", s.terrace);
    push("Ownership", s.ownershipType);
    push("Transaction", s.transactionType);
    push("Status", s.propertyStatus);
  } else {
    push("Commercial Type", s.commercialType ?? input.type);
    push("Built-up Area", s.builtUpArea ?? areaDisplay);
    push("Carpet Area", s.carpetArea);
    push("Floor", s.floorNumber);
    push("Total Floors", s.totalFloors);
    push("Frontage", s.frontage);
    push("Road Width", s.roadWidth);
    push("Washrooms", s.washrooms);
    push("Parking", s.carParking);
    push("Lift", s.liftAvailability);
    push("Power Backup", s.powerBackup);
    push("Furnishing", s.furnishingStatus);
    push("Suitable For", s.suitableBusinessTypes);
    push("Status", s.propertyStatus);
    push("Ownership", s.ownershipType);
    push("Transaction", s.transactionType);
  }

  return rows;
}

export function buildPropertyHighlights(input: {
  type: string;
  categories: readonly CategorySlug[];
  negotiable?: boolean | undefined;
  specs?: PropertySpecs | undefined;
  amenities: readonly string[];
}): string[] {
  const s = input.specs ?? {};
  const list: string[] = [];
  const add = (label: string | undefined) => {
    if (label && !list.includes(label)) list.push(label);
  };

  if (s.facing) add(`${s.facing} Facing Property`);
  if (s.propertyStatus === "Ready to Move") add("Ready to Move");
  if (s.cornerPlot === "Yes") add("Corner Plot");
  if (s.gatedCommunity === "Yes") add("Gated Community");
  if (s.roadWidth) add(`${s.roadWidth} Road Access`);
  if (s.swimmingPool && s.swimmingPool !== "No") add("Private Swimming Pool");
  if (s.borewellAvailability && !s.borewellAvailability.toLowerCase().includes("no")) {
    add("Borewell Available");
  }
  if (s.carParking) add(`${s.carParking} Parking`);
  if (s.approvalAuthority) add(`${s.approvalAuthority} Approved`);
  if (input.negotiable) add("Negotiable Price");
  if (s.possessionStatus === "Immediate") add("Immediate Possession");

  for (const item of input.amenities) {
    if (list.length >= 8) break;
    add(item);
  }
  return list.slice(0, 8);
}

/** Generates a natural property description strictly from verified listing values. */
export function generatePropertyDescription(input: {
  title: string;
  location: string;
  type: string;
  categories: readonly CategorySlug[];
  areaSqFt: number;
  areaUnit?: AreaUnit | undefined;
  bedrooms?: number | undefined;
  bathrooms?: number | undefined;
  specs?: PropertySpecs | undefined;
}): string {
  const kind = resolveCategoryKind(input.type, input.categories);
  const s = input.specs ?? {};
  const area = computeAreaDisplay(input.areaSqFt, input.areaUnit ?? "sq.ft");

  if (kind === "apartment") {
    const config = s.bhk ?? (input.bedrooms ? `${input.bedrooms} BHK` : "residence");
    const facingNote = s.facing ? `${s.facing.toLowerCase()}-facing ` : "";
    const floorNote =
      s.floorNumber && s.totalFloors
        ? ` Situated on floor ${s.floorNumber} of ${s.totalFloors},`
        : "";
    const bathNote = input.bathrooms ? ` and ${input.bathrooms} bathrooms` : "";
    const balcNote = s.balconies ? ` with ${s.balconies} balconies` : "";
    return `Discover ${config} ${facingNote}${input.type.toLowerCase()} in ${input.location}, spanning ${s.superBuiltUpArea ?? area}.${floorNote} it offers${input.bedrooms ? ` ${input.bedrooms} bedrooms` : " spacious rooms"}${bathNote}${balcNote}.`;
  }

  if (kind === "residential-plot") {
    const dims = s.plotLength && s.plotWidth ? ` with ${s.plotLength} × ${s.plotWidth} dimensions` : "";
    const facing = s.facing ? `, ${s.facing.toLowerCase()}-facing` : "";
    const road = s.roadWidth ? ` and ${s.roadWidth} road access` : "";
    const community = s.gatedCommunity === "Yes" ? " within a gated residential layout" : "";
    return `This ${s.plotArea ?? area} residential plot in ${input.location} features${dims}${facing}${road}${community}.`;
  }

  if (kind === "agricultural-land") {
    const details = [
      s.soilType ? `${s.soilType.toLowerCase()}` : undefined,
      s.waterSource ? `${s.waterSource.toLowerCase()} water supply` : undefined,
      s.electricityConnection ? "electricity connectivity" : undefined,
      s.fencingAvailability ? `${s.fencingAvailability.toLowerCase()} fencing` : undefined,
    ].filter(Boolean);
    return `Explore ${s.totalLandArea ?? area} of land in ${input.location}${
      details.length > 0 ? `, featuring ${details.join(", ")}` : ""
    }.`;
  }

  if (kind === "luxury-villa") {
    const config = s.bhk ?? (input.bedrooms ? `${input.bedrooms} BHK ` : "");
    const extras = [
      s.swimmingPool && s.swimmingPool !== "No" ? "private swimming pool" : undefined,
      s.privateGarden && s.privateGarden !== "No" ? "landscaped garden" : undefined,
      s.carParking ? `${s.carParking} parking` : undefined,
    ].filter(Boolean);
    return `Experience refined living in this ${config}luxury villa in ${input.location} on a ${s.plotArea ?? area} plot${
      s.builtUpArea ? ` with ${s.builtUpArea} of built-up space` : ""
    }${extras.length > 0 ? `, offering ${extras.join(", ")}` : ""}.`;
  }

  return `${input.title} is a verified ${input.type.toLowerCase()} in ${input.location} covering ${area}.`;
}
