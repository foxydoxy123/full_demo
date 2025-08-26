import { Landmark } from "lucide-react";
import { Link } from "wouter";

const sectorLinks = [
  { name: "Property Development", href: "/sector/property" },
  { name: "Information Technology", href: "/sector/it" },
  { name: "Agriculture", href: "/sector/agriculture" },
  { name: "Energy", href: "/sector/energy" },
  { name: "Textile", href: "/sector/textile" }
];

export default function Footer() {
  return (
    <footer className="bg-pak-green text-white py-16" data-testid="footer">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <Landmark className="text-pak-green" />
              </div>
              <h3 className="text-xl font-bold">Pakistan Investment Portal</h3>
            </div>
            <p className="text-pak-green-accent mb-4">
              Empowering national growth through transparent and secure investment opportunities.
            </p>
            <div className="mb-4">
              <p className="text-pak-green-accent text-sm">Contact us:</p>
              <a href="mailto:contactus@eipaa.org.pk" className="text-white hover:text-pak-green-accent transition-colors">
                contactus@eipaa.org.pk
              </a>
            </div>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-pak-green-light rounded-full flex items-center justify-center hover:bg-white hover:text-pak-green transition-colors" data-testid="social-facebook">
                <span className="text-sm font-bold">f</span>
              </a>
              <a href="#" className="w-10 h-10 bg-pak-green-light rounded-full flex items-center justify-center hover:bg-white hover:text-pak-green transition-colors" data-testid="social-twitter">
                <span className="text-sm font-bold">t</span>
              </a>
              <a href="#" className="w-10 h-10 bg-pak-green-light rounded-full flex items-center justify-center hover:bg-white hover:text-pak-green transition-colors" data-testid="social-linkedin">
                <span className="text-sm font-bold">in</span>
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6">Investment Sectors</h4>
            <ul className="space-y-3">
              {sectorLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href}>
                    <a className="text-pak-green-accent hover:text-white transition-colors" data-testid={`sector-link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}>
                      {link.name}
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-pak-green-light mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-pak-green-accent">
            &copy; 2024 Government of Pakistan. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-pak-green-accent hover:text-white transition-colors" data-testid="privacy-policy">
              Privacy Policy
            </a>
            <a href="#" className="text-pak-green-accent hover:text-white transition-colors" data-testid="terms-of-service">
              Terms of Service
            </a>
            <a href="#" className="text-pak-green-accent hover:text-white transition-colors" data-testid="contact-support">
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
