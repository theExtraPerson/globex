import React from 'react';
import { Card, CardBody, Button, Tabs, Tab, Badge, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { ShipmentCard } from '../components/dashboard/shipment-card';
import { NotificationItem } from '../components/dashboard/notification-item';
import { QuickActions } from '../components/dashboard/quick-actions';
import { CurrencyConverter } from '../components/dashboard/currency-converter';
import { ShipmentBookingModal } from '../components/booking/ShipmentBookingModal';
import { PersonalizedAvatar } from '../components/PersonalizedAvatar';
import { PersonalizedProfile } from '../components/PersonalizedProfile';
import { PersonalizedWelcomeModal } from '../components/PersonalizedWelcomeModal';
import { Footer } from '../components/footer';
import { useAuth } from '../contexts/AuthContext';
import { shipmentManager, notificationManager, Shipment, Notification } from '../utils/dataManager';

export const DashboardPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [selected, setSelected] = React.useState("shipments");
  const [activeShipments, setActiveShipments] = React.useState<Shipment[]>([]);
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [isBookingModalOpen, setIsBookingModalOpen] = React.useState(false);
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = React.useState(false);
  const [isNewUser, setIsNewUser] = React.useState(false);
  const [hasShownWelcomeModal, setHasShownWelcomeModal] = React.useState(false);
  const [stats, setStats] = React.useState({
    totalShipments: 0,
    totalSpent: 0,
    unreadNotifications: 0
  });
  const [lastRefresh, setLastRefresh] = React.useState<Date>(new Date());

  // Load data from localStorage with real-time updates
  const loadData = React.useCallback(() => {
    if (!user) return;

    try {
      // Refresh user data from localStorage
      refreshUser();

      // Load user's shipments
      const userShipments = shipmentManager.getByUserId(user.id);
      setActiveShipments(userShipments);

      // Load user's notifications  
      const userNotifications = notificationManager.getByUserId(user.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 10); // Show latest 10
      setNotifications(userNotifications);

      // Calculate stats
      const totalSpent = userShipments.reduce((sum, shipment) => sum + shipment.cadPrice, 0);
      const unreadNotifications = userNotifications.filter(n => !n.read).length;

      setStats({
        totalShipments: userShipments.length,
        totalSpent,
        unreadNotifications
      });

      // Update last refresh time
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  }, [user, refreshUser]);

  // Separate effect for modal logic - only runs once on mount
  React.useEffect(() => {
    // Check if this is a new user
    const isNewUserFlag = sessionStorage.getItem('newUser');
    const isLoginSuccess = sessionStorage.getItem('loginSuccess');
    
    if (isNewUserFlag) {
      sessionStorage.removeItem('newUser');
      setIsNewUser(true);
      setHasShownWelcomeModal(true);
      // Show welcome modal for new users after a brief delay
      setTimeout(() => {
        setIsWelcomeModalOpen(true);
      }, 1000);
    } else if (isLoginSuccess) {
      // Show welcome back modal for returning users
      sessionStorage.removeItem('loginSuccess'); // Clear immediately
      setIsNewUser(false);
      setHasShownWelcomeModal(true);
      setTimeout(() => {
        setIsWelcomeModalOpen(true);
      }, 500);
    }
  }, []); // Empty dependency array - only runs once on mount

  // Separate effect for data loading
  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Auto-refresh data every 30 seconds
  React.useEffect(() => {
    const interval = setInterval(() => {
      loadData();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [loadData]);
  
  // Handle booking modal success
  const handleBookingSuccess = (shipment: any) => {
    console.log('New shipment created:', shipment);
    // Refresh data to show the new shipment
    loadData();
    // Close the modal
    setIsBookingModalOpen(false);
  };

  // Get personalized greeting
  const getPersonalizedGreeting = () => {
    const hour = new Date().getHours();
    const profileData = JSON.parse(localStorage.getItem('userProfile') || '{}');
    const registrationData = JSON.parse(localStorage.getItem('registrationData') || '{}');
    
    let timeGreeting = '';
    if (hour < 12) timeGreeting = 'Good morning';
    else if (hour < 17) timeGreeting = 'Good afternoon';
    else timeGreeting = 'Good evening';
    
    const name = registrationData.firstName || user?.name?.split(' ')[0] || 'there';
    const company = profileData.company || registrationData.company;
    
    return {
      greeting: `${timeGreeting}, ${name}!`,
      subtitle: company ? `Welcome to ${company}'s shipping dashboard` : 'Manage your global shipments with ease'
    };
  };
  
  const greeting = getPersonalizedGreeting();

  // Transform shipment data for display component
  const transformShipmentForDisplay = (shipment: Shipment) => {
    const statusMap = {
      'pending': 'Pending',
      'in_transit': 'In Transit', 
      'customs_clearance': 'Customs Clearance',
      'out_for_delivery': 'Out for Delivery',
      'delivered': 'Delivered',
      'cancelled': 'Cancelled'
    };

    const typeMap = {
      'sea_freight': 'Sea Freight',
      'air_freight': 'Air Freight',
      'road_transport': 'Road Transport'
    };

    return {
      id: shipment.trackingNumber,
      origin: shipment.origin,
      destination: shipment.destination,
      status: statusMap[shipment.status],
      estimatedDelivery: new Date(shipment.estimatedDelivery).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }),
      type: typeMap[shipment.type],
      weight: `${shipment.weight} kg`
    };
  };

  // Transform notification data for display
  const transformNotificationForDisplay = (notification: Notification) => {
    const getRelativeTime = (dateString: string) => {
      const now = new Date().getTime();
      const notifTime = new Date(dateString).getTime();
      const diffInHours = Math.floor((now - notifTime) / (1000 * 60 * 60));
      
      if (diffInHours < 1) return 'Just now';
      if (diffInHours < 24) return `${diffInHours} hours ago`;
      const diffInDays = Math.floor(diffInHours / 24);
      if (diffInDays === 1) return 'Yesterday';
      return `${diffInDays} days ago`;
    };

    return {
      id: notification.id,
      title: notification.title,
      message: notification.message,
      time: getRelativeTime(notification.createdAt),
      type: notification.type
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-content1 to-content2 py-8 px-4 font-dashboard">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-start justify-between mb-8 gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="brutalist-heading-lg mb-2">{greeting.greeting}</h1>
            <p className="text-default-500 text-lg">{greeting.subtitle}</p>
            <div className="flex items-center gap-4 mt-3 text-sm text-default-400">
              <div className="flex items-center gap-2">
                <Icon icon="lucide:calendar" width={16} height={16} />
                <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Icon icon="lucide:clock" width={16} height={16} />
                <span>{lastRefresh.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </motion.div>
          
            <div className="flex items-center gap-4">
              <Button 
                color="primary"
                startContent={<Icon icon="lucide:plus" />}
                className="shadow-orange brutalist-text"
                onPress={() => setIsBookingModalOpen(true)}
              >
                NEW SHIPMENT
              </Button>
              
              <Button 
                variant="light"
                isIconOnly
                onPress={loadData}
                className="text-default-500 hover:text-primary"
                title="Refresh data"
              >
                <Icon icon="lucide:refresh-cw" />
              </Button>
            
            <Dropdown>
              <DropdownTrigger>
                <div>
                  <PersonalizedAvatar
                    name={(() => {
                      const registrationData = JSON.parse(localStorage.getItem('registrationData') || '{}');
                      return registrationData.firstName && registrationData.lastName 
                        ? `${registrationData.firstName} ${registrationData.lastName}`
                        : user?.name;
                    })()}
                    email={user?.email}
                    size="lg"
                    showBorder={true}
                    showStatus={true}
                    className="cursor-pointer hover:shadow-lg transition-all duration-300"
                  />
                </div>
              </DropdownTrigger>
              <DropdownMenu aria-label="User Actions">
                <DropdownItem key="profile" startContent={<Icon icon="lucide:user" />}>
                  My Profile
                </DropdownItem>
                <DropdownItem key="settings" startContent={<Icon icon="lucide:settings" />}>
                  Settings
                </DropdownItem>
                <DropdownItem key="billing" startContent={<Icon icon="lucide:credit-card" />}>
                  Billing
                </DropdownItem>
                <DropdownItem key="help" startContent={<Icon icon="lucide:help-circle" />}>
                  Help & Support
                </DropdownItem>
                <DropdownItem key="logout" startContent={<Icon icon="lucide:log-out" />} color="danger">
                  Log Out
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-neumorphic hover:shadow-orange transition-all duration-300">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium">Active Shipments</h3>
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Icon icon="lucide:package" className="text-primary" width={20} height={20} />
                </div>
              </div>
              <p className="text-3xl font-bold">{stats.totalShipments}</p>
              <p className="text-default-500 text-sm">
                {activeShipments.filter(s => s.status === 'in_transit').length} in transit, {activeShipments.filter(s => s.status === 'pending').length} pending
              </p>
            </CardBody>
          </Card>
          
          <Card className="shadow-neumorphic hover:shadow-orange transition-all duration-300">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium">Total Spent</h3>
                <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center">
                  <Icon icon="lucide:dollar-sign" className="text-success" width={20} height={20} />
                </div>
              </div>
              <p className="text-3xl font-bold">CAD ${stats.totalSpent.toLocaleString()}</p>
              <p className="text-success text-sm">UGX {(stats.totalSpent * 2800).toLocaleString()}</p>
            </CardBody>
          </Card>
          
          <Card className="shadow-neumorphic hover:shadow-orange transition-all duration-300">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium">Notifications</h3>
                <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                  <Badge content={stats.unreadNotifications} color="danger" isInvisible={stats.unreadNotifications === 0}>
                    <Icon icon="lucide:bell" className="text-secondary" width={20} height={20} />
                  </Badge>
                </div>
              </div>
              <p className="text-3xl font-bold">{notifications.length}</p>
              <p className="text-default-500 text-sm">{stats.unreadNotifications} unread</p>
            </CardBody>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="shadow-neumorphic">
              <CardBody className="p-0">
                <Tabs 
                  aria-label="Dashboard tabs" 
                  selectedKey={selected} 
                  onSelectionChange={setSelected as any}
                  className="p-0"
                >
                  <Tab 
                    key="shipments" 
                    title={
                      <div className="flex items-center gap-2 px-4 py-3">
                        <Icon icon="lucide:package" />
                        <span>Shipments</span>
                      </div>
                    }
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="brutalist-heading-sm">Active Shipments</h3>
                        <Button 
                          variant="light" 
                          endContent={<Icon icon="lucide:arrow-right" />}
                        >
                          View All
                        </Button>
                      </div>
                      
                      <motion.div 
                        className="space-y-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ staggerChildren: 0.1 }}
                      >
                        {activeShipments.length === 0 ? (
                          <div className="text-center py-8">
                            <Icon icon="lucide:package" className="mx-auto mb-4 text-default-300" width={48} height={48} />
                            <h4 className="text-lg font-medium mb-2">No Active Shipments</h4>
                            <p className="text-default-500 mb-4">You don't have any shipments yet</p>
                            <Button 
                              color="primary" 
                              variant="flat"
                              className="shadow-orange brutalist-text"
                              onPress={() => setIsBookingModalOpen(true)}
                            >
                              Create New Shipment
                            </Button>
                          </div>
                        ) : (
                          activeShipments.map((shipment, index) => (
                            <motion.div 
                              key={shipment.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.1 }}
                            >
                              <ShipmentCard shipment={transformShipmentForDisplay(shipment)} />
                            </motion.div>
                          ))
                        )}
                      </motion.div>
                    </div>
                  </Tab>
                  <Tab 
                    key="invoices" 
                    title={
                      <div className="flex items-center gap-2 px-4 py-3">
                        <Icon icon="lucide:file-text" />
                        <span>Invoices</span>
                      </div>
                    }
                  >
                    <div className="p-4">
                      <h3 className="brutalist-heading-sm mb-4">Recent Invoices</h3>
                      <div className="text-center py-12">
                        <Icon icon="lucide:file-text" className="mx-auto mb-4 text-default-300" width={48} height={48} />
                        <h4 className="text-lg font-medium mb-2">No Recent Invoices</h4>
                        <p className="text-default-500 mb-4">You don't have any recent invoices</p>
                        <Button 
                          color="primary" 
                          variant="flat"
                          className="clay-button"
                        >
                          View All Invoices
                        </Button>
                      </div>
                    </div>
                  </Tab>
                  <Tab 
                    key="documents" 
                    title={
                      <div className="flex items-center gap-2 px-4 py-3">
                        <Icon icon="lucide:file" />
                        <span>Documents</span>
                      </div>
                    }
                  >
                    <div className="p-4">
                      <h3 className="brutalist-heading-sm mb-4">Shipping Documents</h3>
                      <div className="text-center py-12">
                        <Icon icon="lucide:file" className="mx-auto mb-4 text-default-300" width={48} height={48} />
                        <h4 className="text-lg font-medium mb-2">No Documents Available</h4>
                        <p className="text-default-500 mb-4">Your shipping documents will appear here</p>
                        <Button 
                          color="primary" 
                          variant="flat"
                          className="clay-button"
                        >
                          Upload Document
                        </Button>
                      </div>
                    </div>
                  </Tab>
                </Tabs>
              </CardBody>
            </Card>
          </div>
          
          <div className="space-y-6">
            {/* Personalized Profile Section */}
            <PersonalizedProfile />
            
            <Card className="shadow-neumorphic">
              <CardBody className="p-6">
                <h3 className="brutalist-heading-sm mb-4">Quick Actions</h3>
                <QuickActions />
              </CardBody>
            </Card>
            
            <Card className="shadow-clay">
              <CardBody className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="brutalist-heading-sm">Notifications</h3>
                  <Button 
                    variant="light" 
                    isIconOnly
                    size="sm"
                  >
                    <Icon icon="lucide:more-horizontal" />
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {notifications.length === 0 ? (
                    <div className="text-center py-4">
                      <Icon icon="lucide:bell" className="mx-auto mb-2 text-default-300" width={32} height={32} />
                      <p className="text-default-500 text-sm">No notifications</p>
                    </div>
                  ) : (
                    notifications.map((notification) => {
                      const displayNotification = transformNotificationForDisplay(notification);
                      return (
                        <NotificationItem
                          key={displayNotification.id}
                          notification={{
                            ...displayNotification,
                            id: Number(displayNotification.id),
                          }}
                        />
                      );
                    })
                  )}
                </div>
                <Button 
                  variant="light" 
                  fullWidth 
                  className="mt-4"
                >
                  View All Notifications
                </Button>
              </CardBody>
            </Card>
            
            <CurrencyConverter />
          </div>
        </div>
      </div>
      
      {/* Shipment Booking Modal */}
      <ShipmentBookingModal 
        isOpen={isBookingModalOpen}
        onOpenChange={setIsBookingModalOpen}
        onSuccess={handleBookingSuccess}
      />
      
      {/* Personalized Welcome Modal */}
      <PersonalizedWelcomeModal 
        isOpen={isWelcomeModalOpen && hasShownWelcomeModal}
        onOpenChange={(open) => {
          setIsWelcomeModalOpen(open);
          if (!open) {
            // Mark as dismissed to prevent reopening
            setHasShownWelcomeModal(false);
          }
        }}
        isNewUser={isNewUser}
      />
      <Footer />
    </div>
  );
};
