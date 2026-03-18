/**
 * Admin Users Management Page
 * Complete user management with CRUD operations and role management
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Card, Button, Table, TableHeader, TableColumn, TableBody, TableRow,
  TableCell, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter,
  Input, Select, SelectItem, Chip, Avatar, useDisclosure, Pagination,
  Badge, Skeleton, Divider, User as HeroUIUser,
  Dropdown, DropdownTrigger, DropdownMenu, DropdownItem
} from '@heroui/react';
import {
  Search, Plus, Edit, Trash2, Shield, Eye, EyeOff,
  Mail, Phone, MapPin, Calendar, AlertCircle, RefreshCw, Download,
  UserCheck, UserX, Key, Filter, MoreHorizontal
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
import { userService } from '../services/userService';
import { AdminUser, UserRole, UserStatus } from '../types/admin';
import { PaginatedResponse } from '../services/api';

const getRoleColor = (role: string): 'primary' | 'success' | 'warning' | 'secondary' => {
  const colors: Record<string, 'primary' | 'success' | 'warning' | 'secondary'> = {
    ADMIN: 'primary',
    DISPATCHER: 'success',
    SUPPORT: 'warning',
    CUSTOMER: 'secondary',
  };
  return colors[role] || 'default';
};

const getStatusColor = (status: string): 'success' | 'danger' => {
  return status === 'ACTIVE' ? 'success' : 'danger';
};

interface UserModalProps {
  user: AdminUser | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: (user: AdminUser) => void;
}

const UserModal: React.FC<UserModalProps> = ({
  user,
  isOpen,
  onOpenChange,
  onSave,
}) => {
  const [editedUser, setEditedUser] = useState<Partial<AdminUser>>({});

  useEffect(() => {
    if (user) {
      setEditedUser(user);
    }
  }, [user]);

  if (!user) return null;

  const handleSave = () => {
    onSave?.(editedUser as AdminUser);
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {user.id ? 'Edit User' : 'User Details'}
              </h2>
            </ModalHeader>
            <ModalBody className="space-y-4">
              {/* Profile Section */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <Avatar
                  src={user.avatar}
                  name={user.name}
                  size="lg"
                  className="w-16 h-16"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    {user.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {user.email}
                  </p>
                </div>
                <Chip color={getRoleColor(user.role)} variant="flat">
                  {user.role}
                </Chip>
              </div>

              {/* Editable Fields */}
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={editedUser.name || ''}
                  onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                  size="sm"
                />

                <Input
                  label="Email"
                  type="email"
                  value={editedUser.email || ''}
                  onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                  size="sm"
                />

                <Input
                  label="Phone"
                  value={editedUser.phone || ''}
                  onChange={(e) => setEditedUser({ ...editedUser, phone: e.target.value })}
                  startContent={<Phone size={16} />}
                  size="sm"
                />

                <Select
                  label="Country"
                  selectedKeys={editedUser.country ? [editedUser.country] : []}
                  onChange={(e) => setEditedUser({ ...editedUser, country: e.target.value })}
                  size="sm"
                >
                  {['CA', 'US', 'CN', 'AE', 'UG', 'GB'].map((code) => (
                    <SelectItem key={code} textValue={code}>
                      {code}
                    </SelectItem>
                  ))}
                </Select>

                <Select
                  label="Role"
                  selectedKeys={editedUser.role ? [editedUser.role] : []}
                  onChange={(e) => setEditedUser({ ...editedUser, role: e.target.value as UserRole })}
                  size="sm"
                  isDisabled={user.role === 'ADMIN'} // Prevent changing admin role
                >
                  {['ADMIN', 'DISPATCHER', 'SUPPORT', 'CUSTOMER'].map((role) => (
                    <SelectItem key={role} textValue={role}>
                      {role}
                    </SelectItem>
                  ))}

                </Select>

                <Select
                  label="Status"
                  selectedKeys={editedUser.status ? [editedUser.status] : []}
                  onChange={(e) => setEditedUser({ ...editedUser, status: e.target.value as UserStatus })}
                  size="sm"
                >
                  {['ACTIVE', 'INACTIVE'].map((status) => (
                    <SelectItem key={status} textValue={status}>
                      {status}
                    </SelectItem>
                  ))}
                </Select>
              </div>

              {/* Additional Info */}
              <Divider />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Joined Date</p>
                  <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {user.joinDate?.toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Total Shipments</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {user.shipmentCount || 0}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Total Value</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    ${user.totalValue?.toFixed(2) || '0.00'} CAD
                  </p>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onClick={onClose}>
                Cancel
              </Button>
              <Button
                color="primary"
                onClick={handleSave}
                startContent={<Edit size={18} />}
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

export const UsersPage: React.FC = () => {
  const { hasPermission, currentUser } = useAdmin();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [isLoading, setIsLoading] = useState(true);
  const [usersData, setUsersData] = useState<PaginatedResponse<AdminUser> | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<Set<string>>(new Set());
  const [statusFilter, setStatusFilter] = useState<Set<string>>(new Set(['ACTIVE']));
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const rowsPerPage = 20;

  // Load users from API
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const roleValues = Array.from(roleFilter);
        const statusValues = Array.from(statusFilter);

        const response = await userService.getUsers({
          role: roleValues[0],
          page,
          limit: rowsPerPage,
          search: searchQuery || undefined,
        });

        setUsersData(response);
      } catch (err) {
        console.error('Failed to load users:', err);
        setError(err instanceof Error ? err.message : 'Failed to load users');
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(loadUsers, 300);
    return () => clearTimeout(debounceTimer);
  }, [page, roleFilter, statusFilter, searchQuery]);

  const handleViewDetails = async (user: AdminUser) => {
    try {
      const fullUser = await userService.getUser(user.id);
      setSelectedUser(fullUser);
      onOpen();
    } catch (err) {
      console.error('Failed to load user details:', err);
      alert('Failed to load user details');
    }
  };

  const handleUpdateUser = async (updatedUser: AdminUser) => {
    try {
      await userService.updateUser(updatedUser.id, updatedUser);
      // Refresh the list
      const response = await userService.getUsers({
        page,
        limit: rowsPerPage,
      });
      setUsersData(response);
      alert('User updated successfully!');
    } catch (err) {
      console.error('Failed to update user:', err);
      alert('Failed to update user');
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: UserStatus) => {
    try {
      const newActiveStatus = currentStatus === 'ACTIVE' ? false : true;
      await userService.updateUser(userId, { active: newActiveStatus });
      
      // Refresh the list
      const response = await userService.getUsers({
        page,
        limit: rowsPerPage,
      });
      setUsersData(response);
      alert(`User ${newActiveStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (err) {
      console.error('Failed to toggle user status:', err);
      alert('Failed to update user status');
    }
  };

  const handleExport = async () => {
    try {
      const response = await userService.getUsers({
        page: 1,
        limit: 100,
      });

      const blob = new Blob([JSON.stringify(response.data, null, 2)], {
        type: 'application/json',
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `users-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Export failed');
    }
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <Button
            size="sm"
            color="primary"
            variant="bordered"
            onClick={() => window.location.reload()}
            className="mt-2"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const filteredUsers = usersData?.data || [];
  const totalItems = usersData?.total || 0;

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
              Users
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {isLoading ? 'Loading...' : `${totalItems} users`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              isIconOnly
              variant="bordered"
              startContent={<RefreshCw size={20} />}
              isLoading={isLoading}
              onClick={() => window.location.reload()}
            />
            <Button
              startContent={<Download size={20} />}
              color="primary"
              variant="bordered"
              onClick={handleExport}
            >
              Export
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <Input
          placeholder="Search by name, email..."
          startContent={<Search size={18} />}
          size="sm"
          value={searchQuery}
          onValueChange={setSearchQuery}
          className="sm:flex-1"
        />

        <Select
          placeholder="Role"
          selectedKeys={roleFilter}
          onSelectionChange={(keys) => setRoleFilter(keys as Set<string>)}
          size="sm"
          className="sm:w-40"
        >
          {['ADMIN', 'DISPATCHER', 'SUPPORT', 'CUSTOMER'].map((role) => (
            <SelectItem key={role} textValue={role}>
              {role}
            </SelectItem>
          ))}
        </Select>

        <Select
          placeholder="Status"
          selectedKeys={statusFilter}
          onSelectionChange={(keys) => setStatusFilter(keys as Set<string>)}
          size="sm"
          className="sm:w-40"
        >
          {['ACTIVE', 'INACTIVE'].map((status) => (
            <SelectItem key={status} textValue={status}>
              {status}
            </SelectItem>
          ))}
        </Select>

        {(roleFilter.size > 0 || statusFilter.size > 0) && (
          <Button
            isIconOnly
            variant="light"
            size="sm"
            onClick={() => {
              setRoleFilter(new Set());
              setStatusFilter(new Set());
            }}
          >
            <Filter size={18} />
          </Button>
        )}
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <Card className="p-4 bg-primary/10 border border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-primary-600 dark:text-primary-400">Total Users</p>
              <p className="text-2xl font-bold text-primary-700 dark:text-primary-300">
                {totalItems}
              </p>
            </div>
            <Shield className="w-8 h-8 text-primary-500" />
          </div>
        </Card>

        <Card className="p-4 bg-success/10 border border-success/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-success-600 dark:text-success-400">Active</p>
              <p className="text-2xl font-bold text-success-700 dark:text-success-300">
                {filteredUsers.filter(u => u.status === 'ACTIVE').length}
              </p>
            </div>
            <UserCheck className="w-8 h-8 text-success-500" />
          </div>
        </Card>

        <Card className="p-4 bg-danger/10 border border-danger/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-danger-600 dark:text-danger-400">Inactive</p>
              <p className="text-2xl font-bold text-danger-700 dark:text-danger-300">
                {filteredUsers.filter(u => u.status === 'INACTIVE').length}
              </p>
            </div>
            <UserX className="w-8 h-8 text-danger-500" />
          </div>
        </Card>

        <Card className="p-4 bg-warning/10 border border-warning/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-warning-600 dark:text-warning-400">Dispatchers</p>
              <p className="text-2xl font-bold text-warning-700 dark:text-warning-300">
                {filteredUsers.filter(u => u.role === 'DISPATCHER').length}
              </p>
            </div>
            <Key className="w-8 h-8 text-warning-500" />
          </div>
        </Card>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="p-0 bg-white dark:bg-gray-800 overflow-hidden">
          <Table aria-label="Users table">
            <TableHeader>
              <TableColumn>USER</TableColumn>
              <TableColumn>CONTACT</TableColumn>
              <TableColumn>COUNTRY</TableColumn>
              <TableColumn>ROLE</TableColumn>
              <TableColumn>STATUS</TableColumn>
              <TableColumn>SHIPMENTS</TableColumn>
              <TableColumn>JOINED</TableColumn>
              <TableColumn className="w-12">ACTIONS</TableColumn>
            </TableHeader>
            <TableBody
              emptyContent={isLoading ? "Loading users..." : "No users found"}
              isLoading={isLoading}
            >
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <HeroUIUser
                      avatarProps={{
                        src: user.avatar,
                        name: user.name,
                      }}
                      name={user.name}
                    />
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        <Mail size={14} />
                        {user.email}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        <Phone size={14} />
                        {user.phone}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {user.country || 'N/A'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={getRoleColor(user.role)}
                      variant="flat"
                      size="sm"
                    >
                      {user.role}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={getStatusColor(user.status)}
                      variant="flat"
                      size="sm"
                    >
                      {user.status}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {user.shipmentCount || 0}
                      </p>
                      <p className="text-xs text-gray-500">
                        ${user.totalValue?.toFixed(0) || '0'} CAD
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {user.joinDate?.toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Dropdown>
                      <DropdownTrigger>
                        <Button isIconOnly size="sm" variant="light">
                          <MoreHorizontal size={16} />
                        </Button>
                      </DropdownTrigger>
                      <DropdownMenu>
                        <DropdownItem
                          key="view"
                          startContent={<Eye size={16} />}
                          onClick={() => handleViewDetails(user)}
                        >
                          View Details
                        </DropdownItem>
                        <DropdownItem
                          key="edit"
                          startContent={<Edit size={16} />}
                          onClick={() => handleViewDetails(user)}
                        >
                          Edit
                        </DropdownItem>
                        <DropdownItem
                          key="toggle-status"
                          startContent={
                            user.status === 'ACTIVE' ? 
                              <EyeOff size={16} className="text-danger" /> : 
                              <Eye size={16} className="text-success" />
                          }
                          className={user.status === 'ACTIVE' ? 'text-danger' : 'text-success'}
                          onClick={() => handleToggleStatus(user.id, user.status)}
                        >
                          {user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </DropdownItem>
                      </DropdownMenu>
                    </Dropdown>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </motion.div>

      {/* Pagination */}
      <div className="flex justify-center">
        <Pagination
          total={Math.ceil(totalItems / rowsPerPage)}
          page={page}
          onChange={setPage}
        />
      </div>

      {/* Detail Modal */}
      <UserModal
        user={selectedUser}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        onSave={handleUpdateUser}
      />
    </div>
  );
};

export default UsersPage;
