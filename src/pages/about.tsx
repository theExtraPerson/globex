import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@heroui/react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export const AboutPage: React.FC = () => {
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
        staggerChildren: 0.12,
        delayChildren: 0.1
      }
    }
  };

  const coreValues = [
    {
      title: 'INTEGRITY',
      description: 'Honest, transparent operations. Built on trust and ethical standards.'
    },
    {
      title: 'RELIABILITY',
      description: 'On-time delivery. Every shipment arrives as promised, without exception.'
    },
    {
      title: 'INNOVATION',
      description: 'Smarter solutions. Technology-driven approach to complex logistics challenges.'
    },
    {
      title: 'CLIENT-CENTRIC',
      description: 'Your needs first. Personalized service that exceeds expectations consistently.'
    },
    {
      title: 'ACCOUNTABILITY',
      description: 'Full ownership. Responsible for every detail, every promise, every result.'
    }
  ];

  const timeline = [
    { year: '2014', milestone: 'Founded GLOBEX in Toronto, Canada' },
    { year: '2016', milestone: 'Expanded to Uganda operations' },
    { year: '2018', milestone: 'Reached 5,000+ shipments milestone' },
    { year: '2020', milestone: 'Introduced real-time tracking system' },
    { year: '2023', milestone: 'Achieved 98% on-time delivery rate' },
    { year: '2024', milestone: 'Launched digital shipping platform' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* HERO SECTION */}
      <section className="relative h-[70vh] md:h-screen flex items-center justify-center overflow-hidden pt-16 md:pt-0">
        <div className="absolute inset-0 bg-gradient-to-br from-black/2 via-background to-black/5 -z-10"></div>
        <div className="absolute inset-0 opacity-[0.03] bg-grid-pattern -z-10"></div>

        <div className="max-w-5xl px-4 md:px-6 lg:px-8 py-20 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.p
              variants={fadeInUp}
              className="text-xs md:text-sm font-bold uppercase tracking-[0.15em] text-black/60 dark:text-white/60 mb-4"
            >
              Our Story Since 2014
            </motion.p>

            <motion.h1
              variants={fadeInUp}
              className="text-5xl md:text-7xl lg:text-8xl font-black uppercase leading-tight tracking-tighter mb-6 md:mb-8 text-black dark:text-white"
            >
              We Move<br />The World
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl lg:text-2xl max-w-3xl mx-auto leading-relaxed text-black/70 dark:text-white/70 font-light"
            >
              A decade of excellence in international freight logistics. 
              Founded on principles of integrity, reliability, and innovation.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* OUR MISSION SECTION */}
      <section className="py-20 md:py-32 border-t border-black/10 dark:border-white/10 bg-white dark:bg-black/50">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-16 md:mb-20">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter mb-4 text-black dark:text-white">
                Our<br />
                <span className="text-black/60 dark:text-white/60">Mission</span>
              </h2>
              <div className="w-16 h-1 bg-black dark:bg-white"></div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16"
            >
              <motion.div variants={fadeInUp}>
                <p className="text-lg md:text-xl leading-relaxed text-black/80 dark:text-white/80 mb-6">
                  To simplify international shipping for businesses of all sizes. We believe logistics shouldn't be complicated—it should be straightforward, transparent, and reliable.
                </p>
                <p className="text-lg md:text-xl leading-relaxed text-black/80 dark:text-white/80">
                  Since 2014, we've been connecting Canada and Uganda with seamless freight solutions, real-time transparency, and expert support at every step.
                </p>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <div className="space-y-4">
                  <div className="p-6 border-l-4 border-black dark:border-white bg-black/2 dark:bg-white/5">
                    <p className="font-bold text-lg mb-2 text-black dark:text-white">8,000+</p>
                    <p className="text-black/70 dark:text-white/70">Shipments Successfully Delivered</p>
                  </div>
                  <div className="p-6 border-l-4 border-black dark:border-white bg-black/2 dark:bg-white/5">
                    <p className="font-bold text-lg mb-2 text-black dark:text-white">98%</p>
                    <p className="text-black/70 dark:text-white/70">On-Time Delivery Rate</p>
                  </div>
                  <div className="p-6 border-l-4 border-black dark:border-white bg-black/2 dark:bg-white/5">
                    <p className="font-bold text-lg mb-2 text-black dark:text-white">2</p>
                    <p className="text-black/70 dark:text-white/70">Strategic Locations (Canada & Uganda)</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CORE VALUES SECTION */}
      <section className="py-20 md:py-32 border-t border-black/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-16 md:mb-20">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter mb-4 text-black dark:text-white">
                Core<br />
                <span className="text-black/60 dark:text-white/60">Values</span>
              </h2>
              <div className="w-16 h-1 bg-black dark:bg-white"></div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {coreValues.map((value, index) => (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  whileHover={{ y: -4 }}
                  className="p-8 border-2 border-black dark:border-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-300"
                >
                  <h3 className="text-xl md:text-2xl font-black uppercase tracking-wide mb-4 text-black dark:text-white">
                    {value.title}
                  </h3>
                  <p className="text-base text-black/70 dark:text-white/70 leading-relaxed">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* OUR JOURNEY TIMELINE */}
      <section className="py-20 md:py-32 bg-black dark:bg-white border-t border-black/10 dark:border-white/10">
        <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-16 md:mb-20 text-white dark:text-black">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter mb-4">
                Our<br />
                <span className="text-white/60 dark:text-black/60">Journey</span>
              </h2>
              <div className="w-16 h-1 bg-white dark:bg-black"></div>
            </motion.div>

            <motion.div variants={staggerContainer} className="space-y-8 md:space-y-12">
              {timeline.map((item, index) => (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  className="flex gap-6 md:gap-12 items-start"
                >
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-white dark:bg-black border-4 border-white dark:border-black flex items-center justify-center rounded-full">
                      <span className="font-black text-black dark:text-white text-sm md:text-base">{item.year}</span>
                    </div>
                  </div>
                  <div className="flex-grow pt-2 md:pt-4">
                    <p className="text-xl md:text-2xl font-bold text-white dark:text-black">
                      {item.milestone}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* WHY CHOOSE US SECTION */}
      <section className="py-20 md:py-32 border-t border-black/10 dark:border-white/10 bg-background">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-16 md:mb-20">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter mb-4 text-black dark:text-white">
                Why Choose<br />
                <span className="text-black/60 dark:text-white/60">GLOBEX</span>
              </h2>
              <div className="w-16 h-1 bg-black dark:bg-white"></div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              {[
                'Expert team with 10+ years of logistics experience',
                'Real-time shipment tracking and notifications',
                'Full insurance coverage for all shipments',
                'Competitive rates with transparent pricing',
                'Customs clearance and documentation support',
                'Available 24/7 for customer support'
              ].map((benefit, index) => (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  className="flex gap-4 items-start p-6"
                >
                  <Check className="w-6 h-6 text-black dark:text-white flex-shrink-0 mt-1" />
                  <p className="text-lg text-black/80 dark:text-white/80 font-medium">{benefit}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20 md:py-32 border-t border-black/10 dark:border-white/10 bg-background">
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
              Join Thousands<br />who trust GLOBEX
            </motion.h2>
            
            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl text-black/60 dark:text-white/60 mb-8 max-w-2xl mx-auto"
            >
              Experience the difference of working with logistics experts who care.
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
                Start Shipping Now
              </Button>
              
              <Button
                as={RouterLink}
                to="/contact"
                variant="bordered"
                className="px-8 md:px-10 py-6 md:py-7 border-2 border-black dark:border-white text-black dark:text-white font-black uppercase text-sm md:text-base tracking-wider hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 w-full md:w-auto"
              >
                Get in Touch
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
