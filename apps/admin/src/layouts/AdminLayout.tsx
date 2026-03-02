/**
 * Admin Layout
 * Main dashboard layout with sidebar navigation and role-based menu items
 */

import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  Package,
  FileText,
  Users,
  CreditCard,
  LogOut,
  Menu,
  X,
  Home,
  Globe,
  Settings,
  Bell,
  Search
} from 'lucide-react';
import { Button, Input, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Avatar, Badge } from '@heroui/react';
import { useAdmin } from '../contexts/AdminContext';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  permission: keyof import('../types/admin').RolePermissions;
}

const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <Home size={20} />,
    path: '/admin',
    permission: 'canViewAnalytics'
  },
  {
    id: 'shipments',
    label: 'Shipments',
    icon: <Package size={20} />,
    path: '/admin/shipments',
    permission: 'canViewAllShipments'
  },
  {
    id: 'quotes',
    label: 'Quotes',
    icon: <FileText size={20} />,
    path: '/admin/quotes',
    permission: 'canViewAllQuotes'
  },
  {
    id: 'users',
    label: 'Users',
    icon: <Users size={20} />,
    path: '/admin/users',
    permission: 'canManageUsers'
  },
  {
    id: 'payments',
    label: 'Payments',
    icon: <CreditCard size={20} />,
    path: '/admin/payments',
    permission: 'canViewPayments'
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: <BarChart3 size={20} />,
    path: '/admin/analytics',
    permission: 'canViewAnalytics'
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings size={20} />,
    path: '/admin/settings',
    permission: 'canManageUsers'
  }
];

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout, hasPermission, selectedCountries, setSelectedCountries } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationCount] = useState(3);

  const visibleNavItems = NAVIGATION_ITEMS.filter(item =>
    hasPermission(item.permission)
  );

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* ========== SIDEBAR ========== */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.3 }}
            className="w-64 bg-white dark:bg-gray-800 shadow-lg fixed left-0 top-0 h-screen overflow-y-auto z-40"
          >
            {/* Logo */}
            <div className="p-6 border-b dark:border-gray-700">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => navigate('/admin')}
              >
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="text-white" size={24} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">Globex</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Admin</p>
                </div>
              </motion.div>
            </div>

            {/* User Info */}
            {currentUser && (
              <div className="p-4 border-b dark:border-gray-700 mx-4 my-2 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={currentUser.avatar}
                    size="sm"
                    className="w-10 h-10"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {currentUser.role}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <nav className="p-4">
              {visibleNavItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <button
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all duration-200 ${
                      isActive(item.path)
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className={isActive(item.path) ? 'text-blue-600 dark:text-blue-400' : ''}>
                      {item.icon}
                    </span>
                    <span className="flex-1 text-left">{item.label}</span>
                    {isActive(item.path) && (
                      <motion.div
                        layoutId="activeTab"
                        className="w-1 h-6 bg-blue-600 rounded-r-full"
                      />
                    )}
                  </button>
                </motion.div>
              ))}
            </nav>

            {/* Logout */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t dark:border-gray-700 bg-white dark:bg-gray-800">
              <Button
                fullWidth
                color="danger"
                startContent={<LogOut size={18} />}
                onClick={handleLogout}
                className="text-white"
              >
                Logout
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ========== MAIN CONTENT ========== */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* TOP BAR */}
        <motion.header
          initial={{ y: -80 }}
          animate={{ y: 0 }}
          className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm sticky top-0 z-30"
        >
          <div className="flex items-center justify-between h-16 px-6 gap-4">
            {/* Left Side */}
            <div className="flex items-center gap-4">
              <Button
                isIconOnly
                variant="light"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-gray-700 dark:text-gray-300"
              >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </Button>

              {/* Search */}
              <Input
                placeholder="Search shipments, quotes..."
                startContent={<Search size={18} className="text-gray-400" />}
                size="sm"
                className="w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              {/* Country Filter (for DISPATCHER) */}
              {currentUser?.role === 'DISPATCHER' && currentUser.country && (
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  <Globe size={18} className="text-gray-600 dark:text-gray-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {currentUser.country}
                  </span>
                </div>
              )}

              {/* Notifications */}
              <motion.div whileHover={{ scale: 1.1 }}>
                <Button
                  isIconOnly
                  variant="light"
                  className="relative text-gray-700 dark:text-gray-300"
                >
                  <Bell size={20} />
                  {notificationCount > 0 && (
                    <Badge
                      content={notificationCount}
                      color="danger"
                      size="sm"
                      className="absolute -top-1 -right-1"
                    >
                      <span />
                    </Badge>
                  )}
                </Button>
              </motion.div>

              {/* User Menu */}
              {currentUser && (
                <Dropdown>
                  <DropdownTrigger>
                    <Button
                      isIconOnly
                      className="rounded-full"
                      size="sm"
                      variant="bordered"
                    >
                      <Avatar
                        src={currentUser.avatar}
                        size="sm"
                        className="w-8 h-8"
                      />
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu>
                    <DropdownItem key="profile" isDisabled>
                      <div className="flex flex-col">
                        <span className="font-semibold">{currentUser.name}</span>
                        <span className="text-xs text-gray-600">{currentUser.email}</span>
                      </div>
                    </DropdownItem>
                    <DropdownItem key="settings" startContent={<Settings size={16} />}>
                      Settings
                    </DropdownItem>
                    <DropdownItem
                      key="logout"
                      startContent={<LogOut size={16} />}
                      color="danger"
                      onClick={handleLogout}
                    >
                      Logout
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              )}
            </div>
          </div>
        </motion.header>

        {/* PAGE CONTENT */}
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 overflow-y-auto p-6"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
};

export default AdminLayout;
