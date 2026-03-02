import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@heroui/react';
import { Settings, Bell } from 'lucide-react';

export const AdminNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isNotificationTestPage = location.pathname === '/notification-test';

  return (
    <div className="flex gap-2">
      <Button
        isIconOnly
        variant={isNotificationTestPage ? 'flat' : 'light'}
        color={isNotificationTestPage ? 'warning' : 'default'}
        onClick={() => navigate('/notification-test')}
        title="Notification Test Center"
        className="text-base"
      >
        <Bell className="w-5 h-5" />
      </Button>
    </div>
  );
};

export default AdminNav;
