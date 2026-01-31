import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  schoolId: z.string().uuid("Invalid School ID"),
  year: z.number().int().min(1).max(10), // Assuming user year is 1-10 (e.g. 1st year to PhD)
  studentIdNumber: z.string().min(1, "Student ID Number is required"),
  studentIdFrontUrl: z.string().url("Invalid Student ID Image URL"),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
