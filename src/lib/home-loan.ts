import { z } from "zod";
import { isValidPhone } from "./enquiry";

export const employmentTypeOptions = [
  "Salaried",
  "Self-Employed Professional",
  "Business Owner",
  "NRI",
] as const;

export const loanTypeOptions = ["Bank Loan", "Pvt Loan"] as const;

export const homeLoanApplicationSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(100),
  phone: z
    .string()
    .trim()
    .min(1, "Please enter your phone number.")
    .max(25)
    .refine(isValidPhone, "Enter a valid phone number with 10 to 15 digits."),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  employmentType: z.enum(employmentTypeOptions),
  loanType: z.enum(loanTypeOptions).default("Bank Loan"),
  propertyReference: z.string().trim().min(2, "Please specify a property or budget.").max(140),
  loanAmountCr: z.coerce
    .number()
    .positive("Loan amount must be greater than 0.")
    .max(500, "Please check the loan amount."),
  tenureYears: z.coerce.number().int().min(1).max(30),
  message: z.string().trim().max(2000).default(""),
});

export type HomeLoanApplicationInput = z.infer<typeof homeLoanApplicationSchema>;
