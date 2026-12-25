import { z } from "zod";

export const quoteFormSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Please enter a valid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().regex(/^[0-9+().\-\s]{7,30}$/, "Please enter a valid phone number"),
  message: z.string().trim().min(1, "Please tell us about your project").max(2000, "Project details must be less than 2000 characters"),
});

export type QuoteFormData = z.infer<typeof quoteFormSchema>;

export const emptyQuoteForm: QuoteFormData = {
  name: "",
  email: "",
  phone: "",
  message: "",
};
