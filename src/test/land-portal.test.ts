import { describe, expect, it } from "vitest";
import {
  customerPhoneLoginSchema,
  formatCrorePrice,
  landRecordToProperty,
  landSubmissionSchema,
  MAX_IMAGE_BYTES,
  normalizePhoneDigits,
  parseAmenitiesText,
  slugifyTitle,
  validateDocumentFile,
  validateImageFile,
} from "@/lib/land-portal";

describe("land portal validation and helpers", () => {
  it("formats Crore and Lakh amounts cleanly", () => {
    expect(formatCrorePrice(2.5)).toBe("₹2.5 Cr");
    expect(formatCrorePrice(0.85)).toBe("₹85 Lakh");
  });

  it("parses comma and newline separated amenities", () => {
    expect(parseAmenitiesText("Clear title, 40 ft road\nGated security")).toEqual([
      "Clear title",
      "40 ft road",
      "Gated security",
    ]);
    expect(parseAmenitiesText("")).toEqual(["Clear title", "Verified site details"]);
  });

  it("validates land submissions requiring at least one image", () => {
    const missingImage = landSubmissionSchema.safeParse({
      title: "East Facing Corner Plot",
      location: "Whitefield, Bengaluru",
      type: "Residential Plot",
      priceCrores: 3.2,
      areaSqFt: 2400,
      images: [],
      description: "Approved plot in a quiet residential layout with clear title.",
    });
    expect(missingImage.success).toBe(false);

    const valid = landSubmissionSchema.safeParse({
      title: "East Facing Corner Plot",
      location: "Whitefield, Bengaluru",
      type: "Residential Plot",
      priceCrores: 3.2,
      areaSqFt: 2400,
      images: ["/api/uploads/sample.jpg"],
      description: "Approved plot in a quiet residential layout with clear title.",
    });
    expect(valid.success).toBe(true);
    expect(slugifyTitle("East Facing Corner Plot!")).toBe("east-facing-corner-plot");
  });

  it("enforces max 5 MB and valid image formats in validateImageFile", () => {
    const ok = validateImageFile({ name: "plot.jpg", type: "image/jpeg", size: MAX_IMAGE_BYTES });
    expect(ok.ok).toBe(true);

    const tooLarge = validateImageFile({
      name: "huge.png",
      type: "image/png",
      size: MAX_IMAGE_BYTES + 1,
    });
    expect(tooLarge.ok).toBe(false);

    const badType = validateImageFile({ name: "doc.pdf", type: "application/pdf", size: 1024 });
    expect(badType.ok).toBe(false);
  });

  it("validates and normalizes phone sign-in numbers", () => {
    expect(normalizePhoneDigits("+91 98450 12345")).toBe("9845012345");
    expect(customerPhoneLoginSchema.safeParse({ phone: "+91 98450 12345" }).success).toBe(true);
    expect(customerPhoneLoginSchema.safeParse({ phone: "12345" }).success).toBe(false);
  });

  it("validates Patta/Approval PDF & image documents and strips them from public properties", () => {
    expect(
      validateDocumentFile({ name: "patta.pdf", type: "application/pdf", size: 250_000 }).ok,
    ).toBe(true);
    expect(
      validateDocumentFile({ name: "oversized.pdf", type: "application/pdf", size: MAX_IMAGE_BYTES + 1 })
        .ok,
    ).toBe(false);
    expect(validateDocumentFile({ name: "script.exe", type: "application/x-msdownload", size: 100 }).ok).toBe(
      false,
    );

    const pub = landRecordToProperty({
      id: "land-1",
      slug: "patta-verified-plot",
      title: "Patta Verified Plot",
      location: "Yelahanka, Bengaluru",
      type: "Residential Plot",
      categories: ["residential-plots"],
      price: "₹3 Cr",
      priceCrores: 3,
      areaSqFt: 2400,
      areaLabel: "Plot area",
      images: ["/api/uploads/sample.jpg"],
      pattaDocument: { url: "/api/uploads/patta.pdf", name: "patta.pdf" },
      approvalDocument: { url: "/api/uploads/approval.pdf", name: "bda-approval.pdf" },
      summary: "Verified residential plot.",
      description: "Residential plot with full legal documentation.",
      amenities: ["Clear title"],
      submittedBy: "customer",
      status: "approved",
      createdAt: "2027-01-01T00:00:00.000Z",
      updatedAt: "2027-01-01T00:00:00.000Z",
    });
    expect("pattaDocument" in pub).toBe(false);
    expect("approvalDocument" in pub).toBe(false);
  });
});
