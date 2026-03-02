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
    <footer className="bg-background border-t border-accent-blue/20 dark:border-accent-orange/20">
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
              <div className="w-10 h-10 bg-gradient-to-br from-accent-blue to-accent-orange border-2 border-accent-blue dark:border-accent-orange flex items-center justify-center">
                <span className="text-white font-black text-xs">GX</span>
              </div>
              <span className="font-black text-lg uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-accent-orange">GLOBEX</span>
            </div>
            <p className="text-sm text-accent-gray dark:text-gray-400 leading-relaxed mb-6">
              International freight solutions connecting Canada and Uganda. Reliable, transparent, innovative.
            </p>
            
            {/* Social Links */}
            <div className="flex gap-4">
              {[
                { icon: Facebook, label: 'Facebook', color: 'accent-blue' },
                { icon: Twitter, label: 'Twitter', color: 'accent-orange' },
                { icon: Linkedin, label: 'LinkedIn', color: 'accent-blue' },
                { icon: Instagram, label: 'Instagram', color: 'accent-orange' }
              ].map((social) => {
                const Icon = social.icon;
                const isBlue = social.color === 'accent-blue';
                return (
                  <motion.a
                    key={social.label}
                    href="#"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className={`w-10 h-10 flex items-center justify-center border-2 transition-colors duration-200 ${
                      isBlue
                        ? 'border-accent-blue/40 text-accent-blue hover:border-accent-blue hover:bg-blue-50 dark:hover:bg-blue-950/30'
                        : 'border-accent-orange/40 text-accent-orange hover:border-accent-orange hover:bg-orange-50 dark:hover:bg-orange-950/30'
                    }`}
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
            <h3 className="font-bebas font-black uppercase text-sm tracking-widest mb-6 text-accent-blue dark:text-accent-blue/80 border-b-2 border-accent-blue dark:border-accent-blue/40 pb-3">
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
                    className="text-sm text-accent-gray dark:text-gray-400 hover:text-accent-blue dark:hover:text-accent-blue transition-colors duration-200 flex items-center gap-2"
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
            <h3 className="font-bebas font-black uppercase text-sm tracking-widest mb-6 text-accent-orange dark:text-accent-orange/80 border-b-2 border-accent-orange dark:border-accent-orange/40 pb-3">
              Locations
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent-orange/70 dark:text-accent-orange/60 mb-1">Canada</p>
                <p className="text-sm text-accent-gray dark:text-gray-400 leading-relaxed">2 Kelvin Avenue<br />Toronto, ON</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent-orange/70 dark:text-accent-orange/60 mb-1">Uganda</p>
                <p className="text-sm text-accent-gray dark:text-gray-400 leading-relaxed">KRSNA Mart, Kololo<br />Kampala, Uganda</p>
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
            <h3 className="font-bebas font-black uppercase text-sm tracking-widest mb-6 text-accent-blue dark:text-accent-blue/80 border-b-2 border-accent-blue dark:border-accent-blue/40 pb-3">
              Get in Touch
            </h3>
            <div className="space-y-4">
              <a
                href="tel:+14372889826"
                className="flex gap-3 items-start text-sm text-accent-gray dark:text-gray-400 hover:text-accent-blue dark:hover:text-accent-blue transition-colors duration-200"
              >
                <Phone className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>+1 (437) 288-9826</span>
              </a>
              <a
                href="mailto:info@globexshipping.ca"
                className="flex gap-3 items-start text-sm text-accent-gray dark:text-gray-400 hover:text-accent-blue dark:hover:text-accent-blue transition-colors duration-200"
              >
                <Mail className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>info@globexshipping.ca</span>
              </a>
              <p className="text-xs text-accent-gray/70 dark:text-gray-500 pt-2">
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
          className="py-12 md:py-16 border-y border-accent-blue/20 dark:border-accent-orange/20 mb-12 bg-gradient-to-r from-accent-blue/5 to-accent-orange/5 dark:from-accent-blue/10 dark:to-accent-orange/10 px-6 rounded-lg"
        >
          <div className="max-w-2xl">
            <h3 className="text-2xl md:text-3xl font-bebas font-black uppercase tracking-tight mb-3 text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-accent-orange">
              Stay Updated
            </h3>
            <p className="text-sm text-accent-gray dark:text-gray-400 mb-6">
              Subscribe to shipping tips and updates delivered to your inbox.
            </p>
            <div className="flex gap-3">
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 px-4 py-3 text-sm bg-white dark:bg-slate-800 border-2 border-accent-blue/30 dark:border-accent-blue/40 text-accent-gray dark:text-gray-300 placeholder-accent-gray/50 dark:placeholder-gray-500 focus:outline-none focus:border-accent-blue focus:dark:border-accent-blue hover:border-accent-blue/50"
              />
              <button className="px-6 py-3 bg-accent-orange hover:bg-accent-orange/90 text-white font-black uppercase text-sm tracking-wider transition-colors duration-200 flex items-center gap-2 border-2 border-accent-orange">
                <span>Subscribe</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8">
          <p className="text-xs text-accent-gray/70 dark:text-gray-500">
            &copy; {currentYear} GlobEx Freight Shipping. All rights reserved.
          </p>
          
          <div className="flex gap-8 text-xs">
            <a href="#" className="text-accent-gray/70 dark:text-gray-500 hover:text-accent-blue dark:hover:text-accent-blue transition-colors duration-200">
              Privacy Policy
            </a>
            <a href="#" className="text-accent-gray/70 dark:text-gray-500 hover:text-accent-orange dark:hover:text-accent-orange transition-colors duration-200">
              Terms & Conditions
            </a>
            <a href="#" className="text-accent-gray/70 dark:text-gray-500 hover:text-accent-blue dark:hover:text-accent-blue transition-colors duration-200">
              Accessibility
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};