import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * Admin Users Management Page
 * Manage customers, dispatchers, and support staff
 */
import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Input, Select, SelectItem, Avatar, Chip, Badge, useDisclosure } from '@heroui/react';
import { Search, Plus, Edit, Mail, Phone, MapPin, AlertCircle } from 'lucide-react';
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
const UserDetailModal = ({ isOpen, onOpenChange, user }) => {
    const [formData, setFormData] = useState(user || MOCK_USERS[0]);
    if (!user)
        return null;
    const getRoleColor = (role) => {
        const colors = {
            CUSTOMER: 'success',
            DISPATCHER: 'primary',
            CARRIER: 'warning',
            SUPPORT: 'secondary'
        };
        return colors[role] || 'default';
    };
    return (_jsx(Modal, { isOpen: isOpen, onOpenChange: onOpenChange, size: "lg", backdrop: "blur", children: _jsx(ModalContent, { className: "bg-white dark:bg-gray-800", children: (onClose) => (_jsxs(_Fragment, { children: [_jsx(ModalHeader, { className: "flex flex-col gap-1", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Avatar, { src: user.avatar, size: "lg", name: user.name, className: "w-12 h-12" }), _jsxs("div", { children: [_jsx("h2", { className: "text-xl font-bold text-gray-900 dark:text-white", children: user.name }), _jsx(Chip, { size: "sm", color: getRoleColor(user.role), variant: "flat", children: user.role })] })] }) }), _jsxs(ModalBody, { className: "space-y-4", children: [_jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900 dark:text-white", children: "Contact Information" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg", children: [_jsx(Mail, { size: 18, className: "text-blue-600 flex-shrink-0" }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "Email" }), _jsx("p", { className: "text-gray-900 dark:text-white", children: user.email })] })] }), _jsxs("div", { className: "flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg", children: [_jsx(Phone, { size: 18, className: "text-green-600 flex-shrink-0" }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "Phone" }), _jsx("p", { className: "text-gray-900 dark:text-white", children: user.phone })] })] }), _jsxs("div", { className: "flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg", children: [_jsx(MapPin, { size: 18, className: "text-orange-600 flex-shrink-0" }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "Country" }), _jsx("p", { className: "text-gray-900 dark:text-white", children: user.country })] })] })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900 dark:text-white", children: "Account Information" }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Joined Date" }), _jsx("p", { className: "text-gray-900 dark:text-white font-medium", children: new Date(user.joinDate).toLocaleDateString() })] }), _jsxs("div", { className: "p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Status" }), _jsx(Chip, { size: "sm", color: user.status === 'ACTIVE' ? 'success' : 'danger', variant: "flat", children: user.status })] })] })] }), ['CUSTOMER', 'DISPATCHER'].includes(user.role) && (_jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900 dark:text-white", children: "Activity" }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200/50 dark:border-blue-800/30", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Shipments" }), _jsx("p", { className: "text-2xl font-bold text-blue-600", children: user.shipmentCount })] }), _jsxs("div", { className: "p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200/50 dark:border-green-800/30", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Total Value" }), _jsxs("p", { className: "text-2xl font-bold text-green-600", children: ["$", user.totalValue.toLocaleString()] })] })] })] })), _jsxs("div", { className: "space-y-3 border-t border-gray-200 dark:border-gray-700 pt-4", children: [_jsx("h3", { className: "font-semibold text-gray-900 dark:text-white", children: "Edit Information" }), _jsxs("div", { className: "space-y-3", children: [_jsxs(Select, { label: "Role", selectedKeys: [formData.role], onChange: (e) => setFormData({ ...formData, role: e.target.value }), size: "sm", children: [_jsx(SelectItem, { value: "CUSTOMER", children: "Customer" }, "CUSTOMER"), _jsx(SelectItem, { value: "DISPATCHER", children: "Dispatcher" }, "DISPATCHER"), _jsx(SelectItem, { value: "CARRIER", children: "Carrier" }, "CARRIER"), _jsx(SelectItem, { value: "SUPPORT", children: "Support" }, "SUPPORT")] }), _jsxs(Select, { label: "Status", selectedKeys: [formData.status], onChange: (e) => setFormData({ ...formData, status: e.target.value }), size: "sm", children: [_jsx(SelectItem, { value: "ACTIVE", children: "Active" }, "ACTIVE"), _jsx(SelectItem, { value: "INACTIVE", children: "Inactive" }, "INACTIVE"), _jsx(SelectItem, { value: "SUSPENDED", children: "Suspended" }, "SUSPENDED")] })] })] })] }), _jsxs(ModalFooter, { children: [_jsx(Button, { color: "danger", variant: "light", onPress: onClose, children: "Cancel" }), _jsx(Button, { color: "primary", onPress: () => {
                                    onClose();
                                }, children: "Save Changes" })] })] })) }) }));
};
// ========== USERS PAGE ==========
export const UsersPage = () => {
    const { currentUser, hasPermission } = useAdmin();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [searchValue, setSearchValue] = useState('');
    const [selectedRole, setSelectedRole] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [sortDescriptor, setSortDescriptor] = React.useState({
        column: 'joinDate',
        direction: 'descending'
    });
    const canManageUsers = hasPermission('canManageUsers');
    const filteredUsers = useMemo(() => {
        let filtered = MOCK_USERS.filter((user) => {
            const matchesSearch = user.name.toLowerCase().includes(searchValue.toLowerCase()) ||
                user.email.toLowerCase().includes(searchValue.toLowerCase());
            const matchesRole = !selectedRole || user.role === selectedRole;
            return matchesSearch && matchesRole;
        });
        // Sort
        filtered.sort((a, b) => {
            const key = sortDescriptor.column;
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
    const getRoleColor = (role) => {
        const colors = {
            CUSTOMER: 'success',
            DISPATCHER: 'primary',
            CARRIER: 'warning',
            SUPPORT: 'secondary'
        };
        return colors[role] || 'default';
    };
    const getStatusColor = (status) => {
        return status === 'ACTIVE' ? 'success' : 'danger';
    };
    const handleEditUser = (user) => {
        setSelectedUser(user);
        onOpen();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, className: "space-y-2", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900 dark:text-white", children: "User Management" }), _jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Manage customers, dispatchers, and staff" })] }), canManageUsers && (_jsx(Button, { startContent: _jsx(Plus, { size: 18 }), color: "primary", onPress: onOpen, children: "Add User" }))] }) }), !canManageUsers && (_jsxs(motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, className: "p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-start gap-3", children: [_jsx(AlertCircle, { size: 20, className: "text-blue-600 flex-shrink-0 mt-0.5" }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-blue-900 dark:text-blue-300", children: "View-Only Access" }), _jsx("p", { className: "text-xs text-blue-800 dark:text-blue-400", children: "Your role doesn't have permission to manage users. Contact administrators to request access." })] })] })), _jsxs(motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, className: "flex flex-col sm:flex-row gap-3", children: [_jsx(Input, { placeholder: "Search by name or email...", startContent: _jsx(Search, { size: 18 }), value: searchValue, onValueChange: setSearchValue, size: "sm", className: "sm:flex-1" }), _jsxs(Select, { placeholder: "All Roles", selectedKeys: selectedRole ? [selectedRole] : [], onChange: (e) => setSelectedRole(e.target.value), size: "sm", className: "sm:w-40", children: [_jsx(SelectItem, { value: "CUSTOMER", children: "Customer" }, "CUSTOMER"), _jsx(SelectItem, { value: "DISPATCHER", children: "Dispatcher" }, "DISPATCHER"), _jsx(SelectItem, { value: "CARRIER", children: "Carrier" }, "CARRIER"), _jsx(SelectItem, { value: "SUPPORT", children: "Support" }, "SUPPORT")] })] }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2 }, children: _jsx(Card, { className: "bg-white dark:bg-gray-800", children: _jsxs(Table, { "aria-label": "Users table", sortDescriptor: sortDescriptor, onSortChange: setSortDescriptor, classNames: {
                            base: 'dark:bg-gray-800',
                            table: 'dark:bg-gray-800',
                            thead: '[&>tr]:first:bg-gray-100 dark:[&>tr]:first:bg-gray-700',
                            th: 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        }, children: [_jsxs(TableHeader, { children: [_jsx(TableColumn, { allowsSorting: true, children: "Name" }, "name"), _jsx(TableColumn, { children: "Email" }, "email"), _jsx(TableColumn, { allowsSorting: true, children: "Role" }, "role"), _jsx(TableColumn, { allowsSorting: true, children: "Status" }, "status"), _jsx(TableColumn, { allowsSorting: true, children: "Joined" }, "joinDate"), _jsx(TableColumn, { allowsSorting: true, children: "Activity" }, "shipmentCount"), _jsx(TableColumn, { children: "Actions" }, "actions")] }), _jsx(TableBody, { items: filteredUsers, emptyContent: "No users found", children: (user) => (_jsxs(TableRow, { className: "hover:bg-gray-50 dark:hover:bg-gray-700/50", children: [_jsx(TableCell, { children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Avatar, { src: user.avatar, size: "sm", name: user.name }), _jsxs("div", { children: [_jsx("p", { className: "font-medium text-gray-900 dark:text-white", children: user.name }), _jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: user.country })] })] }) }), _jsx(TableCell, { children: _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: user.email }) }), _jsx(TableCell, { children: _jsx(Chip, { size: "sm", color: getRoleColor(user.role), variant: "flat", children: user.role }) }), _jsx(TableCell, { children: _jsx(Chip, { size: "sm", color: getStatusColor(user.status), variant: "flat", children: user.status }) }), _jsx(TableCell, { children: _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: new Date(user.joinDate).toLocaleDateString() }) }), _jsx(TableCell, { children: _jsx("div", { className: "flex items-center gap-1", children: user.shipmentCount > 0 ? (_jsx(_Fragment, { children: _jsx(Badge, { content: user.shipmentCount, color: "primary", size: "sm", children: _jsx("div", { className: "w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded flex items-center justify-center", children: "\uD83D\uDCE6" }) }) })) : (_jsx("span", { className: "text-xs text-gray-400", children: "\u2014" })) }) }), _jsx(TableCell, { children: _jsx(motion.div, { whileHover: { scale: 1.05 }, children: _jsx(Button, { isIconOnly: true, variant: "light", size: "sm", startContent: _jsx(Edit, { size: 16 }), onPress: () => handleEditUser(user), isDisabled: !canManageUsers }) }) })] }, user.id)) })] }) }) }), _jsx(UserDetailModal, { isOpen: isOpen, onOpenChange: onOpenChange, user: selectedUser })] }));
};
export default UsersPage;
