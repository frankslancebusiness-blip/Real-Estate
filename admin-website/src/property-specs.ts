import { z } from "zod";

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
    plotArea: z.string().trim().max(50).optional(),
    plotLength: z.string().trim().max(30).optional(),
    plotWidth: z.string().trim().max(30).optional(),
    roadWidth: z.string().trim().max(40).optional(),
    cornerPlot: z.string().trim().max(30).optional(),
    boundaryWall: z.string().trim().max(40).optional(),
    openSides: z.string().trim().max(30).optional(),
    permittedFloors: z.string().trim().max(40).optional(),
    approvalAuthority: z.string().trim().max(60).optional(),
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
    { key: "propertyStatus", label: "Property Status", placeholder: "Ready to Move", options: ["Ready to Move", "Under Construction", "New Launch"] },
    { key: "floorNumber", label: "Floor Number", placeholder: "e.g. 5" },
    { key: "totalFloors", label: "Total Floors", placeholder: "e.g. 10" },
    { key: "transactionType", label: "Transaction Type", placeholder: "Resale", options: ["Resale", "New Booking"] },
    { key: "furnishingStatus", label: "Furnishing Status", placeholder: "Semi-Furnished", options: ["Semi-Furnished", "Fully Furnished", "Unfurnished"] },
    { key: "facing", label: "Facing Direction", placeholder: "East", options: ["East", "North", "North-East", "West", "South"] },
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
    { key: "facing", label: "Facing Direction", placeholder: "East", options: ["East", "North", "North-East", "West", "South"] },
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

export function resolveCategoryKind(typeLabel: string, categories: readonly string[]): PropertyCategoryKind {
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
  return "residential-plot";
}
