import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { formatCurrency, SECTOR_INFO } from "@/lib/constants";
import { type Sector } from "@shared/schema";

interface SectorCardProps {
  sector: Sector;
  totalInvestment: number;
  projectCount: number;
  roiRange?: string;
  onClick?: () => void;
}

export default function SectorCard({
  sector,
  totalInvestment,
  projectCount,
  roiRange = "10-20%",
  onClick
}: SectorCardProps) {
  const sectorInfo = SECTOR_INFO[sector];
  
  const getColorClasses = (color: string) => {
    switch (color) {
      case "blue":
        return {
          bg: "bg-blue-100 group-hover:bg-blue-200",
          icon: "text-blue-600",
          border: "hover:border-blue-200"
        };
      case "purple":
        return {
          bg: "bg-purple-100 group-hover:bg-purple-200", 
          icon: "text-purple-600",
          border: "hover:border-purple-200"
        };
      case "green":
        return {
          bg: "bg-green-100 group-hover:bg-green-200",
          icon: "text-green-600", 
          border: "hover:border-green-200"
        };
      case "yellow":
        return {
          bg: "bg-yellow-100 group-hover:bg-yellow-200",
          icon: "text-yellow-600",
          border: "hover:border-yellow-200"
        };
      case "red":
        return {
          bg: "bg-red-100 group-hover:bg-red-200",
          icon: "text-red-600",
          border: "hover:border-red-200"
        };
      default:
        return {
          bg: "bg-gray-100 group-hover:bg-gray-200",
          icon: "text-gray-600",
          border: "hover:border-gray-200"
        };
    }
  };

  const colors = getColorClasses(sectorInfo.color);

  return (
    <Card 
      className={`bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer ${colors.border}`}
      onClick={onClick}
      data-testid={`sector-card-${sector}`}
    >
      <CardContent className="p-8">
        <div className={`w-16 h-16 ${colors.bg} rounded-full flex items-center justify-center mb-6 transition-colors`}>
          <span className={`text-2xl ${colors.icon}`}>{sectorInfo.icon}</span>
        </div>
        
        <h3 className="text-2xl font-bold text-pak-green mb-4" data-testid={`sector-title-${sector}`}>
          {sectorInfo.name}
        </h3>
        
        <p className="text-gray-600 mb-6" data-testid={`sector-description-${sector}`}>
          {sectorInfo.description}
        </p>
        
        <div className="space-y-3 mb-6">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Investment:</span>
            <span className="font-semibold text-pak-green" data-testid={`sector-investment-${sector}`}>
              {formatCurrency(totalInvestment)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Active Projects:</span>
            <span className="font-semibold text-pak-green" data-testid={`sector-projects-${sector}`}>
              {projectCount}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">ROI Range:</span>
            <span className="font-semibold text-green-600" data-testid={`sector-roi-${sector}`}>
              {roiRange}
            </span>
          </div>
        </div>
        
        <Link href={`/sector/${sector}`}>
          <Button 
            className="w-full bg-pak-green text-white hover:bg-pak-green-light transition-colors"
            data-testid={`button-view-projects-${sector}`}
          >
            View Projects
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
