import React from 'react';
import { Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import { Link as RouterLink } from 'react-router-dom';

export const QuickActions: React.FC = () => {
  const actions = [
    {
      icon: "lucide:plus",
      label: "New Shipment",
      color: "primary",
      path: "/new-shipment"
    },
    {
      icon: "lucide:search",
      label: "Track Shipment",
      color: "secondary",
      path: "/tracking"
    },
    {
      icon: "lucide:file-text",
      label: "View Invoices",
      color: "success",
      path: "/invoices"
    },
    {
      icon: "lucide:message-square",
      label: "Contact Support",
      color: "warning",
      path: "/contact"
    },
    {
      icon: "lucide:file",
      label: "Documents",
      color: "primary",
      path: "/documents"
    },
    {
      icon: "lucide:settings",
      label: "Settings",
      color: "default",
      path: "/settings"
    }
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {actions.map((action, index) => (
        <Button
          key={index}
          as={RouterLink}
          to={action.path}
          variant="flat"
          color={action.color as any}
          className="clay-button h-auto py-3 flex-col"
          fullWidth
        >
          <Icon icon={action.icon} className="mb-1" width={20} height={20} />
          <span className="text-xs">{action.label}</span>
        </Button>
      ))}
    </div>
  );
};