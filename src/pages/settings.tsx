import React from 'react';
import { Card, CardBody, CardHeader, Switch, Input, Button } from '@heroui/react';
import { User, Bell, Shield, Globe } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
        <p className="text-default-500">Manage your account preferences and settings</p>
      </div>

      <div className="grid gap-6">
        {/* Profile Settings */}
        <Card>
          <CardHeader className="flex items-center gap-3">
            <User className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">Profile Settings</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Enter your full name"
              defaultValue="John Doe"
            />
            <Input
              label="Email"
              placeholder="Enter your email"
              type="email"
              defaultValue="john@example.com"
            />
            <Input
              label="Phone Number"
              placeholder="Enter your phone number"
              defaultValue="+1 (555) 123-4567"
            />
            <Button color="primary">Save Changes</Button>
          </CardBody>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">Notifications</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-default-500">Receive updates via email</p>
              </div>
              <Switch defaultSelected />
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">SMS Notifications</p>
                <p className="text-sm text-default-500">Receive updates via SMS</p>
              </div>
              <Switch />
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">Push Notifications</p>
                <p className="text-sm text-default-500">Receive browser notifications</p>
              </div>
              <Switch defaultSelected />
            </div>
          </CardBody>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">Security</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <Button variant="flat" color="primary">
              Change Password
            </Button>
            <Button variant="flat" color="warning">
              Enable Two-Factor Authentication
            </Button>
          </CardBody>
        </Card>

        {/* Preferences */}
        <Card>
          <CardHeader className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">Preferences</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">Dark Mode</p>
                <p className="text-sm text-default-500">Use dark theme</p>
              </div>
              <Switch />
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">Language</p>
                <p className="text-sm text-default-500">English (US)</p>
              </div>
              <Button variant="flat" size="sm">
                Change
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
