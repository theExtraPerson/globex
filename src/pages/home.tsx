import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Card, CardBody, Divider } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

export const HomePage: React.FC = () => {
  const services = [
    {
      icon: "lucide:ship",
      title: "Sea Freight",
      description: "International sea freight solutions for large cargo with competitive rates and reliable schedules."
    },
    {
      icon: "lucide:plane",
      title: "Air Freight",
      description: "Express air freight services for time-sensitive shipments with global coverage and tracking."
    },
    {
      icon: "lucide:truck",
      title: "Road Transport",
      description: "Efficient road transportation with extensive network coverage across Canada and Uganda."
    },
    {
      icon: "lucide:package",
      title: "Warehousing",
      description: "Secure storage facilities with inventory management and distribution services."
    },
    {
      icon: "lucide:clipboard-check",
      title: "Customs Clearance",
      description: "Expert handling of customs documentation and regulatory compliance for smooth border crossings."
    },
    {
      icon: "lucide:route",
      title: "Supply Chain",
      description: "End-to-end supply chain solutions tailored to your specific business requirements."
    }
  ];

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-content1 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary opacity-30" />
          <div className="grid grid-cols-10 grid-rows-10 h-full w-full">
            {Array.from({ length: 100 }).map((_, i) => (
              <div key={i} className="border border-divider"></div>
            ))}
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-20 md:py-32 relative z-10">
          <div className="flex flex-col md:flex-row items-center">
            <motion.div 
              className="md:w-1/2 mb-10 md:mb-0"
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-6 brutalist-text leading-tight">
                GLOBAL SHIPPING <br />
                <span className="text-primary">SIMPLIFIED</span>
              </h1>
              <p className="text-xl mb-8 max-w-lg">
                Reliable freight solutions connecting Canada, Uganda, and the world. Fast, secure, and cost-effective shipping for businesses of all sizes.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  as={RouterLink}
                  to="/register"
                  color="primary"
                  size="lg"
                  className="clay-button brutalist-text font-bold"
                >
                  GET STARTED
                </Button>
                <Button 
                  as={RouterLink}
                  to="/tracking"
                  variant="flat"
                  size="lg"
                  className="clay-button brutalist-text font-bold"
                >
                  TRACK SHIPMENT
                </Button>
              </div>
            </motion.div>
            
            <motion.div 
              className="md:w-1/2 flex justify-center"
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              <div className="relative w-full max-w-md">
                <div className="clay-border rounded-md overflow-hidden">
                  <img 
                    src="https://img.heroui.chat/image/landscape?w=600&h=400&u=1" 
                    alt="Global Shipping" 
                    className="w-full h-auto object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -right-6 bg-primary p-4 rounded-sm clay-shadow brutalist-text font-bold text-white">
                  WORLDWIDE DELIVERY
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-content2 py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-6">
              <h3 className="text-4xl font-bold text-primary mb-2">6+</h3>
              <p className="brutalist-text">YEARS EXPERIENCE</p>
            </div>
            <div className="p-6">
              <h3 className="text-4xl font-bold text-primary mb-2">12+</h3>
              <p className="brutalist-text">COUNTRIES SERVED</p>
            </div>
            <div className="p-6">
              <h3 className="text-4xl font-bold text-primary mb-2">10K+</h3>
              <p className="brutalist-text">HAPPY CLIENTS</p>
            </div>
            <div className="p-6">
              <h3 className="text-4xl font-bold text-primary mb-2">99.8%</h3>
              <p className="brutalist-text">ON-TIME DELIVERY</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20" id="services">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 brutalist-text">OUR SERVICES</h2>
            <Divider className="max-w-xs mx-auto my-4" />
            <p className="max-w-2xl mx-auto text-lg">
              Comprehensive freight and logistics solutions tailored to meet your specific shipping needs across continents.
            </p>
          </div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            {services.map((service, index) => (
              <motion.div key={index} variants={fadeIn}>
                <Card className="clay-card h-full">
                  <CardBody className="p-6">
                    <div className="w-16 h-16 bg-primary flex items-center justify-center rounded-sm mb-4">
                      <Icon icon={service.icon} className="text-white" width={32} height={32} />
                    </div>
                    <h3 className="text-xl font-bold mb-3 brutalist-text">{service.title}</h3>
                    <p>{service.description}</p>
                  </CardBody>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white brutalist-text">
            READY TO SHIP WITH CONFIDENCE?
          </h2>
          <p className="text-white text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of businesses that trust Globex for their international shipping needs. Get started today!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              as={RouterLink}
              to="/register"
              color="secondary"
              size="lg"
              className="brutalist-text font-bold"
            >
              CREATE ACCOUNT
            </Button>
            <Button 
              as={RouterLink}
              to="/contact"
              variant="flat"
              color="default"
              size="lg"
              className="bg-white text-primary brutalist-text font-bold"
            >
              CONTACT SALES
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-content1">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 brutalist-text">WHAT CLIENTS SAY</h2>
            <Divider className="max-w-xs mx-auto my-4" />
            <p className="max-w-2xl mx-auto text-lg">
              Don't just take our word for it. Here's what our clients have to say about our services.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="clay-card">
              <CardBody className="p-6">
                <div className="flex items-center mb-4">
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                </div>
                <p className="mb-6 italic">
                  "Globex has transformed our supply chain with their reliable shipping services. Their attention to detail and customer service is unmatched."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                    <img 
                      src="https://img.heroui.chat/image/avatar?w=100&h=100&u=1" 
                      alt="Client" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold">Sarah Johnson</h4>
                    <p className="text-sm">Logistics Manager, TechCorp</p>
                  </div>
                </div>
              </CardBody>
            </Card>
            
            <Card className="clay-card">
              <CardBody className="p-6">
                <div className="flex items-center mb-4">
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                </div>
                <p className="mb-6 italic text-info">
                  "We've been using Globex for our Uganda-Canada shipments for over 5 years. Their customs expertise and timeliness have saved us countless headaches."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                    <img 
                      src="https://img.heroui.chat/image/avatar?w=100&h=100&u=2" 
                      alt="Client" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-dark">David Mukasa</h4>
                    <p className="text-sm text dark">CEO, East African Imports</p>
                  </div>
                </div>
              </CardBody>
            </Card>
            
            <Card className="clay-card">
              <CardBody className="p-6">
                <div className="flex items-center mb-4">
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                  <Icon icon="lucide:star" className="text-warning" />
                </div>
                <p className="mb-6 italic">
                  "The tracking system and customer portal make managing our shipments incredibly easy. Globex provides transparency at every step of the shipping process."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                    <img 
                      src="https://img.heroui.chat/image/avatar?w=100&h=100&u=3" 
                      alt="Client" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold">Michael Chen</h4>
                    <p className="text-sm">Operations Director, Global Retail</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};