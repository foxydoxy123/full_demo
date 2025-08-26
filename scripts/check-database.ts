
import { storage } from "../server/storage";

async function checkDatabase() {
  try {
    console.log("🔍 Checking database state...");
    
    const allProjects = await storage.getAllProjects();
    console.log(`📊 Total projects: ${allProjects.length}`);
    
    const sectorCounts = await storage.getProjectCountBySector();
    console.log("📈 Projects by sector:");
    Object.entries(sectorCounts).forEach(([sector, count]) => {
      console.log(`  ${sector}: ${count} projects`);
    });
    
    const allInvestments = await storage.getAllInvestments();
    console.log(`💰 Total investments: ${allInvestments.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Database check failed:", error);
    process.exit(1);
  }
}

checkDatabase();
