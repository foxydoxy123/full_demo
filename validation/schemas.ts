import { z } from "zod";
import { insertProjectSchema, insertInvestmentSchema } from "../shared/schema";

// Parameter validation schemas
export const idParamSchema = z.object({
  id: z.string().uuid("Invalid project ID format").or(z.string().min(1, "ID is required")),
});

export const sectorParamSchema = z.object({
  sector: z.enum(["property", "it", "agriculture", "energy", "textile", "tourism"], {
    errorMap: () => ({ message: "Invalid sector. Must be one of: property, it, agriculture, energy, textile, tourism" })
  }),
});

// Query validation schemas
export const paginationQuerySchema = z.object({
  page: z.string().transform(val => parseInt(val)).pipe(z.number().min(1)).optional().default("1"),
  limit: z.string().transform(val => parseInt(val)).pipe(z.number().min(1).max(100)).optional().default("10"),
  sort: z.enum(["name", "createdAt", "investmentAmount", "expectedROI"]).optional().default("createdAt"),
  order: z.enum(["asc", "desc"]).optional().default("desc"),
});

export const projectQuerySchema = paginationQuerySchema.extend({
  sector: z.enum(["property", "it", "agriculture", "energy", "textile", "tourism"]).optional(),
  minInvestment: z.string().transform(val => parseFloat(val)).pipe(z.number().min(0)).optional(),
  maxInvestment: z.string().transform(val => parseFloat(val)).pipe(z.number().min(0)).optional(),
  status: z.enum(["active", "completed", "pending"]).optional(),
  location: z.string().min(1).max(100).optional(),
});

// Enhanced project creation schema with additional validation
export const createProjectSchema = insertProjectSchema.extend({
  name: z.string()
    .min(3, "Project name must be at least 3 characters")
    .max(200, "Project name must not exceed 200 characters")
    .regex(/^[a-zA-Z0-9\s\-&().,]+$/, "Project name contains invalid characters"),
  
  description: z.string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must not exceed 2000 characters"),
  
  location: z.string()
    .min(2, "Location must be at least 2 characters")
    .max(100, "Location must not exceed 100 characters")
    .regex(/^[a-zA-Z\s\-,]+$/, "Location contains invalid characters"),
  
  investmentAmount: z.string()
    .refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Investment amount must be a positive number")
    .refine(val => parseFloat(val) <= 10000000, "Investment amount exceeds maximum limit")
    .refine(val => parseFloat(val) >= 1000, "Investment amount must be at least 1000 PKR"),
  
  expectedROI: z.string()
    .refine(val => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, "Expected ROI must be a positive number")
    .refine(val => parseFloat(val) <= 100, "Expected ROI cannot exceed 100%"),
  
  timeline: z.number()
    .min(1, "Timeline must be at least 1 month")
    .max(120, "Timeline cannot exceed 120 months"),
});

// Enhanced investment creation schema
export const createInvestmentSchema = insertInvestmentSchema.extend({
  projectId: z.string()
    .min(1, "Project ID is required")
    .uuid("Invalid project ID format").or(z.string().min(1)),
  
  investorName: z.string()
    .min(2, "Investor name must be at least 2 characters")
    .max(100, "Investor name must not exceed 100 characters")
    .regex(/^[a-zA-Z\s\-.']+$/, "Investor name contains invalid characters"),
  
  amount: z.number()
    .min(1000, "Investment amount must be at least 1000 PKR")
    .max(5000000, "Investment amount exceeds maximum limit")
    .refine(val => Number.isInteger(val), "Investment amount must be a whole number"),
});

// Update project schema
export const updateProjectSchema = createProjectSchema.partial().extend({
  id: z.string().uuid("Invalid project ID format").or(z.string().min(1)),
});

// Security validation schemas
export const apiKeySchema = z.object({
  apiKey: z.string().min(32, "Invalid API key format"),
});

export const federalIdSchema = z.object({
  federalId: z.string().regex(/^GOV-PAK-\d{4}$/, "Invalid Federal ID format"),
});

// Request metadata schema
export const requestMetadataSchema = z.object({
  userAgent: z.string().optional(),
  clientIp: z.string().optional(),
  timestamp: z.string().datetime().optional(),
  requestId: z.string().uuid().optional(),
});

// Export validation helpers
export const validatePositiveNumber = (value: any, fieldName: string) => {
  const num = parseFloat(value);
  if (isNaN(num) || num <= 0) {
    throw new Error(`${fieldName} must be a positive number`);
  }
  return num;
};

export const validatePakistaniPhoneNumber = (phone: string) => {
  const phoneRegex = /^(\+92|0)?3[0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s|-/g, ''));
};

export const validatePakistaniCNIC = (cnic: string) => {
  const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
  return cnicRegex.test(cnic);
};