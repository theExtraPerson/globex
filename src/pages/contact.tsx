import React from 'react';
import { Card, CardBody, Input, Textarea, Button, Tabs, Tab } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

export const ContactPage: React.FC = () => {
  const [selected, setSelected] = React.useState("contact");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      console.log("Contact form submitted:", { name, email, subject, message });
      // Reset form or show success message
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 1500);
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

  return (
    <div className="min-h-[calc(100vh-64px)] bg-content2 py-12 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold brutalist-text">GET IN TOUCH</h1>
          <p className="text-default-500 mt-2 max-w-2xl mx-auto">
            Have questions about our shipping services? Our team is here to help you with any inquiries.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2"
          >
            <Card className="clay-card h-full">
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
                          className="clay-button brutalist-text font-bold"
                        >
                          SEND MESSAGE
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
                            <p className="text-default-600">{faq.answer}</p>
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
                          color="primary" 
                          className="clay-button brutalist-text font-bold"
                          startContent={<Icon icon="lucide:message-circle" />}
                        >
                          START CHAT
                        </Button>
                      </div>
                    </div>
                  </Tab>
                </Tabs>
              </CardBody>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="clay-card h-full">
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
                        <p>+1 (437) 288-9826</p> 
                        <p>+1 (647) 702-2922</p> 
                      </div>
                      <div className="flex items-center gap-3">
                        <Icon icon="lucide:mail" />
                        <p>canada@globexfreight.com</p>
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
                        <p>uganda@globexfreight.com</p>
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
                      <Button isIconOnly variant="flat" className="clay-button">
                        <Icon icon="lucide:facebook" />
                      </Button>
                      <Button isIconOnly variant="flat" className="clay-button">
                        <Icon icon="lucide:twitter" />
                      </Button>
                      <Button isIconOnly variant="flat" className="clay-button">
                        <Icon icon="lucide:linkedin" />
                      </Button>
                      <Button isIconOnly variant="flat" className="clay-button">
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
    </div>
  );
};