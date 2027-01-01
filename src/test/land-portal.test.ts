import { describe, expect, it } from "vitest";
import {
  customerPhoneLoginSchema,
  formatCrorePrice,
  landSubmissionSchema,
  MAX_IMAGE_BYTES,
  normalizePhoneDigits,
  parseAmenitiesText,
  slugifyTitle,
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
});
