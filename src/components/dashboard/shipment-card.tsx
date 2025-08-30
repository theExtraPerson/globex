import React from 'react';
import { Card, CardBody, Chip, Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from '@heroui/react';
import { Icon } from '@iconify/react';

interface ShipmentProps {
  id: string;
  origin: string;
  destination: string;
  status: string;
  estimatedDelivery: string;
  type: string;
  weight: string;
}

export const ShipmentCard: React.FC<{ shipment: ShipmentProps }> = ({ shipment }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'success';
      case 'In Transit':
        return 'primary';
      case 'Pending':
        return 'warning';
      case 'Customs Clearance':
        return 'secondary';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'lucide:check-circle';
      case 'In Transit':
        return 'lucide:truck';
      case 'Pending':
        return 'lucide:clock';
      case 'Customs Clearance':
        return 'lucide:shield';
      default:
        return 'lucide:package';
    }
  };

  return (
    <Card className="clay-card">
      <CardBody className="p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-grow">
            <div className="flex items-center gap-2 mb-2">
              <Chip
                color={getStatusColor(shipment.status) as any}
                variant="flat"
                startContent={<Icon icon={getStatusIcon(shipment.status)} />}
              >
                {shipment.status}
              </Chip>
              <h3 className="font-bold">{shipment.id}</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-3">
              <div>
                <p className="text-sm text-default-500">Origin</p>
                <p className="font-medium">{shipment.origin}</p>
              </div>
              <div>
                <p className="text-sm text-default-500">Destination</p>
                <p className="font-medium">{shipment.destination}</p>
              </div>
              <div>
                <p className="text-sm text-default-500">Type</p>
                <p>{shipment.type}</p>
              </div>
              <div>
                <p className="text-sm text-default-500">Weight</p>
                <p>{shipment.weight}</p>
              </div>
            </div>
            
            <div>
              <p className="text-sm text-default-500">Estimated Delivery</p>
              <p className="font-medium">{shipment.estimatedDelivery}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 self-end md:self-center">
            <Button 
              variant="flat" 
              color="primary"
              size="sm"
              className="clay-button"
            >
              Track
            </Button>
            
            <Dropdown>
              <DropdownTrigger>
                <Button 
                  isIconOnly 
                  variant="light"
                  size="sm"
                >
                  <Icon icon="lucide:more-vertical" />
                </Button>
              </DropdownTrigger>
              <DropdownMenu aria-label="Shipment Actions">
                <DropdownItem key="details" startContent={<Icon icon="lucide:info" />}>
                  View Details
                </DropdownItem>
                <DropdownItem key="documents" startContent={<Icon icon="lucide:file-text" />}>
                  View Documents
                </DropdownItem>
                <DropdownItem key="invoice" startContent={<Icon icon="lucide:file-text" />}>
                  View Invoice
                </DropdownItem>
                <DropdownItem key="contact" startContent={<Icon icon="lucide:message-square" />}>
                  Contact Support
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};