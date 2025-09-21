import React, { useState, useRef } from 'react';
import { Card, CardBody, Button, Divider, Chip } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import { ImageGallery } from '@/components/ui/image-gallery';

// interface CoreValue {
//   id: number;
//   title: string;
//   description: string;
//   icon: string;
//   color: string;
//   gradient: string;
// }


const coreValues = [
  {
    id: 1,
    title: "INTEGRITY",
    description: "We operate with honesty, transparency, and the highest ethical standards. We build trust by always acting in our clients' best interest.",
    icon: "lucide:shield-check",
    color: "text-blue-600",
    gradient: "from-blue-500/20 to-cyan-500/20"
  },
  {
    id: 2,
    title: "RELIABILITY", 
    description: "We are committed to on-time delivery and flawless execution. Our clients count on us to deliver on our promises, every single time.",
    icon: "lucide:clock",
    color: "text-green-600",
    gradient: "from-green-500/20 to-emerald-500/20"
  },
  {
    id: 3,
    title: "INNOVATION",
    description: "We embrace technology and new ideas to continuously improve our services and find smarter ways to solve complex logistical challenges. We are forward-thinking and proactive.",
    icon: "lucide:lightbulb",
    color: "text-orange-600", 
    gradient: "from-orange-500/20 to-red-500/20"
  },
  {
    id: 4,
    title: "CLIENT-CENTRIC",
    description: "Our clients are at the heart of our business. We are dedicated to understanding their unique needs and providing personalized service that exceeds expectations.",
    icon: "lucide:heart",
    color: "text-purple-600",
    gradient: "from-purple-500/20 to-violet-500/20"
  },
  {
    id: 5,
    title: "ACCOUNTABILITY",
    description: "We take full ownership of our responsibilities. We are accountable to our clients, our partners, and to each other for the results we deliver.",
    icon: "lucide:target",
    color: "text-red-600",
    gradient: "from-red-500/20 to-pink-500/20"
  }
];


export const AboutPage: React.FC = () => {
  const [activeValue, setActiveValue] = useState<number>(0);
  
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '200%']);

  // Glassmorphism card style
  const glassmorphismCard = "backdrop-blur-md bg-white/10 border border-white/20 shadow-2xl";

  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Parallax */}
      <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
        <motion.div 
          className="absolute inset-0 z-0"
          style={{ y: backgroundY }}
        >
          <div 
            className="w-full h-[120%] bg-cover bg-center bg-fixed"
            style={{ backgroundImage: 'url(/ships.jpg)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-primary/30 to-secondary/50" />
        </motion.div>

        <motion.div 
          className="relative z-20 text-center text-white px-4"
          style={{ y: textY }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="mb-8"
          >
            <div className="inline-block p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 mb-8">
              <Icon icon="lucide:building-2" className="text-6xl mb-4" />
              <h1 className="brutalist-heading-xl font-black mb-4 leading-none cal-sans brutalist-text small-caps">
                About
                <br />
                <span className="text-primary">GloBex</span>
              </h1>
            </div>
          </motion.div>
          
          <motion.p 
            className="text-xl md:text-2xl mb-12 max-w-4xl mx-auto font-light"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            Connecting continents through trusted freight solutions. 
            <br />
            <span className="text-primary font-medium">Your cargo, our commitment.</span>
          </motion.p>

          <motion.div
            className="flex flex-wrap justify-center gap-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            <Button 
              size="lg" 
              className="brutalist-text font-bold px-8 py-6 text-lg clay-button bg-primary text-dark"
              startContent={<Icon icon="lucide:scroll-text" />}
            >
              OUR STORY
            </Button>
            <Button 
              size="lg" 
              variant="bordered" 
              className="brutalist-text font-bold px-8 py-6 text-lg border-white/30 text-primary hover:bg-white/10"
              startContent={<Icon icon="lucide:users" />}
            >
              MEET THE TEAM
            </Button>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div 
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <Icon icon="lucide:chevron-down" className="text-white text-3xl opacity-70" />
        </motion.div>
      </section>

      {/* Who We Are Section */}
      <section className="py-20 bg-gradient-to-br from-content1 to-content2">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div variants={fadeInUp} className="inline-block mb-6">
              <Chip 
                color="primary" 
                variant="flat" 
                size="lg"
                className="brutalist-text font-bold px-6 py-2 small-caps"
                startContent={<Icon icon="lucide:info" />}
              >
                Who We Are
              </Chip>
            </motion.div>
            
            <motion.div variants={fadeInUp} className="max-w-5xl mx-auto">
              <div className={`p-8 ${glassmorphismCard} rounded-2xl mb-8`}>
                <p className="text-xl mb-6 leading-relaxed text-blue-700 dark:text-white">
                  <strong className="small-caps brutalist-text text-blue-700 dark:text-white">GlobEx Shipping</strong>, a proud member of the <span className="text-primary font-bold small-caps brutalist-text">Global Express Service Inc.</span> family, 
                  is your trusted partner in domestic and international freight forwarding and logistics. As part of a diverse and 
                  dynamic group that includes Brookside Staffing Agency, GlobEx Transport, Global Events Canada, and GlobEx 
                  Finance, we bring a unique perspective to the shipping industry.
                </p>
                
                <Divider className="my-6 bg-white/20" />
                
                <p className="text-lg leading-relaxed text-blue-600 dark:text-white/90">
                  We don't just move goods; we leverage a network of interconnected services to offer comprehensive, 
                  efficient, and reliable logistics solutions tailored to meet the needs of modern businesses.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* What We Do Section - Mobile-Optimized Carousel */}
      <section className="py-20 bg-primary/5">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Chip 
              color="secondary" 
              variant="flat" 
              size="lg"
              className="brutalist-text font-bold px-6 py-2 mb-6 small-caps"
              startContent={<Icon icon="lucide:briefcase" />}
            >
              What We Do
            </Chip>
            
            <h2 className="brutalist-heading-lg mb-8 brutalist-text">
              Comprehensive
              <br />
              <span className="text-secondary">Logistics Solutions</span>
            </h2>
          </motion.div>

          {/* Mobile-Optimized Service Cards - Horizontal Scroll */}
          <ImageGallery />


        </div>
      </section>

      {/* Vision & Mission Section */}
      <section className="py-20 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-fixed opacity-20"
          style={{ backgroundImage: 'url(/airlanding.jpg)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            className="grid md:grid-cols-2 gap-12"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {/* Vision */}
            <motion.div variants={fadeInUp}>
              <Card className="glass-card-grey-blue h-full">
                <CardBody className="p-8">
                  <div className="flex items-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center rounded-xl mr-4">
                      <Icon icon="lucide:eye" className="text-white text-3xl" />
                    </div>
                    <div>
                      <h3 className="brutalist-heading-sm text-blue-600 dark:text-blue-400 small-caps brutalist-text">OUR VISION</h3>
                      <p className="text-sm text-blue-500 dark:text-blue-300 small-caps">Where we're heading</p>
                    </div>
                  </div>
                  
                  <p className="text-lg leading-relaxed mb-6 text-blue-700 dark:text-blue-200">
                    To be the leading global logistics provider, seamlessly connecting businesses and people across 
                    continents through innovative technology, unwavering reliability, and an absolute commitment 
                    to customer success.
                  </p>
                  
                  <div className="space-y-3">
                    {["Global Expansion", "Technology Leadership", "Sustainable Practices"].map((goal) => (
                      <div key={goal} className="flex items-center text-blue-700 dark:text-blue-200">
                        <Icon icon="lucide:target" className="text-primary text-sm mr-3" />
                        <span className="font-medium">{goal}</span>
                      </div>
                    ))}
                  </div>
                </CardBody>
              </Card>
            </motion.div>

            {/* Mission */}
            <motion.div variants={fadeInUp}>
              <Card className="glass-card-grey-blue h-full">
                <CardBody className="p-8">
                  <div className="flex items-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center rounded-xl mr-4">
                      <Icon icon="lucide:compass" className="text-white text-3xl" />
                    </div>
                    <div>
                      <h3 className="brutalist-heading-sm text-blue-600 dark:text-blue-400 small-caps brutalist-text">OUR MISSION</h3>
                      <p className="text-sm text-blue-500 dark:text-blue-300 small-caps">What drives us daily</p>
                    </div>
                  </div>
                  
                  <p className="text-lg leading-relaxed mb-6 text-blue-700 dark:text-blue-200">
                    Our mission is to empower our clients by providing them with the most efficient, cost-effective, 
                    and secure shipping solutions available. We achieve this by continuously optimizing our processes, 
                    investing in our people, and maintaining our position at the forefront of logistical innovation.
                  </p>
                  
                  <p className="text-lg text-blue-600 dark:text-blue-400 font-semibold">
                    We are dedicated to delivering excellence with every shipment.
                  </p>
                  
                  <div className="space-y-3">
                    {["Client-Centric Service", "Operational Excellence", "Cultural Understanding"].map((value) => (
                      <div key={value} className="flex items-center text-blue-700 dark:text-blue-200">
                        <Icon icon="lucide:heart" className="text-secondary text-sm mr-3" />
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Core Values Section - Interactive Cards */}
      <section className="py-20 bg-content1">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Chip 
              color="secondary" 
              variant="flat" 
              size="lg"
              className="brutalist-text font-bold px-6 py-2 mb-6 small-caps"
              startContent={<Icon icon="lucide:heart" />}
            >
              Core Values
            </Chip>
            
            <h2 className="brutalist-heading-lg mb-8 brutalist-text">
              Principles That
              <br />
              <span className="text-secondary">Guide Us</span>
            </h2>
          </motion.div>

          {/* Mobile-Optimized Value Cards - Horizontal Scroll */}
          <div className="overflow-x-auto pb-8">
            <div className="flex gap-6 w-max md:w-full md:grid md:grid-cols-2 lg:grid-cols-3">
              {coreValues.map((value, index) => (
                <motion.div
                  key={value.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  onHoverStart={() => setActiveValue(value.id)}
                  className="flex-shrink-0 w-80 md:w-full cursor-pointer group"
                >
                  <Card 
                    className={`glass-card-grey-blue transition-all duration-500 h-full ${activeValue === value.id ? 'border-primary/60 scale-105 shadow-2xl' : 'border-default/20 hover:border-primary/40'}
                    } group-hover:shadow-xl`}
                  >
                    <CardBody className="p-8">
                      <motion.div
                        className="w-20 h-20 bg-gradient-to-br from-primary to-secondary flex items-center justify-center rounded-2xl mx-auto mb-6 shadow-2xl"
                        animate={activeValue === value.id ? { 
                          scale: [1, 1.1, 1], 
                          rotate: [0, 5, -5, 0],
                          boxShadow: ["0 10px 40px rgba(59, 130, 246, 0.5)", "0 20px 60px rgba(59, 130, 246, 0.8)", "0 10px 40px rgba(59, 130, 246, 0.5)"]
                        } : {}}
                        transition={{ duration: 0.8 }}
                      >
                        <Icon icon={value.icon} className="text-white text-3xl" />
                      </motion.div>
                      
                      <h3 className="brutalist-text font-black text-2xl mb-6 text-center text-blue-600 dark:text-blue-400 small-caps">{value.title}</h3>
                      <p className="text-base leading-relaxed text-blue-700 dark:text-blue-200 text-center">{value.description}</p>
                      
                      {/* Decorative elements */}
                      {activeValue === value.id && (
                        <motion.div 
                          className="mt-6 flex justify-center"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 }}
                        >
                          <div className="w-24 h-1 bg-gradient-to-r from-primary to-secondary rounded-full" />
                        </motion.div>
                      )}
                    </CardBody>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>



      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary">
        <div className="container mx-auto px-4 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="brutalist-heading-lg mb-8 brutalist-text">
              Ready to
              <br />
              <span className="text-white/90">Work With Us?</span>
            </h2>
            
            <p className="text-xl mb-12 max-w-3xl mx-auto opacity-90">
              Join thousands of businesses that trust Globex for their international shipping needs. 
              Let's build something great together.
            </p>
            
            <div className="flex flex-wrap justify-center gap-6">
              <Button 
                as={RouterLink}
                to="/contact"
                size="lg" 
                className="brutalist-text font-bold px-8 py-6 text-lg bg-white text-primary"
                startContent={<Icon icon="lucide:mail" />}
              >
                GET IN TOUCH
              </Button>
              <Button 
                as={RouterLink}
                to="/register"
                size="lg" 
                variant="bordered"
                className="brutalist-text font-bold px-8 py-6 text-lg border-white/30 text-white hover:bg-white/10"
                startContent={<Icon icon="lucide:user-plus" />}
              >
                JOIN US TODAY
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
};
