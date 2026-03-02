import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Admin Layout
 * Main dashboard layout with sidebar navigation and role-based menu items
 */
import { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, Package, FileText, Users, CreditCard, LogOut, Menu, X, Home, Globe, Settings, Bell, Search } from 'lucide-react';
import { Button, Input, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Avatar, Badge } from '@heroui/react';
import { useAdmin } from '../contexts/AdminContext';
const NAVIGATION_ITEMS = [
    {
        id: 'dashboard',
        label: 'Dashboard',
        icon: _jsx(Home, { size: 20 }),
        path: '/admin',
        permission: 'canViewAnalytics'
    },
    {
        id: 'shipments',
        label: 'Shipments',
        icon: _jsx(Package, { size: 20 }),
        path: '/admin/shipments',
        permission: 'canViewAllShipments'
    },
    {
        id: 'quotes',
        label: 'Quotes',
        icon: _jsx(FileText, { size: 20 }),
        path: '/admin/quotes',
        permission: 'canViewAllQuotes'
    },
    {
        id: 'users',
        label: 'Users',
        icon: _jsx(Users, { size: 20 }),
        path: '/admin/users',
        permission: 'canManageUsers'
    },
    {
        id: 'payments',
        label: 'Payments',
        icon: _jsx(CreditCard, { size: 20 }),
        path: '/admin/payments',
        permission: 'canViewPayments'
    },
    {
        id: 'analytics',
        label: 'Analytics',
        icon: _jsx(BarChart3, { size: 20 }),
        path: '/admin/analytics',
        permission: 'canViewAnalytics'
    },
    {
        id: 'settings',
        label: 'Settings',
        icon: _jsx(Settings, { size: 20 }),
        path: '/admin/settings',
        permission: 'canManageUsers'
    }
];
export const AdminLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { currentUser, logout, hasPermission, selectedCountries, setSelectedCountries } = useAdmin();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [notificationCount] = useState(3);
    const visibleNavItems = NAVIGATION_ITEMS.filter(item => hasPermission(item.permission));
    const isActive = (path) => location.pathname === path;
    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };
    return (_jsxs("div", { className: "flex h-screen bg-gray-50 dark:bg-gray-900", children: [_jsx(AnimatePresence, { children: sidebarOpen && (_jsxs(motion.aside, { initial: { x: -280 }, animate: { x: 0 }, exit: { x: -280 }, transition: { duration: 0.3 }, className: "w-64 bg-white dark:bg-gray-800 shadow-lg fixed left-0 top-0 h-screen overflow-y-auto z-40", children: [_jsx("div", { className: "p-6 border-b dark:border-gray-700", children: _jsxs(motion.div, { whileHover: { scale: 1.05 }, className: "flex items-center gap-3 cursor-pointer", onClick: () => navigate('/admin'), children: [_jsx("div", { className: "w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center", children: _jsx(BarChart3, { className: "text-white", size: 24 }) }), _jsxs("div", { children: [_jsx("h1", { className: "text-xl font-bold text-gray-900 dark:text-white", children: "Globex" }), _jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: "Admin" })] })] }) }), currentUser && (_jsx("div", { className: "p-4 border-b dark:border-gray-700 mx-4 my-2 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Avatar, { src: currentUser.avatar, size: "sm", className: "w-10 h-10" }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: "text-sm font-semibold text-gray-900 dark:text-white truncate", children: currentUser.name }), _jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: currentUser.role })] })] }) })), _jsx("nav", { className: "p-4", children: visibleNavItems.map((item, index) => (_jsx(motion.div, { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, transition: { delay: index * 0.05 }, children: _jsxs("button", { onClick: () => navigate(item.path), className: `w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all duration-200 ${isActive(item.path)
                                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold'
                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`, children: [_jsx("span", { className: isActive(item.path) ? 'text-blue-600 dark:text-blue-400' : '', children: item.icon }), _jsx("span", { className: "flex-1 text-left", children: item.label }), isActive(item.path) && (_jsx(motion.div, { layoutId: "activeTab", className: "w-1 h-6 bg-blue-600 rounded-r-full" }))] }) }, item.id))) }), _jsx("div", { className: "absolute bottom-0 left-0 right-0 p-4 border-t dark:border-gray-700 bg-white dark:bg-gray-800", children: _jsx(Button, { fullWidth: true, color: "danger", startContent: _jsx(LogOut, { size: 18 }), onClick: handleLogout, className: "text-white", children: "Logout" }) })] })) }), _jsxs("div", { className: `flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`, children: [_jsx(motion.header, { initial: { y: -80 }, animate: { y: 0 }, className: "bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm sticky top-0 z-30", children: _jsxs("div", { className: "flex items-center justify-between h-16 px-6 gap-4", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx(Button, { isIconOnly: true, variant: "light", onClick: () => setSidebarOpen(!sidebarOpen), className: "text-gray-700 dark:text-gray-300", children: sidebarOpen ? _jsx(X, { size: 24 }) : _jsx(Menu, { size: 24 }) }), _jsx(Input, { placeholder: "Search shipments, quotes...", startContent: _jsx(Search, { size: 18, className: "text-gray-400" }), size: "sm", className: "w-64", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value) })] }), _jsxs("div", { className: "flex items-center gap-4", children: [currentUser?.role === 'DISPATCHER' && currentUser.country && (_jsxs("div", { className: "flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg", children: [_jsx(Globe, { size: 18, className: "text-gray-600 dark:text-gray-400" }), _jsx("span", { className: "text-sm font-medium text-gray-700 dark:text-gray-300", children: currentUser.country })] })), _jsx(motion.div, { whileHover: { scale: 1.1 }, children: _jsxs(Button, { isIconOnly: true, variant: "light", className: "relative text-gray-700 dark:text-gray-300", children: [_jsx(Bell, { size: 20 }), notificationCount > 0 && (_jsx(Badge, { content: notificationCount, color: "danger", size: "sm", className: "absolute -top-1 -right-1" }))] }) }), currentUser && (_jsxs(Dropdown, { children: [_jsx(DropdownTrigger, { children: _jsx(Button, { isIconOnly: true, className: "rounded-full", size: "sm", variant: "bordered", children: _jsx(Avatar, { src: currentUser.avatar, size: "sm", className: "w-8 h-8" }) }) }), _jsxs(DropdownMenu, { children: [_jsx(DropdownItem, { disabled: true, children: _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { className: "font-semibold", children: currentUser.name }), _jsx("span", { className: "text-xs text-gray-600", children: currentUser.email })] }) }, "profile"), _jsx(DropdownItem, { startContent: _jsx(Settings, { size: 16 }), children: "Settings" }, "settings"), _jsx(DropdownItem, { startContent: _jsx(LogOut, { size: 16 }), color: "danger", onClick: handleLogout, children: "Logout" }, "logout")] })] }))] })] }) }), _jsx(motion.main, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 }, className: "flex-1 overflow-y-auto p-6", children: _jsx(Outlet, {}) })] })] }));
};
export default AdminLayout;
