import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SectorCard from "@/components/SectorCard";
import { SECTOR_INFO } from "@/lib/constants";

export default function InvestmentCart() {
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);

  const { data: analytics, isLoading } = useQuery({
    queryKey: ["/api/analytics"],
  });

  const handleSectorClick = (sector: string) => {
    console.log(`Navigating to ${sector} sector details`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pak-green"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pak-cream font-inter">
      <Navbar />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="mr-2" size={20} />
              Back to Home
            </Button>
          </Link>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-pak-green rounded-full flex items-center justify-center">
              <ShoppingCart className="text-white text-2xl" size={24} />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-pak-green">Investment Sectors</h1>
              <p className="text-lg text-gray-600">Browse and select investment opportunities by sector</p>
            </div>
          </div>
        </div>

        {/* Selected Projects Summary */}
        <Card className="mb-8 bg-gradient-to-r from-pak-green to-pak-green-light text-white" data-testid="cart-summary">
          <CardHeader>
            <CardTitle className="text-2xl">Your Investment Cart</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold mb-2" data-testid="selected-count">
                  {selectedProjects.length}
                </p>
                <p className="opacity-90">Selected Projects</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold mb-2" data-testid="total-sectors">
                  {Object.keys(analytics?.totalInvestmentBySector || {}).length}
                </p>
                <p className="opacity-90">Available Sectors</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold mb-2" data-testid="total-projects">
                  {analytics?.totalProjectCount || 0}
                </p>
                <p className="opacity-90">Total Projects</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sector Cards Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-pak-green mb-6">Investment Opportunities by Sector</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {analytics?.totalInvestmentBySector && Object.entries(analytics.totalInvestmentBySector).map(([sector, investment]) => (
              <SectorCard
                key={sector}
                sector={sector as any}
                totalInvestment={investment}
                projectCount={analytics.projectCountBySector[sector as keyof typeof analytics.projectCountBySector] || 0}
                roiRange={
                  sector === 'it' ? '15-25%' :
                  sector === 'energy' ? '14-22%' :
                  sector === 'property' ? '12-18%' :
                  sector === 'agriculture' ? '10-16%' :
                  '8-14%'
                }
                onClick={() => handleSectorClick(sector)}
              />
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/add-project">
              <Button 
                size="lg"
                className="bg-pak-green hover:bg-pak-green-light text-white px-8 py-3"
                data-testid="button-add-project"
              >
                Add New Project
              </Button>
            </Link>
            
            <Button 
              size="lg"
              variant="outline"
              className="border-pak-green text-pak-green hover:bg-pak-green hover:text-white px-8 py-3"
              disabled={selectedProjects.length === 0}
              data-testid="button-proceed-investment"
            >
              Proceed to Investment ({selectedProjects.length})
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <Card className="mt-12" data-testid="quick-stats">
          <CardHeader>
            <CardTitle className="text-pak-green">Quick Investment Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-5 gap-6 text-center">
              {Object.entries(SECTOR_INFO).map(([sector, info]) => {
                const investment = analytics?.totalInvestmentBySector?.[sector as keyof typeof analytics.totalInvestmentBySector] || 0;
                const projectCount = analytics?.projectCountBySector?.[sector as keyof typeof analytics.projectCountBySector] || 0;
                
                return (
                  <div key={sector} className="p-4 bg-pak-cream rounded-lg" data-testid={`quick-stat-${sector}`}>
                    <div className="text-2xl mb-2">{info.icon}</div>
                    <h3 className="font-semibold text-pak-green mb-1">{info.name}</h3>
                    <p className="text-sm text-gray-600">
                      {projectCount} projects
                    </p>
                    <p className="text-xs text-gray-500">
                      PKR {(investment / 1000000).toFixed(0)}M
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
}
