import { z } from "zod";

export const inquirySchema = z.object({
  type: z.enum(["plan_trip", "book_tour", "newsletter"]).default("plan_trip"),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(120)
    .optional()
    .or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address."),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  destination_id: z.string().uuid().optional().nullable().or(z.literal("")),
  tour_id: z.string().uuid().optional().nullable().or(z.literal("")),
  travel_dates: z.string().trim().max(120).optional().or(z.literal("")),
  group_size: z
    .union([z.number().int().min(1).max(50), z.nan(), z.undefined()])
    .optional(),
  budget: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  website: z.string().max(200).optional(), // honeypot
});

export type InquiryInput = z.infer<typeof inquirySchema>;
