import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Link } from '@heroui/react';
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const linkVariants = {
    hover: { x: 4 },
    tap: { scale: 0.95 }
  };

  return (
    <footer className="bg-background border-t border-black/10 dark:border-white/10">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-20 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-8 mb-16">
          {/* Brand Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-black dark:bg-white border-2 border-black dark:border-white flex items-center justify-center">
                <span className="text-white dark:text-black font-black text-xs">GX</span>
              </div>
              <span className="font-black text-lg uppercase tracking-tighter">GLOBEX</span>
            </div>
            <p className="text-sm text-black/70 dark:text-white/70 leading-relaxed mb-6">
              International freight solutions connecting Canada and Uganda. Reliable, transparent, innovative.
            </p>
            
            {/* Social Links */}
            <div className="flex gap-4">
              {[
                { icon: Facebook, label: 'Facebook' },
                { icon: Twitter, label: 'Twitter' },
                { icon: Linkedin, label: 'LinkedIn' },
                { icon: Instagram, label: 'Instagram' }
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <motion.a
                    key={social.label}
                    href="#"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 flex items-center justify-center border border-black/20 dark:border-white/20 text-black dark:text-white hover:border-black dark:hover:border-white transition-colors duration-200"
                    title={social.label}
                  >
                    <Icon className="w-4 h-4" />
                  </motion.a>
                );
              })}
            </div>
          </motion.div>

          {/* Navigation Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h3 className="font-black uppercase text-sm tracking-widest mb-6 text-black dark:text-white border-b-2 border-black dark:border-white pb-3">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {[
                { name: 'Home', path: '/' },
                { name: 'About Us', path: '/about' },
                { name: 'Track Shipment', path: '/tracking' },
                { name: 'New Shipment', path: '/new-shipment' },
                { name: 'Dashboard', path: '/dashboard' }
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    as={RouterLink}
                    to={link.path}
                    className="text-sm text-black/70 dark:text-white/70 hover:text-black dark:hover:text-white transition-colors duration-200 flex items-center gap-2"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Locations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h3 className="font-black uppercase text-sm tracking-widest mb-6 text-black dark:text-white border-b-2 border-black dark:border-white pb-3">
              Locations
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-black/60 dark:text-white/60 mb-1">Canada</p>
                <p className="text-sm text-black/70 dark:text-white/70 leading-relaxed">2 Kelvin Avenue<br />Toronto, ON</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-black/60 dark:text-white/60 mb-1">Uganda</p>
                <p className="text-sm text-black/70 dark:text-white/70 leading-relaxed">KRSNA Mart, Kololo<br />Kampala, Uganda</p>
              </div>
            </div>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h3 className="font-black uppercase text-sm tracking-widest mb-6 text-black dark:text-white border-b-2 border-black dark:border-white pb-3">
              Get in Touch
            </h3>
            <div className="space-y-4">
              <a
                href="tel:+14372889826"
                className="flex gap-3 items-start text-sm text-black/70 dark:text-white/70 hover:text-black dark:hover:text-white transition-colors duration-200"
              >
                <Phone className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>+1 (437) 288-9826</span>
              </a>
              <a
                href="mailto:info@globexshipping.ca"
                className="flex gap-3 items-start text-sm text-black/70 dark:text-white/70 hover:text-black dark:hover:text-white transition-colors duration-200"
              >
                <Mail className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>info@globexshipping.ca</span>
              </a>
              <p className="text-xs text-black/60 dark:text-white/60 pt-2">
                <strong>Hours:</strong><br />
                Mon - Fri: 8 AM - 6 PM<br />
                Sat - Sun: By appointment
              </p>
            </div>
          </motion.div>
        </div>

        {/* Email Subscribe Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="py-12 md:py-16 border-y border-black/10 dark:border-white/10 mb-12"
        >
          <div className="max-w-2xl">
            <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-3 text-black dark:text-white">
              Stay Updated
            </h3>
            <p className="text-sm text-black/70 dark:text-white/70 mb-6">
              Subscribe to shipping tips and updates delivered to your inbox.
            </p>
            <div className="flex gap-3">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 px-4 py-3 text-sm bg-transparent border-2 border-black dark:border-white text-black dark:text-white placeholder-black/40 dark:placeholder-white/40 focus:outline-none"
              />
              <button className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-bold uppercase text-sm tracking-wider hover:opacity-80 transition-opacity duration-200 flex items-center gap-2">
                <span>Subscribe</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8">
          <p className="text-xs text-black/60 dark:text-white/60">
            &copy; {currentYear} GlobEx Freight Shipping. All rights reserved.
          </p>
          
          <div className="flex gap-8 text-xs">
            <a href="#" className="text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors duration-200">
              Privacy Policy
            </a>
            <a href="#" className="text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors duration-200">
              Terms & Conditions
            </a>
            <a href="#" className="text-black/60 dark:text-white/60 hover:text-black dark:hover:text-white transition-colors duration-200">
              Accessibility
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};