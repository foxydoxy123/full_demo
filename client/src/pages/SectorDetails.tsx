import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, TrendingUp, MapPin, Clock, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SECTOR_INFO, formatCurrency } from "@/lib/constants";
import { type Sector, type Project } from "@shared/schema";

export default function SectorDetails() {
  const [, params] = useRoute("/sector/:sector");
  const sector = params?.sector as Sector;

  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/projects/sector", sector],
  });

  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics"],
  });

  if (!sector || !SECTOR_INFO[sector]) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Sector Not Found</h1>
          <Link href="/cart">
            <Button>Back to Investment Sectors</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const sectorInfo = SECTOR_INFO[sector];
  const sectorStats = {
    totalInvestment: analytics?.totalInvestmentBySector?.[sector] || 0,
    projectCount: analytics?.projectCountBySector?.[sector] || 0,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pak-green"></div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pak-cream font-inter">
      <Navbar />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/cart">
            <Button variant="ghost" className="mb-4" data-testid="button-back-sectors">
              <ArrowLeft className="mr-2" size={20} />
              Back to Sectors
            </Button>
          </Link>
          
          <div className="bg-gradient-to-r from-pak-green to-pak-green-light text-white rounded-2xl p-8 mb-8" data-testid="sector-header">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <span className="text-4xl">{sectorInfo.icon}</span>
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-4" data-testid={`sector-title-${sector}`}>
                  {sectorInfo.name}
                </h1>
                <p className="text-xl opacity-90 mb-6" data-testid={`sector-description-${sector}`}>
                  {sectorInfo.description}
                </p>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold mb-1" data-testid={`sector-investment-${sector}`}>
                      {formatCurrency(sectorStats.totalInvestment)}
                    </p>
                    <p className="opacity-90">Total Investment</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold mb-1" data-testid={`sector-projects-${sector}`}>
                      {sectorStats.projectCount}
                    </p>
                    <p className="opacity-90">Active Projects</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold mb-1">
                      {
                        sector === 'it' ? '15-25%' :
                        sector === 'energy' ? '14-22%' :
                        sector === 'property' ? '12-18%' :
                        sector === 'agriculture' ? '10-16%' :
                        sector === 'tourism' ? '12-20%' :
                        '8-14%'
                      }
                    </p>
                    <p className="opacity-90">ROI Range</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-pak-green">Available Projects</h2>
            <Badge variant="secondary" className="text-pak-green" data-testid="projects-count">
              {projects?.length || 0} Projects
            </Badge>
          </div>
          
          {projects && projects.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project: Project) => (
                <Card key={project.id} className="bg-white shadow-lg hover:shadow-xl transition-all duration-300" data-testid={`project-card-${project.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg font-bold text-pak-green line-clamp-2" data-testid={`project-name-${project.id}`}>
                        {project.name}
                      </CardTitle>
                      <Badge className="bg-pak-green text-white" data-testid={`project-status-${project.id}`}>
                        {project.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4 line-clamp-3" data-testid={`project-description-${project.id}`}>
                      {project.description}
                    </p>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-2">
                        <MapPin className="text-gray-400" size={16} />
                        <span className="text-sm text-gray-600" data-testid={`project-location-${project.id}`}>
                          {project.location}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="text-gray-400" size={16} />
                        <span className="text-sm font-semibold text-pak-green" data-testid={`project-amount-${project.id}`}>
                          {formatCurrency(project.investmentAmount)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="text-gray-400" size={16} />
                        <span className="text-sm text-gray-600" data-testid={`project-timeline-${project.id}`}>
                          {project.timeline} months
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="text-gray-400" size={16} />
                        <span className="text-sm font-semibold text-green-600" data-testid={`project-roi-${project.id}`}>
                          {project.expectedROI}% ROI
                        </span>
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full bg-pak-green hover:bg-pak-green-light text-white"
                      data-testid={`button-invest-${project.id}`}
                    >
                      Invest Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-16" data-testid="no-projects">
              <CardContent>
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl text-gray-400">{sectorInfo.icon}</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Projects Available</h3>
                <p className="text-gray-600 mb-6">
                  There are currently no active projects in the {sectorInfo.name} sector.
                </p>
                <Link href="/add-project">
                  <Button className="bg-pak-green hover:bg-pak-green-light text-white" data-testid="button-add-first-project">
                    Add First Project
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-pak-green to-pak-green-light text-white text-center p-8" data-testid="cta-section">
          <CardContent className="pt-6">
            <h3 className="text-2xl font-bold mb-4">Ready to Invest in {sectorInfo.name}?</h3>
            <p className="text-lg opacity-90 mb-6">
              Join thousands of investors who trust Pakistan's government-backed investment platform
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className="bg-white text-pak-green hover:bg-pak-cream px-8 py-3"
                data-testid="button-start-investing"
              >
                Start Investing
              </Button>
              <Link href="/add-project">
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white hover:text-pak-green px-8 py-3"
                  data-testid="button-submit-project"
                >
                  Submit Your Project
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
}
