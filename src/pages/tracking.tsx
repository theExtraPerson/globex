import React from 'react';
import { Card, CardBody, Input, Button, Divider } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

export const TrackingPage: React.FC = () => {
  const [trackingId, setTrackingId] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [trackingResult, setTrackingResult] = React.useState<any>(null);

  const handleTrackShipment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!trackingId) return;
    
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      
      // Mock tracking result
      setTrackingResult({
        id: trackingId,
        status: "In Transit",
        origin: "Toronto, Canada",
        destination: "Kampala, Uganda",
        currentLocation: "Mombasa, Kenya",
        estimatedDelivery: "Aug 25, 2023",
        updates: [
          {
            date: "Aug 15, 2023",
            time: "14:30",
            location: "Mombasa, Kenya",
            status: "Arrived at port",
            description: "Shipment has arrived at Mombasa port and is awaiting clearance."
          },
          {
            date: "Aug 10, 2023",
            time: "09:15",
            location: "Atlantic Ocean",
            status: "In Transit",
            description: "Vessel is en route to destination."
          },
          {
            date: "Aug 3, 2023",
            time: "11:45",
            location: "Toronto, Canada",
            status: "Departed",
            description: "Shipment has departed from origin port."
          },
          {
            date: "Aug 1, 2023",
            time: "08:00",
            location: "Toronto, Canada",
            status: "Customs Clearance",
            description: "Shipment has cleared export customs."
          },
          {
            date: "Jul 29, 2023",
            time: "16:20",
            location: "Toronto, Canada",
            status: "Received",
            description: "Shipment has been received at origin warehouse."
          }
        ]
      });
    }, 1500);
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] bg-cover bg-center" style={{ backgroundImage: `url(/tracking.jpg)` }}>
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/30 via-transparent to-orange-500/30 backdrop-blur-md"></div>
      <div className="relative z-10 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="clay-card mb-8">
              <CardBody className="p-8">
                <div className="text-center mb-6">
                  <h1 className="text-3xl font-bold brutalist-text text-primary">TRACK YOUR SHIPMENT</h1>
                  <p className="text-default-500 mt-2">Enter your tracking number to get real-time updates</p>
                </div>
                
                <form onSubmit={handleTrackShipment} className="max-w-xl mx-auto">
                  <div className="flex flex-col md:flex-row gap-4">
                    <Input
                      type="text"
                      placeholder="Enter tracking number (e.g., SHP-12345)"
                      value={trackingId}
                      onValueChange={setTrackingId}
                      className="clay-input flex-grow"
                      startContent={<Icon icon="lucide:search" />}
                      size="lg"
                    />
                    
                    <Button 
                      type="submit" 
                      color="primary" 
                      isLoading={isLoading}
                      className="clay-button brutalist-text text-primary font-bold"
                      size="lg"
                    >
                      TRACK
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          </motion.div>
          
          {trackingResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="clay-card">
                <CardBody className="p-8">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                    <div>
                      <h2 className="text-2xl font-bold brutalist-text">{trackingResult.id}</h2>
                      <p className="text-default-500">
                        {trackingResult.origin} to {trackingResult.destination}
                      </p>
                    </div>
                    
                    <div className="mt-4 md:mt-0">
                      <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10">
                        <Icon icon="lucide:truck" className="text-primary mr-2" />
                        <span className="font-medium text-primary">{trackingResult.status}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div>
                      <p className="text-default-500 text-sm">Current Location</p>
                      <p className="font-medium">{trackingResult.currentLocation}</p>
                    </div>
                    <div>
                      <p className="text-default-500 text-sm">Estimated Delivery</p>
                      <p className="font-medium">{trackingResult.estimatedDelivery}</p>
                    </div>
                    <div className="flex justify-start md:justify-end">
                      <Button 
                        variant="flat" 
                        color="primary"
                        className="clay-button"
                        startContent={<Icon icon="lucide:download" />}
                      >
                        Download Details
                      </Button>
                    </div>
                  </div>
                  
                  <Divider className="my-6" />
                  
                  <h3 className="text-xl font-bold brutalist-text mb-6">SHIPMENT HISTORY</h3>
                  
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-3 top-5 bottom-5 w-0.5 bg-default-200"></div>
                    
                    {/* Timeline events */}
                    <div className="space-y-8">
                      {trackingResult.updates.map((update: any, index: number) => (
                        <div key={index} className="flex gap-4">
                          <div className="relative">
                            <div className={`w-6 h-6 rounded-full ${index === 0 ? 'bg-primary' : 'bg-default-200'} flex items-center justify-center z-10`}>
                              {index === 0 && <div className="w-2 h-2 rounded-full bg-white"></div>}
                            </div>
                          </div>
                          
                          <div className="flex-grow">
                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-1">
                              <h4 className="font-bold">{update.status}</h4>
                              <div className="text-default-500 text-sm">
                                {update.date} • {update.time}
                              </div>
                            </div>
                            <p className="text-default-600 mb-1">{update.location}</p>
                            <p className="text-sm">{update.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};