import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * Admin Payments Management Page
 * Monitor and manage customer payments
 */
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Input, Select, SelectItem, Chip, useDisclosure, Divider } from '@heroui/react';
import { Search, CheckCircle, Clock, AlertCircle, Download, Eye, DollarSign } from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
// Mock payments data
const MOCK_PAYMENTS = [
    {
        id: 'PAY-001',
        invoiceId: 'INV-2024-001',
        customer: 'John Smith',
        email: 'john.smith@example.com',
        amount: 2500,
        currency: 'CAD',
        method: 'Credit Card',
        status: 'COMPLETED',
        date: '2024-01-15',
        dueDate: '2024-01-20',
        description: 'Shipment #SHP-001 - CA to US',
        reference: 'TXN-2024-001'
    },
    {
        id: 'PAY-002',
        invoiceId: 'INV-2024-002',
        customer: 'Sarah Johnson',
        email: 'sarah.johnson@example.com',
        amount: 1800,
        currency: 'USD',
        method: 'Bank Transfer',
        status: 'COMPLETED',
        date: '2024-01-14',
        dueDate: '2024-01-19',
        description: 'Shipment #SHP-002 - US to CA',
        reference: 'TXN-2024-002'
    },
    {
        id: 'PAY-003',
        invoiceId: 'INV-2024-003',
        customer: 'Michael Chen',
        email: 'michael.chen@example.com',
        amount: 5600,
        currency: 'CNY',
        method: 'Bank Transfer',
        status: 'PENDING',
        date: '2024-01-10',
        dueDate: '2024-01-17',
        description: 'Shipment #SHP-003 - CN to AE',
        reference: 'TXN-2024-003'
    },
    {
        id: 'PAY-004',
        invoiceId: 'INV-2024-004',
        customer: 'Emma Wilson',
        email: 'emma.wilson@example.com',
        amount: 3200,
        currency: 'CAD',
        method: 'Credit Card',
        status: 'COMPLETED',
        date: '2024-01-12',
        dueDate: '2024-01-17',
        description: 'Shipment #SHP-004 - CA to CA',
        reference: 'TXN-2024-004'
    },
    {
        id: 'PAY-005',
        invoiceId: 'INV-2024-005',
        customer: 'Ahmed Al-Mansouri',
        email: 'ahmed.mansouri@example.com',
        amount: 4100,
        currency: 'AED',
        method: 'Bank Transfer',
        status: 'OVERDUE',
        date: '2024-01-05',
        dueDate: '2024-01-12',
        description: 'Shipment #SHP-005 - AE to CA',
        reference: 'TXN-2024-005'
    },
    {
        id: 'PAY-006',
        invoiceId: 'INV-2024-006',
        customer: 'Lisa Rodriguez',
        email: 'lisa.rodriguez@example.com',
        amount: 2900,
        currency: 'USD',
        method: 'Credit Card',
        status: 'PENDING',
        date: '2024-01-13',
        dueDate: '2024-01-20',
        description: 'Shipment #SHP-006 - US to US',
        reference: 'TXN-2024-006'
    }
];
const PaymentDetailModal = ({ isOpen, onOpenChange, payment }) => {
    if (!payment)
        return null;
    const getStatusColor = (status) => {
        const colors = {
            COMPLETED: 'success',
            PENDING: 'warning',
            OVERDUE: 'danger',
            REFUNDED: 'default'
        };
        return colors[status] || 'default';
    };
    const isOverdue = new Date(payment.dueDate) < new Date();
    return (_jsx(Modal, { isOpen: isOpen, onOpenChange: onOpenChange, size: "lg", backdrop: "blur", children: _jsx(ModalContent, { className: "bg-white dark:bg-gray-800", children: (onClose) => (_jsxs(_Fragment, { children: [_jsxs(ModalHeader, { className: "flex flex-col gap-1", children: [_jsx("h2", { className: "text-xl font-bold text-gray-900 dark:text-white", children: "Payment Details" }), _jsxs("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: [payment.id, " \u2022 ", payment.invoiceId] })] }), _jsxs(ModalBody, { className: "space-y-4", children: [_jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900 dark:text-white", children: "Payment Information" }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Amount" }), _jsxs("p", { className: "text-2xl font-bold text-gray-900 dark:text-white", children: [payment.amount.toLocaleString(), " ", payment.currency] })] }), _jsxs("div", { className: "p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Status" }), _jsx(Chip, { size: "sm", color: getStatusColor(payment.status), variant: "flat", children: payment.status })] })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900 dark:text-white", children: "Customer Information" }), _jsx("div", { className: "space-y-2", children: _jsxs("div", { className: "p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Name" }), _jsx("p", { className: "text-gray-900 dark:text-white font-medium", children: payment.customer }), _jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mt-1", children: payment.email })] }) })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900 dark:text-white", children: "Payment Dates" }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Payment Date" }), _jsx("p", { className: "text-gray-900 dark:text-white", children: new Date(payment.date).toLocaleDateString() })] }), _jsxs("div", { className: `p-3 rounded-lg ${isOverdue && payment.status === 'PENDING'
                                                    ? 'bg-red-50 dark:bg-red-900/20'
                                                    : 'bg-gray-50 dark:bg-gray-700/50'}`, children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "Due Date" }), _jsx("p", { className: isOverdue && payment.status === 'PENDING' ? 'text-red-600 font-semibold' : 'text-gray-900 dark:text-white', children: new Date(payment.dueDate).toLocaleDateString() })] })] })] }), _jsx(Divider, { className: "dark:bg-gray-700" }), _jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "font-semibold text-gray-900 dark:text-white", children: "Transaction Details" }), _jsxs("div", { className: "space-y-2 text-sm", children: [_jsxs("div", { className: "flex justify-between py-2 border-b border-gray-200 dark:border-gray-700", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Method" }), _jsx("span", { className: "font-medium text-gray-900 dark:text-white", children: payment.method })] }), _jsxs("div", { className: "flex justify-between py-2 border-b border-gray-200 dark:border-gray-700", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Reference" }), _jsx("span", { className: "font-medium text-gray-900 dark:text-white", children: payment.reference })] }), _jsxs("div", { className: "flex justify-between py-2", children: [_jsx("span", { className: "text-gray-600 dark:text-gray-400", children: "Description" }), _jsx("span", { className: "font-medium text-gray-900 dark:text-white text-right", children: payment.description })] })] })] })] }), _jsxs(ModalFooter, { children: [_jsx(Button, { variant: "light", onPress: onClose, children: "Close" }), payment.status === 'PENDING' && (_jsx(Button, { color: "success", startContent: _jsx(CheckCircle, { size: 18 }), onPress: onClose, children: "Mark as Completed" }))] })] })) }) }));
};
// ========== PAYMENTS PAGE ==========
export const PaymentsPage = () => {
    const { hasPermission } = useAdmin();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [searchValue, setSearchValue] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [selectedPayment, setSelectedPayment] = useState(null);
    const canViewPayments = hasPermission('canViewPayments');
    const filteredPayments = useMemo(() => {
        return MOCK_PAYMENTS.filter((payment) => {
            const matchesSearch = payment.customer.toLowerCase().includes(searchValue.toLowerCase()) ||
                payment.invoiceId.toLowerCase().includes(searchValue.toLowerCase()) ||
                payment.id.toLowerCase().includes(searchValue.toLowerCase());
            const matchesStatus = !selectedStatus || payment.status === selectedStatus;
            return matchesSearch && matchesStatus;
        });
    }, [searchValue, selectedStatus]);
    // Calculate stats
    const stats = useMemo(() => {
        const completed = MOCK_PAYMENTS.filter(p => p.status === 'COMPLETED').length;
        const pending = MOCK_PAYMENTS.filter(p => p.status === 'PENDING').length;
        const overdue = MOCK_PAYMENTS.filter(p => p.status === 'OVERDUE').length;
        const totalReceived = MOCK_PAYMENTS
            .filter(p => p.status === 'COMPLETED')
            .reduce((sum, p) => sum + p.amount, 0);
        return { completed, pending, overdue, totalReceived };
    }, []);
    const getStatusColor = (status) => {
        const colors = {
            COMPLETED: 'success',
            PENDING: 'warning',
            OVERDUE: 'danger',
            REFUNDED: 'default'
        };
        return colors[status] || 'default';
    };
    const handleViewPayment = (payment) => {
        setSelectedPayment(payment);
        onOpen();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, className: "space-y-2", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900 dark:text-white", children: "Payments" }), _jsx("p", { className: "text-gray-600 dark:text-gray-400", children: "Monitor and manage customer payments" })] }), _jsx(Button, { startContent: _jsx(Download, { size: 18 }), color: "primary", variant: "bordered", children: "Export" })] }) }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.1 }, children: _jsx(Card, { className: "p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1", children: "Completed" }), _jsx("h3", { className: "text-2xl font-bold text-gray-900 dark:text-white", children: stats.completed })] }), _jsx(CheckCircle, { size: 20, className: "text-green-600" })] }) }) }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2 }, children: _jsx(Card, { className: "p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1", children: "Pending" }), _jsx("h3", { className: "text-2xl font-bold text-gray-900 dark:text-white", children: stats.pending })] }), _jsx(Clock, { size: 20, className: "text-blue-600" })] }) }) }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.3 }, children: _jsx(Card, { className: "p-4 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1", children: "Overdue" }), _jsx("h3", { className: "text-2xl font-bold text-gray-900 dark:text-white", children: stats.overdue })] }), _jsx(AlertCircle, { size: 20, className: "text-red-600" })] }) }) }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 }, children: _jsx(Card, { className: "p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1", children: "Total Received" }), _jsxs("h3", { className: "text-xl font-bold text-gray-900 dark:text-white", children: ["$", (stats.totalReceived / 1000).toFixed(1), "K"] })] }), _jsx(DollarSign, { size: 20, className: "text-purple-600" })] }) }) })] }), _jsxs(motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.5 }, className: "flex flex-col sm:flex-row gap-3", children: [_jsx(Input, { placeholder: "Search by customer, invoice, or payment ID...", startContent: _jsx(Search, { size: 18 }), value: searchValue, onValueChange: setSearchValue, size: "sm", className: "sm:flex-1" }), _jsxs(Select, { placeholder: "All Statuses", selectedKeys: selectedStatus ? [selectedStatus] : [], onChange: (e) => setSelectedStatus(e.target.value), size: "sm", className: "sm:w-40", children: [_jsx(SelectItem, { value: "COMPLETED", children: "Completed" }, "COMPLETED"), _jsx(SelectItem, { value: "PENDING", children: "Pending" }, "PENDING"), _jsx(SelectItem, { value: "OVERDUE", children: "Overdue" }, "OVERDUE"), _jsx(SelectItem, { value: "REFUNDED", children: "Refunded" }, "REFUNDED")] })] }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.6 }, children: _jsx(Card, { className: "bg-white dark:bg-gray-800", children: _jsxs(Table, { "aria-label": "Payments table", classNames: {
                            base: 'dark:bg-gray-800',
                            table: 'dark:bg-gray-800',
                            thead: '[&>tr]:first:bg-gray-100 dark:[&>tr]:first:bg-gray-700',
                            th: 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        }, children: [_jsxs(TableHeader, { children: [_jsx(TableColumn, { children: "Payment ID" }), _jsx(TableColumn, { children: "Customer" }), _jsx(TableColumn, { children: "Invoice" }), _jsx(TableColumn, { children: "Amount" }), _jsx(TableColumn, { children: "Method" }), _jsx(TableColumn, { children: "Status" }), _jsx(TableColumn, { children: "Due Date" }), _jsx(TableColumn, { children: "Actions" })] }), _jsx(TableBody, { items: filteredPayments, emptyContent: "No payments found", children: (payment) => (_jsxs(TableRow, { className: "hover:bg-gray-50 dark:hover:bg-gray-700/50", children: [_jsx(TableCell, { children: _jsx("p", { className: "font-medium text-gray-900 dark:text-white", children: payment.id }) }), _jsx(TableCell, { children: _jsxs("div", { children: [_jsx("p", { className: "font-medium text-gray-900 dark:text-white", children: payment.customer }), _jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: payment.email })] }) }), _jsx(TableCell, { children: _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: payment.invoiceId }) }), _jsx(TableCell, { children: _jsxs("p", { className: "font-semibold text-gray-900 dark:text-white", children: [payment.amount.toLocaleString(), " ", payment.currency] }) }), _jsx(TableCell, { children: _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: payment.method }) }), _jsx(TableCell, { children: _jsx(Chip, { size: "sm", color: getStatusColor(payment.status), variant: "flat", children: payment.status }) }), _jsx(TableCell, { children: _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: new Date(payment.dueDate).toLocaleDateString() }) }), _jsx(TableCell, { children: _jsx(motion.div, { whileHover: { scale: 1.05 }, children: _jsx(Button, { isIconOnly: true, variant: "light", size: "sm", startContent: _jsx(Eye, { size: 16 }), onPress: () => handleViewPayment(payment) }) }) })] }, payment.id)) })] }) }) }), _jsx(PaymentDetailModal, { isOpen: isOpen, onOpenChange: onOpenChange, payment: selectedPayment })] }));
};
export default PaymentsPage;
