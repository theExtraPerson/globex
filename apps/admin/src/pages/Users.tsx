/**
 * Admin Users Management Page
 * Manage customers, dispatchers, and support staff
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Card, Button, Table, TableHeader, TableColumn, TableBody, TableRow,
  TableCell, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter,
  Input, Select, SelectItem, Avatar, Chip, Badge, useDisclosure
} from '@heroui/react';
import {
  Search, Plus, Edit, Trash2, Shield, Eye, EyeOff,
  Mail, Phone, MapPin, Calendar, AlertCircle
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';

// Mock users data

const MOCK_USERS = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@example.com',
    role: 'CUSTOMER',
    country: 'CA',
    phone: '+1 (555) 123-4567',
    status: 'ACTIVE',
    avatar: 'https://i.pravatar.cc/150?u=john',
    joinDate: '2023-01-15',
    shipmentCount: 45,
    totalValue: 12500
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    role: 'CUSTOMER',
    country: 'US',
    phone: '+1 (555) 234-5678',
    status: 'ACTIVE',
    avatar: 'https://i.pravatar.cc/150?u=sarah',
    joinDate: '2023-03-22',
    shipmentCount: 32,
    totalValue: 8900
  },
  {
    id: '3',
    name: 'Michael Chen',
    email: 'michael.chen@example.com',
    role: 'DISPATCHER',
    country: 'CN',
    phone: '+86 10 1234 5678',
    status: 'ACTIVE',
    avatar: 'https://i.pravatar.cc/150?u=michael',
    joinDate: '2023-02-10',
    shipmentCount: 156,
    totalValue: 0
  },
  {
    id: '4',
    name: 'Emma Wilson',
    email: 'emma.wilson@example.com',
    role: 'SUPPORT',
    country: 'CA',
    phone: '+1 (555) 345-6789',
    status: 'ACTIVE',
    avatar: 'https://i.pravatar.cc/150?u=emma',
    joinDate: '2023-04-05',
    shipmentCount: 0,
    totalValue: 0
  },
  {
    id: '5',
    name: 'Ahmed Al-Mansouri',
    email: 'ahmed.mansouri@example.com',
    role: 'CUSTOMER',
    country: 'AE',
    phone: '+971 4 123 4567',
    status: 'INACTIVE',
    avatar: 'https://i.pravatar.cc/150?u=ahmed',
    joinDate: '2022-11-30',
    shipmentCount: 12,
    totalValue: 3200
  },
  {
    id: '6',
    name: 'Lisa Rodriguez',
    email: 'lisa.rodriguez@example.com',
    role: 'CUSTOMER',
    country: 'US',
    phone: '+1 (555) 456-7890',
    status: 'ACTIVE',
    avatar: 'https://i.pravatar.cc/150?u=lisa',
    joinDate: '2023-05-12',
    shipmentCount: 28,
    totalValue: 7600
  }
];

// ========== USER DETAIL MODAL ==========

interface UserDetailModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: typeof MOCK_USERS[0] | null;
}

const UserDetailModal: React.FC<UserDetailModalProps> = ({
  isOpen,
  onOpenChange,
  user
}) => {
  const [formData, setFormData] = useState(user || MOCK_USERS[0]);

  if (!user) return null;

  const getRoleColor = (role: string) => {
    const colors: Record<string, 'success' | 'warning' | 'primary' | 'secondary'> = {
      CUSTOMER: 'success',
      DISPATCHER: 'primary',
      CARRIER: 'warning',
      SUPPORT: 'secondary'
    };
    return colors[role] || 'default';
  };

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
            <ModalHeader className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <Avatar
                  src={user.avatar}
                  size="lg"
                  name={user.name}
                  className="w-12 h-12"
                />
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {user.name}
                  </h2>
                  <Chip
                    size="sm"
                    color={getRoleColor(user.role)}
                    variant="flat"
                  >
                    {user.role}
                  </Chip>
                </div>
              </div>
            </ModalHeader>

            <ModalBody className="space-y-4">
              {/* Contact Information */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Contact Information
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <Mail size={18} className="text-blue-600 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Email</p>
                      <p className="text-gray-900 dark:text-white">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <Phone size={18} className="text-green-600 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Phone</p>
                      <p className="text-gray-900 dark:text-white">{user.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <MapPin size={18} className="text-orange-600 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Country</p>
                      <p className="text-gray-900 dark:text-white">{user.country}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Information */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Account Information
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Joined Date
                    </p>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {new Date(user.joinDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Status
                    </p>
                    <Chip
                      size="sm"
                      color={user.status === 'ACTIVE' ? 'success' : 'danger'}
                      variant="flat"
                    >
                      {user.status}
                    </Chip>
                  </div>
                </div>
              </div>

              {/* Activity Information */}
              {['CUSTOMER', 'DISPATCHER'].includes(user.role) && (
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Activity
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200/50 dark:border-blue-800/30">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Shipments
                      </p>
                      <p className="text-2xl font-bold text-blue-600">
                        {user.shipmentCount}
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200/50 dark:border-green-800/30">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Total Value
                      </p>
                      <p className="text-2xl font-bold text-green-600">
                        ${user.totalValue.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Edit Fields */}
              <div className="space-y-3 border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Edit Information
                </h3>
                <div className="space-y-3">
                  <Select
                    label="Role"
                    selectedKeys={[formData.role]}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    size="sm"
                  >
                    <SelectItem key="CUSTOMER" textValue="CUSTOMER">Customer</SelectItem>
                    <SelectItem key="DISPATCHER" textValue="DISPATCHER">Dispatcher</SelectItem>
                    <SelectItem key="CARRIER" textValue="CARRIER">Carrier</SelectItem>
                    <SelectItem key="SUPPORT" textValue="SUPPORT">Support</SelectItem>
                  </Select>
                  <Select
                    label="Status"
                    selectedKeys={[formData.status]}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    size="sm"
                  >
                    <SelectItem key="ACTIVE" textValue="ACTIVE">Active</SelectItem>
                    <SelectItem key="INACTIVE" textValue="INACTIVE">Inactive</SelectItem>
                    <SelectItem key="SUSPENDED" textValue="SUSPENDED">Suspended</SelectItem>
                  </Select>
                </div>
              </div>
            </ModalBody>

            <ModalFooter>
              <Button
                color="danger"
                variant="light"
                onPress={onClose}
              >
                Cancel
              </Button>
              <Button
                color="primary"
                onPress={() => {
                  onClose();
                }}
              >
                Save Changes
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

// ========== USERS PAGE ==========

export const UsersPage: React.FC = () => {
  const { currentUser, hasPermission } = useAdmin();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [searchValue, setSearchValue] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedUser, setSelectedUser] = useState<typeof MOCK_USERS[0] | null>(null);
  const [sortDescriptor, setSortDescriptor] = React.useState<any>({
    column: 'joinDate',
    direction: 'descending' as const
  });

  const canManageUsers = hasPermission('canManageUsers');

  const filteredUsers = useMemo(() => {
    let filtered = MOCK_USERS.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchValue.toLowerCase()) ||
        user.email.toLowerCase().includes(searchValue.toLowerCase());

      const matchesRole = !selectedRole || user.role === selectedRole;

      return matchesSearch && matchesRole;
    });

    // Sort
    filtered.sort((a, b) => {
      const key = sortDescriptor.column as keyof typeof MOCK_USERS[0];
      const aVal = a[key];
      const bVal = b[key];

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDescriptor.direction === 'ascending' ? aVal - bVal : bVal - aVal;
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDescriptor.direction === 'ascending'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return 0;
    });

    return filtered;
  }, [searchValue, selectedRole, sortDescriptor]);

  const getRoleColor = (role: string) => {
    const colors: Record<string, 'success' | 'warning' | 'primary' | 'secondary'> = {
      CUSTOMER: 'success',
      DISPATCHER: 'primary',
      CARRIER: 'warning',
      SUPPORT: 'secondary'
    };
    return colors[role] || 'default' as const;
  };

  const getStatusColor = (status: string) => {
    return status === 'ACTIVE' ? 'success' : 'danger';
  };

  const handleEditUser = (user: typeof MOCK_USERS[0]) => {
    setSelectedUser(user);
    onOpen();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-2"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              User Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage customers, dispatchers, and staff
            </p>
          </div>
          {canManageUsers && (
            <Button
              startContent={<Plus size={18} />}
              color="primary"
              onPress={onOpen}
            >
              Add User
            </Button>
          )}
        </div>
      </motion.div>

      {/* Info Banner */}
      {!canManageUsers && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-start gap-3"
        >
          <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900 dark:text-blue-300">
              View-Only Access
            </p>
            <p className="text-xs text-blue-800 dark:text-blue-400">
              Your role doesn't have permission to manage users. Contact administrators to request access.
            </p>
          </div>
        </motion.div>
      )}

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <Input
          placeholder="Search by name or email..."
          startContent={<Search size={18} />}
          value={searchValue}
          onValueChange={setSearchValue}
          size="sm"
          className="sm:flex-1"
        />
        <Select
          placeholder="All Roles"
          selectedKeys={selectedRole ? [selectedRole] : []}
          onChange={(e) => setSelectedRole(e.target.value)}
          size="sm"
          className="sm:w-40"
        >
          <SelectItem key="CUSTOMER" textValue="CUSTOMER">Customer</SelectItem>
          <SelectItem key="DISPATCHER" textValue="DISPATCHER">Dispatcher</SelectItem>
          <SelectItem key="CARRIER" textValue="CARRIER">Carrier</SelectItem>
          <SelectItem key="SUPPORT" textValue="SUPPORT">Support</SelectItem>
        </Select>
      </motion.div>

      {/* Users Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-white dark:bg-gray-800">
          <Table
            aria-label="Users table"
            sortDescriptor={sortDescriptor}
            onSortChange={setSortDescriptor}
            classNames={{
              base: 'dark:bg-gray-800',
              table: 'dark:bg-gray-800',
              thead: '[&>tr]:first:bg-gray-100 dark:[&>tr]:first:bg-gray-700',
              th: 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
            }}
          >
            <TableHeader>
              <TableColumn key="name" allowsSorting>
                Name
              </TableColumn>
              <TableColumn key="email">Email</TableColumn>
              <TableColumn key="role" allowsSorting>
                Role
              </TableColumn>
              <TableColumn key="status" allowsSorting>
                Status
              </TableColumn>
              <TableColumn key="joinDate" allowsSorting>
                Joined
              </TableColumn>
              <TableColumn key="shipmentCount" allowsSorting>
                Activity
              </TableColumn>
              <TableColumn key="actions">Actions</TableColumn>
            </TableHeader>
            <TableBody
              items={filteredUsers}
              emptyContent="No users found"
            >
              {(user) => (
                <TableRow key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar
                        src={user.avatar}
                        size="sm"
                        name={user.name}
                      />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {user.country}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {user.email}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="sm"
                      color={getRoleColor(user.role)}
                      variant="flat"
                    >
                      {user.role}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="sm"
                      color={getStatusColor(user.status)}
                      variant="flat"
                    >
                      {user.status}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(user.joinDate).toLocaleDateString()}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {user.shipmentCount > 0 ? (
                        <>
                          <Badge
                            content={user.shipmentCount}
                            color="primary"
                            size="sm"
                          >
                            <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded flex items-center justify-center">
                              📦
                            </div>
                          </Badge>
                        </>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <motion.div whileHover={{ scale: 1.05 }}>
                      <Button
                        isIconOnly
                        variant="light"
                        size="sm"
                        startContent={<Edit size={16} />}
                        onPress={() => handleEditUser(user)}
                        isDisabled={!canManageUsers}
                      />
                    </motion.div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </motion.div>

      {/* User Detail Modal */}
      <UserDetailModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        user={selectedUser}
      />
    </div>
  );
};

export default UsersPage;
