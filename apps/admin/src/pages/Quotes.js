import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * Admin Quotes Management
 * Quote approval, rejection, and management
 */
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Card, Button, Input, Chip, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Textarea, useDisclosure, Pagination, Select, SelectItem } from '@heroui/react';
import { Search, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
// Mock quotes data
const MOCK_QUOTES = [
    {
        id: '1',
        customerId: 'cust-1',
        customerName: 'Acme Corp',
        customerEmail: 'quotes@acme.com',
        origin: 'Toronto, CA',
        destination: 'Vancouver, CA',
        weight: 500,
        dimensions: '200x200x200cm',
        description: 'Electronics shipment',
        cadPrice: 2500,
        ugxPrice: 8500000,
        status: 'PENDING',
        validUntil: new Date('2024-02-15'),
        createdAt: new Date('2024-02-01'),
    },
    {
        id: '2',
        customerId: 'cust-2',
        customerName: 'Global Trade Ltd',
        customerEmail: 'ops@globaltrade.com',
        origin: 'Shanghai, CN',
        destination: 'Dubai, AE',
        weight: 2000,
        dimensions: '300x300x300cm',
        description: 'Machinery parts',
        cadPrice: 5800,
        ugxPrice: 20000000,
        status: 'PENDING',
        validUntil: new Date('2024-02-10'),
        createdAt: new Date('2024-01-28'),
    },
    {
        id: '3',
        customerId: 'cust-3',
        customerName: 'Tech Solutions',
        customerEmail: 'logistics@techsol.com',
        origin: 'Los Angeles, US',
        destination: 'New York, US',
        weight: 800,
        dimensions: '150x150x150cm',
        description: 'Computer equipment',
        cadPrice: 1200,
        ugxPrice: 4200000,
        status: 'ACCEPTED',
        validUntil: new Date('2024-01-20'),
        createdAt: new Date('2024-01-15'),
    },
];
const getStatusColor = (status) => {
    const colors = {
        'PENDING': 'warning',
        'ACCEPTED': 'success',
        'CONVERTED': 'success',
        'EXPIRED': 'danger',
        'REJECTED': 'danger'
    };
    return colors[status];
};
const getStatusIcon = (status) => {
    const icons = {
        'PENDING': _jsx(Clock, { size: 16 }),
        'ACCEPTED': _jsx(CheckCircle, { size: 16 }),
        'CONVERTED': _jsx(CheckCircle, { size: 16 }),
        'EXPIRED': _jsx(XCircle, { size: 16 }),
        'REJECTED': _jsx(XCircle, { size: 16 })
    };
    return icons[status];
};
const QuoteDecisionModal = ({ quote, isOpen, onOpenChange, onApprove, onReject }) => {
    const [decision, setDecision] = useState(null);
    const [notes, setNotes] = useState('');
    if (!quote)
        return null;
    const isValidPrice = quote.cadPrice > 0 && quote.ugxPrice > 0;
    return (_jsx(Modal, { isOpen: isOpen, onOpenChange: onOpenChange, size: "lg", children: _jsx(ModalContent, { children: (onClose) => (_jsxs(_Fragment, { children: [_jsx(ModalHeader, { children: _jsxs("div", { children: [_jsx("h2", { className: "text-lg font-bold text-gray-900 dark:text-white", children: "Review Quote" }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: quote.customerName })] }) }), _jsxs(ModalBody, { className: "space-y-4", children: [_jsxs("div", { className: "p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-3", children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "FROM" }), _jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: quote.origin })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "TO" }), _jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: quote.destination })] })] }), _jsxs("div", { className: "border-t dark:border-gray-600 pt-3", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "WEIGHT & DIMENSIONS" }), _jsxs("p", { className: "font-medium text-gray-900 dark:text-white", children: [quote.weight, "kg \u2022 ", quote.dimensions] })] }), _jsxs("div", { className: "border-t dark:border-gray-600 pt-3", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "PRICING" }), _jsxs("div", { className: "grid grid-cols-2 gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "CAD" }), _jsxs("p", { className: "font-bold text-lg text-green-600", children: ["$", quote.cadPrice.toFixed(2)] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: "UGX" }), _jsxs("p", { className: "font-bold text-lg text-green-600", children: ["UGX ", (quote.ugxPrice / 1000000).toFixed(2), "M"] })] })] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-2", children: [_jsx(Button, { color: "success", variant: decision === 'approve' ? 'solid' : 'bordered', startContent: _jsx(CheckCircle, { size: 18 }), onClick: () => setDecision('approve'), className: "text-white", children: "Approve" }), _jsx(Button, { color: "danger", variant: decision === 'reject' ? 'solid' : 'bordered', startContent: _jsx(XCircle, { size: 18 }), onClick: () => setDecision('reject'), className: "text-white", children: "Reject" })] }), decision && (_jsx(motion.div, { initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: 'auto' }, children: _jsx(Textarea, { label: decision === 'approve' ? 'Approval Notes' : 'Rejection Reason', placeholder: decision === 'approve' ?
                                        'Optional notes for customer...' :
                                        'Explain why quote is rejected...', value: notes, onValueChange: setNotes, minRows: 3, size: "sm" }) }))] }), _jsxs(ModalFooter, { children: [_jsx(Button, { color: "danger", variant: "light", onClick: onClose, children: "Cancel" }), decision === 'approve' && (_jsx(Button, { color: "success", onClick: () => {
                                    onApprove?.(quote.id, notes);
                                    onClose();
                                }, className: "text-white", children: "Approve Quote" })), decision === 'reject' && (_jsx(Button, { color: "danger", onClick: () => {
                                    onReject?.(quote.id, notes);
                                    onClose();
                                }, className: "text-white", children: "Reject Quote" }))] })] })) }) }));
};
// ========== MAIN QUOTES PAGE ==========
export const QuotesPage = () => {
    const { hasPermission } = useAdmin();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedQuote, setSelectedQuote] = useState(null);
    const [statusFilter, setStatusFilter] = useState(new Set(['PENDING']));
    const [page, setPage] = useState(1);
    const rowsPerPage = 10;
    const filteredQuotes = useMemo(() => {
        return MOCK_QUOTES.filter(quote => {
            const matchesSearch = quote.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                quote.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
                quote.destination.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter.size === 0 || statusFilter.has(quote.status);
            return matchesSearch && matchesStatus;
        });
    }, [searchQuery, statusFilter]);
    const paginatedQuotes = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredQuotes.slice(start, start + rowsPerPage);
    }, [filteredQuotes, page]);
    const handleApprove = (quoteId, notes) => {
        console.log('Approved quote', quoteId, 'with notes:', notes);
        alert(`Quote ${quoteId} approved!`);
    };
    const handleReject = (quoteId, reason) => {
        console.log('Rejected quote', quoteId, 'with reason:', reason);
        alert(`Quote ${quoteId} rejected!`);
    };
    const canApproveQuotes = hasPermission('canApproveQuotes');
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, className: "space-y-2", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900 dark:text-white", children: "Quotes" }), _jsxs("p", { className: "text-gray-600 dark:text-gray-400", children: [MOCK_QUOTES.filter(q => q.status === 'PENDING').length, " pending approval"] })] }), canApproveQuotes && (_jsx("div", { className: "bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-3 rounded-lg", children: _jsxs("p", { className: "text-sm text-yellow-800 dark:text-yellow-200", children: [_jsx("span", { className: "font-bold", children: MOCK_QUOTES.filter(q => q.status === 'PENDING').length }), " quotes awaiting your approval"] }) }))] }) }), _jsxs(motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, className: "flex flex-col sm:flex-row gap-3", children: [_jsx(Input, { placeholder: "Search customer, routes...", startContent: _jsx(Search, { size: 18 }), size: "sm", value: searchQuery, onValueChange: setSearchQuery, className: "sm:flex-1" }), _jsx(Select, { placeholder: "Status", selectedKeys: statusFilter, onSelectionChange: (keys) => setStatusFilter(keys), size: "sm", className: "sm:w-40", children: ['PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED'].map(status => (_jsx(SelectItem, { value: status, children: status }, status))) })] }), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, children: _jsx(Card, { className: "p-0 bg-white dark:bg-gray-800 overflow-hidden", children: _jsxs(Table, { "aria-label": "Quotes table", classNames: {
                            th: 'bg-gray-100 dark:bg-gray-700/50',
                            tr: 'hover:bg-gray-50 dark:hover:bg-gray-700/50 transition'
                        }, children: [_jsxs(TableHeader, { children: [_jsx(TableColumn, { children: "CUSTOMER" }), _jsx(TableColumn, { children: "ROUTE" }), _jsx(TableColumn, { children: "WEIGHT" }), _jsx(TableColumn, { children: "PRICING (CAD)" }), _jsx(TableColumn, { children: "STATUS" }), _jsx(TableColumn, { children: "EXPIRES" }), _jsx(TableColumn, { className: "w-12", children: "ACTIONS" })] }), _jsx(TableBody, { emptyContent: "No quotes found", children: paginatedQuotes.map((quote) => (_jsxs(TableRow, { children: [_jsx(TableCell, { children: _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: quote.customerName }), _jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: quote.customerEmail })] }) }), _jsx(TableCell, { children: _jsxs("div", { className: "text-sm", children: [_jsx("p", { className: "text-gray-900 dark:text-white", children: quote.origin }), _jsxs("p", { className: "text-gray-600 dark:text-gray-400", children: ["\u2192 ", quote.destination] })] }) }), _jsx(TableCell, { children: _jsxs("span", { className: "text-sm font-medium text-gray-900 dark:text-white", children: [quote.weight, "kg"] }) }), _jsx(TableCell, { children: _jsxs("div", { className: "text-sm", children: [_jsxs("p", { className: "font-bold text-green-600", children: ["$", quote.cadPrice.toFixed(2)] }), _jsxs("p", { className: "text-xs text-gray-600 dark:text-gray-400", children: ["UGX ", (quote.ugxPrice / 1000000).toFixed(1), "M"] })] }) }), _jsx(TableCell, { children: _jsx(Chip, { startContent: getStatusIcon(quote.status), color: getStatusColor(quote.status), variant: "flat", size: "sm", children: quote.status }) }), _jsx(TableCell, { children: _jsx("div", { className: "text-sm text-gray-600 dark:text-gray-400", children: quote.validUntil.toLocaleDateString() }) }), _jsxs(TableCell, { children: [canApproveQuotes && quote.status === 'PENDING' && (_jsx(Button, { isIconOnly: true, size: "sm", color: "primary", variant: "light", onClick: () => {
                                                        setSelectedQuote(quote);
                                                        onOpen();
                                                    }, children: _jsx(Eye, { size: 16 }) })), !canApproveQuotes && (_jsx("span", { className: "text-xs text-gray-500 dark:text-gray-400", children: "No action" }))] })] }, quote.id))) })] }) }) }), _jsx("div", { className: "flex justify-center", children: _jsx(Pagination, { total: Math.ceil(filteredQuotes.length / rowsPerPage), page: page, onChange: setPage }) }), _jsx(QuoteDecisionModal, { quote: selectedQuote, isOpen: isOpen, onOpenChange: onOpenChange, onApprove: handleApprove, onReject: handleReject })] }));
};
export default QuotesPage;
