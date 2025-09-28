import React from 'react';
import { Card, CardBody, Input, Button, Progress, Chip, Divider, Accordion, AccordionItem, Skeleton } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { shipmentManager, Shipment } from '../utils/dataManager';
import { TSParticlesBackground } from '../components/TSParticlesBackground';

export const TrackingPage: React.FC = () => {
  const [trackingId, setTrackingId] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [trackingResult, setTrackingResult] = React.useState<Shipment | null>(null);
  const [notFound, setNotFound] = React.useState(false);

  const handleTrackShipment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!trackingId) return;
    
    setIsLoading(true);
    setNotFound(false);
    setTrackingResult(null);
    
    // Simulate API call delay
    setTimeout(() => {
      // Search for shipment by tracking number
      const allShipments = shipmentManager.getAll();
      const shipment = allShipments.find(s => 
        s.trackingNumber.toLowerCase() === trackingId.toLowerCase() ||
        s.id === trackingId
      );
      
      if (shipment) {
        setTrackingResult(shipment);
        setNotFound(false);
      } else {
        setTrackingResult(null);
        setNotFound(true);
      }
      
      setIsLoading(false);
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'success';
      case 'in_transit':
        return 'primary';
      case 'pending':
        return 'warning';
      case 'customs_clearance':
        return 'secondary';
      case 'cancelled':
        return 'danger';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'lucide:check-circle';
      case 'in_transit':
        return 'lucide:truck';
      case 'pending':
        return 'lucide:clock';
      case 'customs_clearance':
        return 'lucide:shield';
      case 'cancelled':
        return 'lucide:x-circle';
      default:
        return 'lucide:package';
    }
  };

  const formatStatusText = (status: string) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })
    };
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] bg-cover bg-center" style={{ backgroundImage: `url(/tracking.jpg)` }}>
      {/* Colorful TSParticles Background for Tracking */}
      <TSParticlesBackground variant="tracking" style={{ zIndex: 1, opacity: 0.95, mixBlendMode: 'screen' }} />
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/30 via-transparent to-orange-500/30 backdrop-blur-md z-0"></div>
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
          
          {/* Loading State */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="clay-card">
                <CardBody className="p-8">
                  <div className="text-center py-8">
                    <Icon icon="lucide:loader-2" className="animate-spin mx-auto mb-4 text-primary" size={48} />
                    <h3 className="text-lg font-medium mb-2">Tracking Shipment...</h3>
                    <p className="text-default-500">Please wait while we locate your shipment</p>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          )}

          {/* Not Found State */}
          {notFound && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="clay-card">
                <CardBody className="p-8">
                  <div className="text-center py-8">
                    <Icon icon="lucide:search-x" className="mx-auto mb-4 text-danger" size={48} />
                    <h3 className="text-lg font-medium mb-2 text-danger">Shipment Not Found</h3>
                    <p className="text-default-500 mb-4">
                      We couldn't find a shipment with tracking number "{trackingId}"
                    </p>
                    <p className="text-sm text-default-400">
                      Please check the tracking number and try again. If you continue to have issues, contact our support team.
                    </p>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          )}

          {/* Tracking Result */}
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
                      <h2 className="text-2xl font-bold brutalist-text">{trackingResult.trackingNumber}</h2>
                      <p className="text-default-500">
                        {trackingResult.origin} → {trackingResult.destination}
                      </p>
                    </div>
                    
                    <div className="mt-4 md:mt-0">
                      <Chip
                        color={getStatusColor(trackingResult.status) as any}
                        variant="flat"
                        startContent={<Icon icon={getStatusIcon(trackingResult.status)} />}
                        size="lg"
                        className="font-medium"
                      >
                        {formatStatusText(trackingResult.status)}
                      </Chip>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div>
                      <p className="text-default-500 text-sm">Weight</p>
                      <p className="font-medium">{trackingResult.weight} kg</p>
                    </div>
                    <div>
                      <p className="text-default-500 text-sm">Type</p>
                      <p className="font-medium">{formatStatusText(trackingResult.type)}</p>
                    </div>
                    <div>
                      <p className="text-default-500 text-sm">Estimated Delivery</p>
                      <p className="font-medium">{formatDateTime(trackingResult.estimatedDelivery).date}</p>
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
                  
                  {/* Price Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <Card className="clay-card border border-primary/20">
                      <CardBody className="p-4 text-center">
                        <p className="text-sm text-default-500 mb-1">Total Cost (CAD)</p>
                        <p className="text-xl font-bold text-primary">CAD ${trackingResult.cadPrice.toLocaleString()}</p>
                      </CardBody>
                    </Card>
                    <Card className="clay-card border border-secondary/20">
                      <CardBody className="p-4 text-center">
                        <p className="text-sm text-default-500 mb-1">Total Cost (UGX)</p>
                        <p className="text-xl font-bold text-secondary">UGX {trackingResult.ugxPrice.toLocaleString()}</p>
                      </CardBody>
                    </Card>
                  </div>
                  
                  <Divider className="my-6" />
                  
                  <h3 className="text-xl font-bold brutalist-text mb-6">SHIPMENT HISTORY</h3>
                  
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-3 top-5 bottom-5 w-0.5 bg-default-200"></div>
                    
                    {/* Timeline events */}
                    <div className="space-y-8">
                      {trackingResult.statusHistory.map((update, index) => {
                        const dateTime = formatDateTime(update.timestamp);
                        const isLatest = index === 0;
                        
                        return (
                          <div key={index} className="flex gap-4">
                            <div className="relative">
                              <div className={`w-6 h-6 rounded-full ${
                                isLatest ? `bg-${getStatusColor(update.status)}` : 'bg-default-200'
                              } flex items-center justify-center z-10 border-2 border-white`}>
                                <Icon 
                                  icon={getStatusIcon(update.status)} 
                                  className={isLatest ? 'text-white' : 'text-default-500'} 
                                  height={12}  width={12}
                                />
                              </div>
                            </div>
                            
                            <div className="flex-grow">
                              <div className="flex flex-col md:flex-row md:items-center justify-between mb-1">
                                <h4 className="font-bold">{formatStatusText(update.status)}</h4>
                                <div className="text-default-500 text-sm">
                                  {dateTime.date} • {dateTime.time}
                                </div>
                              </div>
                              {update.location && (
                                <p className="text-default-600 mb-1 flex items-center gap-1">
                                  <Icon icon="lucide:map-pin" height={14} width={14} />
                                  {update.location}
                                </p>
                              )}
                              {update.notes && (
                                <p className="text-sm">{update.notes}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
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