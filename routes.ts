import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertInvestmentSchema } from "../shared/schema";
import { z } from "zod";
import { config } from "./config";
import { 
  validateRequest, 
  validateParams, 
  validateQuery,
  formatErrorResponse 
} from "./middleware/security";
import {
  idParamSchema,
  sectorParamSchema,
  projectQuerySchema,
  createProjectSchema,
  createInvestmentSchema,
  paginationQuerySchema
} from "./validation/schemas";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all projects with enhanced security and validation
  app.get("/api/projects", 
    validateQuery(projectQuerySchema),
    async (req, res) => {
      try {
        const projects = await storage.getAllProjects();
        
        // Add metadata to response for security tracking
        res.json({
          data: projects,
          metadata: {
            total: projects.length,
            timestamp: new Date().toISOString(),
            governmentId: config.federal.governmentId,
          }
        });
      } catch (error) {
        res.status(500).json(formatErrorResponse("Failed to fetch projects"));
      }
    }
  );

  // Get projects by sector with validation
  app.get("/api/projects/sector/:sector", 
    validateParams(sectorParamSchema),
    async (req, res) => {
      try {
        const { sector } = req.params;
        const projects = await storage.getProjectsBySector(sector as any);
        
        res.json({
          data: projects,
          metadata: {
            sector,
            count: projects.length,
            timestamp: new Date().toISOString(),
            governmentId: config.federal.governmentId,
          }
        });
      } catch (error) {
        res.status(500).json(formatErrorResponse("Failed to fetch projects by sector"));
      }
    }
  );

  // Get single project with validation
  app.get("/api/projects/:id", 
    validateParams(idParamSchema),
    async (req, res) => {
      try {
        const { id } = req.params;
        const project = await storage.getProject(id);
        
        if (!project) {
          return res.status(404).json(formatErrorResponse("Project not found", 404));
        }
        
        res.json({
          data: project,
          metadata: {
            accessed: new Date().toISOString(),
            governmentId: config.federal.governmentId,
          }
        });
      } catch (error) {
        res.status(500).json(formatErrorResponse("Failed to fetch project"));
      }
    }
  );

  // Create new project with enhanced validation and security
  app.post("/api/projects", 
    validateRequest(createProjectSchema),
    async (req, res) => {
      try {
        const validatedData = req.body;
        
        // Additional business logic validation
        const existingProjects = await storage.getAllProjects();
        const duplicateProject = existingProjects.find(p => 
          p.name.toLowerCase() === validatedData.name.toLowerCase() &&
          p.location.toLowerCase() === validatedData.location.toLowerCase()
        );
        
        if (duplicateProject) {
          return res.status(409).json(formatErrorResponse(
            "A project with similar name and location already exists", 
            409
          ));
        }
        
        const project = await storage.createProject(validatedData);
        
        res.status(201).json({
          data: project,
          metadata: {
            created: new Date().toISOString(),
            governmentId: config.federal.governmentId,
            message: "Project created successfully",
          }
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json(formatErrorResponse("Validation failed", 400, error.errors));
        }
        res.status(500).json(formatErrorResponse("Failed to create project"));
      }
    }
  );

  // Create investment with enhanced validation
  app.post("/api/investments", 
    validateRequest(createInvestmentSchema),
    async (req, res) => {
      try {
        const validatedData = req.body;
        
        // Verify project exists before creating investment
        const project = await storage.getProject(validatedData.projectId);
        if (!project) {
          return res.status(404).json(formatErrorResponse("Project not found", 404));
        }
        
        // Check if project is still accepting investments
        if (project.status !== "active") {
          return res.status(400).json(formatErrorResponse(
            "Project is not currently accepting investments", 
            400
          ));
        }
        
        const investment = await storage.createInvestment(validatedData);
        
        res.status(201).json({
          data: investment,
          metadata: {
            created: new Date().toISOString(),
            projectName: project.name,
            governmentId: config.federal.governmentId,
            message: "Investment recorded successfully",
          }
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json(formatErrorResponse("Validation failed", 400, error.errors));
        }
        res.status(500).json(formatErrorResponse("Failed to create investment"));
      }
    }
  );

  // Get analytics data with security metadata
  app.get("/api/analytics", async (req, res) => {
    try {
      const [
        totalInvestmentBySector,
        projectCountBySector,
        totalInvestmentAmount,
        totalProjectCount,
        totalInvestorCount
      ] = await Promise.all([
        storage.getTotalInvestmentBySector(),
        storage.getProjectCountBySector(),
        storage.getTotalInvestmentAmount(),
        storage.getTotalProjectCount(),
        storage.getTotalInvestorCount()
      ]);

      res.json({
        data: {
          totalInvestmentBySector,
          projectCountBySector,
          totalInvestmentAmount,
          totalProjectCount,
          totalInvestorCount,
          successRate: 85 // Static success rate for demo
        },
        metadata: {
          generated: new Date().toISOString(),
          currency: config.federal.currency,
          timezone: config.federal.timezone,
          governmentId: config.federal.governmentId,
        }
      });
    } catch (error) {
      res.status(500).json(formatErrorResponse("Failed to fetch analytics"));
    }
  });

  // Image upload endpoint (placeholder for future implementation)
  app.post("/api/upload-images", async (req, res) => {
    try {
      // For now, return mock URLs - in production, integrate with cloud storage
      const mockImageUrls = [
        "https://via.placeholder.com/800x600/4CAF50/FFFFFF?text=Project+Image+1",
        "https://via.placeholder.com/800x600/2196F3/FFFFFF?text=Project+Image+2"
      ];
      
      res.json({
        data: { imageUrls: mockImageUrls },
        metadata: {
          uploaded: new Date().toISOString(),
          governmentId: config.federal.governmentId,
          message: "Images uploaded successfully (mock implementation)"
        }
      });
    } catch (error) {
      res.status(500).json(formatErrorResponse("Failed to upload images"));
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
