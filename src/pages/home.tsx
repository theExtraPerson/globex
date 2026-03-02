import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Card, CardBody } from '@heroui/react';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, Globe, Zap, Shield, Users, TrendingUp } from 'lucide-react';
import { ServiceCarousel } from '../components/ServiceCarousel';

export const HomePage: React.FC = () => {
  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.7, ease: "easeOut" }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const scaleIn = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.6 }
    }
  };

  const features = [
    {
      icon: Truck,
      title: 'Global Shipping',
      description: 'Air, sea, and road freight solutions across Canada and Uganda'
    },
    {
      icon: Zap,
      title: 'Real-time Tracking',
      description: 'Live updates on your shipments with instant notifications'
    },
    {
      icon: Shield,
      title: 'Secure & Insured',
      description: 'Full insurance coverage and secure handling guaranteed'
    },
    {
      icon: Globe,
      title: 'Customs Support',
      description: 'Expert customs clearance and documentation services'
    },
    {
      icon: Users,
      title: 'Expert Team',
      description: '10+ years of logistics experience and expertise'
    },
    {
      icon: TrendingUp,
      title: 'Cost Effective',
      description: 'Best rates with no hidden fees or surprises'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* HERO SECTION */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden pt-16 md:pt-0">
        {/* Background gradient - minimalist */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/2 via-background to-black/5 -z-10"></div>
        
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.03] bg-grid-pattern -z-10"></div>

        <div className="max-w-6xl px-4 md:px-6 lg:px-8 py-20">
          <motion.div
            className="text-center"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {/* Overline */}
            <motion.p
              variants={fadeInUp}
              className="text-xs md:text-sm font-bold uppercase tracking-[0.15em] text-black/60 dark:text-white/60 mb-4"
            >
              Global Freight Solutions Since 2014
            </motion.p>

            {/* Main Heading */}
            <motion.h1
              variants={fadeInUp}
              className="text-5xl md:text-7xl lg:text-8xl font-black uppercase leading-tight tracking-tighter mb-6 md:mb-8 text-black dark:text-white"
            >
              Ship<br />Smarter
            </motion.h1>

            {/* Subheading */}
            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl lg:text-2xl max-w-3xl mx-auto mb-8 md:mb-12 leading-relaxed text-black/70 dark:text-white/70 font-light"
            >
              International logistics simplified. From Canada to Uganda and beyond. 
              Real-time tracking, expert support, competitive rates.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeInUp}
              className="flex flex-col md:flex-row gap-4 md:gap-6 justify-center items-center"
            >
              <Button
                as={RouterLink}
                to="/new-shipment"
                className="px-8 md:px-10 py-6 md:py-7 bg-black dark:bg-white text-white dark:text-black font-black uppercase text-sm md:text-base tracking-wider hover:opacity-80 transition-opacity duration-200 w-full md:w-auto flex items-center justify-center gap-2"
              >
                Get Quote <ArrowRight className="w-5 h-5" />
              </Button>
              
              <Button
                as={RouterLink}
                to="/tracking"
                variant="bordered"
                className="px-8 md:px-10 py-6 md:py-7 border-2 border-black dark:border-white text-black dark:text-white font-black uppercase text-sm md:text-base tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 w-full md:w-auto"
              >
                Track Shipment
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-20 md:py-32 border-t border-black/10 dark:border-white/10 bg-white dark:bg-black/50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="mb-16 md:mb-20"
          >
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter mb-4 text-black dark:text-white"
            >
              Why Choose<br />
              <span className="text-black/60 dark:text-white/60">GLOBEX</span>
            </motion.h2>
            <motion.div
              variants={fadeInUp}
              className="w-16 h-1 bg-black dark:bg-white"
            ></motion.div>
          </motion.div>

          {/* Feature Grid */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  whileHover={{ y: -8 }}
                  className="p-6 md:p-8 border border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 transition-colors duration-300 bg-background"
                >
                  <div className="w-12 h-12 md:w-14 md:h-14 mb-6 flex items-center justify-center border-2 border-black dark:border-white">
                    <Icon className="w-6 h-6 md:w-7 md:h-7 text-black dark:text-white" />
                  </div>
                  <h3 className="text-lg md:text-xl font-bold uppercase tracking-wide mb-3 text-black dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-sm md:text-base text-black/60 dark:text-white/60 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CAROUSEL SECTION */}
      <section className="py-20 md:py-32 border-t border-black/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
            className="mb-16 md:mb-20"
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter mb-4 text-black dark:text-white">
              Our<br />
              <span className="text-black/60 dark:text-white/60">Services</span>
            </h2>
            <div className="w-16 h-1 bg-black dark:bg-white"></div>
          </motion.div>

          <ServiceCarousel />
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="py-20 md:py-32 bg-black dark:bg-white">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8"
          >
            {[
              { number: '8K+', label: 'Shipments Delivered' },
              { number: '15+', label: 'Years Experience' },
              { number: '98%', label: 'On-Time Delivery' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="text-center"
              >
                <p className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter mb-3 text-white dark:text-black">
                  {stat.number}
                </p>
                <p className="text-lg md:text-xl font-bold uppercase tracking-wide text-white/70 dark:text-black/70">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA FOOTER SECTION */}
      <section className="py-20 md:py-32 bg-background border-t border-black/10 dark:border-white/10">
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter mb-6 text-black dark:text-white"
            >
              Ready to Ship?
            </motion.h2>
            
            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl text-black/60 dark:text-white/60 mb-8 max-w-2xl mx-auto"
            >
              Get an instant quote, track your packages in real-time, and experience logistics done right.
            </motion.p>

            <motion.div
              variants={fadeInUp}
              className="flex flex-col md:flex-row gap-4 justify-center items-center"
            >
              <Button
                as={RouterLink}
                to="/new-shipment"
                className="px-8 md:px-10 py-6 md:py-7 bg-black dark:bg-white text-white dark:text-black font-black uppercase text-sm md:text-base tracking-wider hover:opacity-80 transition-opacity duration-200 w-full md:w-auto"
              >
                Get Started Now
              </Button>
              
              <Button
                as={RouterLink}
                to="/about"
                variant="bordered"
                className="px-8 md:px-10 py-6 md:py-7 border-2 border-black dark:border-white text-black dark:text-white font-black uppercase text-sm md:text-base tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 w-full md:w-auto"
              >
                Learn Our Story
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
