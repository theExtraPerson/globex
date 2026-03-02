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
              className="text-5xl md:text-7xl lg:text-8xl font-bebas font-black uppercase leading-tight tracking-tighter mb-6 md:mb-8 text-transparent bg-clip-text bg-gradient-to-r from-accent-blue via-accent-orange to-accent-blue text-black dark:text-white"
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
      <section className="py-20 md:py-32 border-t border-accent-blue/20 dark:border-accent-orange/20 bg-gradient-to-br from-slate-50 dark:from-slate-900 via-background to-blue-50 dark:to-slate-900">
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
              className="text-4xl md:text-5xl lg:text-6xl font-bebas font-black uppercase tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-accent-orange"
            >
              Why Choose<br />
              <span className="text-accent-gray dark:text-accent-dark-gray">GLOBEX</span>
            </motion.h2>
            <motion.div
              variants={fadeInUp}
              className="w-16 h-2 bg-gradient-to-r from-accent-blue to-accent-orange"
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
              const isOdd = index % 2 === 0;
              return (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  whileHover={{ y: -8 }}
                  className={`p-6 md:p-8 border-2 transition-all duration-300 ${
                    isOdd 
                      ? 'border-accent-blue/30 dark:border-accent-blue/40 hover:border-accent-blue/60 dark:hover:border-accent-blue/80 bg-white dark:bg-slate-800/50 hover:shadow-blue-200 dark:hover:shadow-blue-900/50'
                      : 'border-accent-orange/30 dark:border-accent-orange/40 hover:border-accent-orange/60 dark:hover:border-accent-orange/80 bg-white dark:bg-slate-800/50 hover:shadow-orange-200 dark:hover:shadow-orange-900/50'
                  }`}
                >
                  <div className={`w-12 h-12 md:w-14 md:h-14 mb-6 flex items-center justify-center border-2 ${
                    isOdd 
                      ? 'border-accent-blue/50 bg-blue-50 dark:bg-blue-950/30'
                      : 'border-accent-orange/50 bg-orange-50 dark:bg-orange-950/30'
                  }`}>
                    <Icon className={`w-6 h-6 md:w-7 md:h-7 ${
                      isOdd 
                        ? 'text-accent-blue'
                        : 'text-accent-orange'
                    }`} />
                  </div>
                  <h3 className={`text-lg md:text-xl font-bebas font-bold uppercase tracking-wide mb-3 ${
                    isOdd 
                      ? 'text-accent-blue'
                      : 'text-accent-orange'
                  }`}>
                    {feature.title}
                  </h3>
                  <p className="text-sm md:text-base text-accent-gray dark:text-gray-400 leading-relaxed">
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
      <section className="py-20 md:py-32 bg-gradient-to-r from-accent-blue/5 to-accent-orange/5 dark:from-accent-blue/10 dark:to-accent-orange/10 border-t border-accent-blue/20 dark:border-accent-orange/20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8"
          >
            {[
              { number: '8K+', label: 'Shipments Delivered', color: 'accent-blue' },
              { number: '15+', label: 'Years Experience', color: 'accent-orange' },
              { number: '98%', label: 'On-Time Delivery', color: 'accent-blue' }
            ].map((stat, index) => {
              const isBlue = stat.color === 'accent-blue';
              return (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  className={`text-center p-8 border-2 rounded-lg ${
                    isBlue
                      ? 'border-accent-blue/30 dark:border-accent-blue/50 bg-blue-50 dark:bg-blue-950/20'
                      : 'border-accent-orange/30 dark:border-accent-orange/50 bg-orange-50 dark:bg-orange-950/20'
                  }`}
                >
                  <p className={`text-5xl md:text-6xl lg:text-7xl font-bebas font-black tracking-tighter mb-3 ${
                    isBlue ? 'text-accent-blue' : 'text-accent-orange'
                  }`}>
                    {stat.number}
                  </p>
                  <p className={`text-lg md:text-xl font-bold uppercase tracking-wide ${
                    isBlue 
                      ? 'text-accent-blue/70 dark:text-accent-blue/60' 
                      : 'text-accent-orange/70 dark:text-accent-orange/60'
                  }`}>
                    {stat.label}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section className="py-20 md:py-32 border-t border-accent-orange/20 bg-gradient-to-br from-blue-50 dark:from-blue-950/20 via-background to-orange-50 dark:to-orange-950/20">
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
              className="text-4xl md:text-5xl lg:text-6xl font-bebas font-bold uppercase tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-accent-orange"
            >
              What Our<br />Clients Say
            </motion.h2>
            <motion.div
              variants={fadeInUp}
              className="w-16 h-2 bg-gradient-to-r from-accent-blue to-accent-orange"
            ></motion.div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[
              {
                name: 'Sarah Johnson',
                company: 'TechFlow Industries',
                quote: 'GLOBEX transformed our shipping process. Their real-time tracking and expert support have been game-changers for our business.',
                image: '👩‍💼'
              },
              {
                name: 'James Chen',
                company: 'African Trade Co.',
                quote: 'Fastest customs clearance we\'ve experienced. Going from Uganda to Canada has never been smoother. Highly recommended!',
                image: '👨‍💼'
              },
              {
                name: 'Maria Santos',
                company: 'Global Retail Solutions',
                quote: 'Their 98% on-time delivery rate speaks for itself. We\'ve shipped over 500 packages and never had an issue.',
                image: '👩‍💼'
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{ y: -8 }}
                className="p-8 rounded-lg border-2 border-accent-blue/20 dark:border-accent-blue/40 bg-white dark:bg-slate-800/50 hover:border-accent-orange/40 dark:hover:border-accent-orange/60 transition-all duration-300 shadow-sm hover:shadow-lg"
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className="text-4xl">{testimonial.image}</div>
                  <div>
                    <h3 className="font-bebas text-lg font-bold text-accent-blue dark:text-accent-orange">
                      {testimonial.name}
                    </h3>
                    <p className="text-sm text-accent-gray dark:text-accent-dark-gray">
                      {testimonial.company}
                    </p>
                  </div>
                </div>
                
                <p className="text-accent-dark-gray dark:text-gray-300 leading-relaxed italic">
                  "{testimonial.quote}"
                </p>
                
                <div className="mt-6 pt-6 border-t border-accent-blue/10 dark:border-accent-orange/10 flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-accent-orange text-lg">★</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA FOOTER SECTION */}
      <section className="py-20 md:py-32 bg-gradient-to-b from-background to-blue-50 dark:to-blue-950/20 border-t border-accent-blue/20 dark:border-accent-orange/20">
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl lg:text-6xl font-bebas font-black uppercase tracking-tighter mb-6 text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-accent-orange"
            >
              Ready to Ship?
            </motion.h2>
            
            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl text-accent-gray dark:text-gray-400 mb-8 max-w-2xl mx-auto"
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
                className="px-8 md:px-10 py-6 md:py-7 bg-accent-blue hover:bg-accent-blue/90 text-white font-black uppercase text-sm md:text-base tracking-wider transition-colors duration-200 w-full md:w-auto border-2 border-accent-blue"
              >
                Get Started Now
              </Button>
              
              <Button
                as={RouterLink}
                to="/about"
                variant="bordered"
                className="px-8 md:px-10 py-6 md:py-7 border-2 border-accent-orange text-accent-orange font-black uppercase text-sm md:text-base tracking-wider hover:bg-orange-50 dark:hover:bg-orange-950/20 transition-colors duration-200 w-full md:w-auto"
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
