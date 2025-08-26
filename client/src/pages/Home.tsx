import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  DollarSign, 
  Briefcase, 
  Users, 
  TrendingUp,
  ShoppingCart,
  Play
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StatCard from "@/components/StatCard";
import SectorCard from "@/components/SectorCard";
import InvestmentCharts from "@/components/InvestmentCharts";
import { formatCurrency } from "@/lib/constants";

export default function Home() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["/api/analytics"],
  });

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
    <div className="min-h-screen bg-white font-inter">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-pak-green to-pak-green-light text-white py-20" data-testid="hero-section">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Empowering National Growth Through{" "}
                <span className="text-pak-green-accent">Transparent Investment</span>
              </h1>
              <p className="text-xl mb-8 opacity-90 leading-relaxed">
                Join Pakistan's largest government-backed investment platform. Discover opportunities across Property, IT, Agriculture, Energy, and Textile sectors.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/cart">
                  <Button 
                    size="lg" 
                    className="bg-white text-pak-green hover:bg-pak-cream transition-colors px-8 py-4 text-lg"
                    data-testid="button-explore-investments"
                  >
                    <TrendingUp className="mr-2" size={20} />
                    Explore Investments
                  </Button>
                </Link>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-2 border-white text-white hover:bg-white/90 hover:text-pak-green transition-colors px-8 py-4 text-lg font-medium"
                  data-testid="button-how-it-works"
                >
                  <Play className="mr-2" size={20} />
                  How It Works
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-8">
                <div className="grid grid-cols-4 gap-2 mb-6">
                  <div className="bg-white bg-opacity-20 h-16 rounded"></div>
                  <div className="bg-white bg-opacity-30 h-20 rounded"></div>
                  <div className="bg-white bg-opacity-25 h-24 rounded"></div>
                  <div className="bg-white bg-opacity-35 h-18 rounded"></div>
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold mb-2" data-testid="hero-investment-amount">
                    {formatCurrency(analytics?.totalInvestmentAmount || 2500000000)}
                  </p>
                  <p className="opacity-90">Total Investments Facilitated</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-pak-cream" data-testid="statistics-section">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-pak-green mb-4">Investment Impact</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Real-time statistics showcasing the growth and impact of investments across Pakistan
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 px-4">
            <StatCard
              icon={DollarSign}
              value={analytics?.totalInvestmentAmount || 2500000000}
              label="Total Investment (PKR)"
              delay={0}
            />
            <StatCard
              icon={Briefcase}
              value={analytics?.totalProjectCount || 147}
              label="Active Projects"
              color="blue"
              delay={200}
            />
            <StatCard
              icon={Users}
              value={analytics?.totalInvestorCount || 12500}
              label="Registered Investors"
              color="purple"
              delay={400}
            />
            <StatCard
              icon={TrendingUp}
              value={analytics?.successRate || 85}
              label="Success Rate (%)"
              suffix="%"
              color="orange"
              delay={600}
            />
          </div>
        </div>
      </section>

      {/* Investment Sectors */}
      <section className="py-20 bg-white" data-testid="sectors-section">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-pak-green mb-4">Investment Sectors</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Explore diverse investment opportunities across Pakistan's key economic sectors
            </p>
          </div>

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
                  sector === 'tourism' ? '12-20%' :
                  '8-14%'
                }
              />
            ))}

            {/* Investment Cart Summary Card */}
            <div className="bg-gradient-to-br from-pak-green to-pak-green-light text-white rounded-xl shadow-lg p-8" data-testid="cart-summary-card">
              <div className="text-center">
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShoppingCart className="text-white text-2xl" size={24} />
                </div>
                <h3 className="text-2xl font-bold mb-4">Investment Cart</h3>
                <p className="mb-6 opacity-90">Review and manage your selected investment opportunities</p>
                <div className="bg-white bg-opacity-20 rounded-lg p-4 mb-6">
                  <p className="text-lg font-semibold">Selected: <span data-testid="cart-count">0</span> Projects</p>
                  <p className="text-sm opacity-90">Total Value: PKR <span data-testid="cart-total">0</span></p>
                </div>
                <Link href="/cart">
                  <Button className="w-full bg-white text-pak-green hover:bg-pak-cream transition-colors py-3" data-testid="button-view-cart">
                    View Cart
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-pak-cream" data-testid="how-it-works-section">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-pak-green mb-4">How Investment Works</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Simple steps to start your investment journey with complete transparency and government backing
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: 1, title: "Register Account", description: "Create your verified investor account with government authentication" },
              { step: 2, title: "Browse Projects", description: "Explore verified investment opportunities across different sectors" },
              { step: 3, title: "Invest Securely", description: "Make secure investments through our government-backed platform" },
              { step: 4, title: "Track Returns", description: "Monitor your investments and receive regular returns" }
            ].map(({ step, title, description }) => (
              <div key={step} className="text-center" data-testid={`step-${step}`}>
                <div className="w-20 h-20 bg-pak-green rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-2xl font-bold text-white">{step}</span>
                </div>
                <h3 className="text-xl font-bold text-pak-green mb-4">{title}</h3>
                <p className="text-gray-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investment Charts Section */}
      {analytics?.totalInvestmentBySector && (
        <section className="py-20 bg-white" data-testid="charts-section">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-pak-green mb-4">Investment Analytics</h2>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                Real-time data and insights into Pakistan's investment landscape
              </p>
            </div>
            <InvestmentCharts sectorData={analytics.totalInvestmentBySector} />
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}