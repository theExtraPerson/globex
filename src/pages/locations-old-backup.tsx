import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Card, CardBody, Divider } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { LeafletMap, type LocationData } from '../components/map/LeafletMap';

const locations: LocationData[] = [
  {
    id: 'canada-toronto',
    name: 'GlobEx Canada Office',
    country: 'Canada',
    city: 'Toronto',
    address: '2 Kelvin Avenue, Toronto, ON, Canada M4C 5C8',
    phones: ['+1 (437) 288-9826', '+1 (647) 702-2922'],
    email: 'canada@globexfreight.com',
    coordinates: [43.6747, -79.3520], // More accurate coordinates for Kelvin Avenue, Toronto
    services: ['Air Freight', 'Sea Freight', 'Customs Clearance', 'Warehousing', 'Road Transport', 'Supply Chain Management']
  },
  {
    id: 'uganda-kampala',
    name: 'GlobEx Uganda Office',
    country: 'Uganda',
    city: 'Kampala',
    address: 'KRSNA Mart, 2 Kololo Hill Drive, Kisementi',
    phones: ['+256 (0) 776-942-209', '+256 (0) 757-121-409'],
    email: 'uganda@globexfreight.com',
    coordinates: [0.3354, 32.5829], // More accurate coordinates for Kololo Hill Drive, Kisementi
    services: ['Customs Clearance', 'Local Distribution', 'Warehousing', 'Road Transport', 'Air Freight', 'Documentation Services']
  }
];

export const LocationsPage: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = React.useState<LocationData | null>(null);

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
            <h1 className="text-4xl md:text-6xl font-bold mb-6 brutalist-text small-caps">
              OUR <span className="text-primary">LOCATIONS</span>
            </h1>
            <p className="text-xl max-w-3xl mx-auto text-foreground/80">
              Strategic locations across Canada and Uganda ensuring seamless freight solutions 
              and reliable logistics support wherever your business needs us.
            </p>
          </motion.div>

          {/* CTAs */}
          <motion.div
            className="flex flex-wrap justify-center gap-6 mb-16"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div variants={fadeIn}>
              <Button
                as={RouterLink}
                to="/dashboard"
                color="primary"
                size="lg"
                startContent={<Icon icon="lucide:ship" />}
                className="shadow-orange brutalist-text font-bold"
              >
                SHIP TO UGANDA
              </Button>
            </motion.div>
            <motion.div variants={fadeIn}>
              <Button
                as={RouterLink}
                to="/tracking"
                variant="flat"
                color="secondary"
                size="lg"
                startContent={<Icon icon="lucide:package" />}
                className="shadow-neumorphic brutalist-text font-bold"
              >
                PICK UP PACKAGE
              </Button>
            </motion.div>
            <motion.div variants={fadeIn}>
              <Button
                as={RouterLink}
                to="/contact"
                variant="flat"
                color="default"
                size="lg"
                startContent={<Icon icon="lucide:phone" />}
                className="shadow-clay brutalist-text font-bold"
              >
                CONTACT LOCATION
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Interactive Map Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 brutalist-text small-caps">
              GLOBAL NETWORK
            </h2>
            <Divider className="max-w-xs mx-auto my-4" />
            <p className="max-w-2xl mx-auto text-lg">
              Click on any location below to view details and services available at each facility.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Leaflet Map */}
            <motion.div
              className="relative"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
            >
              <LeafletMap 
                locations={locations}
                selectedLocation={selectedLocation}
                onLocationSelect={setSelectedLocation}
              />
            </motion.div>

            {/* Location Details */}
            <motion.div
              className="space-y-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              {selectedLocation ? (
                <motion.div variants={fadeIn}>
                  <Card className="shadow-neumorphic border-2 border-primary/20">
                    <CardBody className="p-8">
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <h3 className="text-2xl font-bold brutalist-text mb-2 small-caps">
                            {selectedLocation.name}
                          </h3>
                          <div className="flex items-center gap-2 mb-4">
                            <img 
                              src={`https://flagcdn.com/${selectedLocation.country === 'Canada' ? 'ca' : 'ug'}.svg`} 
                              alt={selectedLocation.country} 
                              className="w-6 h-4" 
                            />
                            <span className="text-lg text-foreground/80">{selectedLocation.city}, {selectedLocation.country}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <Icon icon="lucide:map-pin" className="text-primary mt-1" width={20} height={20} />
                          <p>{selectedLocation.address}</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <Icon icon="lucide:phone" className="text-primary mt-1" width={20} height={20} />
                          <div className="space-y-1">
                            {selectedLocation.phones.map((phone, index) => (
                              <div key={index}>
                                <a href={`tel:${phone}`} className="hover:text-primary transition-colors">
                                  {phone}
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Icon icon="lucide:mail" className="text-primary" width={20} height={20} />
                          <a href={`mailto:${selectedLocation.email}`} className="hover:text-primary transition-colors">
                            {selectedLocation.email}
                          </a>
                        </div>
                      </div>

                      <Divider className="my-6" />

                      <div>
                        <h4 className="font-bold brutalist-text mb-3 text-lg small-caps">SERVICES AVAILABLE</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedLocation.services.map((service) => (
                            <span
                              key={service}
                              className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                            >
                              {service}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 space-y-3">
                        <div className="flex flex-wrap gap-3">
                          <Button
                            as={RouterLink}
                            to="/contact"
                            color="primary"
                            startContent={<Icon icon="lucide:phone" />}
                          >
                            Contact This Location
                          </Button>
                          <Button
                            as={RouterLink}
                            to="/dashboard"
                            variant="flat"
                            color="secondary"
                            startContent={<Icon icon="lucide:send" />}
                          >
                            Ship From Here
                          </Button>
                        </div>
                        <Button
                          variant="flat"
                          color="default"
                          startContent={<Icon icon="lucide:navigation" />}
                          className="w-full"
                          onPress={() => {
                            const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${selectedLocation.coordinates[0]},${selectedLocation.coordinates[1]}&destination_place_id=${encodeURIComponent(selectedLocation.name)}`;
                            window.open(googleMapsUrl, '_blank');
                          }}
                        >
                          Get Directions via Google Maps
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                </motion.div>
              ) : (
                <motion.div variants={fadeIn}>
                  <Card className="shadow-clay">
                    <CardBody className="p-8 text-center">
                      <Icon icon="lucide:map" className="text-primary mx-auto mb-4" width={48} height={48} />
                      <h3 className="text-xl font-bold brutalist-text mb-2 small-caps">SELECT A LOCATION</h3>
                      <p className="text-foreground/60">
                        Click on any location marker on the map to view detailed information about our services and facilities.
                      </p>
                    </CardBody>
                  </Card>
                </motion.div>
              )}

              {/* Quick Location List */}
              <motion.div variants={fadeIn}>
                <h4 className="font-bold brutalist-text mb-4 text-lg small-caps">ALL LOCATIONS</h4>
                <div className="space-y-3">
                  {locations.map((location) => (
                    <button
                      key={location.id}
                      className={`w-full text-left p-4 rounded-lg transition-all duration-200 ${
                        selectedLocation?.id === location.id
                          ? 'bg-primary/10 border-2 border-primary/20 shadow-orange'
                          : 'bg-content1 hover:bg-content2 shadow-clay'
                      }`}
                      onClick={() => setSelectedLocation(location)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img 
                            src={`https://flagcdn.com/${location.country === 'Canada' ? 'ca' : 'ug'}.svg`} 
                            alt={location.country} 
                            className="w-6 h-4" 
                          />
                          <div>
                            <h5 className="font-bold">{location.name}</h5>
                            <p className="text-sm text-foreground/60">{location.city}, {location.country}</p>
                          </div>
                        </div>
                        <Icon 
                          icon="lucide:chevron-right" 
                          className={`transition-transform ${
                            selectedLocation?.id === location.id ? 'rotate-90 text-primary' : 'text-foreground/40'
                          }`} 
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Service Highlights */}
      <section className="py-16 bg-content1">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 brutalist-text small-caps">
              WHY CHOOSE OUR LOCATIONS
            </h2>
            <Divider className="max-w-xs mx-auto my-4" />
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div variants={fadeIn}>
              <Card className="shadow-neumorphic h-full">
                <CardBody className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary flex items-center justify-center rounded-sm mx-auto mb-4">
                    <Icon icon="lucide:clock" className="text-white" width={32} height={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-3 brutalist-text small-caps">24/7 OPERATIONS</h3>
                  <p>Round-the-clock service availability ensuring your cargo moves without delays, regardless of time zones.</p>
                </CardBody>
              </Card>
            </motion.div>

            <motion.div variants={fadeIn}>
              <Card className="shadow-neumorphic h-full">
                <CardBody className="p-6 text-center">
                  <div className="w-16 h-16 bg-secondary flex items-center justify-center rounded-sm mx-auto mb-4">
                    <Icon icon="lucide:shield-check" className="text-white" width={32} height={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-3 brutalist-text small-caps">SECURE FACILITIES</h3>
                  <p>State-of-the-art security systems and climate-controlled warehouses protecting your valuable shipments.</p>
                </CardBody>
              </Card>
            </motion.div>

            <motion.div variants={fadeIn}>
              <Card className="shadow-neumorphic h-full">
                <CardBody className="p-6 text-center">
                  <div className="w-16 h-16 bg-success flex items-center justify-center rounded-sm mx-auto mb-4">
                    <Icon icon="lucide:users" className="text-white" width={32} height={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-3 brutalist-text small-caps">LOCAL EXPERTISE</h3>
                  <p>Native teams with deep knowledge of local regulations, customs, and best shipping practices.</p>
                </CardBody>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
