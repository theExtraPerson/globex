import React from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Chip,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Progress,
} from '@heroui/react';
import {
  MapPin,
  Truck,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

interface ShipmentProps {
  id: string;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
  type: string;
  weight: number;
  currentLocation?: string;
  createdAt: string;
  lastUpdated?: string;
}

export const ShipmentCard: React.FC<{ shipment: ShipmentProps; onTrack?: () => void }> = ({
  shipment,
  onTrack,
}) => {
  const getStatusColor = (status: string) => {
    const upperStatus = status?.toUpperCase();
    switch (upperStatus) {
      case 'DELIVERED':
        return 'success';
      case 'IN_TRANSIT':
      case 'OUT_FOR_DELIVERY':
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
    const upperStatus = status?.toUpperCase();
    switch (upperStatus) {
      case 'DELIVERED':
        return CheckCircle;
      case 'IN_TRANSIT':
      case 'OUT_FOR_DELIVERY':
      case 'DISPATCHED':
        return Truck;
      case 'PENDING':
      case 'CONFIRMED':
      case 'PACKED':
        return Clock;
      case 'CUSTOMS_CLEARANCE':
        return AlertCircle;
      default:
        return MapPin;
    }
  };

  const formatStatus = (status: string) => {
    return status
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const StatusIcon = getStatusIcon(shipment.status);
  const statusColor = getStatusColor(shipment.status);

  // Calculate progress percentage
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
  const currentStatusIndex = statuses.findIndex(
    (s) => s === shipment.status?.toUpperCase()
  );
  const progressPercentage = Math.max(
    0,
    ((currentStatusIndex + 1) / statuses.length) * 100
  );

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="h-full"
    >
      <Card className="neomorph-card overflow-hidden h-full flex flex-col">
        <CardHeader className="flex flex-col items-start px-5 py-4 bg-gradient-to-r from-orange-50 dark:from-orange-900/10 to-blue-50 dark:to-blue-900/10 border-b border-grey-200 dark:border-grey-700">
          <div className="flex items-start justify-between w-full gap-3">
            <div className="flex-1">
              <p className="text-xs font-semibold text-orange-primary uppercase tracking-wide">
                {shipment.trackingNumber}
              </p>
              <h3 className="text-sm font-bold text-light-text mt-1">
                {shipment.origin} → {shipment.destination}
              </h3>
            </div>
            <div className="flex-shrink-0">
              <Dropdown>
                <DropdownTrigger>
                  <Button isIconOnly size="sm" variant="light">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownTrigger>
                <DropdownMenu aria-label="Shipment actions">
                  <DropdownItem key="track" onPress={onTrack}>
                    Track Shipment
                  </DropdownItem>
                  <DropdownItem key="details">View Details</DropdownItem>
                  <DropdownItem key="contact">Contact Support</DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          </div>
        </CardHeader>

        <CardBody className="p-5 flex-1 flex flex-col justify-between">
          {/* Status and Progress */}
          <div className="space-y-3 mb-4">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg flex items-center justify-center ${
                statusColor === 'success'
                  ? 'bg-green-100 dark:bg-green-900/20'
                  : statusColor === 'primary'
                  ? 'bg-blue-100 dark:bg-blue-900/20'
                  : statusColor === 'warning'
                  ? 'bg-yellow-100 dark:bg-yellow-900/20'
                  : 'bg-grey-100 dark:bg-grey-800'
              }`}>
                <StatusIcon
                  className={`w-4 h-4 ${
                    statusColor === 'success'
                      ? 'text-success'
                      : statusColor === 'primary'
                      ? 'text-blue-primary'
                      : statusColor === 'warning'
                      ? 'text-warning'
                      : 'text-grey-500'
                  }`}
                />
              </div>
              <Chip
                variant="flat"
                size="sm"
                className={`font-semibold ${
                  statusColor === 'success'
                    ? 'bg-success/10 text-success'
                    : statusColor === 'primary'
                    ? 'bg-blue-primary/10 text-blue-primary'
                    : statusColor === 'warning'
                    ? 'bg-warning/10 text-warning'
                    : 'bg-grey-100 text-grey-700'
                }`}
              >
                {formatStatus(shipment.status)}
              </Chip>
            </div>

            {/* Progress Bar */}
            <div>
              <Progress
                value={progressPercentage}
                className="h-2 rounded-full"
                color={
                  statusColor === 'success'
                    ? 'success'
                    : statusColor === 'primary'
                    ? 'primary'
                    : statusColor === 'warning'
                    ? 'warning'
                    : 'default'
                }
              />
              <p className="text-xs text-light-text-secondary mt-1.5">
                {Math.round(progressPercentage)}% of delivery process
              </p>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-light-text-secondary uppercase">
                Freight Type
              </p>
              <p className="text-light-text font-medium mt-1">{shipment.type}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-light-text-secondary uppercase">
                Weight
              </p>
              <p className="text-light-text font-medium mt-1">{shipment.weight} kg</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-light-text-secondary uppercase">
                Current Location
              </p>
              <p className="text-light-text font-medium mt-1 truncate">
                {shipment.currentLocation || 'Not updated'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-light-text-secondary uppercase">
                ETA
              </p>
              <p className="text-light-text font-medium mt-1">
                {formatDistanceToNow(new Date(shipment.estimatedDelivery), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>

          {/* Action Button */}
          <Button
            fullWidth
            variant="flat"
            className="mt-4 bg-orange-primary/10 text-orange-primary font-semibold hover:bg-orange-primary/20 transition-colors"
            onClick={onTrack}
            endContent={<ChevronRight className="w-4 h-4" />}
          >
            Track Shipment
          </Button>
        </CardBody>
      </Card>
    </motion.div>
  );
};
