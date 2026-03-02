import React from 'react';
import { Link, Link as RouterLink } from 'react-router-dom';
import { Card, CardBody, Input, Textarea, Button, Tabs, Tab, Divider } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

export const ContactPage: React.FC = () => {
  const [selected, setSelected] = React.useState("contact");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, subject, message, recipient: 'info@globexshipping.ca' }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Assuming the backend sends a success response
      console.log("Contact form submitted successfully!");
      // Reset form
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (error) {
      console.error("Error submitting contact form:", error);
      // Handle error, e.g., show an error message to the user
    } finally {
      setIsLoading(false);
    }
  };

  const faqs = [
    {
      question: "How do I track my shipment?",
      answer: "You can track your shipment by entering your tracking number on our tracking page or in your dashboard. You'll receive real-time updates on your shipment's status and location."
    },
    {
      question: "What shipping methods do you offer?",
      answer: "We offer sea freight, air freight, and road transport shipping methods. The best option depends on your specific needs, budget, and timeline. Our team can help you choose the most suitable method."
    },
    {
      question: "How are shipping costs calculated?",
      answer: "Shipping costs are calculated based on several factors including weight, dimensions, shipping method, origin, destination, and any special handling requirements. Contact us for a detailed quote."
    },
    {
      question: "How long does shipping take?",
      answer: "Transit times vary depending on the shipping method and destination. All shipments are delivered in 14 days."
    },
    {
      question: "Do you handle customs clearance?",
      answer: "Yes, we provide comprehensive customs clearance services for both import and export shipments. Our team ensures all documentation is properly prepared to avoid delays."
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
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/5 py-20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            animate="visible"
            variants={fadeIn}
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6 brutalist-text">
              GET IN <span className="text-primary">TOUCH</span>
            </h1>
            <p className="text-xl max-w-3xl mx-auto text-foreground/80">
              Have questions about our shipping services? Our expert team is here to help you 
              with any inquiries across our global network.
            </p>
          </motion.div>

          {/* Quick Action CTAs */}
          <motion.div
            className="flex flex-wrap justify-center gap-6 mb-16"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div variants={fadeIn}>
              <Button
                as={RouterLink}
                to="/locations"
                color="primary"
                size="lg"
                startContent={<Icon icon="lucide:map-pin" />}
                className="shadow-orange brutalist-text font-bold"
              >
                VIEW LOCATIONS
              </Button>
            </motion.div>
            <motion.div variants={fadeIn}>
              <Button
                as={RouterLink}
                to="/dashboard"
                variant="flat"
                color="secondary"
                size="lg"
                startContent={<Icon icon="lucide:send" />}
                className="shadow-neumorphic brutalist-text font-bold"
              >
                START SHIPPING
              </Button>
            </motion.div>
            <motion.div variants={fadeIn}>
              <Button
                href="tel:+14372889826"
                variant="flat"
                color="default"
                size="lg"
                startContent={<Icon icon="lucide:phone" />}
                className="shadow-clay brutalist-text font-bold"
              >
                CALL NOW
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
        
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              className="lg:col-span-2"
            >
              <Card className="shadow-neumorphic h-full">
              <CardBody className="p-0">
                <Tabs 
                  aria-label="Contact options" 
                  selectedKey={selected} 
                  onSelectionChange={setSelected as any}
                  className="p-0"
                >
                  <Tab 
                    key="contact" 
                    title={
                      <div className="flex items-center gap-2 px-4 py-3">
                        <Icon icon="lucide:mail" />
                        <span>Contact Form</span>
                      </div>
                    }
                  >
                    <div className="p-6">
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Input
                            label="Full Name"
                            placeholder="Enter your name"
                            value={name}
                            onValueChange={setName}
                            isRequired
                            className="clay-input"
                          />
                          
                          <Input
                            type="email"
                            label="Email"
                            placeholder="Enter your email"
                            value={email}
                            onValueChange={setEmail}
                            isRequired
                            className="clay-input"
                          />
                        </div>
                        
                        <Input
                          label="Subject"
                          placeholder="What is your inquiry about?"
                          value={subject}
                          onValueChange={setSubject}
                          isRequired
                          className="clay-input"
                        />
                        
                        <Textarea
                          label="Message"
                          placeholder="Please provide details about your inquiry"
                          value={message}
                          onValueChange={setMessage}
                          isRequired
                          className="clay-input min-h-[150px]"
                        />
                        
                        <Button 
                          type="submit" 
                          color="primary" 
                          isLoading={isLoading}
                          className="shadow-orange brutalist-text font-bold"
                          startContent={!isLoading ? <Icon icon="lucide:send" /> : null}
                        >
                          {isLoading ? "SENDING..." : "SEND MESSAGE"}
                        </Button>
                      </form>
                    </div>
                  </Tab>
                  
                  <Tab 
                    key="faq" 
                    title={
                      <div className="flex items-center gap-2 px-4 py-3">
                        <Icon icon="lucide:help-circle" />
                        <span>FAQ</span>
                      </div>
                    }
                  >
                    <div className="p-6">
                      <h2 className="text-xl font-bold brutalist-text mb-6">FREQUENTLY ASKED QUESTIONS</h2>
                      
                      <div className="space-y-6">
                        {faqs.map((faq, index) => (
                          <div key={index} className="border-b border-divider pb-6 last:border-0 last:pb-0">
                            <h3 className="text-lg font-bold mb-2">{faq.question}</h3>
                            <p className="text-orange-400">{faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Tab>
                  
                  <Tab 
                    key="live" 
                    title={
                      <div className="flex items-center gap-2 px-4 py-3">
                        <Icon icon="lucide:message-circle" />
                        <span>Live Chat</span>
                      </div>
                    }
                  >
                    <div className="p-6">
                      <div className="text-center py-12">
                        <Icon icon="lucide:message-circle" className="mx-auto mb-4 text-default-300" width={48} height={48} />
                        <h3 className="text-xl font-bold mb-2">Live Chat Support</h3>
                        <p className="text-default-500 mb-6 max-w-md mx-auto">
                          Our support team is available Monday to Friday, 9am to 5pm (EST). Start a conversation now!
                        </p>
                        <Button 
                          as="a"
                          href="https://wa.me/+14372889862?text=Hello%20Globex%2C%20I%20have%20an%20inquiry."
                          target="_blank"
                          color="primary" 
                          className="shadow-orange brutalist-text font-bold"
                          startContent={<Icon icon="lucide:whatsapp" />}
                        >
                          CHAT ON WHATSAPP
                        </Button>
                      </div>
                    </div>
                  </Tab>
                </Tabs>
              </CardBody>
            </Card>
          </motion.div>
          
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
            >
              <Card className="shadow-clay h-full border-2 border-primary/10">
              <CardBody className="p-6">
                <h2 className="text-xl font-bold brutalist-text mb-6">CONTACT INFORMATION</h2>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="font-bold mb-2">Canada Office</h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Icon icon="lucide:map-pin" className="mt-1" />
                        <p>2 Kelvin Avenue, Toronto, ON, Canada</p> <br />
                        <p>M4C 5C8</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Icon icon="lucide:phone" />
                        <p>+1 (437) 288-9862</p> 
                        <p>+1 (647) 702-2922</p> 
                      </div>
                      <div className="flex items-center gap-3">
                        <Icon icon="lucide:mail" />
                        <Link href="mailto:info@globexshipping.ca" className="text-foreground hover:text-primary" to={''}>info@globexshipping.ca</Link>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-bold mb-2">Uganda Office</h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Icon icon="lucide:map-pin" className="mt-1" />
                        <p>KRSNA Mart, 2 Kololo Hill Drive, Kisementi</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Icon icon="lucide:phone" />
                        <p>+256 (0) 776-942-209</p>
                        <p>+256 (0) 757-121-409</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Icon icon="lucide:mail" />
                        <Link href="mailto:info@globexshipping.ca" className="text-foreground hover:text-primary" to={''}>info@globexshipping.ca</Link>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-bold mb-2">Business Hours</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Monday - Friday:</span>
                        <span>9:00 AM - 5:00 PM</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Saturday:</span>
                        <span>10:00 AM - 2:00 PM</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sunday:</span>
                        <span>Closed</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-bold mb-2">Connect With Us</h3>
                    <div className="flex gap-4">
                      <Button isIconOnly variant="flat" className="shadow-clay hover:shadow-orange transition-all">
                        <Icon icon="lucide:facebook" />
                      </Button>
                      <Button isIconOnly variant="flat" className="shadow-clay hover:shadow-orange transition-all">
                        <Icon icon="lucide:twitter" />
                      </Button>
                      <Button isIconOnly variant="flat" className="shadow-clay hover:shadow-orange transition-all">
                        <Icon icon="lucide:linkedin" />
                      </Button>
                      <Button isIconOnly variant="flat" className="shadow-clay hover:shadow-orange transition-all">
                        <Icon icon="lucide:instagram" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardBody>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Locations Quick Access */}
      <section className="py-16 bg-content1">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 brutalist-text">
              VISIT OUR LOCATIONS
            </h2>
            <Divider className="max-w-xs mx-auto my-4" />
            <p className="max-w-2xl mx-auto text-lg">
              Connect with our local teams for personalized service and support.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div variants={fadeIn}>
              <Card className="shadow-neumorphic h-full hover:shadow-orange transition-all duration-300">
                <CardBody className="p-8 text-center">
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <img src="https://flagcdn.com/ca.svg" alt="Canada" className="w-8 h-5" />
                    <h3 className="text-2xl font-bold brutalist-text">CANADA OPERATIONS</h3>
                  </div>
                  <div className="space-y-4 text-left">
                    <div className="flex items-start gap-3">
                      <Icon icon="lucide:map-pin" className="text-primary mt-1" width={20} height={20} />
                      <div>
                        <p className="font-medium">Toronto Hub</p>
                        <p className="text-sm text-foreground/60">2 Kelvin Avenue, Toronto, ON M4C 5C8</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Icon icon="lucide:phone" className="text-primary" width={20} height={20} />
                      <div>
                        <p>+1 (437) 288-9826</p>
                        <p>+1 (647) 702-2922</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    <div className="flex gap-3">
                      <Button
                        as={RouterLink}
                        to="/locations"
                        color="primary"
                        className="flex-1"
                        startContent={<Icon icon="lucide:map-pin" />}
                      >
                        View Details
                      </Button>
                      <Button
                        href="tel:+1-437-288-9826"
                        variant="flat"
                        color="secondary"
                        className="flex-1"
                        startContent={<Icon icon="lucide:phone" />}
                      >
                        Call Now
                      </Button>
                    </div>
                    <Button
                      variant="flat"
                      color="default"
                      startContent={<Icon icon="lucide:navigation" />}
                      className="w-full"
                      onPress={() => {
                        const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=43.6747,-79.3520&destination_place_id=${encodeURIComponent('Globex Canada Office, 2 Kelvin Avenue, Toronto')}`;
                        window.open(googleMapsUrl, '_blank');
                      }}
                    >
                      Get Directions
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </motion.div>

            <motion.div variants={fadeIn}>
              <Card className="shadow-neumorphic h-full hover:shadow-orange transition-all duration-300">
                <CardBody className="p-8 text-center">
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <img src="https://flagcdn.com/ug.svg" alt="Uganda" className="w-8 h-5" />
                    <h3 className="text-2xl font-bold brutalist-text">UGANDA OPERATIONS</h3>
                  </div>
                  <div className="space-y-4 text-left">
                    <div className="flex items-start gap-3">
                      <Icon icon="lucide:map-pin" className="text-primary mt-1" width={20} height={20} />
                      <div>
                        <p className="font-medium">Kampala Office</p>
                        <p className="text-sm text-foreground/60">KRSNA Mart, 2 Kololo Hill Drive, Kisementi</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Icon icon="lucide:phone" className="text-primary" width={20} height={20} />
                      <div>
                        <p>+256 (0) 776-942-209</p>
                        <p>+256 (0) 757-121-409</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    <div className="flex gap-3">
                      <Button
                        as={RouterLink}
                        to="/locations"
                        color="primary"
                        className="flex-1"
                        startContent={<Icon icon="lucide:map-pin" />}
                      >
                        View Details
                      </Button>
                      <Button
                        href="tel:+256-776-942-209"
                        variant="flat"
                        color="secondary"
                        className="flex-1"
                        startContent={<Icon icon="lucide:phone" />}
                      >
                        Call Now
                      </Button>
                    </div>
                    <Button
                      variant="flat"
                      color="default"
                      startContent={<Icon icon="lucide:navigation" />}
                      className="w-full"
                      onPress={() => {
                        const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=0.3354,32.5829&destination_place_id=${encodeURIComponent('Globex Uganda Office, KRSNA Mart, Kololo Hill Drive, Kisementi')}`;
                        window.open(googleMapsUrl, '_blank');
                      }}
                    >
                      Get Directions
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};