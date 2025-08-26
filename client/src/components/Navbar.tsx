import { Link, useLocation } from "wouter";
import { Landmark, Menu, Shield, Award, Building2, TrendingUp, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const navigation = [
  { name: "Home", href: "/", icon: Building2 },
  { name: "Investment Sectors", href: "/cart", icon: TrendingUp },
  { name: "Projects", href: "/projects", icon: Award },
  { name: "Add Project", href: "/add-project", icon: Plus },
];

export default function Navbar() {
  const [location] = useLocation();

  return (
    <header className="pak-federal-header text-white sticky top-0 z-50" data-testid="header">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between py-5">
          <Link href="/">
            <div className="flex items-center space-x-5 cursor-pointer group" data-testid="logo">
              <div className="w-14 h-14 pak-logo-glow rounded-full flex items-center justify-center transition-transform group-hover:scale-105">
                <Landmark className="text-pak-green text-2xl" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-3">
                  <h1 className="text-2xl font-bold tracking-tight">Pakistan Investment Portal</h1>
                  <span className="pak-gov-badge">Federal 2025</span>
                </div>
                <p className="text-sm text-pak-gold-light font-medium mt-1">Government of Pakistan • وزارت سرمایہ کاری</p>
              </div>
            </div>
          </Link>
          
          <nav className="hidden lg:flex items-center space-x-2">
            {navigation.map((item) => {
              const IconComponent = item.icon;
              return (
                <Link 
                  key={item.name} 
                  href={item.href}
                  className={`pak-nav-item flex items-center space-x-2 ${
                    location === item.href ? "active" : ""
                  }`}
                  data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <Sheet>
            <SheetTrigger asChild className="lg:hidden">
              <Button 
                variant="ghost" 
                size="icon" 
                className="pak-nav-item text-white hover:text-pak-gold-light" 
                data-testid="mobile-menu-trigger"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[320px] sm:w-[400px] bg-gradient-to-br from-pak-green-deep to-pak-green border-l-2 border-pak-gold">
              <div className="flex items-center space-x-3 mb-8 pt-4">
                <div className="w-10 h-10 pak-logo-glow rounded-full flex items-center justify-center">
                  <Landmark className="text-pak-green text-lg" />
                </div>
                <div>
                  <h3 className="text-white font-bold">Pakistan Investment</h3>
                  <p className="text-pak-gold-light text-xs">Government Portal</p>
                </div>
              </div>
              
              <nav className="flex flex-col space-y-3">
                {navigation.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <Link 
                      key={item.name} 
                      href={item.href}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all ${
                        location === item.href 
                          ? "bg-gradient-to-r from-pak-green-bright to-pak-green-light text-white shadow-lg" 
                          : "text-pak-gold-light hover:bg-pak-green-bright/20 hover:text-white"
                      }`}
                      data-testid={`mobile-nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <IconComponent className="w-5 h-5" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
              
              <div className="absolute bottom-6 left-4 right-4">
                <div className="pak-gov-badge text-center w-full">
                  Federal Government of Pakistan 2025
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
