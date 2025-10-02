import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Card, CardBody, Button, Chip } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

// Fix for default markers in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const canadaIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 10.9 12.5 28.5 12.5 28.5s12.5-17.6 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="#3b82f6"/>
      <circle cx="12.5" cy="12.5" r="8" fill="white"/>
      <text x="12.5" y="17" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="#3b82f6">CA</text>
    </svg>
  `),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [41, 41]
});

const ugandaIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 10.9 12.5 28.5 12.5 28.5s12.5-17.6 12.5-28.5C25 5.6 19.4 0 12.5 0z" fill="#f97316"/>
      <circle cx="12.5" cy="12.5" r="8" fill="white"/>
      <text x="12.5" y="17" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="#f97316">UG</text>
    </svg>
  `),
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [41, 41]
});

export interface LocationData {
  id: string;
  name: string;
  country: string;
  city: string;
  address: string;
  phones: string[];
  email: string;
  coordinates: [number, number]; // [lat, lng]
  services: string[];
}

interface LeafletMapProps {
  locations: LocationData[];
  selectedLocation: LocationData | null;
  onLocationSelect: (location: LocationData | null) => void;
  className?: string;
}

// Component to handle map view changes
const MapController: React.FC<{ selectedLocation: LocationData | null }> = ({ selectedLocation }) => {
  const map = useMap();

  useEffect(() => {
    if (selectedLocation) {
      map.flyTo(selectedLocation.coordinates, 10, {
        animate: true,
        duration: 1.5
      });
    }
  }, [selectedLocation, map]);

  return null;
};

export const LeafletMap: React.FC<LeafletMapProps> = ({
  locations,
  selectedLocation,
  onLocationSelect,
  className = ""
}) => {
  // Calculate center point between all locations
  const centerLat = locations.reduce((sum, loc) => sum + loc.coordinates[0], 0) / locations.length;
  const centerLng = locations.reduce((sum, loc) => sum + loc.coordinates[1], 0) / locations.length;

  return (
    <div className={`relative ${className}`}>
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={3}
        style={{ height: '500px', width: '100%', borderRadius: '12px' }}
        className="shadow-neumorphic"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController selectedLocation={selectedLocation} />
        
        {locations.map((location) => (
          <Marker
            key={location.id}
            position={location.coordinates}
            icon={location.country === 'Canada' ? canadaIcon : ugandaIcon}
            eventHandlers={{
              click: () => {
                onLocationSelect(location);
              }
            }}
          >
            <Popup
              closeButton={false}
              className="custom-popup"
              maxWidth={350}
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-0"
              >
                <Card className="border-0 shadow-none">
                  <CardBody className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <img 
                            src={`https://flagcdn.com/${location.country === 'Canada' ? 'ca' : 'ug'}.svg`} 
                            alt={location.country} 
                            className="w-6 h-4" 
                          />
                          <h3 className="font-bold text-lg">{location.name}</h3>
                        </div>
                        <p className="text-sm text-foreground/60 mb-3">{location.city}, {location.country}</p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-start gap-2">
                        <Icon icon="lucide:map-pin" className="text-primary mt-0.5" height={16} width={16} />
                        <p className="text-sm">{location.address}</p>
                      </div>
                      
                      <div className="flex items-start gap-2">
                        <Icon icon="lucide:phone" className="text-primary mt-0.5" height={16} width={16} />
                        <div className="text-sm space-y-1">
                          {location.phones.map((phone, index) => (
                            <div key={index}>
                              <a href={`tel:${phone}`} className="hover:text-primary transition-colors">
                                {phone}
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Icon icon="lucide:mail" className="text-primary" height={16} width={16} />
                        <a href={`mailto:${location.email}`} className="text-sm hover:text-primary transition-colors">
                          {location.email}
                        </a>
                      </div>
                    </div>

                    <div className="mb-4">
                      <h4 className="font-medium mb-2 text-sm">Services</h4>
                      <div className="flex flex-wrap gap-1">
                        {location.services.slice(0, 3).map((service) => (
                          <Chip
                            key={service}
                            size="sm"
                            color="primary"
                            variant="flat"
                            className="text-xs"
                          >
                            {service}
                          </Chip>
                        ))}
                        {location.services.length > 3 && (
                          <Chip size="sm" variant="flat" className="text-xs">
                            +{location.services.length - 3} more
                          </Chip>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          color="primary"
                          startContent={<Icon icon="lucide:phone" height={14} width={14} />}
                          className="flex-1"
                          onPress={() => window.open(`tel:${location.phones[0]}`, '_self')}
                        >
                          Call
                        </Button>
                        <Button
                          size="sm"
                          variant="flat"
                          color="secondary"
                          startContent={<Icon icon="lucide:mail" height={14} width={14} />}
                          className="flex-1"
                          onPress={() => window.open(`mailto:${location.email}`, '_blank')}
                        >
                          Email
                        </Button>
                      </div>
                      <Button
                        size="sm"
                        variant="flat"
                        color="default"
                        startContent={<Icon icon="lucide:navigation"height={14} width={14} />}
                        className="w-full"
                        onPress={() => {
                          const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.coordinates[0]},${location.coordinates[1]}&destination_place_id=${encodeURIComponent(location.name)}`;
                          window.open(googleMapsUrl, '_blank');
                        }}
                      >
                        Get Directions
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              </motion.div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <Card className="shadow-clay">
          <CardBody className="p-3">
            <h4 className="font-bold text-sm mb-2">Locations</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-white text-[8px] font-bold">CA</span>
                </div>
                <span>Canada Office</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-4 h-4 bg-secondary rounded-full flex items-center justify-center">
                  <span className="text-white text-[8px] font-bold">UG</span>
                </div>
                <span>Uganda Office</span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Map Controls Info */}
      <div className="absolute top-4 right-4 z-[1000]">
        <Card className="shadow-clay">
          <CardBody className="p-2">
            <p className="text-xs text-foreground/60 flex items-center gap-1">
              <Icon icon="lucide:info" height={12} width={12} />
              Click markers for details
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
