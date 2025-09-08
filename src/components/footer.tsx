import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Link } from '@heroui/react';
import { Icon } from '@iconify/react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-content2 border-t-8 border-primary py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="mb-4">
              <img 
                src="/globex_logo.jpg" 
                alt="Globex Freight Logo" 
                className="h-16 w-auto rounded-lg shadow-lg border-2 border-primary/20 hover:border-primary/50 logo-glow mb-4"
              />
            </div>
            <p className="mb-4">
              International freight shipping company based in Canada and Uganda, delivering reliable logistics solutions worldwide.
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
            <h3 className="font-bold text-lg mb-4 brutalist-text">QUICK LINKS</h3>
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
            <h3 className="font-bold text-lg mb-4 brutalist-text">CONTACT US</h3>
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
                <p>+1 (437) 288-9826</p>
              </div>
              <div className="flex items-center gap-3">
                <Icon icon="lucide:mail" />
                <p>info@globexfreight.com</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-6 border-t border-divider text-center">
          <p>&copy; {new Date().getFullYear()} Globex Freight. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};