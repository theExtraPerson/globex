import React from 'react';
import { Card, CardBody, Button } from '@heroui/react';
import { Icon } from '@iconify/react';

interface NotificationProps {
  id: number;
  title: string;
  message: string;
  time: string;
  type: string;
}

export const NotificationItem: React.FC<{ notification: NotificationProps }> = ({ notification }) => {
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return 'lucide:check-circle';
      case 'warning':
        return 'lucide:alert-triangle';
      case 'error':
        return 'lucide:x-circle';
      case 'info':
      default:
        return 'lucide:info';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'error':
        return 'text-danger';
      case 'info':
      default:
        return 'text-primary';
    }
  };

  return (
    <Card className="clay-card">
      <CardBody className="p-3">
        <div className="flex gap-3">
          <div className={`mt-1 ${getNotificationColor(notification.type)}`}>
            <Icon icon={getNotificationIcon(notification.type)} width={20} height={20} />
          </div>
          <div className="flex-grow">
            <div className="flex justify-between items-start">
              <h4 className="font-medium">{notification.title}</h4>
              <span className="text-xs text-default-500">{notification.time}</span>
            </div>
            <p className="text-sm text-default-600 mt-1">{notification.message}</p>
            
            {notification.type === 'warning' && (
              <div className="mt-2">
                <Button 
                  size="sm" 
                  variant="flat" 
                  color="warning"
                  className="text-xs"
                >
                  View Details
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
};