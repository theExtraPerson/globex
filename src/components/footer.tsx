import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Link } from '@heroui/react';
import { Icon } from '@iconify/react';
import { TSParticlesBackground } from './TSParticlesBackground';

export const Footer: React.FC = () => {
  return (
    <footer className="relative bg-content2 border-t-8 border-primary py-12 overflow-hidden freight-footer">
      {/* Ensure stacking context for particles */}
      <div className="absolute inset-0 -z-10" aria-hidden="true" />
      {/* TSParticles Background for Footer */}
      <TSParticlesBackground variant="footer" style={{ zIndex: 0, opacity: 0.9 }} />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 via-transparent to-secondary/5 pointer-events-none" style={{ zIndex: 1 }}></div>
      
      {/* Animated Shipping Routes */}
      <div className="absolute top-1/4 left-0 right-0 h-1 shipping-route opacity-30 pointer-events-none" style={{ zIndex: 1 }}></div>
      <div className="absolute top-3/4 left-0 right-0 h-px bg-gradient-to-r from-transparent via-secondary/20 to-transparent pointer-events-none" style={{ zIndex: 1 }}></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="mb-4">
              <img 
                src="/globex_logo.jpg" 
                alt="GlobEx Freight Logo" 
                className="h-16 w-auto rounded-lg shadow-lg border-2 border-primary/20 hover:border-primary/50 logo-glow mb-4"
              />
            </div>
            <p className="mb-4">
              An International freight shipping company based in Canada and Uganda, delivering reliable logistics solutions worldwide.
            </p>
            <div className="flex gap-4">
              <Link href="#" className="text-foreground hover:text-primary">
                <Icon icon="lucide:facebook" width={24} height={24} />
              </Link>
              <Link href="#" className="text-foreground hover:text-primary">
                <Icon icon="lucide:twitter" width={24} height={24} />
              </Link>
              <Link href="#" className="text-foreground hover:text-primary">
                <Icon icon="lucide:linkedin" width={24} height={24} />
              </Link>
              <Link href="#" className="text-foreground hover:text-primary">
                <Icon icon="lucide:instagram" width={24} height={24} />
              </Link>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg mb-4 brutalist-text">QUICK LINKS</h3>
            <ul className="space-y-2">
              <li>
                <Link as={RouterLink} to="/" className="text-foreground hover:text-primary">Home</Link>
              </li>
              <li>
                <Link as={RouterLink} to="/tracking" className="text-foreground hover:text-primary">Track Shipment</Link>
              </li>
              <li>
                <Link as={RouterLink} to="/dashboard" className="text-foreground hover:text-primary">Dashboard</Link>
              </li>
              <li>
                <Link as={RouterLink} to="/locations" className="text-foreground hover:text-primary">Our Locations</Link>
              </li>
              <li>
                <Link as={RouterLink} to="/contact" className="text-foreground hover:text-primary">Contact Us</Link>
              </li>
              <li>
                <Link href="#" className="text-foreground hover:text-primary">Terms & Conditions</Link>
              </li>
              <li>
                <Link href="#" className="text-foreground hover:text-primary">Privacy Policy</Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg mb-4 brutalist-text">CONTACT US</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Icon icon="lucide:map-pin" className="mt-1" />
                <p>2 Kelvin Avenue, Toronto, ON, Canada</p>
              </div>
              <div className="flex items-start gap-3">
                <Icon icon="lucide:map-pin" className="mt-1" />
                <p>KRSNA Mart, 2 Kololo Hill Drive, Kisementi, Kampala, Uganda</p>
              </div>
              <div className="flex items-center gap-3">
                <Icon icon="lucide:phone" />
                <p>+1 (437) 288-9862</p>
              </div>
              <div className="flex items-center gap-3">
                <Icon icon="lucide:mail" />
                <Link href="mailto:info@globexshipping.ca" className="text-foreground hover:text-primary">info@globexshipping.ca</Link>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-6 border-t border-divider text-center">
          <p>&copy; {new Date().getFullYear()} GlobEx Freight. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};