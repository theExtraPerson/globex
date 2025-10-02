import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Card, CardBody, Divider, Progress, Skeleton, Tooltip, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure, Input, Textarea } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { quoteManager } from '../utils/dataManager';
import { ServiceCarousel } from '../components/ServiceCarousel';
import AnimatedTestimonialsDemo from '../components/ui/animated-testimonials-demo';
import AnimatedTeamDemo from '../components/ui/animated-team-demo';
import { ShipmentBookingModal } from '../components/booking/ShipmentBookingModal';
import { Footer } from '../components/footer';

export const HomePage: React.FC = () => {
  const {isOpen, onOpen, onOpenChange} = useDisclosure();
  const [isBookingModalOpen, setIsBookingModalOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [quoteData, setQuoteData] = React.useState({
    origin: '',
    destination: '',
    weight: '',
    dimensions: '',
    description: ''
  });
  const [quoteResult, setQuoteResult] = React.useState<{
    cadPrice: number;
    ugxPrice: number;
    weight: number;
  } | null>(null);
  
  // Exchange rate: 1 CAD = ~2,800 UGX (approximate)
  const CAD_TO_UGX_RATE = 2800;
  const PRICE_PER_KG_CAD = 14;
  
  const handleQuoteSubmit = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Calculate pricing
    const weight = parseFloat(quoteData.weight) || 0;
    const cadPrice = weight * PRICE_PER_KG_CAD;
    const ugxPrice = cadPrice * CAD_TO_UGX_RATE;
    
    // Save quote to localStorage
    const quote = {
      id: '',
      origin: quoteData.origin,
      destination: quoteData.destination,
      weight: weight,
      dimensions: quoteData.dimensions,
      description: quoteData.description,
      cadPrice,
      ugxPrice,
      status: 'pending' as const,
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Valid for 7 days
      createdAt: ''
    };
    
    const savedQuote = quoteManager.create(quote);
    
    setQuoteResult({
      cadPrice,
      ugxPrice,
      weight
    });
    
    // Show success message (we'll implement toast notifications later)
    console.log('Quote saved:', savedQuote);
    
    setIsLoading(false);
  };
  
  const handleInputChange = (field: string, value: string) => {
    setQuoteData(prev => ({ ...prev, [field]: value }));
    // Reset quote result when input changes
    if (quoteResult) {
      setQuoteResult(null);
    }
  };
  
  const handleBookingSuccess = () => {
    // Optionally, you can show a toast notification here
    console.log('Shipment booked successfully!');
    setIsBookingModalOpen(false);
  };

  const resetQuote = () => {
    setQuoteData({
      origin: '',
      destination: '',
      weight: '',
      dimensions: '',
      description: ''
    });
    setQuoteResult(null);
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section
        className="relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-cover bg-center sm:min-h-[80vh] md:min-h-[90vh]"
        style={{ backgroundImage: `url(/background_hero.jpg)` }}
      >
        <div className="absolute inset-0 bg-black opacity-50 backdrop-blur-sm z-10"></div>

        <div className="container mx-auto px-4 py-20 md:py-32 relative z-20 text-white">
          <div className="flex flex-col md:flex-row items-center">
            <motion.div
              className="md:w-1/2 mb-10 md:mb-0 text-center md:text-left"
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              <h1 className="brutalist-heading-xl mb-8 leading-tight cal-sans">
                Global Shipping <br />
                <span className="text-primary">Simplified</span>
              </h1>
              <p className="text-xl mb-8 max-w-lg mx-auto md:mx-0">
                Reliable freight solutions connecting Canada, Uganda, and the
                world. Fast, secure, and cost-effective shipping for businesses
                of all sizes.
              </p>
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                <Button
                  as={RouterLink}
                  to="/register"
                  color="primary"
                  size="lg"
                  className="clay-button brutalist-text text-primary font-bold"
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
                    src="/warehouse2.jpg"
                    alt="Global Shipping"
                    className="w-full h-auto object-cover"
                  />
                </div>
                <Button
                 className="absolute -bottom-6 -right-6 bg-primary p-4 rounded-sm clay-shadow brutalist-text font-bold text-white"
                 startContent={<Icon icon='lucide:plus' />}
                 onPress={() => setIsBookingModalOpen(true)}>
                  ORDER SHIPMENT NOW
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-blue-orange py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <motion.div 
              className="p-6"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <h3 className="brutalist-heading-sm text-primary mb-2">6+</h3>
              <p className="brutalist-text mb-3">YEARS EXPERIENCE</p>
              <Progress
                value={85}
                color="primary"
                className="max-w-md"
                showValueLabel={false}
              />
            </motion.div>

            <motion.div 
              className="p-6"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <h3 className="brutalist-heading-sm text-primary mb-2">10K+</h3>
              <p className="brutalist-text mb-3">HAPPY CLIENTS</p>
              <Progress
                value={92}
                color="success"
                className="max-w-md"
                showValueLabel={false}
              />
            </motion.div>
            <motion.div 
              className="p-6"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="brutalist-heading-sm text-primary mb-2">99.8%</h3>
              <p className="brutalist-text mb-3">ON-TIME DELIVERY</p>
              <Progress
                value={99.8}
                color="warning"
                className="max-w-md"
                showValueLabel={false}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Well Trained Team Section (Parallax) */}
      <section
        className="relative h-[60vh] flex items-center justify-center overflow-hidden bg-fixed bg-cover bg-center"
        style={{
          backgroundImage: `url(/trained_team.jpg)`,
        }}
      >
        <div className="absolute inset-0 bg-black opacity-60"></div>
        <div className="relative z-10 text-white text-center">
          <h2 className="brutalist-heading-lg mb-6">
            Well Trained Team
          </h2>
          <p className="text-lg max-w-2xl mx-auto">
            Our expert team ensures every shipment is handled with precision and
            care, from origin to destination.
          </p>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="brutalist-heading-md mb-6">
              Our Services
            </h2>
            <Divider className="max-w-xs mx-auto my-4" />
            <p className="max-w-2xl mx-auto text-lg">
              Comprehensive freight and logistics solutions tailored to meet
              your specific shipping needs across continents.
            </p>
          </div>

          <ServiceCarousel />
        </div>
      </section>

      {/* Perfect Packaging Section (Parallax) */}
      <section
        className="relative h-[60vh] flex items-center justify-center overflow-hidden bg-fixed bg-cover bg-center"
        style={{ backgroundImage: `url(/perfect_packaging.jpg)` }}
      >
        <div className="absolute inset-0 bg-black opacity-60"></div>
        <div className="relative z-10 text-white text-center">
          <h2 className="brutalist-heading-lg mb-6">
            Perfect Packaging
          </h2>
          <p className="text-lg max-w-2xl mx-auto">
            We ensure your goods are perfectly packed and secured for their
            journey, arriving in pristine condition.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="brutalist-heading-md mb-6 text-white">
            Ready to Ship with Confidence?
          </h2>
          <p className="text-white text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of businesses that trust GlobEx for their
            international shipping needs. Get started today!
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
            <Tooltip content="Get an instant quote for your shipment">
              <Button
                onPress={onOpen}
                variant="flat"
                color="default"
                size="lg"
                startContent={<Icon icon="lucide:calculator" />}
                className="bg-white text-primary brutalist-text font-bold"
              >
                GET QUICK QUOTE
              </Button>
            </Tooltip>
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
            <h2 className="brutalist-heading-md mb-6">
              What Clients Say
            </h2>
            <Divider className="max-w-xs mx-auto my-4" />
            <p className="max-w-2xl mx-auto text-lg">
              Don't just take our word for it. Here's what our clients have to
              say about our services.
            </p>
          </div>
          
          <AnimatedTestimonialsDemo />
        </div>
      </section>

      {/* Meet Our Team Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="brutalist-heading-md mb-6">
              Meet Our Team
            </h2>
            <Divider className="max-w-xs mx-auto my-4" />
            <p className="max-w-2xl mx-auto text-lg">
              Our experienced professionals are dedicated to providing exceptional
              freight services and ensuring your cargo reaches its destination safely.
            </p>
          </div>
          
          <AnimatedTeamDemo />
        </div>
      </section>

      {/* Quick Quote Modal */}
      <Modal 
        isOpen={isOpen} 
        onOpenChange={onOpenChange}
        placement="top-center"
        size="2xl"
        backdrop="opaque"
        classNames={{
          backdrop: "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20"
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <h2 className="brutalist-heading-sm">Get Quick Quote</h2>
                <p className="text-default-500">Fill in your shipment details for an instant estimate</p>
              </ModalHeader>
              <ModalBody>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Origin Country"
                    placeholder="e.g., Canada"
                    variant="bordered"
                    value={quoteData.origin}
                    onValueChange={(value) => handleInputChange('origin', value)}
                    startContent={<Icon icon="lucide:map-pin" className="text-default-400" />}
                  />
                  <Input
                    label="Destination Country"
                    placeholder="e.g., Uganda"
                    variant="bordered"
                    value={quoteData.destination}
                    onValueChange={(value) => handleInputChange('destination', value)}
                    startContent={<Icon icon="lucide:map-pin" className="text-default-400" />}
                  />
                  <div className="space-y-2">
                    <Input
                      label="Weight (kg)"
                      placeholder="1000"
                      type="number"
                      variant="bordered"
                      value={quoteData.weight}
                      onValueChange={(value) => handleInputChange('weight', value)}
                      startContent={<Icon icon="lucide:weight" className="text-default-400" />}
                      description="Shipping rate: CAD $14 per kg"
                    />
                    {/* Live Price Preview */}
                    {quoteData.weight && parseFloat(quoteData.weight) > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-3 bg-primary/5 rounded-lg border border-primary/20"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <Icon icon="lucide:zap" className="text-primary" width={14} height={14} />
                            <span className="text-primary font-medium">Live Preview:</span>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary">
                              CAD ${(parseFloat(quoteData.weight) * PRICE_PER_KG_CAD).toFixed(2)}
                            </p>
                            <p className="text-secondary text-xs">
                              UGX {(parseFloat(quoteData.weight) * PRICE_PER_KG_CAD * CAD_TO_UGX_RATE).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                  <Input
                    label="Dimensions (L×W×H cm)"
                    placeholder="100×50×50"
                    variant="bordered"
                    value={quoteData.dimensions}
                    onValueChange={(value) => handleInputChange('dimensions', value)}
                    startContent={<Icon icon="lucide:package" className="text-default-400" />}
                  />
                </div>
                <div className="mt-4">
                  <Textarea
                    label="Additional Details"
                    placeholder="Describe your cargo, special requirements, etc."
                    variant="bordered"
                    value={quoteData.description}
                    onValueChange={(value) => handleInputChange('description', value)}
                    minRows={3}
                  />
                </div>
                {/* Pricing Results */}
                {quoteResult && !isLoading && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-6 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg border-2 border-primary/20"
                  >
                    <h3 className="text-lg font-bold brutalist-text mb-4 flex items-center gap-2">
                      <Icon icon="lucide:calculator" className="text-primary" />
                      SHIPPING COST ESTIMATE
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card className="clay-card border border-primary/20">
                        <CardBody className="p-4 text-center">
                          <div className="flex items-center justify-center mb-2">
                            <img 
                              src="https://flagcdn.com/ca.svg" 
                              alt="Canada" 
                              className="w-6 h-4 mr-2"
                            />
                            <span className="font-medium">Canadian Dollars</span>
                          </div>
                          <p className="text-2xl font-bold text-primary">
                            CAD ${quoteResult.cadPrice.toFixed(2)}
                          </p>
                          <p className="text-sm text-default-500">
                            {quoteResult.weight} kg × CAD $14/kg
                          </p>
                        </CardBody>
                      </Card>
                      
                      <Card className="clay-card border border-secondary/20">
                        <CardBody className="p-4 text-center">
                          <div className="flex items-center justify-center mb-2">
                            <img 
                              src="https://flagcdn.com/ug.svg" 
                              alt="Uganda" 
                              className="w-6 h-4 mr-2"
                            />
                            <span className="font-medium">Ugandan Shillings</span>
                          </div>
                          <p className="text-2xl font-bold text-secondary">
                            UGX {quoteResult.ugxPrice.toLocaleString()}
                          </p>
                          <p className="text-sm text-default-500">
                            Exchange rate: 1 CAD = 2,800 UGX
                          </p>
                        </CardBody>
                      </Card>
                    </div>
                    
                    <div className="mt-4 p-3 bg-warning/10 rounded-lg border border-warning/20">
                      <div className="flex items-start gap-2">
                        <Icon icon="lucide:info" className="text-warning mt-0.5" width={16} height={16} />
                        <div className="text-sm">
                          <p className="font-medium text-warning">Estimate Notice</p>
                          <p className="text-default-600">
                            This is a preliminary estimate. Final pricing may vary based on exact dimensions, 
                            shipping method, and additional services. Contact our sales team for detailed quotes.
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                {isLoading && (
                  <div className="space-y-3 mt-4">
                    <div className="text-center">
                      <Icon icon="lucide:calculator" className="animate-bounce text-primary mb-2" width={24} height={24} />
                      <p className="text-sm text-default-500">Calculating shipping costs...</p>
                    </div>
                    <Skeleton className="w-full h-20 rounded-lg" />
                    <div className="grid grid-cols-2 gap-4">
                      <Skeleton className="w-full h-16 rounded-lg" />
                      <Skeleton className="w-full h-16 rounded-lg" />
                    </div>
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button 
                  color="danger" 
                  variant="flat" 
                  onPress={() => {
                    resetQuote();
                    onClose();
                  }}
                  disabled={isLoading}
                >
                  Close
                </Button>
                {quoteResult && !isLoading && (
                  <Button 
                    color="secondary" 
                    variant="flat"
                    onPress={resetQuote}
                    startContent={<Icon icon="lucide:refresh-cw" />}
                  >
                    New Quote
                  </Button>
                )}
                <Button 
                  color="primary" 
                  onPress={handleQuoteSubmit}
                  isLoading={isLoading}
                  isDisabled={!quoteData.weight || !quoteData.origin || !quoteData.destination}
                  startContent={!isLoading ? <Icon icon="lucide:calculator" /> : null}
                  className="brutalist-text"
                >
                  {isLoading ? "CALCULATING..." : quoteResult ? "RECALCULATE" : "GET QUOTE"}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Shipment Booking Modal */}
      <ShipmentBookingModal 
        isOpen={isBookingModalOpen}
        onOpenChange={setIsBookingModalOpen}
        onSuccess={handleBookingSuccess}
      />
      <Footer />
    </div>
  );
};
