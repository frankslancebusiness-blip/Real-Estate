import { describe, expect, it } from "vitest";
import { filterProperties, properties } from "@/lib/properties";

describe("properties filtering", () => {
  it("filters properties by minimum and maximum amount in crores", () => {
    const mid = filterProperties({ minAmountCr: 5, maxAmountCr: 15 });
    expect(mid.map((p) => p.slug)).toEqual(["the-banyan-residence", "jacaranda-house"]);
  });

  it("filters by both category and amount range", () => {
    const affordable = filterProperties({
      category: "investment-properties",
      minAmountCr: 0,
      maxAmountCr: 5,
    });
    expect(affordable.map((p) => p.slug)).toEqual([
      "orchid-heights-indiranagar",
      "nandi-vista-plots",
    ]);
  });

  it("provides amenities for every property", () => {
    for (const p of properties) expect(p.amenities.length).toBeGreaterThan(0);
  });
});
