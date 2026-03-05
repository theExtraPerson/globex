import React, { useState } from 'react';
import { Card, CardBody, CardHeader, Switch, Input, Button, Divider, Alert, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure, Select, SelectItem } from '@heroui/react';
import { User, Bell, Shield, Globe, Eye, EyeOff, CheckCircle, AlertCircle, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { SavedAddresses } from '../components/dashboard/saved-addresses';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { isOpen: isPasswordOpen, onOpen: onPasswordOpen, onOpenChange: onPasswordOpenChange } = useDisclosure();
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    company: user?.company || '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    weeklyReports: true,
    shipmentUpdates: true,
    deliveryReminders: true,
  });

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      // API call would go here
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    setIsLoading(true);
    try {
      // API call would go here
      await new Promise(resolve => setTimeout(resolve, 1000));
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccessMessage('Password changed successfully!');
      onPasswordOpenChange();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error changing password:', error);
    } finally {
      setIsLoading(false);
    }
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
      transition: { duration: 0.4 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300"
    >
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <motion.div variants={itemVariants} className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
            Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your account preferences and settings
          </p>
        </motion.div>

        {/* Success Message */}
        {successMessage && (
          <motion.div variants={itemVariants}>
            <Alert
              icon={<CheckCircle className="w-5 h-5" />}
              title="Success"
              color="success"
              className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
            >
              {successMessage}
            </Alert>
          </motion.div>
        )}

        {/* Profile Settings */}
        <motion.div variants={itemVariants}>
          <Card className="border border-gray-200 dark:border-slate-700 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 px-6 py-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Profile Settings</h2>
            </CardHeader>
            <Divider />
            <CardBody className="space-y-4 p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  classNameInputWrapper="dark:bg-slate-700"
                />
                <Input
                  label="Email"
                  placeholder="Enter your email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  disabled
                  classNameInputWrapper="dark:bg-slate-700"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={(e) => handleFormChange('phone', e.target.value)}
                  classNameInputWrapper="dark:bg-slate-700"
                />
                <Input
                  label="Company"
                  placeholder="Enter your company"
                  value={formData.company}
                  onChange={(e) => handleFormChange('company', e.target.value)}
                  classNameInputWrapper="dark:bg-slate-700"
                />
              </div>
              <Button
                color="primary"
                size="lg"
                onClick={handleSaveProfile}
                isLoading={isLoading}
                className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold"
              >
                Save Changes
              </Button>
            </CardBody>
          </Card>
        </motion.div>

        {/* Saved Addresses Section */}
        <motion.div variants={itemVariants}>
          <Card className="border border-gray-200 dark:border-slate-700 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 px-6 py-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Saved Addresses</h2>
            </CardHeader>
            <Divider />
            <CardBody className="p-6">
              <SavedAddresses />
            </CardBody>
          </Card>
        </motion.div>

        {/* Notification Settings */}
        <motion.div variants={itemVariants}>
          <Card className="border border-gray-200 dark:border-slate-700 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 px-6 py-4">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <Bell className="w-5 h-5 text-orange-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Preferences</h2>
            </CardHeader>
            <Divider />
            <CardBody className="space-y-4 p-6">
              {[
                { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates via email' },
                { key: 'smsNotifications', label: 'SMS Notifications', desc: 'Receive updates via SMS' },
                { key: 'pushNotifications', label: 'Push Notifications', desc: 'Receive browser notifications' },
                { key: 'weeklyReports', label: 'Weekly Reports', desc: 'Get weekly shipping summaries' },
                { key: 'shipmentUpdates', label: 'Shipment Updates', desc: 'Real-time shipment status changes' },
                { key: 'deliveryReminders', label: 'Delivery Reminders', desc: 'Get notified before delivery' },
              ].map((item) => (
                <div key={item.key} className="flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-700/50 p-3 rounded-lg transition-colors">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{item.label}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
                  </div>
                  <Switch
                    checked={(preferences as any)[item.key]}
                    onChange={(e) => setPreferences(prev => ({ ...prev, [item.key]: e.target.checked }))}
                  />
                </div>
              ))}
            </CardBody>
          </Card>
        </motion.div>

        {/* Security Settings */}
        <motion.div variants={itemVariants}>
          <Card className="border border-gray-200 dark:border-slate-700 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 px-6 py-4">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <Shield className="w-5 h-5 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Security</h2>
            </CardHeader>
            <Divider />
            <CardBody className="space-y-4 p-6">
              <div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">Manage your account security and password</p>
              </div>
              <Button
                variant="bordered"
                color="default"
                size="lg"
                onClick={onPasswordOpen}
                className="border-blue-300 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 font-semibold"
              >
                <Shield className="w-4 h-4" />
                Change Password
              </Button>
            </CardBody>
          </Card>
        </motion.div>
      </div>

      {/* Change Password Modal */}
      <Modal isOpen={isPasswordOpen} onOpenChange={onPasswordOpenChange} backdrop="blur">
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">Change Password</ModalHeader>
          <ModalBody>
            <Input
              label="Current Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter current password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
              endContent={
                <button onClick={() => setShowPassword(!showPassword)} className="focus:outline-none">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
            <Input
              label="New Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
            />
            <Input
              label="Confirm Password"
              type={showPassword ? "text" : "password"}
              placeholder="Confirm new password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
              endContent={
                <button onClick={() => setShowPassword(!showPassword)} className="focus:outline-none">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
          </ModalBody>
          <ModalFooter>
            <Button color="default" variant="light" onPress={() => onPasswordOpenChange()} disabled={isLoading}>
              Cancel
            </Button>
            <Button
              color="primary"
              onClick={handleSavePassword}
              isLoading={isLoading}
              className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white"
            >
              Change Password
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </motion.div>
  );
};

