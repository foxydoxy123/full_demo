
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Building2, MapPin, Calendar, TrendingUp, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SECTOR_INFO } from "@/lib/constants";
import type { Project } from "@shared/schema";

export default function Projects() {
  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-pak-cream">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pak-green"></div>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: string) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseInt(amount));
  };

  const groupProjectsBySector = (projects: Project[]) => {
    return projects.reduce((acc, project) => {
      if (!acc[project.sector]) {
        acc[project.sector] = [];
      }
      acc[project.sector].push(project);
      return acc;
    }, {} as Record<string, Project[]>);
  };

  const groupedProjects = projects ? groupProjectsBySector(projects.data || []) : {};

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
          
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-pak-green mb-4">All Investment Projects</h1>
            <p className="text-lg text-gray-600">Browse all available investment opportunities across Pakistan</p>
          </div>

          {/* Stats Overview */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-pak-green mb-2">
                  {projects?.data?.length || 0}
                </div>
                <p className="text-gray-600">Total Projects</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-pak-green mb-2">
                  {Object.keys(groupedProjects).length}
                </div>
                <p className="text-gray-600">Active Sectors</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-pak-green mb-2">
                  {formatCurrency(
                    projects?.data?.reduce((sum: number, p: Project) => sum + parseFloat(p.investmentAmount), 0)?.toString() || "0"
                  )}
                </div>
                <p className="text-gray-600">Total Investment</p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-pak-green mb-2">
                  {projects?.data?.filter((p: Project) => p.status === 'active').length || 0}
                </div>
                <p className="text-gray-600">Active Projects</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Projects by Sector */}
        {Object.entries(groupedProjects).map(([sector, sectorProjects]) => (
          <div key={sector} className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{SECTOR_INFO[sector as keyof typeof SECTOR_INFO]?.icon}</span>
                <div>
                  <h2 className="text-2xl font-bold text-pak-green">
                    {SECTOR_INFO[sector as keyof typeof SECTOR_INFO]?.name}
                  </h2>
                  <p className="text-gray-600">{sectorProjects.length} projects available</p>
                </div>
              </div>
              <Link href={`/sector/${sector}`}>
                <Button variant="outline" className="border-pak-green text-pak-green hover:bg-pak-green hover:text-white">
                  View All in {SECTOR_INFO[sector as keyof typeof SECTOR_INFO]?.name}
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sectorProjects.map((project: Project) => (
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
                    
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-600">
                          <MapPin size={16} />
                          Location:
                        </span>
                        <span className="font-semibold" data-testid={`project-location-${project.id}`}>
                          {project.location}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-600">
                          <DollarSign size={16} />
                          Investment:
                        </span>
                        <span className="font-semibold text-pak-green" data-testid={`project-investment-${project.id}`}>
                          {formatCurrency(project.investmentAmount)}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-600">
                          <TrendingUp size={16} />
                          Expected ROI:
                        </span>
                        <span className="font-semibold text-green-600" data-testid={`project-roi-${project.id}`}>
                          {project.expectedROI}%
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-600">
                          <Calendar size={16} />
                          Timeline:
                        </span>
                        <span className="font-semibold" data-testid={`project-timeline-${project.id}`}>
                          {project.timeline} months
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
          </div>
        ))}

        {/* Empty State */}
        {(!projects?.data || projects.data.length === 0) && (
          <Card className="text-center py-16" data-testid="no-projects">
            <CardContent>
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Building2 className="text-4xl text-gray-400" size={48} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Projects Available</h3>
              <p className="text-gray-600 mb-6">
                There are currently no active projects available for investment.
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

      <Footer />
    </div>
  );
}
