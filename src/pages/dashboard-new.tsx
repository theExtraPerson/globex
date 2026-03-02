import React, { useEffect, useState } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Input,
  Spinner,
  Select,
  SelectItem,
  Pagination,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from '@heroui/react';
import { Plus, Search, Filter, Bell, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useGetShipments, useGetShipmentEvents } from '../hooks/useShipments';
import { ShipmentCard } from '../components/dashboard/shipment-card';
import { QuickStats } from '../components/dashboard/quick-stats';
import { RecentActivity } from '../components/dashboard/recent-activity';
import { QuickActions } from '../components/dashboard/quick-actions';
import { useSocket, useNotifications, useDeliveryReminders } from '../hooks/useSocket';
import { Footer } from '../components/footer';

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

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // Pagination and filters
  const [page, setPage] = useState(1);
  const [pageSize] = useState(6);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Notifications and activity
  const [notifications, setNotifications] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityEvent[]>([]);
  const [selectedShipmentForTracking, setSelectedShipmentForTracking] = useState<string>('');

  // Fetch shipments with React Query
  const {
    data: shipmentsResponse,
    isLoading: loadingShipments,
    error: shipmentsError,
  } = useGetShipments(
    page - 1,
    pageSize,
    statusFilter || undefined
  );

  const shipments = shipmentsResponse?.data || [];
  const totalPages = shipmentsResponse?.meta?.totalPages || 1;

  // Setup Socket.io
  const socketService = useSocket(user?.id || null);

  // Handle real-time notifications
  useNotifications(user?.id || null, (notification) => {
    setNotifications((prev) => [
      {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        read: notification.read,
        createdAt: new Date(notification.createdAt),
      },
      ...prev.slice(0, 4),
    ]);

    // Add to activity feed
    setRecentActivity((prev) => [
      {
        id: notification.id,
        type: notification.type as any,
        title: notification.title,
        description: notification.message,
        timestamp: new Date(notification.createdAt),
        metadata: {
          trackingNumber: notification.shipmentId,
        },
      },
      ...prev.slice(0, 9),
    ]);

    // Show toast notification
    console.log('📬 New notification:', notification.title);
  });

  // Handle delivery reminders
  useDeliveryReminders(user?.id || null, (reminder) => {
    setRecentActivity((prev) => [
      {
        id: reminder.id || `reminder-${Date.now()}`,
        type: 'delivery_reminder',
        title: 'Delivery Reminder',
        description: reminder.message || `Shipment ETA: ${reminder.eta}`,
        timestamp: new Date(),
        metadata: {
          trackingNumber: reminder.trackingNumber,
          status: 'REMINDER',
        },
      },
      ...prev.slice(0, 9),
    ]);

    console.log('⏰ Delivery reminder:', reminder);
  });

  // Calculate stats
  const totalShipments = shipmentsResponse?.meta?.total || 0;
  const deliveredCount =
    shipments.filter(
      (s: any) => s.status?.toUpperCase() === 'DELIVERED'
    ).length || 0;
  const inTransitCount =
    shipments.filter(
      (s: any) =>
        s.status?.toUpperCase() === 'IN_TRANSIT' ||
        s.status?.toUpperCase() === 'OUT_FOR_DELIVERY'
    ).length || 0;
  const pendingCount =
    shipments.filter(
      (s: any) =>
        s.status?.toUpperCase() === 'PENDING' ||
        s.status?.toUpperCase() === 'CONFIRMED'
    ).length || 0;

  const handleTrackShipment = (trackingNumber: string) => {
    navigate(`/tracking?trackingNumber=${trackingNumber}`);
  };

  const handleNewShipment = () => {
    navigate('/new-shipment');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-light-bg dark:bg-dark-bg transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header Section */}
        <motion.div variants={itemVariants} className="space-y-2">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-4xl font-bold text-light-text gradient-text bg-clip-text">
                Welcome back, {user?.name || 'Customer'}!
              </h1>
              <p className="text-light-text-secondary mt-2">
                Track your shipments and manage your freight in real-time
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                isIconOnly
                variant="flat"
                className="bg-orange-100 dark:bg-orange-900/20 text-orange-primary"
                onClick={onOpen}
              >
                <Bell className="w-5 h-5" />
              </Button>
              <Button
                color="warning"
                variant="flat"
                startContent={<Plus className="w-4 h-4" />}
                onClick={handleNewShipment}
                className="font-semibold"
              >
                New Shipment
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div variants={itemVariants}>
          <QuickStats
            totalShipments={totalShipments}
            deliveredCount={deliveredCount}
            inTransitCount={inTransitCount}
            pendingCount={pendingCount}
          />
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <QuickActions />
        </motion.div>

        {/* Active Shipments Section */}
        <motion.div variants={itemVariants} className="space-y-4">
          <Card className="neomorph-card">
            <CardHeader className="flex flex-col items-start px-6 py-4 border-b border-grey-200 dark:border-grey-700">
              <div className="flex items-center justify-between w-full gap-4">
                <div>
                  <h2 className="text-xl font-bold text-light-text">Active Shipments</h2>
                  <p className="text-sm text-light-text-secondary mt-1">
                    {totalShipments} total shipments
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardBody className="p-6">
              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Input
                  isClearable
                  className="w-full"
                  placeholder="Search by tracking number..."
                  startContent={<Search className="w-4 h-4 text-grey-500" />}
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                />
                <Select
                  label="Filter by Status"
                  selectedKeys={statusFilter ? [statusFilter] : []}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  startContent={<Filter className="w-4 h-4 text-grey-500" />}
                >
                  <SelectItem key="">All Status</SelectItem>
                  <SelectItem key="PENDING">Pending</SelectItem>
                  <SelectItem key="CONFIRMED">Confirmed</SelectItem>
                  <SelectItem key="PACKED">Packed</SelectItem>
                  <SelectItem key="DISPATCHED">Dispatched</SelectItem>
                  <SelectItem key="IN_TRANSIT">In Transit</SelectItem>
                  <SelectItem key="OUT_FOR_DELIVERY">Out for Delivery</SelectItem>
                  <SelectItem key="DELIVERED">Delivered</SelectItem>
                </Select>
                <div className="flex items-end">
                  <Button
                    variant="flat"
                    color="default"
                    className="w-full"
                    onClick={() => {
                      setStatusFilter('');
                      setSearchQuery('');
                      setPage(1);
                    }}
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>

              {/* Shipments Grid */}
              {loadingShipments ? (
                <div className="flex items-center justify-center py-20">
                  <Spinner color="warning" label="Loading shipments..." />
                </div>
              ) : shipmentsError ? (
                <Card className="bg-danger/10 border border-danger">
                  <CardBody className="py-4">
                    <p className="text-danger font-semibold">Error loading shipments</p>
                    <p className="text-danger/80 text-sm">
                      {(shipmentsError as any)?.message ||
                        'Failed to load your shipments. Please try again.'}
                    </p>
                  </CardBody>
                </Card>
              ) : shipments.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {shipments
                      .filter(
                        (s: any) =>
                          !searchQuery ||
                          s.trackingNumber
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase())
                      )
                      .map((shipment: any) => (
                        <ShipmentCard
                          key={shipment.id}
                          shipment={{
                            id: shipment.id,
                            trackingNumber: shipment.trackingNumber,
                            origin: shipment.origin,
                            destination: shipment.destination,
                            status: shipment.status,
                            estimatedDelivery: shipment.estimatedDelivery || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                            type: shipment.freightType,
                            weight: shipment.weight,
                            currentLocation: shipment.currentLocation,
                            createdAt: shipment.createdAt,
                            lastUpdated: shipment.updatedAt,
                          }}
                          onTrack={() => handleTrackShipment(shipment.trackingNumber)}
                        />
                      ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex justify-center">
                      <Pagination
                        total={totalPages}
                        page={page}
                        onChange={setPage}
                        showControls
                        color="warning"
                        variant="light"
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <MapPin className="w-12 h-12 text-grey-300 dark:text-grey-600" />
                  <div className="text-center">
                    <p className="text-light-text-secondary font-medium">No shipments found</p>
                    <p className="text-light-text-secondary text-sm mt-1">
                      Create your first shipment to get started
                    </p>
                  </div>
                  <Button
                    color="warning"
                    variant="flat"
                    startContent={<Plus className="w-4 h-4" />}
                    onClick={handleNewShipment}
                  >
                    Create Shipment
                  </Button>
                </div>
              )}
            </CardBody>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants}>
          <RecentActivity events={recentActivity} isLoading={loadingShipments} />
        </motion.div>

        {/* Notifications Modal */}
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} scrollBehavior="inside">
          <ModalContent>
            <ModalHeader className="flex flex-col gap-1">Notifications</ModalHeader>
            <ModalBody>
              {notifications.length > 0 ? (
                <div className="space-y-3">
                  {notifications.map((notif: any) => (
                    <Card key={notif.id} className="neomorph-card">
                      <CardBody className="p-3">
                        <p className="font-semibold text-light-text">{notif.title}</p>
                        <p className="text-sm text-light-text-secondary mt-1">
                          {notif.message}
                        </p>
                        <p className="text-xs text-light-text-secondary mt-2 opacity-60">
                          {new Date(notif.createdAt).toLocaleString()}
                        </p>
                      </CardBody>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-center text-light-text-secondary py-8">
                  No notifications
                </p>
              )}
            </ModalBody>
            <ModalFooter>
              <Button
                color="default"
                variant="light"
                onClick={() => onOpenChange()}
              >
                Close
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </div>

      <Footer />
    </motion.div>
  );
};
