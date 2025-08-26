import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import InvestmentCart from "@/pages/InvestmentCart";
import AddProject from "@/pages/AddProject";
import Projects from "@/pages/Projects";
import SectorDetails from "@/pages/SectorDetails";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/cart" component={InvestmentCart} />
      <Route path="/projects" component={Projects} />
      <Route path="/sector/:sector" component={SectorDetails} />
      <Route path="/add-project" component={AddProject} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;