/**
 * Admin Profile Page
 * User profile management with avatar, password change, and preferences
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Card, Button, Input, Chip, Tab, Tabs,
  Modal, ModalContent, ModalHeader, ModalBody, ModalFooter,
  useDisclosure, Switch, Select, SelectItem, Avatar
} from '@heroui/react';
import {
  User, Mail, Phone, MapPin, Calendar, Shield, Edit2, Save,
  X, Key, Bell, Moon, Sun, Globe, CheckCircle, AlertCircle
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
import { authService } from '../services/authService';

export const ProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUser } = useAdmin();
  const { isOpen: isPasswordOpen, onOpen: onPasswordOpen, onOpenChange: onPasswordOpenChange } = useDisclosure();
  
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    country: currentUser?.country || '',
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSaveProfile = async () => {
    try {
      // In production, this would call an API to update profile
      updateCurrentUser(profileData);
      setSuccessMessage('Profile updated successfully!');
      setIsEditing(false);
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setErrorMessage('Failed to update profile');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setErrorMessage('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long');
      return;
    }

    try {
      await authService.changePassword(passwordData.currentPassword, passwordData.newPassword);
      setSuccessMessage('Password changed successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onPasswordOpenChange();
            
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setErrorMessage('Failed to change password');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, 'primary' | 'success' | 'warning' | 'secondary'> = {
      ADMIN: 'primary',
      DISPATCHER: 'success',
      SUPPORT: 'warning',
      CUSTOMER: 'secondary',
    };
    return colors[role] || 'default';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          My Profile
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your account settings and preferences
        </p>
      </motion.div>

      {/* Success/Error Messages */}
      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
        >
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
            <CheckCircle size={20} />
            <p>{successMessage}</p>
          </div>
        </motion.div>
      )}

      {errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
        >
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertCircle size={20} />
            <p>{errorMessage}</p>
          </div>
        </motion.div>
      )}

      {/* Profile Overview Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="p-6 bg-gradient-to-r from-primary/10 to-blue-500/10 border border-primary/20">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Avatar
              src={currentUser?.avatar}
              name={currentUser?.name}
              size="lg"
              className="w-24 h-24 ring-4 ring-white dark:ring-gray-800 shadow-lg"
            />
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {currentUser?.name}
              </h2>
              <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-3">
                <Chip
                  color={getRoleBadgeColor(currentUser?.role || 'CUSTOMER')}
                  variant="flat"
                  startContent={<Shield size={14} />}
                >
                  {currentUser?.role}
                </Chip>
                {currentUser?.country && (
                  <Chip variant="bordered" startContent={<Globe size={14} />}>
                    {currentUser.country}
                  </Chip>
                )}
              </div>
              <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <Mail size={14} />
                  {currentUser?.email}
                </span>
                {currentUser?.phone && (
                  <span className="flex items-center gap-1">
                    <Phone size={14} />
                    {currentUser.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Tabs for Different Sections */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Tabs aria-label="Profile sections">
          {/* Personal Information Tab */}
          <Tab key="personal" title="Personal Information">
            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Personal Details
                </h3>
                {!isEditing ? (
                  <Button
                    size="sm"
                    color="primary"
                    variant="bordered"
                    startContent={<Edit2 size={16} />}
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="light"
                      startContent={<X size={16} />}
                      onClick={() => {
                        setIsEditing(false);
                        setProfileData({
                          name: currentUser?.name || '',
                          email: currentUser?.email || '',
                          phone: currentUser?.phone || '',
                          country: currentUser?.country || '',
                        });
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      color="primary"
                      startContent={<Save size={16} />}
                      onClick={handleSaveProfile}
                    >
                      Save Changes
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  isDisabled={!isEditing}
                  startContent={<User size={18} />}
                />

                <Input
                  label="Email Address"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  isDisabled={!isEditing}
                  startContent={<Mail size={18} />}
                />

                <Input
                  label="Phone Number"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  isDisabled={!isEditing}
                  startContent={<Phone size={18} />}
                />

                <Input
                  label="Country"
                  value={profileData.country}
                  onChange={(e) => setProfileData({ ...profileData, country: e.target.value })}
                  isDisabled={!isEditing}
                  startContent={<MapPin size={18} />}
                />

                <Input
                  label="Member Since"
                  value={currentUser?.joinDate?.toLocaleDateString() || 'N/A'}
                  isDisabled
                  startContent={<Calendar size={18} />}
                />
              </div>
            </Card>
          </Tab>

          {/* Security Tab */}
          <Tab key="security" title="Security">
            <Card className="p-6">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Password & Security
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Manage your password and security settings
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white mb-1">
                        Password
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Last changed: 30 days ago
                      </p>
                    </div>
                    <Button
                      color="primary"
                      variant="bordered"
                      startContent={<Key size={16} />}
                      onClick={onPasswordOpen}
                    >
                      Change Password
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white mb-1">
                        Two-Factor Authentication
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Add an extra layer of security
                      </p>
                    </div>
                    <Switch defaultSelected color="success">
                      2FA
                    </Switch>
                  </div>
                </div>
              </div>
            </Card>
          </Tab>

          {/* Preferences Tab */}
          <Tab key="preferences" title="Preferences">
            <Card className="p-6">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  App Preferences
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Customize your admin experience
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <Moon size={20} className="text-gray-600 dark:text-gray-400" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          Dark Mode
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Toggle dark theme
                        </p>
                      </div>
                    </div>
                    <Switch defaultSelected color="default" />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <Bell size={20} className="text-gray-600 dark:text-gray-400" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          Email Notifications
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Receive email updates
                        </p>
                      </div>
                    </div>
                    <Switch defaultSelected color="default" />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <Globe size={20} className="text-gray-600 dark:text-gray-400" />
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          Language
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Select your preferred language
                        </p>
                      </div>
                    </div>
                    <Select defaultSelectedKeys={['en']} size="sm" className="w-40">
                      <SelectItem key="en">English</SelectItem>
                      <SelectItem key="fr">French</SelectItem>
                      <SelectItem key="es">Spanish</SelectItem>
                    </Select>
                  </div>
                </div>
              </div>
            </Card>
          </Tab>
        </Tabs>
      </motion.div>

      {/* Change Password Modal */}
      <Modal isOpen={isPasswordOpen} onOpenChange={onPasswordOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Change Password
              </ModalHeader>
              <ModalBody className="space-y-4">
                <Input
                  label="Current Password"
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  startContent={<Key size={18} />}
                />
                <Input
                  label="New Password"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  startContent={<Key size={18} />}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  startContent={<Key size={18} />}
                />
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  color="primary"
                  onClick={handleChangePassword}
                  startContent={<Save size={16} />}
                >
                  Change Password
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default ProfilePage;
