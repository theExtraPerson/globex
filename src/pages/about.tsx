import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import { Info } from 'lucide-react';
import { Tooltip, Button } from '@heroui/react';
import { TeamCarousel } from '../components/TeamCarousel';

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
        <div className="absolute inset-0 bg-accent-off-white dark:bg-slate-900 -z-10"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_50%,#F5620015,transparent_50%)]"></div>

        <div className="max-w-7xl px-4 md:px-6 lg:px-8 py-20 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.p
              variants={fadeInUp}
              className="text-sm font-bold uppercase tracking-[0.3em] text-accent-steel-blue mb-8"
            >
              Globex Freight // Est. 2014
            </motion.p>

            <motion.h1
              variants={fadeInUp}
              className="text-7xl md:text-9xl lg:text-[10rem] font-black uppercase leading-[0.8] tracking-tighter mb-10 text-black dark:text-white"
            >
              We Move<br />
              <span className="text-accent-orange italic">The World.</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-xl md:text-2xl lg:text-3xl max-w-4xl mx-auto leading-relaxed text-black/70 dark:text-white/70 font-medium"
            >
              A decade of excellence in international freight logistics.
              Built on integrity, driven by innovation.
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

      {/* OUR JOURNEY MASONRY GALLERY */}
      <section className="py-24 md:py-40 bg-black overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="mb-16 md:mb-24 flex flex-col md:flex-row md:items-end justify-between"
          >
            <div>
              <motion.h2
                variants={fadeInUp}
                className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-none text-white mb-4"
              >
                Our<br /><span className="text-accent-orange">Journey</span>
              </motion.h2>
              <div className="w-20 h-2 bg-white"></div>
            </div>
            <motion.p
              variants={fadeInUp}
              className="text-white/40 text-sm font-bold uppercase tracking-[0.2em] mt-8 md:mt-0 max-w-xs"
            >
              A visual timeline of global logistics excellence since 2014.
            </motion.p>
          </motion.div>

          {/* Masonry-style Gallery */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 auto-rows-[200px] md:auto-rows-[300px]">
            {[
              { id: 1, img: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=800", alt: "2014: Founded in Toronto", size: "md:col-span-2 md:row-span-2" },
              { id: 2, img: "https://images.unsplash.com/photo-1494412552100-42e187e8346b?auto=format&fit=crop&q=80&w=800", alt: "2016: Uganda Operations Launch", size: "md:col-span-1 md:row-span-1" },
              { id: 3, img: "https://images.unsplash.com/photo-1566576721346-d4a3b4eaad5b?auto=format&fit=crop&q=80&w=800", alt: "2018: Global Network Expansion", size: "md:col-span-1 md:row-span-2" },
              { id: 4, img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=800", alt: "2020: Digital Transformation", size: "md:col-span-1 md:row-span-1" },
              { id: 5, img: "https://images.unsplash.com/photo-1544016768-982d1554f0b9?auto=format&fit=crop&q=80&w=800", alt: "2023: On-time Milestone", size: "md:col-span-2 md:row-span-1" },
            ].map((item) => (
              <Tooltip key={item.id} content={item.alt} closeDelay={0}>
                <motion.div
                  whileHover={{ scale: 0.98 }}
                  className={`relative overflow-hidden group border-2 border-white/10 ${item.size}`}
                >
                  <img src={item.img} alt={item.alt} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors duration-500"></div>
                  <div className="absolute top-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Info className="w-5 h-5" />
                  </div>
                </motion.div>
              </Tooltip>
            ))}
          </div>
        </div>
      </section>

      {/* MEET OUR TEAM SECTION */}
      <section className="py-24 md:py-40 border-t border-black/10 dark:border-white/10 bg-background overflow-hidden">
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
              className="text-5xl md:text-7xl lg:text-8xl font-black uppercase tracking-tighter leading-tight text-black dark:text-white"
            >
              Meet Our<br />
              <span className="text-accent-steel-blue">Expert Team</span>
            </motion.h2>
            <motion.div
              variants={fadeInUp}
              className="w-20 h-2 bg-accent-orange"
            ></motion.div>
          </motion.div>

          <TeamCarousel />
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
