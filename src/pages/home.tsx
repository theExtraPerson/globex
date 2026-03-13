import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@heroui/react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight, Truck, Globe, Zap, Shield, Users, TrendingUp } from 'lucide-react';
import { ServiceCarousel } from '../components/ServiceCarousel';

const CountUp: React.FC<{ end: number; duration?: number; suffix?: string }> = ({ end, duration = 2000, suffix = "" }) => {
  const [count, setCount] = React.useState(0);
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true });

  React.useEffect(() => {
    if (inView) {
      let startTimestamp: number | null = null;
      const step = (timestamp: number) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        setCount(Math.floor(progress * end));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    }
  }, [inView, end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
};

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
              className="text-6xl md:text-8xl lg:text-9xl font-extrabold uppercase leading-[0.85] tracking-tighter mb-8 md:mb-10 text-transparent bg-clip-text bg-gradient-to-br from-accent-blue via-accent-steel-blue to-accent-orange drop-shadow-sm"
            >
              Ship<br />Smarter.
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
                className="px-10 md:px-12 py-7 md:py-8 bg-black dark:bg-white text-white dark:text-black font-extrabold uppercase text-sm md:text-base tracking-[0.1em] hover:scale-105 transition-transform duration-300 w-full md:w-auto flex items-center justify-center gap-2 rounded-none shadow-orange dark:shadow-none"
              >
                Get Quote <ArrowRight className="w-5 h-5" />
              </Button>

              <Button
                as={RouterLink}
                to="/tracking"
                variant="bordered"
                className="px-10 md:px-12 py-7 md:py-8 border-[3px] border-black dark:border-white text-black dark:text-white font-extrabold uppercase text-sm md:text-base tracking-[0.1em] hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-300 w-full md:w-auto rounded-none"
              >
                Track Shipment
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="py-24 md:py-40 bg-accent-off-white dark:bg-slate-900 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="mb-16 md:mb-24 flex flex-col md:flex-row md:items-end justify-between gap-8"
          >
            <div>
              <motion.p
                variants={fadeInUp}
                className="text-sm font-bold uppercase tracking-[0.2em] text-accent-steel-blue mb-4"
              >
                Unmatched Reliability
              </motion.p>
              <motion.h2
                variants={fadeInUp}
                className="text-5xl md:text-7xl lg:text-8xl font-extrabold uppercase tracking-tighter leading-[0.9] text-black dark:text-white"
              >
                Why Choose<br />
                <span className="text-accent-orange">GLOBEX</span>
              </motion.h2>
            </div>
            <motion.div
              variants={fadeInUp}
              className="hidden md:block w-32 h-[3px] bg-black dark:bg-white mb-4"
            ></motion.div>
          </motion.div>

          {/* Bento Feature Grid */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-6 grid-rows-none md:grid-rows-2 gap-4 md:gap-6"
          >
            {/* Card 1: Global Shipping (Large) */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ backgroundColor: "var(--accent-blue-hex, #0069CC)", color: "#fff" }}
              style={{ "--accent-blue-hex": "#0069CC" } as any}
              className="md:col-span-3 md:row-span-1 p-8 md:p-10 border-[3px] border-black dark:border-white/20 bg-white dark:bg-slate-800 transition-colors duration-500 group relative overflow-hidden"
            >
              <Truck className="w-10 h-10 mb-8 text-accent-orange group-hover:text-white transition-colors" />
              <h3 className="text-2xl md:text-3xl font-extrabold uppercase mb-4 tracking-tight">Global Shipping</h3>
              <p className="text-lg opacity-70 group-hover:opacity-100 transition-opacity">Air, sea, and road freight solutions optimized for speed and safety across Canada, Uganda, and the global market.</p>
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-accent-orange/10 rounded-full group-hover:scale-[3] transition-transform duration-700"></div>
            </motion.div>

            {/* Card 2: Real-time Tracking (Medium) */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ backgroundColor: "#F56200", color: "#fff" }}
              className="md:col-span-3 md:row-span-1 p-8 md:p-10 border-[3px] border-black dark:border-white/20 bg-white dark:bg-slate-800 transition-colors duration-500 group"
            >
              <Zap className="w-10 h-10 mb-8 text-accent-blue group-hover:text-white transition-colors" />
              <h3 className="text-2xl md:text-3xl font-extrabold uppercase mb-4 tracking-tight">Real-time Tracking</h3>
              <p className="text-lg opacity-70 group-hover:opacity-100 transition-opacity">Full transparency with micro-update notifications and live positioning for every single shipment in your portfolio.</p>
            </motion.div>

            {/* Card 3: Secure & Insured (Small) */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ backgroundColor: "#3A6EA5", color: "#fff" }}
              className="md:col-span-2 md:row-span-1 p-8 border-[3px] border-black dark:border-white/20 bg-white dark:bg-slate-800 transition-colors duration-500 group"
            >
              <Shield className="w-8 h-8 mb-6 text-accent-orange group-hover:text-white transition-colors" />
              <h3 className="text-xl font-extrabold uppercase mb-2 tracking-tight">Secure & Insured</h3>
              <p className="text-base opacity-70 group-hover:opacity-100 transition-opacity">Guaranteed protection with comprehensive insurance coverage for every mile.</p>
            </motion.div>

            {/* Card 4: Customs Support (Small) */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ backgroundColor: "#000", color: "#fff" }}
              className="md:col-span-2 md:row-span-1 p-8 border-[3px] border-black dark:border-white/20 bg-white dark:bg-slate-800 transition-colors duration-500 group"
            >
              <Globe className="w-8 h-8 mb-6 text-accent-blue group-hover:text-white transition-colors" />
              <h3 className="text-xl font-extrabold uppercase mb-2 tracking-tight">Customs Support</h3>
              <p className="text-base opacity-70 group-hover:opacity-100 transition-opacity">Navigating regulations with ease through our expert documentation team.</p>
            </motion.div>

            {/* Card 5: Expert Team (Medium) */}
            <motion.div
              variants={fadeInUp}
              whileHover={{ backgroundColor: "#666", color: "#fff" }}
              className="md:col-span-2 md:row-span-1 p-8 border-[3px] border-black dark:border-white/20 bg-white dark:bg-slate-800 transition-colors duration-500 group"
            >
              <Users className="w-8 h-8 mb-6 text-accent-orange group-hover:text-white transition-colors" />
              <h3 className="text-xl font-extrabold uppercase mb-2 tracking-tight">Expert Team</h3>
              <p className="text-base opacity-70 group-hover:opacity-100 transition-opacity">Over 15 years of boots-on-the-ground experience in logistics management.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CAROUSEL SECTION */}
      <section className="py-24 md:py-40 border-t border-black/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
            className="mb-16 md:mb-24"
          >
            <h2 className="text-5xl md:text-7xl lg:text-8xl font-black uppercase tracking-tighter mb-4 text-black dark:text-white">
              Our<br />
              <span className="text-accent-steel-blue">Services</span>
            </h2>
            <div className="w-20 h-2 bg-black dark:bg-white"></div>
          </motion.div>

          <ServiceCarousel />
        </div>
      </section>

      {/* STATS SECTION - MOVED HERE */}
      <section className="py-24 md:py-40 bg-black text-white overflow-hidden relative">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-accent-orange/10 -skew-x-12 transform translate-x-1/2"></div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8"
          >
            {[
              { number: 8000, label: 'Shipments Delivered', suffix: '+' },
              { number: 15, label: 'Years Experience', suffix: '+' },
              { number: 98, label: 'On-Time Delivery', suffix: '%' }
            ].map((stat, index) => {
              return (
                <motion.div
                  key={index}
                  variants={fadeInUp}
                  className="text-center"
                >
                  <p className="text-7xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-4 text-accent-orange italic">
                    <CountUp end={stat.number} suffix={stat.suffix} />
                  </p>
                  <p className="text-sm md:text-base font-bold uppercase tracking-[0.3em] text-white/50">
                    {stat.label}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      <section className="py-24 md:py-40 border-t border-black/10 dark:border-white/10 bg-accent-off-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="mb-16 md:mb-24"
          >
            <motion.h2
              variants={fadeInUp}
              className="text-5xl md:text-7xl lg:text-8xl font-extrabold uppercase tracking-tighter leading-tight text-black dark:text-white"
            >
              What Our<br />
              <span className="text-accent-steel-blue">Clients Say</span>
            </motion.h2>
            <motion.div
              variants={fadeInUp}
              className="w-20 h-2 bg-accent-orange"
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
                  <div className="text-4xl filter grayscale group-hover:grayscale-0 transition-all">{testimonial.image}</div>
                  <div>
                    <h3 className="text-lg font-black uppercase text-accent-blue">
                      {testimonial.name}
                    </h3>
                    <p className="text-xs font-bold uppercase tracking-widest text-accent-gray">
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
              className="text-7xl md:text-9xl font-black uppercase tracking-tighter leading-[0.85] mb-8 text-black dark:text-white"
            >
              Ready to <br /><span className="text-accent-orange">Ship?</span>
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
