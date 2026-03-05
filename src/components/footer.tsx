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
    <footer className="footer-brutal bg-background border-t-[4px] border-black dark:border-white">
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
            <div className="flex items-center gap-3 mb-8 group cursor-pointer">
              <div className="w-12 h-12 bg-black dark:bg-white flex items-center justify-center border-[3px] border-black dark:border-white group-hover:bg-accent-orange transition-colors duration-300">
                <span className="text-white dark:text-black font-black text-sm">GX</span>
              </div>
              <span className="font-black text-2xl uppercase tracking-tighter text-black dark:text-white">GLOBEX</span>
            </div>
            <p className="text-sm font-medium text-black/60 dark:text-white/60 leading-relaxed mb-8 max-w-xs">
              International freight solutions connecting Canada and Uganda. Reliable, transparent, innovative logistics.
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
                    whileHover={{ y: -4, backgroundColor: '#F56200', color: '#fff' }}
                    whileTap={{ scale: 0.95 }}
                    className="w-11 h-11 flex items-center justify-center border-[3px] border-black dark:border-white text-black dark:text-white transition-all duration-300 shadow-brutal-sm"
                    title={social.label}
                  >
                    <Icon className="w-5 h-5" />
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
                { name: 'FAQ', path: '/faq' },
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
          className="py-16 md:py-24 border-y-[3px] border-black dark:border-white mb-16 bg-accent-off-white dark:bg-slate-900/50 px-8 flex flex-col md:flex-row items-center justify-between gap-12"
        >
          <div className="max-w-xl text-center md:text-left">
            <h3 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4 text-black dark:text-white">
              Stay <span className="text-accent-orange">Updated.</span>
            </h3>
            <p className="text-base font-medium text-black/60 dark:text-white/60">
              Get logistics insights and express shipping tips directly to your inbox.
            </p>
          </div>
          <div className="flex w-full max-w-md gap-0 border-[3px] border-black dark:border-white shadow-brutal">
            <input
              type="email"
              placeholder="YOUR@EMAIL.COM"
              className="flex-1 px-6 py-4 text-sm font-bold bg-white dark:bg-slate-800 text-black dark:text-white placeholder-black/30 focus:outline-none uppercase"
            />
            <button className="px-8 py-4 bg-black dark:bg-white text-white dark:text-black font-black uppercase text-sm tracking-[0.2em] hover:bg-accent-orange transition-colors duration-300 border-l-[3px] border-black dark:border-white">
              JOIN
            </button>
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8">
          <p className="text-xs text-accent-gray/70 dark:text-gray-500">
            &copy; {currentYear} GlobEx Freight Shipping. All rights reserved.
          </p>

          <div className="flex gap-8 text-xs">
            <Link as={RouterLink} to="/privacy-policy" className="text-accent-gray/70 dark:text-gray-500 hover:text-accent-blue dark:hover:text-accent-blue transition-colors duration-200">
              Privacy Policy
            </Link>
            <Link as={RouterLink} to="/terms" className="text-accent-gray/70 dark:text-gray-500 hover:text-accent-orange dark:hover:text-accent-orange transition-colors duration-200">
              Terms & Conditions
            </Link>
            <Link as={RouterLink} to="/shipping-terms" className="text-accent-gray/70 dark:text-gray-500 hover:text-accent-blue dark:hover:text-accent-blue transition-colors duration-200">
              Shipping Terms
            </Link>
            <Link as={RouterLink} to="/refund-policy" className="text-accent-gray/70 dark:text-gray-500 hover:text-accent-orange dark:hover:text-accent-orange transition-colors duration-200">
              Refunds
            </Link>
          </div>
        </div>
      </div>
      <style>{`
        .shadow-brutal-sm {
          box-shadow: 4px 4px 0px 0px rgba(0,0,0,1);
        }
        .dark .shadow-brutal-sm {
          box-shadow: 4px 4px 0px 0px rgba(255,255,255,0.2);
        }
        .shadow-brutal {
          box-shadow: 8px 8px 0px 0px rgba(0,0,0,1);
        }
        .dark .shadow-brutal {
          box-shadow: 8px 8px 0px 0px rgba(255,255,255,0.2);
        }
      `}</style>
    </footer>
  );
};