import React from 'react';
import { Card, CardBody, Button, Tabs, Tab, Badge, Avatar, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { ShipmentCard } from '../components/dashboard/shipment-card';
import { NotificationItem } from '../components/dashboard/notification-item';
import { QuickActions } from '../components/dashboard/quick-actions';

export const DashboardPage: React.FC = () => {
  const [selected, setSelected] = React.useState("shipments");

  // Mock data
  const activeShipments = [
    {
      id: "SHP-12345",
      origin: "Toronto, Canada",
      destination: "Kampala, Uganda",
      status: "In Transit",
      estimatedDelivery: "Aug 25, 2023",
      type: "Sea Freight",
      weight: "1,250 kg"
    },
    {
      id: "SHP-12346",
      origin: "Vancouver, Canada",
      destination: "Entebbe, Uganda",
      status: "Pending",
      estimatedDelivery: "Sep 10, 2023",
      type: "Air Freight",
      weight: "450 kg"
    },
    {
      id: "SHP-12347",
      origin: "Montreal, Canada",
      destination: "Jinja, Uganda",
      status: "Customs Clearance",
      estimatedDelivery: "Aug 30, 2023",
      type: "Sea Freight",
      weight: "2,100 kg"
    }
  ];

  const notifications = [
    {
      id: 1,
      title: "Shipment Delay",
      message: "Your shipment SHP-12345 will be delayed by 2 days due to weather conditions.",
      time: "2 hours ago",
      type: "warning"
    },
    {
      id: 2,
      title: "Payment Received",
      message: "We've received your payment of $1,250 for invoice INV-7890.",
      time: "Yesterday",
      type: "success"
    },
    {
      id: 3,
      title: "Customs Clearance",
      message: "Your shipment SHP-12347 has cleared customs and is now in transit.",
      time: "2 days ago",
      type: "info"
    }
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-content2 py-8 px-4">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold brutalist-text">DASHBOARD</h1>
            <p className="text-default-500">Welcome back, John Doe</p>
          </div>
          
          <div className="flex items-center gap-4">
            <Button 
              color="primary"
              startContent={<Icon icon="lucide:plus" />}
              className="clay-button brutalist-text"
            >
              NEW SHIPMENT
            </Button>
            
            <Dropdown>
              <DropdownTrigger>
                <Avatar
                  src="https://img.heroui.chat/image/avatar?w=100&h=100&u=10"
                  className="cursor-pointer"
                  isBordered
                  color="primary"
                />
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
          <Card className="clay-card">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium">Active Shipments</h3>
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Icon icon="lucide:package" className="text-primary" width={20} height={20} />
                </div>
              </div>
              <p className="text-3xl font-bold">3</p>
              <p className="text-default-500 text-sm">2 in transit, 1 pending</p>
            </CardBody>
          </Card>
          
          <Card className="clay-card">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium">Total Spent</h3>
                <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center">
                  <Icon icon="lucide:dollar-sign" className="text-success" width={20} height={20} />
                </div>
              </div>
              <p className="text-3xl font-bold">$12,450</p>
              <p className="text-success text-sm">+8% from last month</p>
            </CardBody>
          </Card>
          
          <Card className="clay-card">
            <CardBody className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium">Notifications</h3>
                <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                  <Badge content="3" color="danger">
                    <Icon icon="lucide:bell" className="text-secondary" width={20} height={20} />
                  </Badge>
                </div>
              </div>
              <p className="text-3xl font-bold">3</p>
              <p className="text-default-500 text-sm">1 requires action</p>
            </CardBody>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="clay-card">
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
                        <h3 className="text-xl font-bold brutalist-text">ACTIVE SHIPMENTS</h3>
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
                        {activeShipments.map((shipment, index) => (
                          <motion.div 
                            key={shipment.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <ShipmentCard shipment={shipment} />
                          </motion.div>
                        ))}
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
                      <h3 className="text-xl font-bold brutalist-text mb-4">RECENT INVOICES</h3>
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
                      <h3 className="text-xl font-bold brutalist-text mb-4">SHIPPING DOCUMENTS</h3>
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
            <Card className="clay-card">
              <CardBody className="p-6">
                <h3 className="text-xl font-bold brutalist-text mb-4">QUICK ACTIONS</h3>
                <QuickActions />
              </CardBody>
            </Card>
            
            <Card className="clay-card">
              <CardBody className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold brutalist-text">NOTIFICATIONS</h3>
                  <Button 
                    variant="light" 
                    isIconOnly
                    size="sm"
                  >
                    <Icon icon="lucide:more-horizontal" />
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} />
                  ))}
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
          </div>
        </div>
      </div>
    </div>
  );
};