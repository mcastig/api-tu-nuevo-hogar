const { z } = require("zod");

const appointmentSchema = z.object({
  name: z
    .string({ message: "The name field is required" })
    .trim()
    .min(2, "The name field is required"),

  phone: z
    .string({ message: "The phone field is required" })
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length === 10, "The phone must have 10 digits"),

  condominium: z.string().trim().default("I do not know"),

  contact: z.enum(["Phone", "Whatsapp"], {
    message: 'Contact must be "Phone" or "Whatsapp"',
  }),

  comment: z.string().trim().default("No comment"),

  accepted_terms: z.literal(true, { message: "The terms must be accepted" }),
});

module.exports = { appointmentSchema };
