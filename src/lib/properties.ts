import villa from "@/assets/villa.jpg";
import apartment from "@/assets/apartment.jpg";
import penthouse from "@/assets/penthouse.jpg";
import commercial from "@/assets/commercial.jpg";
import house from "@/assets/house.jpg";
import plot from "@/assets/plot.jpg";
import { priceInRupees } from "./loan";
import type {
  AreaUnit,
  AvailabilityStatus,
  NearbyLandmark,
  PropertySpecs,
} from "./property-specs";

export const categories = [
  {
    slug: "luxury-villas",
    name: "Luxury Villas",
    blurb: "Private estates and gated-community villas with gardens and pools.",
  },
  {
    slug: "residential-apartments",
    name: "Residential Apartments",
    blurb: "Penthouses and family apartments in the city's best addresses.",
  },
  {
    slug: "commercial-properties",
    name: "Commercial Properties",
    blurb: "Grade A offices, retail and boutique commercial buildings.",
  },
  {
    slug: "independent-houses",
    name: "Independent Houses",
    blurb: "Standalone homes on quiet, established residential streets.",
  },
  {
    slug: "residential-plots",
    name: "Residential Plots",
    blurb: "Approved plots in planned layouts with clear titles.",
  },
  {
    slug: "investment-properties",
    name: "Investment Properties",
    blurb: "Assets chosen for rental yield and long-term appreciation.",
  },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export type Property = {
  id?: string | undefined;
  propertyCode?: string | undefined;
  slug: string;
  title: string;
  location: string;
  type: string;
  categories: CategorySlug[];
  price: string;
  bedrooms?: number | undefined;
  bathrooms?: number | undefined;
  areaSqFt: number;
  areaUnit?: AreaUnit | undefined;
  areaLabel: string;
  negotiable?: boolean | undefined;
  availabilityStatus?: AvailabilityStatus | undefined;
  mapQuery?: string | undefined;
  image: string;
  images?: string[] | undefined;
  summary: string;
  description: string;
  amenities: string[];
  specs?: PropertySpecs | undefined;
  nearbyLandmarks?: NearbyLandmark[] | undefined;
};

export const properties: Property[] = [
  {
    id: "aur-curated-1",
    propertyCode: "AUR-101",
    slug: "the-banyan-residence",
    title: "The Banyan Residence",
    location: "Whitefield, Bengaluru",
    type: "Luxury Villa",
    categories: ["luxury-villas"],
    price: "₹12.5 Cr",
    bedrooms: 5,
    bathrooms: 6,
    areaSqFt: 6800,
    areaUnit: "sq.ft",
    areaLabel: "Built-up area",
    negotiable: true,
    availabilityStatus: "Available",
    mapQuery: "Whitefield, Bengaluru, Karnataka",
    image: villa,
    summary: "A five-bedroom garden villa with a lap pool in a gated community.",
    description:
      "Set on a corner plot inside a low-density gated community, The Banyan Residence opens every living space to its garden. Stone, timber screens and deep verandahs keep the interiors cool, while a 20-metre lap pool runs the length of the lawn.",
    amenities: [
      "20 m lap pool and landscaped garden",
      "Double-height living room",
      "Home theatre and private study",
      "Staff quarters with separate entry",
      "Parking for four cars",
      "Clubhouse and 24-hour security",
    ],
    specs: {
      bhk: "5 BHK",
      plotArea: "8,200 sq.ft",
      builtUpArea: "6,800 sq.ft",
      carpetArea: "5,900 sq.ft",
      totalFloors: "G+1",
      balconies: "3",
      facing: "North",
      furnishingStatus: "Semi-Furnished",
      carParking: "4 Cars",
      privateGarden: "Available",
      swimmingPool: "20 m Private Lap Pool",
      terrace: "Available",
      gatedCommunity: "Yes",
      propertyAge: "2 Years",
      security: "24x7 Gated Security",
      propertyStatus: "Ready to Move",
      transactionType: "Resale",
    },
    nearbyLandmarks: [
      { category: "Metro Station", name: "Whitefield Kadugodi Metro", distance: "3.2 km" },
      { category: "School", name: "Deens Academy Whitefield", distance: "1.8 km" },
      { category: "Hospital", name: "Manipal Hospital Whitefield", distance: "2.4 km" },
      { category: "Shopping Centre", name: "Nexus Shantiniketan", distance: "3.8 km" },
    ],
  },
  {
    id: "aur-curated-2",
    propertyCode: "AUR-102",
    slug: "skyline-penthouse-lavelle",
    title: "Skyline Penthouse",
    location: "Lavelle Road, Bengaluru",
    type: "Penthouse Apartment",
    categories: ["residential-apartments"],
    price: "₹18.9 Cr",
    bedrooms: 4,
    bathrooms: 5,
    areaSqFt: 5400,
    areaUnit: "sq.ft",
    areaLabel: "Carpet area",
    negotiable: false,
    availabilityStatus: "Available",
    mapQuery: "Lavelle Road, Bengaluru, Karnataka",
    image: penthouse,
    summary: "A full-floor penthouse with a private terrace over the city centre.",
    description:
      "Occupying the entire top floor, this penthouse pairs a 1,200 sq ft terrace with uninterrupted views across Cubbon Park. Interiors are finished in oak, honed stone and brass, with a private lift lobby and a chef's kitchen.",
    amenities: [
      "Private lift lobby",
      "1,200 sq ft sky terrace",
      "Chef's kitchen with island",
      "Smart home lighting and climate",
      "Three reserved parking bays",
      "Concierge and residents' lounge",
    ],
    specs: {
      bhk: "4 BHK Penthouse",
      superBuiltUpArea: "6,250 sq.ft",
      carpetArea: "5,400 sq.ft",
      propertyStatus: "Ready to Move",
      floorNumber: "12",
      totalFloors: "12",
      transactionType: "Resale",
      furnishingStatus: "Fully Furnished",
      facing: "North-East",
      balconies: "2 + Sky Terrace",
      propertyAge: "1 Year",
      carParking: "3 Covered Bays",
      liftAvailability: "Private Lift Lobby",
      ownershipType: "Freehold",
      maintenanceCharges: "₹18,500 / month",
    },
    nearbyLandmarks: [
      { category: "Metro Station", name: "Cubbon Park Metro", distance: "900 m" },
      { category: "Shopping Centre", name: "UB City Mall", distance: "350 m" },
      { category: "Hospital", name: "St. Martha's Hospital", distance: "1.6 km" },
      { category: "School", name: "Bishop Cotton Boys' School", distance: "850 m" },
    ],
  },
  {
    id: "aur-curated-3",
    propertyCode: "AUR-103",
    slug: "orchid-heights-indiranagar",
    title: "Orchid Heights",
    location: "Indiranagar, Bengaluru",
    type: "3 BHK Apartment",
    categories: ["residential-apartments", "investment-properties"],
    price: "₹4.2 Cr",
    bedrooms: 3,
    bathrooms: 3,
    areaSqFt: 2150,
    areaUnit: "sq.ft",
    areaLabel: "Carpet area",
    negotiable: true,
    availabilityStatus: "Available",
    mapQuery: "Indiranagar 100 Feet Road, Bengaluru, Karnataka",
    image: apartment,
    summary: "A bright three-bedroom home a short walk from 100 Feet Road.",
    description:
      "Orchid Heights is a boutique tower of 42 residences with planted balconies on every floor. This east-facing apartment has cross-ventilated bedrooms, a wide living and dining room, and strong rental demand from the neighbourhood.",
    amenities: [
      "East-facing with two balconies",
      "Rooftop pool and gym",
      "Two covered parking bays",
      "Walk to metro and 100 Feet Road",
      "Power backup for all points",
      "Ready to move in",
    ],
    specs: {
      bhk: "3 BHK",
      superBuiltUpArea: "2,450 sq.ft",
      carpetArea: "2,150 sq.ft",
      propertyStatus: "Ready to Move",
      floorNumber: "5",
      totalFloors: "10",
      transactionType: "Resale",
      furnishingStatus: "Semi-Furnished",
      facing: "East",
      balconies: "2",
      propertyAge: "3 Years",
      carParking: "2 Covered",
      liftAvailability: "Available",
      ownershipType: "Freehold",
      maintenanceCharges: "₹8,200 / month",
    },
    nearbyLandmarks: [
      { category: "Metro Station", name: "Indiranagar Metro", distance: "650 m" },
      { category: "Hospital", name: "Manipal Hospital Old Airport Rd", distance: "2.1 km" },
      { category: "School", name: "National Public School Indiranagar", distance: "1.4 km" },
    ],
  },
  {
    id: "aur-curated-4",
    propertyCode: "AUR-104",
    slug: "meridian-business-court",
    title: "Meridian Business Court",
    location: "Outer Ring Road, Bellandur",
    type: "Commercial Building",
    categories: ["commercial-properties", "investment-properties"],
    price: "₹32 Cr",
    areaSqFt: 24000,
    areaUnit: "sq.ft",
    areaLabel: "Leasable area",
    negotiable: true,
    availabilityStatus: "Available",
    mapQuery: "Bellandur Outer Ring Road, Bengaluru, Karnataka",
    image: commercial,
    summary: "A six-floor boutique office building on the technology corridor.",
    description:
      "Meridian Business Court offers six efficient floor plates behind a bronze-finned glass facade, with a double-height lobby and two basement levels of parking. The building is suited to a single corporate occupier or floor-by-floor leasing.",
    amenities: [
      "Six floors of 4,000 sq ft each",
      "Double-height reception lobby",
      "Two basement parking levels",
      "Centralised air conditioning",
      "Full power backup",
      "Frontage on the Outer Ring Road",
    ],
    specs: {
      commercialType: "Boutique Office Building",
      builtUpArea: "24,000 sq.ft",
      carpetArea: "20,400 sq.ft",
      floorNumber: "Entire Building",
      totalFloors: "6 + 2 Basements",
      frontage: "90 ft Main ORR",
      roadWidth: "150 ft Outer Ring Road",
      washrooms: "12",
      carParking: "2 Basement Levels",
      liftAvailability: "2 Passenger + 1 Service",
      powerBackup: "100% DG Backup",
      furnishingStatus: "Warm Shell",
      suitableBusinessTypes: "Corporate HQ, Technology Office, Co-Working, Showroom",
      propertyStatus: "Ready to Move",
      ownershipType: "Freehold",
      transactionType: "Resale",
    },
    nearbyLandmarks: [
      { category: "Highway", name: "Outer Ring Road Tech Corridor", distance: "100 m" },
      { category: "Hospital", name: "Sakra World Hospital", distance: "1.9 km" },
      { category: "Bus Stop", name: "Bellandur Junction BMTC", distance: "450 m" },
    ],
  },
  {
    id: "aur-curated-5",
    propertyCode: "AUR-105",
    slug: "jacaranda-house",
    title: "Jacaranda House",
    location: "Jayanagar, Bengaluru",
    type: "Independent House",
    categories: ["independent-houses"],
    price: "₹7.8 Cr",
    bedrooms: 4,
    bathrooms: 4,
    areaSqFt: 3600,
    areaUnit: "sq.ft",
    areaLabel: "Built-up area",
    negotiable: true,
    availabilityStatus: "Available",
    mapQuery: "Jayanagar 4th Block, Bengaluru, Karnataka",
    image: house,
    summary: "A four-bedroom family home on a tree-lined street in Jayanagar.",
    description:
      "Jacaranda House sits on a 40 by 60 plot in one of the city's most established neighbourhoods. A brick and plaster facade, teak joinery and a central skylit stairwell give the house warmth and plenty of daylight.",
    amenities: [
      "40 × 60 ft plot",
      "Skylit central stairwell",
      "Teak doors and windows",
      "Front garden and terrace",
      "Covered parking for two cars",
      "Close to schools and parks",
    ],
    specs: {
      plotArea: "2,400 sq.ft",
      builtUpArea: "3,600 sq.ft",
      bhk: "4 BHK",
      totalFloors: "G+1",
      facing: "East",
      furnishingStatus: "Semi-Furnished",
      carParking: "2 Covered Cars",
      propertyAge: "4 Years",
      waterSupply: "Cauvery & Borewell",
      terrace: "Available",
      ownershipType: "Freehold",
      transactionType: "Resale",
      propertyStatus: "Ready to Move",
    },
    nearbyLandmarks: [
      { category: "Metro Station", name: "Jayanagar Metro", distance: "1.1 km" },
      { category: "Shopping Centre", name: "Jayanagar 4th Block Complex", distance: "750 m" },
      { category: "Hospital", name: "Apollo Specialty Hospital", distance: "1.3 km" },
    ],
  },
  {
    id: "aur-curated-6",
    propertyCode: "AUR-106",
    slug: "nandi-vista-plots",
    title: "Nandi Vista Plots",
    location: "Devanahalli, North Bengaluru",
    type: "Residential Plot",
    categories: ["residential-plots", "investment-properties"],
    price: "₹1.35 Cr",
    areaSqFt: 2400,
    areaUnit: "sq.ft",
    areaLabel: "Plot area",
    negotiable: true,
    availabilityStatus: "Available",
    mapQuery: "Devanahalli, North Bengaluru, Karnataka",
    image: plot,
    summary: "Approved 2,400 sq ft plots in a gated layout near the airport.",
    description:
      "Nandi Vista is a planned gated layout with tree-lined roads, underground utilities and a clubhouse, twenty minutes from the international airport. Plots come with clear titles and approvals in place, ready for registration.",
    amenities: [
      "Approved gated layout",
      "Clear title, ready to register",
      "Underground power and water lines",
      "Clubhouse with pool",
      "20 minutes to the airport",
      "Views towards Nandi Hills",
    ],
    specs: {
      plotArea: "2,400 sq.ft",
      plotLength: "60 ft",
      plotWidth: "40 ft",
      facing: "East",
      roadWidth: "40 ft",
      cornerPlot: "Yes",
      boundaryWall: "Compound Wall",
      gatedCommunity: "Yes",
      openSides: "2 Open Sides",
      permittedFloors: "G+3 Floors",
      ownershipType: "Freehold",
      approvalAuthority: "BIAAPA / RERA",
      transactionType: "Resale",
      waterSupply: "Underground Line",
      electricityAvailability: "Underground Cabling",
      possessionStatus: "Immediate",
    },
    nearbyLandmarks: [
      { category: "Airport", name: "Kempegowda International Airport", distance: "16 km" },
      { category: "Highway", name: "Bellary Road NH 44", distance: "1.5 km" },
      { category: "School", name: "Akash International School", distance: "4.2 km" },
    ],
  },
];

export function getProperty(slug: string) {
  return properties.find((p) => p.slug === slug);
}

export function categoryName(slug: string | undefined) {
  return categories.find((c) => c.slug === slug)?.name;
}

export const MIN_AMOUNT_CR = 0;
export const MAX_AMOUNT_CR = 35;

export function propertyAmountCrores(property: Property): number {
  const rupees = priceInRupees(property.price);
  return rupees ? rupees / 10_000_000 : 0;
}

export function filterProperties(options: {
  category?: CategorySlug | undefined;
  minAmountCr?: number | undefined;
  maxAmountCr?: number | undefined;
  items?: readonly Property[] | undefined;
}): Property[] {
  const {
    category,
    minAmountCr = MIN_AMOUNT_CR,
    maxAmountCr = MAX_AMOUNT_CR,
    items = properties,
  } = options;
  return items.filter((p) => {
    if (category && !p.categories.includes(category)) return false;
    const amount = propertyAmountCrores(p);
    if (amount < minAmountCr || amount > maxAmountCr) return false;
    return true;
  });
}
