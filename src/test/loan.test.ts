import { describe, expect, it } from "vitest";
import { homeLoanApplicationSchema } from "@/lib/home-loan";
import { monthlyPayment, priceInRupees } from "@/lib/loan";
import { properties } from "@/lib/properties";

describe("home loan calculator", () => {
  it("gives the standard EMI for ₹1 Cr at 9% over 20 years", () => {
    expect(Math.round(monthlyPayment(10_000_000, 9, 20))).toBe(89_973);
  });

  it("splits the loan evenly when the interest rate is zero", () => {
    expect(monthlyPayment(1_200_000, 0, 10)).toBe(10_000);
  });

  it("reads listing prices in crore and lakh", () => {
    expect(priceInRupees("₹4.2 Cr")).toBe(42_000_000);
    expect(priceInRupees("₹85 Lakh")).toBe(8_500_000);
    expect(priceInRupees("Price on request")).toBeUndefined();
  });

  it("can read the price of every listing", () => {
    for (const p of properties) expect(priceInRupees(p.price), p.slug).toBeGreaterThan(0);
  });

  it("validates home loan application enquiries", () => {
    const valid = homeLoanApplicationSchema.safeParse({
      fullName: "Karthik Nair",
      phone: "+91 98450 11223",
      email: "karthik@example.com",
      employmentType: "Salaried",
      loanType: "Bank Loan",
      propertyReference: "Orchid Heights — Indiranagar, Bengaluru (₹4.2 Cr)",
      loanAmountCr: 3.2,
      tenureYears: 20,
      message: "Looking for HDFC or SBI pre-approval.",
    });
    expect(valid.success).toBe(true);

    const pvtLoanValid = homeLoanApplicationSchema.safeParse({
      fullName: "Karthik Nair",
      phone: "+91 98450 11223",
      email: "karthik@example.com",
      employmentType: "Business Owner",
      loanType: "Pvt Loan",
      propertyReference: "Custom Property / Land Budget",
      loanAmountCr: 2,
      tenureYears: 10,
      message: "",
    });
    expect(pvtLoanValid.success).toBe(true);
  });
});
