import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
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
} from '@heroui/react';
import { AlertCircle, CheckCircle, MapPin, Clock, Truck } from 'lucide-react';
import { useTrackShipment } from '../hooks/useShipments';

interface TrackingEvent {
  status: string;
  location?: string;
  notes?: string;
  timestamp: string;
}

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
      return 'warning';
    case 'CUSTOMS_CLEARANCE':
      return 'secondary';
    case 'DISPATCHED':
      return 'info';
    case 'CANCELLED':
      return 'danger';
    default:
      return 'default';
  }
};

const getStatusIcon = (status: string) => {
  switch (status?.toUpperCase()) {
    case 'DELIVERED':
      return <CheckCircle className="w-5 h-5 text-success" />;
    case 'IN_TRANSIT':
      return <Truck className="w-5 h-5 text-primary" />;
    case 'OUT_FOR_DELIVERY':
      return <Truck className="w-5 h-5 text-primary" />;
    default:
      return <MapPin className="w-5 h-5 text-default-400" />;
  }
};

const formatStatus = (status: string) => {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const TrackingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [trackingNumber, setTrackingNumber] = React.useState<string>(
    searchParams.get('trackingNumber') || '',
  );
  const [searchInput, setSearchInput] = React.useState<string>(trackingNumber);
  const [hasSearched, setHasSearched] = React.useState<boolean>(!!trackingNumber);

  const { data: shipment, isLoading, error } = useTrackShipment(trackingNumber);

  useEffect(() => {
    const numberFromParams = searchParams.get('trackingNumber');
    if (numberFromParams) {
      setTrackingNumber(numberFromParams);
      setSearchInput(numberFromParams);
      setHasSearched(true);
    }
  }, [searchParams]);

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
    const index = statuses.indexOf(shipment.status);
    return ((index + 1) / statuses.length) * 100;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Track Your Shipment</h1>
          <p className="text-default-500">
            Enter your tracking number to get real-time updates
          </p>
        </div>

        {/* Search Bar */}
        <Card className="mb-8">
          <CardBody className="p-6">
            <form onSubmit={handleSearch} className="flex gap-3">
              <Input
                placeholder="Enter tracking number (e.g., GLX-26-ABC12)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="flex-1"
                size="lg"
              />
              <Button
                type="submit"
                color="primary"
                size="lg"
                className="px-8"
                isLoading={isLoading}
              >
                Track
              </Button>
            </form>
          </CardBody>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <Card>
            <CardBody className="p-12 flex items-center justify-center">
              <Spinner label="Loading shipment details..." />
            </CardBody>
          </Card>
        )}

        {/* Error State */}
        {error && hasSearched && (
          <Alert
            isClosable
            color="danger"
            icon={<AlertCircle className="w-5 h-5" />}
            title="Shipment Not Found"
            description={`No shipment found with tracking number: ${trackingNumber}`}
            className="mb-6"
          />
        )}

        {/* Shipment Details */}
        {shipment && !isLoading && (
          <>
            {/* Main Info Card */}
            <Card className="mb-6">
              <CardHeader className="flex gap-3 items-center bg-primary/5">
                <Truck className="w-6 h-6 text-primary" />
                <div className="flex flex-col">
                  <p className="text-lg font-semibold">Tracking Number</p>
                  <p className="text-sm font-mono text-default-500">{shipment.trackingNumber}</p>
                </div>
                <div className="ml-auto">
                  <Chip
                    color={getStatusColor(shipment.status)}
                    variant="flat"
                    size="lg"
                  >
                    {formatStatus(shipment.status)}
                  </Chip>
                </div>
              </CardHeader>
              <Divider />
              <CardBody className="gap-6 p-6">
                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between mb-2">
                    <p className="font-semibold">Delivery Progress</p>
                    <p className="text-sm text-default-500">
                      {Math.round(getProgressValue())}%
                    </p>
                  </div>
                  <Progress
                    value={getProgressValue()}
                    color={getStatusColor(shipment.status)}
                    className="h-2"
                  />
                </div>

                {/* Route & Dates */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-default-500 mb-2">Route</p>
                    <p className="font-semibold flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {shipment.origin} → {shipment.destination}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-default-500 mb-2">Estimated Delivery</p>
                    <p className="font-semibold flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {shipment.actualDelivery && (
                  <div>
                    <p className="text-sm text-default-500 mb-2">Delivered On</p>
                    <p className="font-semibold text-success">
                      {new Date(shipment.actualDelivery).toLocaleDateString()}
                    </p>
                  </div>
                )}

                {/* Shipment Details */}
                <div>
                  <p className="font-semibold mb-3">Package Details</p>
                  <div className="space-y-2 bg-default-50 p-4 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span className="text-default-500">Weight:</span>
                      <span className="font-semibold">{shipment.weight} kg</span>
                    </div>
                    {shipment.dimensions && (
                      <div className="flex justify-between text-sm">
                        <span className="text-default-500">Dimensions:</span>
                        <span className="font-semibold">{shipment.dimensions}</span>
                      </div>
                    )}
                    {shipment.description && (
                      <div className="flex justify-between text-sm">
                        <span className="text-default-500">Description:</span>
                        <span className="font-semibold">{shipment.description}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pricing */}
                <div>
                  <p className="font-semibold mb-3">Cost</p>
                  <div className="space-y-2 bg-success/5 p-4 rounded-lg border border-success/20">
                    <div className="flex justify-between text-sm">
                      <span className="text-default-500">CAD:</span>
                      <span className="font-semibold">
                        ${shipment.cadPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-default-500">UGX:</span>
                      <span className="font-semibold">
                        {shipment.ugxPrice.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Timeline */}
            {shipment.events && shipment.events.length > 0 && (
              <Card>
                <CardHeader className="flex gap-3 items-center bg-default/50">
                  <Clock className="w-5 h-5 text-primary" />
                  <p className="font-semibold">Tracking Events ({shipment.events.length})</p>
                </CardHeader>
                <Divider />
                <CardBody className="p-6">
                  <div className="space-y-4">
                    {shipment.events.map((event: TrackingEvent, index: number) => (
                      <div key={index} className="flex gap-4">
                        {/* Timeline Indicator */}
                        <div className="flex flex-col items-center">
                          <div className="flex items-center justify-center">
                            {getStatusIcon(event.status)}
                          </div>
                          {index < shipment.events.length - 1 && (
                            <div className="w-1 h-12 bg-default-200 my-2" />
                          )}
                        </div>

                        {/* Event Details */}
                        <div className="flex-1 pb-4">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold">{formatStatus(event.status)}</p>
                            <p className="text-sm text-default-500">
                              {new Date(event.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                          <p className="text-sm text-default-400 mt-1">
                            {new Date(event.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                          {event.location && (
                            <p className="text-sm font-medium text-default-600 mt-2 flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              {event.location}
                            </p>
                          )}
                          {event.notes && (
                            <p className="text-sm text-default-500 mt-2 italic">
                              "{event.notes}"
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardBody>
              </Card>
            )}

            {/* Recipient Info (if available) */}
            {shipment.recipientName && (
              <Card className="mt-6">
                <CardHeader className="flex gap-3 items-center bg-secondary/5">
                  <Truck className="w-5 h-5 text-secondary" />
                  <p className="font-semibold">Recipient Information</p>
                </CardHeader>
                <Divider />
                <CardBody className="gap-3 p-6">
                  <div>
                    <p className="text-sm text-default-500 mb-1">Name</p>
                    <p className="font-semibold">{shipment.recipientName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-default-500 mb-1">Address</p>
                    <p className="font-semibold">{shipment.recipientAddress}</p>
                  </div>
                  <div>
                    <p className="text-sm text-default-500 mb-1">Phone</p>
                    <p className="font-semibold">{shipment.recipientPhone}</p>
                  </div>
                </CardBody>
              </Card>
            )}
          </>
        )}

        {/* Empty State */}
        {!hasSearched && !isLoading && (
          <Card>
            <CardBody className="p-12 text-center">
              <Truck className="w-16 h-16 text-default-300 mx-auto mb-4" />
              <p className="text-lg text-default-500">
                Enter a tracking number to view shipment details
              </p>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
};
