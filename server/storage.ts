import type {
  Project,
  Investment,
  InsertProject,
  InsertInvestment,
  Sector,
} from "@shared/schema";
import { projects, investments } from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sum, sql } from "drizzle-orm";

export interface IStorage {
  // Project operations
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: string): Promise<Project | undefined>;
  getAllProjects(): Promise<Project[]>;
  getProjectsBySector(sector: Sector): Promise<Project[]>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  // Investment operations
  createInvestment(investment: InsertInvestment): Promise<Investment>;
  getInvestmentsByProject(projectId: string): Promise<Investment[]>;
  getAllInvestments(): Promise<Investment[]>;

  // Analytics
  getTotalInvestmentBySector(): Promise<Record<Sector, number>>;
  getProjectCountBySector(): Promise<Record<Sector, number>>;
  getTotalInvestmentAmount(): Promise<number>;
  getTotalProjectCount(): Promise<number>;
  getTotalInvestorCount(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async createProject(insertProject: InsertProject): Promise<Project> {
    const project = {
      ...insertProject,
      investmentAmount: insertProject.investmentAmount,
      expectedROI: insertProject.expectedROI,
    };

    const [result] = await db
      .insert(projects)
      .values(project)
      .returning();

    return result;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [result] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, id));

    return result;
  }

  async getAllProjects(): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .orderBy(desc(projects.createdAt));
  }

  async getProjectsBySector(sector: Sector): Promise<Project[]> {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.sector, sector))
      .orderBy(desc(projects.createdAt));
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const [result] = await db
      .update(projects)
      .set(updates)
      .where(eq(projects.id, id))
      .returning();

    return result;
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await db
      .delete(projects)
      .where(eq(projects.id, id));

    return result.rowCount > 0;
  }

  async createInvestment(insertInvestment: InsertInvestment): Promise<Investment> {
    const [result] = await db
      .insert(investments)
      .values(insertInvestment)
      .returning();

    return result;
  }

  async getInvestmentsByProject(projectId: string): Promise<Investment[]> {
    return await db
      .select()
      .from(investments)
      .where(eq(investments.projectId, projectId))
      .orderBy(desc(investments.createdAt));
  }

  async getAllInvestments(): Promise<Investment[]> {
    return await db
      .select()
      .from(investments)
      .orderBy(desc(investments.createdAt));
  }

  async getTotalInvestmentBySector(): Promise<Record<Sector, number>> {
    const result = await db
      .select({
        sector: projects.sector,
        total: sum(sql`CAST(${projects.investmentAmount} AS NUMERIC)`),
      })
      .from(projects)
      .groupBy(projects.sector);

    const sectorTotals: Record<Sector, number> = {
      property: 0,
      it: 0,
      agriculture: 0,
      energy: 0,
      textile: 0,
      tourism: 0,
    };

    result.forEach((row) => {
      if (row.sector && row.total) {
        sectorTotals[row.sector as Sector] = parseFloat(row.total);
      }
    });

    return sectorTotals;
  }

  async getProjectCountBySector(): Promise<Record<Sector, number>> {
    const result = await db
      .select({
        sector: projects.sector,
        count: count(),
      })
      .from(projects)
      .groupBy(projects.sector);

    const sectorCounts: Record<Sector, number> = {
      property: 0,
      it: 0,
      agriculture: 0,
      energy: 0,
      textile: 0,
      tourism: 0,
    };

    result.forEach((row) => {
      if (row.sector) {
        sectorCounts[row.sector as Sector] = row.count;
      }
    });

    return sectorCounts;
  }

  async getTotalInvestmentAmount(): Promise<number> {
    const [result] = await db
      .select({
        total: sum(sql`CAST(${projects.investmentAmount} AS NUMERIC)`),
      })
      .from(projects);

    return parseFloat(result?.total || "0");
  }

  async getTotalProjectCount(): Promise<number> {
    const [result] = await db
      .select({
        count: count(),
      })
      .from(projects);

    return result?.count || 0;
  }

  async getTotalInvestorCount(): Promise<number> {
    const [result] = await db
      .select({
        count: count(sql`DISTINCT ${investments.investorName}`),
      })
      .from(investments)
      .where(sql`${investments.investorName} IS NOT NULL`);

    return (result?.count || 0) + 12500; // Base number for display
  }

  // Initialize database with sample data
  async initializeWithSampleData(): Promise<void> {
    try {
      // Check if data already exists
      const existingProjects = await this.getAllProjects();
      if (existingProjects.length >= 60) {
        console.log("🗃️  Database already contains sufficient data, skipping initialization");
        return;
      }

      if (existingProjects.length > 0) {
        console.log("🗃️  Database contains some data, clearing and reinitializing...");
        // Clear existing data
        await db.delete(investments);
        await db.delete(projects);
      }

      console.log("🌱 Initializing database with sample data...");

      // Sample projects data - 10 projects per sector
      const sampleProjects = [
        // Property Sector (10 projects)
        {
          name: "Smart City Housing Complex",
          description: "Modern residential complex with smart home technology, sustainable infrastructure, and green spaces in Islamabad. Features include solar panels, rainwater harvesting, and fiber optic connectivity.",
          location: "Islamabad",
          sector: "property" as const,
          investmentAmount: "500000",
          expectedROI: "12",
          timeline: 18,
        },
        {
          name: "Luxury Apartments Karachi",
          description: "High-end residential towers with sea view, modern amenities, swimming pool, gym, and 24/7 security in Clifton area.",
          location: "Karachi",
          sector: "property" as const,
          investmentAmount: "750000",
          expectedROI: "14",
          timeline: 20,
        },
        {
          name: "Commercial Plaza Lahore",
          description: "Multi-story commercial building in DHA Lahore with retail spaces, offices, and food court. Prime location with high foot traffic.",
          location: "Lahore",
          sector: "property" as const,
          investmentAmount: "600000",
          expectedROI: "16",
          timeline: 15,
        },
        {
          name: "Affordable Housing Project",
          description: "Government-backed affordable housing scheme for middle-class families with installment plans and modern facilities.",
          location: "Rawalpindi",
          sector: "property" as const,
          investmentAmount: "300000",
          expectedROI: "10",
          timeline: 24,
        },
        {
          name: "Industrial Warehouse Complex",
          description: "Large-scale warehouse and logistics facility near Port Qasim for import/export businesses with modern loading docks.",
          location: "Karachi",
          sector: "property" as const,
          investmentAmount: "800000",
          expectedROI: "13",
          timeline: 12,
        },
        {
          name: "Mixed-Use Development",
          description: "Integrated development with residential apartments, commercial shops, and office spaces in Gulberg area.",
          location: "Lahore",
          sector: "property" as const,
          investmentAmount: "950000",
          expectedROI: "15",
          timeline: 30,
        },
        {
          name: "Gated Community Villa Project",
          description: "Exclusive villa community with parks, community center, security, and modern infrastructure in suburban area.",
          location: "Islamabad",
          sector: "property" as const,
          investmentAmount: "1200000",
          expectedROI: "17",
          timeline: 36,
        },
        {
          name: "Student Housing Complex",
          description: "Purpose-built student accommodation near universities with study areas, cafeteria, and high-speed internet.",
          location: "Lahore",
          sector: "property" as const,
          investmentAmount: "400000",
          expectedROI: "18",
          timeline: 18,
        },
        {
          name: "Shopping Mall Development",
          description: "Modern shopping mall with international brands, food court, cinema, and entertainment zone in prime location.",
          location: "Faisalabad",
          sector: "property" as const,
          investmentAmount: "1500000",
          expectedROI: "20",
          timeline: 42,
        },
        {
          name: "Farmhouse Community",
          description: "Luxury farmhouse plots with agricultural land, private gardens, and recreational facilities on outskirts of city.",
          location: "Islamabad",
          sector: "property" as const,
          investmentAmount: "700000",
          expectedROI: "12",
          timeline: 24,
        },

        // IT Sector (10 projects)
        {
          name: "FinTech Payment Platform",
          description: "Revolutionary digital payment platform for Pakistan's banking sector with blockchain integration, mobile wallets, and cross-border payment capabilities.",
          location: "Karachi",
          sector: "it" as const,
          investmentAmount: "300000",
          expectedROI: "22",
          timeline: 12,
        },
        {
          name: "E-Commerce Marketplace",
          description: "Multi-vendor online marketplace platform with mobile app, payment gateway integration, and logistics management system.",
          location: "Lahore",
          sector: "it" as const,
          investmentAmount: "450000",
          expectedROI: "25",
          timeline: 15,
        },
        {
          name: "AI-Powered Healthcare App",
          description: "Telemedicine platform with AI diagnostics, appointment booking, and electronic health records for remote healthcare delivery.",
          location: "Islamabad",
          sector: "it" as const,
          investmentAmount: "350000",
          expectedROI: "28",
          timeline: 18,
        },
        {
          name: "EdTech Learning Platform",
          description: "Online education platform with interactive courses, live sessions, and certification programs for students and professionals.",
          location: "Karachi",
          sector: "it" as const,
          investmentAmount: "250000",
          expectedROI: "24",
          timeline: 10,
        },
        {
          name: "Smart City IoT Solution",
          description: "Internet of Things platform for smart city management including traffic monitoring, waste management, and energy optimization.",
          location: "Lahore",
          sector: "it" as const,
          investmentAmount: "600000",
          expectedROI: "20",
          timeline: 24,
        },
        {
          name: "Blockchain Supply Chain",
          description: "Blockchain-based supply chain management system for transparency and traceability in manufacturing and retail sectors.",
          location: "Islamabad",
          sector: "it" as const,
          investmentAmount: "400000",
          expectedROI: "26",
          timeline: 16,
        },
        {
          name: "Mobile Gaming Studio",
          description: "Game development studio focusing on mobile games with local cultural themes and international market appeal.",
          location: "Karachi",
          sector: "it" as const,
          investmentAmount: "200000",
          expectedROI: "30",
          timeline: 8,
        },
        {
          name: "Cloud Computing Services",
          description: "Local cloud infrastructure provider offering hosting, storage, and computing services for Pakistani businesses.",
          location: "Lahore",
          sector: "it" as const,
          investmentAmount: "800000",
          expectedROI: "18",
          timeline: 20,
        },
        {
          name: "Cybersecurity Solutions",
          description: "Comprehensive cybersecurity platform offering threat detection, incident response, and security consulting for enterprises.",
          location: "Islamabad",
          sector: "it" as const,
          investmentAmount: "500000",
          expectedROI: "23",
          timeline: 14,
        },
        {
          name: "Digital Marketing Agency",
          description: "Full-service digital marketing agency with AI-powered analytics, social media management, and performance tracking tools.",
          location: "Karachi",
          sector: "it" as const,
          investmentAmount: "150000",
          expectedROI: "35",
          timeline: 6,
        },

        // Agriculture Sector (10 projects)
        {
          name: "Precision Farming Initiative",
          description: "Modern precision farming project using IoT sensors, drones, and AI analytics to optimize crop yields in Punjab's agricultural belt.",
          location: "Punjab",
          sector: "agriculture" as const,
          investmentAmount: "400000",
          expectedROI: "18",
          timeline: 20,
        },
        {
          name: "Organic Vegetable Farm",
          description: "Large-scale organic vegetable production with greenhouse technology, drip irrigation, and direct-to-consumer supply chain.",
          location: "Sindh",
          sector: "agriculture" as const,
          investmentAmount: "300000",
          expectedROI: "16",
          timeline: 18,
        },
        {
          name: "Dairy Farm Modernization",
          description: "Modern dairy farm with automated milking systems, feed management, and cold chain infrastructure for milk processing.",
          location: "Punjab",
          sector: "agriculture" as const,
          investmentAmount: "500000",
          expectedROI: "14",
          timeline: 24,
        },
        {
          name: "Poultry Processing Plant",
          description: "State-of-the-art poultry processing facility with halal certification, cold storage, and distribution network.",
          location: "KPK",
          sector: "agriculture" as const,
          investmentAmount: "600000",
          expectedROI: "17",
          timeline: 15,
        },
        {
          name: "Hydroponic Farming System",
          description: "Soil-less farming technology for year-round production of high-value crops with minimal water usage and maximum yields.",
          location: "Balochistan",
          sector: "agriculture" as const,
          investmentAmount: "350000",
          expectedROI: "20",
          timeline: 12,
        },
        {
          name: "Fish Farming Aquaculture",
          description: "Commercial fish farming operation with breeding pools, feed production, and processing facility for local and export markets.",
          location: "Sindh",
          sector: "agriculture" as const,
          investmentAmount: "450000",
          expectedROI: "15",
          timeline: 22,
        },
        {
          name: "Cotton Processing Mill",
          description: "Modern cotton ginning and processing facility with textile-grade output and waste management systems.",
          location: "Punjab",
          sector: "agriculture" as const,
          investmentAmount: "700000",
          expectedROI: "12",
          timeline: 18,
        },
        {
          name: "Fruit Orchard Development",
          description: "Large citrus and mango orchard with modern irrigation, pest management, and packaging facility for export quality fruits.",
          location: "Punjab",
          sector: "agriculture" as const,
          investmentAmount: "400000",
          expectedROI: "19",
          timeline: 36,
        },
        {
          name: "Livestock Feed Production",
          description: "Animal feed manufacturing plant using local grains and supplements with quality testing laboratory and distribution network.",
          location: "Sindh",
          sector: "agriculture" as const,
          investmentAmount: "550000",
          expectedROI: "13",
          timeline: 16,
        },
        {
          name: "Greenhouse Flower Cultivation",
          description: "Climate-controlled greenhouse for cut flower production targeting domestic and Middle Eastern export markets.",
          location: "KPK",
          sector: "agriculture" as const,
          investmentAmount: "250000",
          expectedROI: "21",
          timeline: 14,
        },

        // Energy Sector (10 projects)
        {
          name: "Green Energy Solar Farm",
          description: "Large-scale solar power generation facility in Punjab province to provide clean energy to local communities and reduce carbon footprint.",
          location: "Punjab",
          sector: "energy" as const,
          investmentAmount: "1000000",
          expectedROI: "15",
          timeline: 24,
        },
        {
          name: "Wind Power Generation",
          description: "Wind farm project in coastal areas of Sindh with high-efficiency turbines and grid connection for renewable energy supply.",
          location: "Sindh",
          sector: "energy" as const,
          investmentAmount: "1500000",
          expectedROI: "14",
          timeline: 30,
        },
        {
          name: "Hydroelectric Power Plant",
          description: "Small-scale run-of-river hydroelectric facility in northern areas utilizing natural water flow for clean energy generation.",
          location: "KPK",
          sector: "energy" as const,
          investmentAmount: "2000000",
          expectedROI: "16",
          timeline: 36,
        },
        {
          name: "Biogas Energy Project",
          description: "Waste-to-energy facility converting agricultural and municipal waste into biogas for electricity generation and organic fertilizer.",
          location: "Punjab",
          sector: "energy" as const,
          investmentAmount: "400000",
          expectedROI: "18",
          timeline: 18,
        },
        {
          name: "Rooftop Solar Initiative",
          description: "Distributed solar panel installation program for residential and commercial buildings with net metering facility.",
          location: "Karachi",
          sector: "energy" as const,
          investmentAmount: "300000",
          expectedROI: "17",
          timeline: 12,
        },
        {
          name: "Energy Storage Systems",
          description: "Battery storage facility for grid stabilization and renewable energy storage with smart grid integration capabilities.",
          location: "Lahore",
          sector: "energy" as const,
          investmentAmount: "800000",
          expectedROI: "13",
          timeline: 20,
        },
        {
          name: "Geothermal Energy Plant",
          description: "Geothermal power generation facility utilizing underground heat sources in mountainous regions for sustainable energy.",
          location: "Balochistan",
          sector: "energy" as const,
          investmentAmount: "1200000",
          expectedROI: "15",
          timeline: 42,
        },
        {
          name: "Smart Grid Infrastructure",
          description: "Advanced electrical grid system with digital monitoring, automated switching, and demand response capabilities.",
          location: "Islamabad",
          sector: "energy" as const,
          investmentAmount: "900000",
          expectedROI: "12",
          timeline: 24,
        },
        {
          name: "Hybrid Power System",
          description: "Combined solar-wind-battery system for remote areas providing reliable 24/7 power supply to off-grid communities.",
          location: "Gilgit-Baltistan",
          sector: "energy" as const,
          investmentAmount: "600000",
          expectedROI: "19",
          timeline: 18,
        },
        {
          name: "Energy Efficiency Services",
          description: "Comprehensive energy audit and efficiency improvement services for industrial and commercial sectors with guaranteed savings.",
          location: "Faisalabad",
          sector: "energy" as const,
          investmentAmount: "250000",
          expectedROI: "22",
          timeline: 10,
        },

        // Textile Sector (10 projects)
        {
          name: "Smart Textile Manufacturing",
          description: "Automated textile manufacturing facility with latest machinery for high-quality cotton and synthetic fabric production with export focus.",
          location: "Punjab",
          sector: "textile" as const,
          investmentAmount: "650000",
          expectedROI: "13",
          timeline: 20,
        },
        {
          name: "Garment Export Factory",
          description: "Modern garment manufacturing facility with international quality standards, cutting-edge machinery, and fast fashion capabilities.",
          location: "Karachi",
          sector: "textile" as const,
          investmentAmount: "800000",
          expectedROI: "15",
          timeline: 18,
        },
        {
          name: "Denim Processing Plant",
          description: "Specialized denim fabric production and washing facility with eco-friendly processes and water recycling systems.",
          location: "Lahore",
          sector: "textile" as const,
          investmentAmount: "700000",
          expectedROI: "14",
          timeline: 22,
        },
        {
          name: "Home Textile Production",
          description: "Bed linen, towels, and home textile manufacturing with premium quality materials targeting international markets.",
          location: "Faisalabad",
          sector: "textile" as const,
          investmentAmount: "500000",
          expectedROI: "16",
          timeline: 16,
        },
        {
          name: "Technical Textile Factory",
          description: "Specialized technical textiles for automotive, medical, and industrial applications with advanced fiber technology.",
          location: "Sialkot",
          sector: "textile" as const,
          investmentAmount: "900000",
          expectedROI: "18",
          timeline: 24,
        },
        {
          name: "Yarn Spinning Mill",
          description: "High-capacity yarn spinning facility with automated machinery and quality control systems for premium yarn production.",
          location: "Punjab",
          sector: "textile" as const,
          investmentAmount: "600000",
          expectedROI: "12",
          timeline: 20,
        },
        {
          name: "Fabric Dyeing Unit",
          description: "Modern dyeing and printing facility with eco-friendly chemicals, water treatment plant, and digital printing technology.",
          location: "Karachi",
          sector: "textile" as const,
          investmentAmount: "450000",
          expectedROI: "17",
          timeline: 15,
        },
        {
          name: "Knitwear Manufacturing",
          description: "Specialized knitwear production facility for sportswear, casualwear, and fashion garments with quick turnaround capability.",
          location: "Lahore",
          sector: "textile" as const,
          investmentAmount: "550000",
          expectedROI: "19",
          timeline: 14,
        },
        {
          name: "Textile Recycling Plant",
          description: "Sustainable textile recycling facility converting waste fabric into new fibers and products with circular economy approach.",
          location: "Faisalabad",
          sector: "textile" as const,
          investmentAmount: "350000",
          expectedROI: "21",
          timeline: 12,
        },
        {
          name: "Fashion Design Studio",
          description: "Contemporary fashion design and manufacturing hub with local designer collaboration and international brand partnerships.",
          location: "Karachi",
          sector: "textile" as const,
          investmentAmount: "300000",
          expectedROI: "25",
          timeline: 10,
        },

        // Tourism Sector (10 projects)
        {
          name: "Mountain Resort & Spa",
          description: "Luxury mountain resort in the Northern Areas featuring spa facilities, adventure sports, and eco-tourism activities with stunning valley views.",
          location: "Gilgit-Baltistan",
          sector: "tourism" as const,
          investmentAmount: "900000",
          expectedROI: "18",
          timeline: 24,
        },
        {
          name: "Desert Safari Camp",
          description: "Luxury desert camping experience in Thar Desert with traditional accommodations, camel safaris, and cultural performances.",
          location: "Sindh",
          sector: "tourism" as const,
          investmentAmount: "400000",
          expectedROI: "20",
          timeline: 12,
        },
        {
          name: "Heritage Hotel Restoration",
          description: "Restoration of historical haveli into boutique hotel preserving architectural heritage while providing modern amenities.",
          location: "Lahore",
          sector: "tourism" as const,
          investmentAmount: "600000",
          expectedROI: "16",
          timeline: 18,
        },
        {
          name: "Adventure Tourism Hub",
          description: "Complete adventure tourism facility with trekking, rock climbing, paragliding, and mountaineering services in northern areas.",
          location: "KPK",
          sector: "tourism" as const,
          investmentAmount: "500000",
          expectedROI: "22",
          timeline: 15,
        },
        {
          name: "Beach Resort Development",
          description: "Coastal resort with private beach access, water sports facilities, seafood restaurants, and conference facilities.",
          location: "Balochistan",
          sector: "tourism" as const,
          investmentAmount: "1200000",
          expectedROI: "19",
          timeline: 30,
        },
        {
          name: "Cultural Tourism Village",
          description: "Authentic village experience showcasing local culture, traditional crafts, local cuisine, and community-based tourism.",
          location: "Punjab",
          sector: "tourism" as const,
          investmentAmount: "300000",
          expectedROI: "17",
          timeline: 16,
        },
        {
          name: "Wellness Retreat Center",
          description: "Holistic wellness facility offering yoga, meditation, ayurvedic treatments, and organic food in serene natural setting.",
          location: "Islamabad",
          sector: "tourism" as const,
          investmentAmount: "450000",
          expectedROI: "21",
          timeline: 14,
        },
        {
          name: "Archaeological Site Development",
          description: "Tourism infrastructure development around historical sites with visitor centers, guided tours, and educational facilities.",
          location: "Sindh",
          sector: "tourism" as const,
          investmentAmount: "700000",
          expectedROI: "15",
          timeline: 20,
        },
        {
          name: "Religious Tourism Complex",
          description: "Pilgrimage and religious tourism facilities with accommodation, dining, and spiritual services near important shrines.",
          location: "Punjab",
          sector: "tourism" as const,
          investmentAmount: "550000",
          expectedROI: "14",
          timeline: 22,
        },
        {
          name: "Eco-Lodge Network",
          description: "Chain of sustainable eco-lodges in national parks and protected areas promoting conservation and responsible tourism.",
          location: "KPK",
          sector: "tourism" as const,
          investmentAmount: "800000",
          expectedROI: "18",
          timeline: 28,
        },
      ];

      // Insert sample projects
      const insertedProjects = await Promise.all(
        sampleProjects.map(project => this.createProject(project))
      );

      // Sample investments
      const sampleInvestments = [
        // Property investments
        {
          projectId: insertedProjects[0].id,
          investorName: "Ahmad Khan",
          amount: 50000,
        },
        {
          projectId: insertedProjects[1].id,
          investorName: "Sarah Ahmed",
          amount: 75000,
        },
        {
          projectId: insertedProjects[2].id,
          investorName: "Hassan Ali",
          amount: 100000,
        },
        // IT investments
        {
          projectId: insertedProjects[10].id,
          investorName: "Fatima Sheikh",
          amount: 150000,
        },
        {
          projectId: insertedProjects[11].id,
          investorName: "Ali Raza",
          amount: 80000,
        },
        {
          projectId: insertedProjects[12].id,
          investorName: "Zainab Malik",
          amount: 120000,
        },
        // Agriculture investments
        {
          projectId: insertedProjects[20].id,
          investorName: "Muhammad Usman",
          amount: 90000,
        },
        {
          projectId: insertedProjects[21].id,
          investorName: "Ayesha Tariq",
          amount: 60000,
        },
        // Energy investments
        {
          projectId: insertedProjects[30].id,
          investorName: "Imran Iqbal",
          amount: 200000,
        },
        {
          projectId: insertedProjects[31].id,
          investorName: "Nadia Pervez",
          amount: 180000,
        },
        // Textile investments
        {
          projectId: insertedProjects[40].id,
          investorName: "Tariq Hussain",
          amount: 110000,
        },
        {
          projectId: insertedProjects[41].id,
          investorName: "Mariam Khan",
          amount: 95000,
        },
        // Tourism investments
        {
          projectId: insertedProjects[50].id,
          investorName: "Kashif Ahmed",
          amount: 140000,
        },
        {
          projectId: insertedProjects[51].id,
          investorName: "Rubina Shah",
          amount: 85000,
        },
      ];

      // Insert sample investments
      await Promise.all(
        sampleInvestments.map(investment => this.createInvestment(investment))
      );

      console.log("✅ Database initialized with sample data successfully");
    } catch (error) {
      console.error("❌ Failed to initialize database with sample data:", error);
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();