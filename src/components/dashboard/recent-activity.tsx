import React from 'react';
import { Card, CardBody, CardHeader, Avatar, Divider, Button } from '@heroui/react';
import {
  Package,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  MapPin,
  Truck,
  Clock,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';

interface ActivityEvent {
  id: string;
  type: 'shipment_created' | 'status_update' | 'delivery_reminder' | 'alert';
  title: string;
  description: string;
  timestamp: Date;
  metadata?: {
    trackingNumber?: string;
    status?: string;
    location?: string;
  };
}

interface RecentActivityProps {
  events: ActivityEvent[];
  isLoading?: boolean;
}

export const RecentActivity: React.FC<RecentActivityProps> = ({
  events,
  isLoading = false,
}) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'shipment_created':
        return <Package className="w-4 h-4 text-orange-primary" />;
      case 'status_update':
        return <TrendingUp className="w-4 h-4 text-blue-primary" />;
      case 'delivery_reminder':
        return <Clock className="w-4 h-4 text-warning" />;
      case 'alert':
        return <AlertCircle className="w-4 h-4 text-danger" />;
      default:
        return <Package className="w-4 h-4 text-grey-500" />;
    }
  };

  const getEventBgColor = (type: string) => {
    switch (type) {
      case 'shipment_created':
        return 'bg-orange-100 dark:bg-orange-900/20';
      case 'status_update':
        return 'bg-blue-100 dark:bg-blue-900/20';
      case 'delivery_reminder':
        return 'bg-yellow-100 dark:bg-yellow-900/20';
      case 'alert':
        return 'bg-red-100 dark:bg-red-900/20';
      default:
        return 'bg-grey-100 dark:bg-grey-800';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.3, ease: 'easeOut' },
    },
  };

  return (
    <Card className="neomorph-card">
      <CardHeader className="flex flex-col items-start px-6 py-4 border-b border-grey-200 dark:border-grey-700">
        <h3 className="text-lg font-semibold text-light-text">Recent Activity</h3>
        <p className="text-sm text-light-text-secondary mt-1">
          Latest updates from your shipments
        </p>
      </CardHeader>
      <CardBody className="p-0">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin mb-2">
                <Package className="w-8 h-8 text-orange-primary mx-auto" />
              </div>
              <p className="text-light-text-secondary">Loading activity...</p>
            </div>
          </div>
        ) : events.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="divide-y divide-grey-200 dark:divide-grey-700"
          >
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                variants={itemVariants}
                className="p-4 hover:bg-grey-50 dark:hover:bg-grey-800/50 transition-colors"
              >
                <div className="flex gap-3">
                  <div
                    className={`${getEventBgColor(
                      event.type
                    )} p-2 rounded-lg flex-shrink-0 flex items-center justify-center`}
                  >
                    {getEventIcon(event.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-light-text">
                          {event.title}
                        </h4>
                        <p className="text-sm text-light-text-secondary mt-0.5 break-words">
                          {event.description}
                        </p>
                      </div>
                    </div>
                    {event.metadata?.trackingNumber && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 text-xs bg-grey-100 dark:bg-grey-700 px-2 py-1 rounded-md text-light-text-secondary">
                          <MapPin className="w-3 h-3" />
                          {event.metadata.trackingNumber}
                        </span>
                        {event.metadata.status && (
                          <span className="inline-flex items-center gap-1 text-xs bg-blue-100 dark:bg-blue-900/20 px-2 py-1 rounded-md text-blue-primary">
                            <TrendingUp className="w-3 h-3" />
                            {event.metadata.status}
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-xs text-light-text-secondary mt-2">
                      {formatDistanceToNow(event.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Package className="w-12 h-12 text-grey-300 dark:text-grey-600 mx-auto mb-3" />
              <p className="text-light-text-secondary">No recent activity</p>
              <p className="text-xs text-light-text-secondary mt-1">
                Create a shipment to get started
              </p>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
};
