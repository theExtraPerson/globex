import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Card,
  CardBody,
  CardHeader,
  Input,
  Button,
  Alert,
  Divider,
  Spinner,
  Chip,
  Progress,
  TabGroup,
  Tabs,
  Tab,
  AvatarGroup,
  Avatar,
} from '@heroui/react';
import {
  AlertCircle,
  CheckCircle,
  MapPin,
  Clock,
  Truck,
  Phone,
  Mail,
  Package,
  Calendar,
  DollarSign,
  ArrowRight,
  Navigation,
} from 'lucide-react';
import mapboxgl, { Map as MapBoxMap } from 'mapbox-gl';
import { formatDistanceToNow, format } from 'date-fns';
import { motion } from 'framer-motion';
import { useTrackShipment, useGetShipmentEvents } from '../hooks/useShipments';
import { useShipmentUpdates } from '../hooks/useSocket';
import 'mapbox-gl/dist/mapbox-gl.css';

const getStatusColor = (status: string) => {
  switch (status?.toUpperCase()) {
    case 'DELIVERED':
      return 'success';
    case 'OUT_FOR_DELIVERY':
    case 'IN_TRANSIT':
      return 'primary';
    case 'PENDING':
    case 'CONFIRMED':
    case 'PACKED':
    case 'DISPATCHED':
      return 'warning';
    case 'CUSTOMS_CLEARANCE':
      return 'secondary';
    case 'CANCELLED':
      return 'danger';
    default:
      return 'default';
  }
};

const getStatusIcon = (status: string) => {
  switch (status?.toUpperCase()) {
    case 'DELIVERED':
      return CheckCircle;
    case 'IN_TRANSIT':
    case 'OUT_FOR_DELIVERY':
      return Truck;
    case 'PENDING':
    case 'CONFIRMED':
    case 'PACKED':
      return Clock;
    case 'CUSTOMS_CLEARANCE':
      return AlertCircle;
    case 'DISPATCHED':
      return Navigation;
    default:
      return MapPin;
  }
};

const formatStatus = (status: string) => {
  return status
    ?.split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || 'Unknown';
};

interface TimelineEvent {
  id: string;
  status: string;
  location?: string;
  notes?: string;
  timestamp: string;
  coordinates?: [number, number];
}

export const TrackingPageEnhanced: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [trackingNumber, setTrackingNumber] = React.useState<string>(
    searchParams.get('trackingNumber') || ''
  );
  const [searchInput, setSearchInput] = React.useState<string>(trackingNumber);
  const [hasSearched, setHasSearched] = React.useState<boolean>(!!trackingNumber);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<MapBoxMap | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const { data: shipment, isLoading, error } = useTrackShipment(trackingNumber);
  const { data: events } = useGetShipmentEvents(shipment?.id || '');

  // Real-time updates
  useShipmentUpdates(trackingNumber, (update) => {
    console.log('📍 Real-time shipment update:', update);
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setTrackingNumber(searchInput);
      setHasSearched(true);
    }
  };

  const getProgressValue = () => {
    if (!shipment) return 0;
    const statuses = [
      'PENDING',
      'CONFIRMED',
      'PACKED',
      'DISPATCHED',
      'IN_TRANSIT',
      'CUSTOMS_CLEARANCE',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
    ];
    const currentIndex = statuses.findIndex(
      (s) => s === shipment.status?.toUpperCase()
    );
    return Math.max(0, ((currentIndex + 1) / statuses.length) * 100);
  };

  // Initialize Mapbox
  useEffect(() => {
    if (!mapContainer.current) return;

    const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN || 'pk.eyJ1IjoiZ2xvYmV4IiwiYSI6ImNrOTZxdHRzYzAwMDEzbXA1dW81cnJ6cmEifQ.KQj4Ytz-fPqF0e3u3Cf0Bg';
    mapboxgl.accessToken = mapboxToken;

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [0, 0],
        zoom: 2,
      });

      map.current.on('load', () => {
        setMapLoaded(true);
      });

      // Cleanup
      return () => {
        map.current?.remove();
      };
    } catch (err) {
      console.error('Mapbox error:', err);
    }
  }, []);

  // Update map with shipment route when data loads
  useEffect(() => {
    if (!map.current || !mapLoaded || !shipment || !events?.data) return;

    const eventCoordinates = events.data
      .filter((e: any) => e.coordinates)
      .map((e: any) => ({
        coordinates: e.coordinates,
        location: e.location,
        status: e.status,
      }));

    if (eventCoordinates.length === 0) return;

    // Center map on shipment
    const avgLng = eventCoordinates.reduce((sum: any, e: any) => sum + e.coordinates[0], 0) / eventCoordinates.length;
    const avgLat = eventCoordinates.reduce((sum: any, e: any) => sum + e.coordinates[1], 0) / eventCoordinates.length;

    map.current.flyTo({
      center: [avgLng, avgLat],
      zoom: 6,
      duration: 2000,
    });

    // Add route layer
    if (map.current.getSource('route')) {
      map.current.removeLayer('route');
      map.current.removeSource('route');
    }

    const routeCoordinates = eventCoordinates.map((e: any) => e.coordinates);
    map.current.addSource('route', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: routeCoordinates,
        },
        properties: {},
      },
    });

    map.current.addLayer({
      id: 'route',
      type: 'line',
      source: 'route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#FF8C00',
        'line-width': 3,
      },
    });

    // Add markers for each event
    eventCoordinates.forEach((event: any, index: number) => {
      const el = document.createElement('div');
      el.style.width = '30px';
      el.style.height = '30px';
      el.style.borderRadius = '50%';
      el.style.backgroundColor = '#FF8C00';
      el.style.border = '3px solid white';
      el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';
      el.style.fontSize = '12px';
      el.style.color = 'white';
      el.style.fontWeight = 'bold';
      el.textContent = (index + 1).toString();

      new mapboxgl.Marker(el)
        .setLngLat(event.coordinates)
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(
              `<div style="padding: 8px;">
                <strong>${formatStatus(event.status)}</strong><br>
                <small>${event.location || 'Location not available'}</small>
              </div>`
            )
        )
        .addTo(map.current);
    });
  }, [mapLoaded, shipment, events]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-light-bg dark:bg-dark-bg"
    >
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <motion.div variants={itemVariants}>
          <h1 className="text-4xl font-bold text-light-text mb-2">Track Your Shipment</h1>
          <p className="text-light-text-secondary">
            Enter your tracking number below to get real-time updates
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div variants={itemVariants}>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              className="w-full"
              placeholder="Enter tracking number (e.g., GLX-26-ABC12)"
              value={searchInput}
              onValueChange={setSearchInput}
              isClearable
              onClear={() => {
                setSearchInput('');
                setTrackingNumber('');
                setHasSearched(false);
              }}
              startContent={<MapPin className="w-4 h-4 text-grey-400" />}
            />
            <Button
              type="submit"
              color="warning"
              variant="flat"
              className="font-semibold"
              isLoading={isLoading}
            >
              Track
            </Button>
            <Button
              variant="flat"
              className="text-light-text-secondary"
              onClick={() => navigate('/new-shipment')}
            >
              New Shipment
            </Button>
          </form>
        </motion.div>

        {/* Results */}
        {!hasSearched ? (
          <motion.div
            variants={itemVariants}
            className="flex flex-col items-center justify-center py-16 space-y-4"
          >
            <Package className="w-16 h-16 text-grey-300 dark:text-grey-600" />
            <p className="text-light-text-secondary text-center">
              Enter a tracking number to begin tracking your shipment
            </p>
          </motion.div>
        ) : isLoading ? (
          <motion.div variants={itemVariants} className="flex justify-center py-16">
            <Spinner color="warning" label="Searching for shipment..." />
          </motion.div>
        ) : error ? (
          <motion.div variants={itemVariants}>
            <Alert
              color="danger"
              icon={<AlertCircle />}
              title="Shipment Not Found"
              description={`Could not find shipment with tracking number: ${trackingNumber}`}
            />
          </motion.div>
        ) : shipment ? (
          <>
            {/* Main Content Tabs */}
            <motion.div variants={itemVariants}>
              <Tabs
                aria-label="Shipment tracking options"
                color="warning"
                variant="underlined"
                classNames={{
                  tabList: 'gap-6 w-full relative rounded-none p-0 border-b border-divider',
                  cursor: 'w-full bg-warning',
                  tab: 'max-w-fit px-0 h-12',
                  tabContent: 'group-data-[selected=true]:text-warning',
                }}
              >
                {/* Overview Tab */}
                <Tab key="overview" title="Overview">
                  <div className="space-y-6 mt-6">
                    {/* Status Card */}
                    <Card className="neomorph-card overflow-hidden">
                      <CardHeader className="flex flex-col items-start px-6 py-4 bg-gradient-to-r from-orange-50 dark:from-orange-900/10 to-blue-50 dark:to-blue-900/10 border-b border-grey-200 dark:border-grey-700">
                        <div className="flex items-center justify-between w-full gap-4">
                          <div>
                            <p className="text-sm text-grey-600 dark:text-grey-400 uppercase font-semibold">
                              Current Status
                            </p>
                            <h3 className="text-2xl font-bold text-light-text mt-1">
                              {formatStatus(shipment.status)}
                            </h3>
                          </div>
                          <Chip
                            isReadOnly
                            color={getStatusColor(shipment.status) as any}
                            variant="flat"
                            className="h-12 px-4 text-sm font-semibold"
                          >
                            {getStatusColor(shipment.status) === 'success' ? '✓' : '⧗'}{' '}
                            {formatStatus(shipment.status)}
                          </Chip>
                        </div>
                      </CardHeader>
                      <CardBody className="p-6">
                        <Progress
                          value={getProgressValue()}
                          className="h-3 mb-4"
                          color={
                            getStatusColor(shipment.status) === 'success'
                              ? 'success'
                              : getStatusColor(shipment.status) === 'primary'
                              ? 'primary'
                              : 'warning'
                          }
                        />
                        <p className="text-sm text-light-text-secondary text-center">
                          {Math.round(getProgressValue())}% of delivery process complete
                        </p>
                      </CardBody>
                    </Card>

                    {/* Shipment Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* From/To */}
                      <Card className="neomorph-card">
                        <CardBody className="p-6">
                          <div className="space-y-6">
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-2">
                                Origin
                              </p>
                              <p className="text-light-text font-semibold text-lg">
                                {shipment.origin}
                              </p>
                            </div>
                            <div className="flex justify-center">
                              <ArrowRight className="w-8 h-8 text-orange-primary opacity-50 transform rotate-90" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-2">
                                Destination
                              </p>
                              <p className="text-light-text font-semibold text-lg">
                                {shipment.destination}
                              </p>
                            </div>
                          </div>
                        </CardBody>
                      </Card>

                      {/* Key Info */}
                      <Card className="neomorph-card">
                        <CardBody className="p-6 space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-1">
                                Tracking #
                              </p>
                              <p className="text-light-text font-mono font-bold">
                                {shipment.trackingNumber}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-1">
                                Freight Type
                              </p>
                              <p className="text-light-text font-medium">
                                {shipment.freightType}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-1">
                                Weight
                              </p>
                              <p className="text-light-text font-medium">
                                {shipment.weight} kg
                              </p>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-1">
                                Created
                              </p>
                              <p className="text-light-text font-medium">
                                {format(new Date(shipment.createdAt), 'MMM dd, yyyy')}
                              </p>
                            </div>
                          </div>
                        </CardBody>
                      </Card>
                    </div>

                    {/* ETA and Pricing */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* ETA Card */}
                      <Card className="neomorph-card border-l-4 border-l-orange-primary">
                        <CardBody className="p-6">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-2">
                                Estimated Delivery
                              </p>
                              <h4 className="text-2xl font-bold text-light-text">
                                {shipment.estimatedDelivery
                                  ? format(
                                      new Date(shipment.estimatedDelivery),
                                      'MMM dd, yyyy'
                                    )
                                  : 'TBD'}
                              </h4>
                              <p className="text-sm text-grey-500 mt-1">
                                {shipment.estimatedDelivery
                                  ? formatDistanceToNow(
                                      new Date(shipment.estimatedDelivery),
                                      { addSuffix: true }
                                    )
                                  : 'Date not available'}
                              </p>
                            </div>
                            <Calendar className="w-8 h-8 text-orange-primary opacity-20" />
                          </div>
                        </CardBody>
                      </Card>

                      {/* Pricing Card */}
                      {shipment.declaredValue && (
                        <Card className="neomorph-card border-l-4 border-l-blue-primary">
                          <CardBody className="p-6">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="text-xs font-semibold text-grey-500 uppercase mb-2">
                                  Declared Value
                                </p>
                                <h4 className="text-2xl font-bold text-light-text">
                                  ${shipment.declaredValue}
                                </h4>
                                <p className="text-sm text-grey-500 mt-1">
                                  Insurance included
                                </p>
                              </div>
                              <DollarSign className="w-8 h-8 text-blue-primary opacity-20" />
                            </div>
                          </CardBody>
                        </Card>
                      )}
                    </div>
                  </div>
                </Tab>

                {/* Timeline Tab */}
                <Tab key="timeline" title="Timeline">
                  <div className="space-y-4 mt-6">
                    {events?.data && events.data.length > 0 ? (
                      events.data.map((event: any, index: number) => {
                        const EventIcon = getStatusIcon(event.status);
                        return (
                          <motion.div
                            key={event.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <Card className="neomorph-card">
                              <CardBody className="p-4">
                                <div className="flex gap-4">
                                  <div
                                    className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                                      getStatusColor(event.status) === 'success'
                                        ? 'bg-success/10'
                                        : getStatusColor(event.status) === 'primary'
                                        ? 'bg-blue-primary/10'
                                        : 'bg-warning/10'
                                    }`}
                                  >
                                    <EventIcon
                                      className={`w-5 h-5 ${
                                        getStatusColor(event.status) === 'success'
                                          ? 'text-success'
                                          : getStatusColor(event.status) === 'primary'
                                          ? 'text-blue-primary'
                                          : 'text-warning'
                                      }`}
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-semibold text-light-text">
                                      {formatStatus(event.status)}
                                    </h4>
                                    {event.location && (
                                      <p className="text-sm text-light-text-secondary flex items-center gap-1 mt-1">
                                        <MapPin className="w-3 h-3" />
                                        {event.location}
                                      </p>
                                    )}
                                    {event.notes && (
                                      <p className="text-sm text-light-text-secondary mt-1">
                                        {event.notes}
                                      </p>
                                    )}
                                    <p className="text-xs text-grey-500 mt-2">
                                      {format(
                                        new Date(event.timestamp),
                                        'MMM dd, yyyy HH:mm'
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </CardBody>
                            </Card>
                          </motion.div>
                        );
                      })
                    ) : (
                      <Card className="neomorph-card bg-grey-100 dark:bg-grey-800">
                        <CardBody className="p-6 text-center">
                          <p className="text-light-text-secondary">No events recorded yet</p>
                        </CardBody>
                      </Card>
                    )}
                  </div>
                </Tab>

                {/* Map Tab */}
                <Tab key="map" title="Route Map">
                  <div className="mt-6">
                    <Card className="neomorph-card overflow-hidden">
                      <div
                        ref={mapContainer}
                        className="w-full h-[500px] rounded-lg"
                      />
                    </Card>
                  </div>
                </Tab>

                {/* Details Tab */}
                <Tab key="details" title="Details">
                  <div className="space-y-6 mt-6">
                    {shipment.recipientName && (
                      <Card className="neomorph-card">
                        <CardHeader className="flex flex-col items-start px-6 py-4 border-b border-grey-200 dark:border-grey-700">
                          <h3 className="text-lg font-semibold">Recipient Information</h3>
                        </CardHeader>
                        <CardBody className="p-6 space-y-4">
                          <div>
                            <p className="text-xs font-semibold text-grey-500 uppercase mb-1">
                              Name
                            </p>
                            <p className="text-light-text font-medium">
                              {shipment.recipientName}
                            </p>
                          </div>
                          {shipment.recipientAddress && (
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-1">
                                Address
                              </p>
                              <p className="text-light-text font-medium">
                                {shipment.recipientAddress}
                              </p>
                            </div>
                          )}
                          {shipment.recipientPhone && (
                            <div>
                              <p className="text-xs font-semibold text-grey-500 uppercase mb-1">
                                Phone
                              </p>
                              <p className="text-light-text font-medium flex items-center gap-2">
                                <Phone className="w-4 h-4 text-orange-primary" />
                                {shipment.recipientPhone}
                              </p>
                            </div>
                          )}
                        </CardBody>
                      </Card>
                    )}

                    {shipment.description && (
                      <Card className="neomorph-card">
                        <CardBody className="p-6">
                          <p className="text-xs font-semibold text-grey-500 uppercase mb-2">
                            Description
                          </p>
                          <p className="text-light-text">{shipment.description}</p>
                        </CardBody>
                      </Card>
                    )}
                  </div>
                </Tab>
              </Tabs>
            </motion.div>
          </>
        ) : null}
      </div>
    </motion.div>
  );
};

export default TrackingPageEnhanced;
