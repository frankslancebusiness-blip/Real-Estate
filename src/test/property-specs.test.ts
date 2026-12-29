import { describe, expect, it } from "vitest";
import { landRecordToProperty, type LandRecord } from "@/lib/land-portal";
import {
  buildPropertyHighlights,
  calculatePricePerUnit,
  extractSpecRows,
  generatePropertyDescription,
} from "@/lib/property-specs";

describe("dynamic property specifications and contact protection", () => {
  it("extracts only non-empty apartment specs and combines floor counts", () => {
    const rows = extractSpecRows({
      type: "Residential Apartment",
      categories: ["residential-apartments"],
      price: "₹4.2 Cr",
      areaSqFt: 2150,
      bedrooms: 3,
      bathrooms: 3,
      specs: {
        bhk: "3 BHK",
        superBuiltUpArea: "2,450 sq.ft",
        propertyStatus: "Ready to Move",
        floorNumber: "5",
        totalFloors: "10",
        transactionType: "Resale",
        furnishingStatus: "Semi-Furnished",
        facing: "East",
        balconies: "2",
        carpetArea: "",
      },
    });

    expect(rows.some((r) => r.label === "Floor" && r.value === "5 out of 10")).toBe(true);
    expect(rows.some((r) => r.label === "Configuration" && r.value === "3 BHK")).toBe(true);
    expect(rows.some((r) => r.label === "Carpet Area")).toBe(false);
    expect(rows.some((r) => r.label === "Soil Type")).toBe(false);
  });

  it("extracts residential plot dimensions and excludes apartment-only fields", () => {
    const rows = extractSpecRows({
      type: "Residential Plot",
      categories: ["residential-plots"],
      price: "₹1.35 Cr",
      areaSqFt: 2400,
      specs: {
        plotArea: "2,400 sq.ft",
        plotLength: "60 ft",
        plotWidth: "40 ft",
        facing: "East",
        roadWidth: "40 ft",
        cornerPlot: "Yes",
        boundaryWall: "Available",
        approvalAuthority: "BDA",
        ownershipType: "Freehold",
        transactionType: "Resale",
      },
    });

    expect(rows.some((r) => r.label === "Dimensions" && r.value === "60 × 40 ft")).toBe(true);
    expect(rows.some((r) => r.label === "Price / sq.ft")).toBe(true);
    expect(rows.some((r) => r.label === "Approval" && r.value === "BDA")).toBe(true);
    expect(rows.some((r) => r.label === "Furnishing")).toBe(false);
  });

  it("calculates price per unit across sq.ft, sq.yd, acres, guntas and cents", () => {
    expect(calculatePricePerUnit("₹2.4 Cr", 2400, "sq.ft")).toBe("₹10,000 / sq.ft");
    expect(calculatePricePerUnit("₹5 Cr", 217800, "acres", { totalLandArea: "5 Acres" })).toBe(
      "₹1 Cr / Acre",
    );
    expect(calculatePricePerUnit("₹90 Lakh", 900, "sq.yd")).toBe("₹90,000 / sq.yd");
    expect(calculatePricePerUnit("₹40 Lakh", 1089, "guntas")).toBe("₹40,00,000 / Gunta");
    expect(calculatePricePerUnit("₹20 Lakh", 435.6, "cents")).toBe("₹20,00,000 / Cent");
  });

  it("builds highlights and natural fallback descriptions without inventing claims", () => {
    const highlights = buildPropertyHighlights({
      type: "Agricultural / Estate Land",
      categories: ["investment-properties"],
      negotiable: true,
      specs: {
        facing: "North",
        borewellAvailability: "2 Active Borewells",
      },
      amenities: ["Drip irrigation"],
    });
    expect(highlights).toContain("North Facing Property");
    expect(highlights).toContain("Borewell Available");
    expect(highlights).toContain("Negotiable Price");

    const desc = generatePropertyDescription({
      title: "Devanahalli Farm Estate",
      location: "Devanahalli, Bengaluru",
      type: "Agricultural / Estate Land",
      categories: ["investment-properties"],
      areaSqFt: 217800,
      areaUnit: "acres",
      specs: {
        totalLandArea: "5 Acres",
        soilType: "Red Soil",
        waterSource: "Borewell",
      },
    });
    expect(desc).toContain("5 Acres");
    expect(desc).toContain("Devanahalli, Bengaluru");
    expect(desc).toContain("red soil");
  });

  it("never exposes submitted customer phone or email in public property mapping", () => {
    const record: LandRecord = {
      id: "land-secret-check",
      slug: "private-plot",
      title: "Private Owner Plot",
      location: "Yelahanka, Bengaluru",
      type: "Residential Plot",
      categories: ["residential-plots"],
      price: "₹2 Cr",
      priceCrores: 2,
      areaSqFt: 2400,
      areaLabel: "Plot area",
      images: ["/img.jpg"],
      summary: "Summary text",
      description: "Detailed plot description here.",
      amenities: ["Clear title"],
      submittedBy: "customer",
      customerId: "cust-1",
      customerName: "Private Owner",
      customerPhone: "+91 99999 00000",
      customerEmail: "secret@owner.example",
      status: "approved",
      createdAt: "2026-12-30T00:00:00.000Z",
      updatedAt: "2026-12-30T00:00:00.000Z",
    };

    const publicView = landRecordToProperty(record);
    const serialized = JSON.stringify(publicView);
    expect(serialized).not.toContain("99999");
    expect(serialized).not.toContain("secret@owner.example");
    expect(serialized).not.toContain("cust-1");
  });
});
