/**
 * Admin Settings Page
 * System configuration and preferences
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Card, Button, Input, Select, SelectItem, Switch,
  Divider, Chip, Modal, ModalContent, ModalHeader,
  ModalBody, ModalFooter, useDisclosure, Textarea
} from '@heroui/react';
import {
  Settings, Bell, Lock, Palette, Database,
  Mail, Clock, Eye, EyeOff, AlertCircle,
  CheckCircle, Trash2, Save, Plus
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';

// ========== NOTIFICATION SETTINGS MODAL ==========

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onOpenChange
}) => {
  const [settings, setSettings] = useState({
    shipmentUpdates: true,
    quoteApprovals: true,
    paymentNotifications: true,
    userRegistration: true,
    systemAlerts: true,
    dailyDigest: false,
    weeklyReport: true,
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false
  });

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="lg"
      backdrop="blur"
    >
      <ModalContent className="bg-white dark:bg-gray-800">
        {(onClose) => (
          <>
            <ModalHeader>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Notification Settings
              </h2>
            </ModalHeader>

            <ModalBody className="space-y-4">
              {/* Event Notifications */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Bell size={18} />
                  Event Notifications
                </h3>
                <div className="space-y-2">
                  {[
                    { key: 'shipmentUpdates', label: 'Shipment Updates' },
                    { key: 'quoteApprovals', label: 'Quote Approvals' },
                    { key: 'paymentNotifications', label: 'Payment Notifications' },
                    { key: 'userRegistration', label: 'User Registration' },
                    { key: 'systemAlerts', label: 'System Alerts' }
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between p-2">
                      <label className="text-sm text-gray-700 dark:text-gray-300">
                        {label}
                      </label>
                      <Switch
                        defaultSelected={settings[key as keyof typeof settings] as boolean}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            [key]: e.target.checked
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Divider className="dark:bg-gray-700" />

              {/* Digest Settings */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Digest Preferences
                </h3>
                <div className="space-y-2">
                  {[
                    { key: 'dailyDigest', label: 'Daily Digest at 9:00 AM' },
                    { key: 'weeklyReport', label: 'Weekly Report on Monday' }
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between p-2">
                      <label className="text-sm text-gray-700 dark:text-gray-300">
                        {label}
                      </label>
                      <Switch
                        defaultSelected={settings[key as keyof typeof settings] as boolean}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            [key]: e.target.checked
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Divider className="dark:bg-gray-700" />

              {/* Channels */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Notification Channels
                </h3>
                <div className="space-y-2">
                  {[
                    { key: 'emailNotifications', label: 'Email Notifications' },
                    { key: 'pushNotifications', label: 'Push Notifications' },
                    { key: 'smsNotifications', label: 'SMS Notifications' }
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between p-2">
                      <label className="text-sm text-gray-700 dark:text-gray-300">
                        {label}
                      </label>
                      <Switch
                        defaultSelected={settings[key as keyof typeof settings] as boolean}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            [key]: e.target.checked
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </ModalBody>

            <ModalFooter>
              <Button
                variant="light"
                onPress={onClose}
              >
                Cancel
              </Button>
              <Button
                color="primary"
                startContent={<Save size={18} />}
                onPress={onClose}
              >
                Save Settings
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

// ========== SETTINGS PAGE ==========

export const SettingsPage: React.FC = () => {
  const { currentUser } = useAdmin();
  const notifModal = useDisclosure();
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [settings, setSettings] = useState({
    theme: 'dark',
    timeFormat: '24h',
    currencyDisplay: 'symbol',
    dataRetention: '90',
    maintenanceWindow: 'sunday-8-10am'
  });

  const [apiKeys, setApiKeys] = useState([
    {
      id: 'key_1',
      name: 'Production API Key',
      key: 'sk_live_51234567890abcdef',
      created: '2024-01-01',
      lastUsed: '2024-01-15',
      status: 'ACTIVE'
    },
    {
      id: 'key_2',
      name: 'Development API Key',
      key: 'sk_test_1234567890abcdef',
      created: '2024-01-01',
      lastUsed: '2024-01-10',
      status: 'ACTIVE'
    }
  ]);

  const [showApiKey, setShowApiKey] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-2"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Settings size={32} />
            Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Configure system preferences and security
          </p>
        </div>
      </motion.div>

      {/* Account Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="p-6 bg-white dark:bg-gray-800">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Account Settings
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Manage your admin account details
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Email Address"
                type="email"
                value={currentUser?.email || ''}
                isReadOnly
                startContent={<Mail size={18} />}
              />
              <Input
                label="Full Name"
                value={currentUser?.name || ''}
                isReadOnly
              />
            </div>

            <Select
              label="Role"
              selectedKeys={[currentUser?.role || 'ADMIN']}
              isDisabled
            >
              <SelectItem key="ADMIN" textValue="ADMIN">Administrator</SelectItem>
              <SelectItem key="DISPATCHER" textValue="DISPATCHER">Dispatcher</SelectItem>
              <SelectItem key="SUPPORT" textValue="SUPPORT">Support</SelectItem>
            </Select>

            <Select
              label="Country (if applicable)"
              selectedKeys={[currentUser?.country || '']}
              isDisabled
            >
              <SelectItem key="CA" textValue="CA">Canada</SelectItem>
              <SelectItem key="US" textValue="US">United States</SelectItem>
              <SelectItem key="CN" textValue="CN">China</SelectItem>
              <SelectItem key="AE" textValue="AE">UAE</SelectItem>
            </Select>
          </div>
        </Card>
      </motion.div>

      {/* Security Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="p-6 bg-white dark:bg-gray-800">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Lock size={20} />
              Security
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Manage password and security settings
            </p>
          </div>

          <div className="space-y-4">
            <Input
              label="Current Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your current password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              endContent={
                <button
                  className="focus:outline-none"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              }
            />

            <Input
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <Input
              label="Confirm New Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <div className="space-y-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900 dark:text-blue-300">
                  <p className="font-semibold mb-2">Password Requirements:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>At least 12 characters</li>
                    <li>One uppercase letter</li>
                    <li>One lowercase letter</li>
                    <li>One number</li>
                    <li>One special character</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Two-Factor Authentication
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Add extra security to your account
                </p>
              </div>
              <Chip color="success" variant="flat">
                ENABLED
              </Chip>
            </div>

            <Button
              color="primary"
              startContent={<Save size={18} />}
              className="w-full"
            >
              Update Password
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Display Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="p-6 bg-white dark:bg-gray-800">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Palette size={20} />
              Display Settings
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Customize your viewing preferences
            </p>
          </div>

          <div className="space-y-4">
            <Select
              label="Theme"
              selectedKeys={[settings.theme]}
              onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
            >
              <SelectItem key="light" textValue="light">Light</SelectItem>
              <SelectItem key="dark" textValue="dark">Dark</SelectItem>
              <SelectItem key="auto" textValue="auto">Auto (System)</SelectItem>
            </Select>

            <Select
              label="Time Format"
              selectedKeys={[settings.timeFormat]}
              onChange={(e) => setSettings({ ...settings, timeFormat: e.target.value })}
            >
              <SelectItem key="12h" textValue="12h">12-hour (12:30 PM)</SelectItem>
              <SelectItem key="24h" textValue="24h">24-hour (12:30)</SelectItem>
            </Select>

            <Select
              label="Currency Display"
              selectedKeys={[settings.currencyDisplay]}
              onChange={(e) => setSettings({ ...settings, currencyDisplay: e.target.value })}
            >
              <SelectItem key="symbol" textValue="symbol">Symbol ($1,234.56)</SelectItem>
              <SelectItem key="code" textValue="code">Code (1,234.56 USD)</SelectItem>
              <SelectItem key="name" textValue="name">Name (1,234.56 US Dollar)</SelectItem>
            </Select>

            <Button
              color="primary"
              startContent={<Save size={18} />}
              className="w-full"
            >
              Save Display Settings
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Notification Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-6 bg-white dark:bg-gray-800">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Bell size={20} />
              Notifications
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Manage how you receive notifications
            </p>
          </div>

          <Button
            color="primary"
            variant="bordered"
            startContent={<Bell size={18} />}
            onPress={notifModal.onOpen}
            className="w-full"
          >
            Configure Notification Preferences
          </Button>
        </Card>
      </motion.div>

      {/* API Keys */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="p-6 bg-white dark:bg-gray-800">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Lock size={20} />
                API Keys
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Manage API keys for integrations
              </p>
            </div>
            <Button
              color="primary"
              size="sm"
              startContent={<Plus size={16} />}
            >
              Generate Key
            </Button>
          </div>

          <div className="space-y-3">
            {apiKeys.map((apiKey, idx) => (
              <motion.div
                key={apiKey.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + idx * 0.05 }}
                className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {apiKey.name}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Created {new Date(apiKey.created).toLocaleDateString()}
                    </p>
                  </div>
                  <Chip
                    size="sm"
                    color="success"
                    variant="flat"
                  >
                    {apiKey.status}
                  </Chip>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <input
                    type={showApiKey === apiKey.id ? 'text' : 'password'}
                    value={apiKey.key}
                    readOnly
                    className="flex-1 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded font-mono text-gray-600 dark:text-gray-400"
                  />
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    onPress={() =>
                      setShowApiKey(showApiKey === apiKey.id ? null : apiKey.id)
                    }
                  >
                    {showApiKey === apiKey.id ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>Last used {new Date(apiKey.lastUsed).toLocaleDateString()}</span>
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    color="danger"
                    startContent={<Trash2 size={14} />}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* System Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="p-6 bg-white dark:bg-gray-800">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
              <Database size={20} />
              System Settings
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Advanced configuration options
            </p>
          </div>

          <div className="space-y-4">
            <Select
              label="Data Retention Period"
              selectedKeys={[settings.dataRetention]}
              onChange={(e) => setSettings({ ...settings, dataRetention: e.target.value })}
            >
              <SelectItem key="30" textValue="30">30 days</SelectItem>
              <SelectItem key="60" textValue="60">60 days</SelectItem>
              <SelectItem key="90" textValue="90">90 days</SelectItem>
              <SelectItem key="180" textValue="180">180 days</SelectItem>
              <SelectItem key="365" textValue="365">1 year</SelectItem>
            </Select>

            <Select
              label="Maintenance Window"
              selectedKeys={[settings.maintenanceWindow]}
              onChange={(e) =>
                setSettings({ ...settings, maintenanceWindow: e.target.value })
              }
            >
              <SelectItem key="sunday-8-10am" textValue="sunday-8-10am">
                Sunday 8:00-10:00 AM
              </SelectItem>
              <SelectItem key="sunday-2-4pm" textValue="sunday-2-4pm">
                Sunday 2:00-4:00 PM
              </SelectItem>
              <SelectItem key="monday-12-2am" textValue="monday-12-2am">
                Monday 12:00-2:00 AM
              </SelectItem>
            </Select>

            <Button
              color="primary"
              startContent={<Save size={18} />}
              className="w-full"
            >
              Save System Settings
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Notification Settings Modal */}
      <NotificationSettingsModal
        isOpen={notifModal.isOpen}
        onOpenChange={notifModal.onOpenChange}
      />
    </div>
  );
};

export default SettingsPage;
