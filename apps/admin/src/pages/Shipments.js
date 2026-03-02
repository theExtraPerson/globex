import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/**
 * Admin Shipments Management
 * Shipment table with filters, status updates, and bulk actions
 */
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Card, Button, Input, Select, SelectItem, Chip, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Textarea, useDisclosure, Pagination, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from '@heroui/react';
import { Search, Filter, Eye, Edit2, Truck, MoreHorizontal, Download, RefreshCw } from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
// Mock shipment data
const MOCK_SHIPMENTS = [
    {
        id: '1',
        trackingNumber: 'GLX-2024-001',
        customerId: 'cust-1',
        customerName: 'Acme Corp',
        customerEmail: 'contact@acme.com',
        origin: 'Vancouver, CA',
        destination: 'Toronto, CA',
        weight: 500,
        type: 'SEA_FREIGHT',
        status: 'IN_TRANSIT',
        createdAt: new Date('2024-01-15'),
        estimatedDelivery: new Date('2024-02-01'),
        currentLocation: 'Calgary, CA',
        cadPrice: 2500,
        notes: 'Fragile items - handle with care'
    },
    {
        id: '2',
        trackingNumber: 'GLX-2024-002',
        customerId: 'cust-2',
        customerName: 'Tech Solutions Inc',
        customerEmail: 'shipping@techsol.com',
        origin: 'Shanghai, CN',
        destination: 'Los Angeles, US',
        weight: 1200,
        type: 'AIR_FREIGHT',
        status: 'DISPATCHED',
        createdAt: new Date('2024-01-18'),
        estimatedDelivery: new Date('2024-01-25'),
        currentLocation: 'Shanghai Airport, CN',
        cadPrice: 8500,
    },
    {
        id: '3',
        trackingNumber: 'GLX-2024-003',
        customerId: 'cust-3',
        customerName: 'Global Trade Ltd',
        customerEmail: 'ops@globaltrade.com',
        origin: 'Dubai, AE',
        destination: 'Kampala, UG',
        weight: 3000,
        type: 'ROAD_TRANSPORT',
        status: 'CUSTOMS_CLEARANCE',
        createdAt: new Date('2024-01-10'),
        estimatedDelivery: new Date('2024-02-05'),
        currentLocation: 'Customs Center, Dubai',
        cadPrice: 1800,
    },
    {
        id: '4',
        trackingNumber: 'GLX-2024-004',
        customerId: 'cust-4',
        customerName: 'Manufacturing Co',
        customerEmail: 'logistics@mfgco.com',
        origin: 'Toronto, CA',
        destination: 'New York, US',
        weight: 2000,
        type: 'ROAD_TRANSPORT',
        status: 'DELIVERED',
        createdAt: new Date('2024-01-08'),
        estimatedDelivery: new Date('2024-01-15'),
        actualDelivery: new Date('2024-01-14'),
        currentLocation: 'Delivered',
        cadPrice: 1200,
    }
];
// Status styling
const getStatusColor = (status) => {
    const colors = {
        'PENDING': 'secondary',
        'CONFIRMED': 'primary',
        'PACKED': 'primary',
        'DISPATCHED': 'warning',
        'IN_TRANSIT': 'warning',
        'CUSTOMS_CLEARANCE': 'warning',
        'OUT_FOR_DELIVERY': 'success',
        'DELIVERED': 'success',
        'CANCELLED': 'danger'
    };
    return colors[status] || 'default';
};
const getTypeIcon = (type) => {
    const icons = {
        'SEA_FREIGHT': '⛴️',
        'AIR_FREIGHT': '✈️',
        'ROAD_TRANSPORT': '🚛',
        'RAIL_FREIGHT': '🚂'
    };
    return icons[type] || '📦';
};
const ShipmentDetailModal = ({ shipment, isOpen, onOpenChange, onUpdate }) => {
    const [newStatus, setNewStatus] = useState(shipment?.status || 'PENDING');
    const [notes, setNotes] = useState(shipment?.notes || '');
    if (!shipment)
        return null;
    const availableStatuses = [
        'PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED',
        'IN_TRANSIT', 'CUSTOMS_CLEARANCE', 'OUT_FOR_DELIVERY',
        'DELIVERED', 'CANCELLED'
    ];
    return (_jsx(Modal, { isOpen: isOpen, onOpenChange: onOpenChange, size: "2xl", children: _jsx(ModalContent, { children: (onClose) => (_jsxs(_Fragment, { children: [_jsx(ModalHeader, { className: "flex flex-col gap-1", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "text-2xl", children: getTypeIcon(shipment.type) }), _jsxs("div", { children: [_jsx("h2", { className: "text-xl font-bold text-gray-900 dark:text-white", children: shipment.trackingNumber }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: shipment.customerName })] })] }) }), _jsxs(ModalBody, { className: "space-y-4", children: [_jsx("div", { className: "bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-4 rounded-lg", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1", children: "FROM" }), _jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: shipment.origin })] }), _jsx(Truck, { size: 24, className: "text-blue-500 mx-4" }), _jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-1 text-right", children: "TO" }), _jsx("p", { className: "font-semibold text-gray-900 dark:text-white text-right", children: shipment.destination })] })] }) }), _jsxs("div", { className: "grid grid-cols-2 gap-4 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-gray-600 dark:text-gray-400 mb-1", children: "Weight" }), _jsxs("p", { className: "font-semibold text-gray-900 dark:text-white", children: [shipment.weight, " kg"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-gray-600 dark:text-gray-400 mb-1", children: "Type" }), _jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: shipment.type.replace(/_/g, ' ') })] }), _jsxs("div", { children: [_jsx("p", { className: "text-gray-600 dark:text-gray-400 mb-1", children: "Created" }), _jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: shipment.createdAt.toLocaleDateString() })] }), _jsxs("div", { children: [_jsx("p", { className: "text-gray-600 dark:text-gray-400 mb-1", children: "Est. Delivery" }), _jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: shipment.estimatedDelivery.toLocaleDateString() })] })] }), _jsxs("div", { className: "border-t dark:border-gray-700 pt-4", children: [_jsx("p", { className: "text-xs text-gray-600 dark:text-gray-400 mb-2", children: "CUSTOMER" }), _jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: shipment.customerName }), _jsx("p", { className: "text-sm text-gray-600 dark:text-gray-400", children: shipment.customerEmail })] }), _jsxs("div", { className: "border-t dark:border-gray-700 pt-4 space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-semibold text-gray-900 dark:text-white mb-2 block", children: "Current Status" }), _jsx(Chip, { color: getStatusColor(shipment.status), variant: "flat", size: "lg", children: shipment.status.replace(/_/g, ' ') })] }), _jsx(Select, { label: "Update Status", placeholder: "Select new status", selectedKeys: [newStatus], onChange: (e) => setNewStatus(e.target.value), size: "sm", children: availableStatuses.map(status => (_jsx(SelectItem, { value: status, children: status.replace(/_/g, ' ') }, status))) }), _jsx(Textarea, { label: "Notes / Location Update", placeholder: "Add notes or current location...", value: notes, onValueChange: setNotes, minRows: 3, size: "sm" })] })] }), _jsxs(ModalFooter, { children: [_jsx(Button, { color: "danger", variant: "light", onClick: onClose, children: "Close" }), _jsx(Button, { color: "primary", onClick: () => {
                                    onUpdate?.(shipment, newStatus, notes);
                                    onClose();
                                }, children: "Update Shipment" })] })] })) }) }));
};
// ========== MAIN SHIPMENTS PAGE ==========
export const ShipmentsPage = () => {
    const { hasPermission, setFilters, filters } = useAdmin();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedShipment, setSelectedShipment] = useState(null);
    const [statusFilter, setStatusFilter] = useState(new Set(['IN_TRANSIT', 'DISPATCHED']));
    const [typeFilter, setTypeFilter] = useState(new Set());
    const [selectedRows, setSelectedRows] = useState(new Set());
    const [page, setPage] = useState(1);
    const rowsPerPage = 10;
    const filteredShipments = useMemo(() => {
        return MOCK_SHIPMENTS.filter(shipment => {
            const matchesSearch = shipment.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                shipment.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                shipment.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
                shipment.destination.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter.size === 0 || statusFilter.has(shipment.status);
            const matchesType = typeFilter.size === 0 || typeFilter.has(shipment.type);
            return matchesSearch && matchesStatus && matchesType;
        });
    }, [searchQuery, statusFilter, typeFilter]);
    const paginatedShipments = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredShipments.slice(start, start + rowsPerPage);
    }, [filteredShipments, page]);
    const handleViewDetails = (shipment) => {
        setSelectedShipment(shipment);
        onOpen();
    };
    const handleBulkStatusUpdate = (newStatus) => {
        console.log('Bulk update to', newStatus, 'for', Array.from(selectedRows));
        // In production, would call API
        alert(`Updating ${selectedRows.size} shipments to ${newStatus}`);
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, className: "space-y-2", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900 dark:text-white", children: "Shipments" }), _jsxs("p", { className: "text-gray-600 dark:text-gray-400", children: [filteredShipments.length, " shipments", selectedRows.size > 0 && ` • ${selectedRows.size} selected`] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { isIconOnly: true, variant: "bordered", startContent: _jsx(RefreshCw, { size: 20 }) }), _jsx(Button, { startContent: _jsx(Download, { size: 20 }), color: "primary", variant: "bordered", children: "Export" })] })] }) }), _jsxs(motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, className: "flex flex-col sm:flex-row gap-3", children: [_jsx(Input, { placeholder: "Search tracking #, customer, location...", startContent: _jsx(Search, { size: 18 }), size: "sm", value: searchQuery, onValueChange: setSearchQuery, className: "sm:flex-1" }), _jsx(Select, { placeholder: "Status", selectedKeys: statusFilter, onSelectionChange: (keys) => setStatusFilter(keys), size: "sm", className: "sm:w-40", children: ['PENDING', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].map(status => (_jsx(SelectItem, { value: status, children: status.replace(/_/g, ' ') }, status))) }), _jsx(Select, { placeholder: "Type", selectedKeys: typeFilter, onSelectionChange: (keys) => setTypeFilter(keys), size: "sm", className: "sm:w-40", children: ['SEA_FREIGHT', 'AIR_FREIGHT', 'ROAD_TRANSPORT', 'RAIL_FREIGHT'].map(type => (_jsx(SelectItem, { value: type, children: type.replace(/_/g, ' ') }, type))) }), (statusFilter.size > 0 || typeFilter.size > 0) && (_jsx(Button, { isIconOnly: true, variant: "light", size: "sm", onClick: () => {
                            setStatusFilter(new Set());
                            setTypeFilter(new Set());
                        }, children: _jsx(Filter, { size: 18 }) }))] }), selectedRows.size > 0 && (_jsxs(motion.div, { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, className: "flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800", children: [_jsxs("span", { className: "text-sm font-medium text-gray-900 dark:text-white", children: [selectedRows.size, " selected"] }), _jsxs(Dropdown, { children: [_jsx(DropdownTrigger, { children: _jsx(Button, { size: "sm", color: "primary", variant: "flat", children: "Bulk Actions" }) }), _jsxs(DropdownMenu, { children: [_jsx(DropdownItem, { onClick: () => handleBulkStatusUpdate('DISPATCHED'), children: "Mark as Dispatched" }, "dispatch"), _jsx(DropdownItem, { onClick: () => handleBulkStatusUpdate('IN_TRANSIT'), children: "Mark as In Transit" }, "intransit"), _jsx(DropdownItem, { onClick: () => handleBulkStatusUpdate('DELIVERED'), children: "Mark as Delivered" }, "delivered"), _jsx(DropdownItem, { color: "danger", onClick: () => handleBulkStatusUpdate('CANCELLED'), children: "Cancel Shipments" }, "cancel")] })] }), _jsx(Button, { size: "sm", variant: "light", onClick: () => setSelectedRows(new Set()), children: "Clear" })] })), _jsx(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, children: _jsx(Card, { className: "p-0 bg-white dark:bg-gray-800 overflow-hidden", children: _jsxs(Table, { "aria-label": "Shipments table", selectedKeys: selectedRows, onSelectionChange: (keys) => setSelectedRows(keys), selectionMode: "multiple", classNames: {
                            th: 'bg-gray-100 dark:bg-gray-700/50',
                            tr: 'hover:bg-gray-50 dark:hover:bg-gray-700/50 transition'
                        }, children: [_jsxs(TableHeader, { children: [_jsx(TableColumn, { children: ' ' }), _jsx(TableColumn, { children: "TRACKING" }), _jsx(TableColumn, { children: "CUSTOMER" }), _jsx(TableColumn, { children: "ROUTE" }), _jsx(TableColumn, { children: "TYPE" }), _jsx(TableColumn, { children: "STATUS" }), _jsx(TableColumn, { children: "ETA" }), _jsx(TableColumn, { className: "w-12", children: "ACTIONS" })] }), _jsx(TableBody, { emptyContent: "No shipments found", children: paginatedShipments.map((shipment) => (_jsxs(TableRow, { children: [_jsx(TableCell, { children: shipment.trackingNumber.slice(0, 3) }), _jsx(TableCell, { children: _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-gray-900 dark:text-white", children: shipment.trackingNumber }), _jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: shipment.createdAt.toLocaleDateString() })] }) }), _jsx(TableCell, { children: _jsxs("div", { children: [_jsx("p", { className: "font-medium text-gray-900 dark:text-white", children: shipment.customerName }), _jsx("p", { className: "text-xs text-gray-500 dark:text-gray-400", children: shipment.customerEmail })] }) }), _jsx(TableCell, { children: _jsxs("div", { className: "text-sm", children: [_jsx("p", { className: "text-gray-900 dark:text-white", children: shipment.origin }), _jsxs("p", { className: "text-gray-600 dark:text-gray-400", children: ["\u2192 ", shipment.destination] })] }) }), _jsx(TableCell, { children: _jsx("div", { className: "text-lg", children: getTypeIcon(shipment.type) }) }), _jsx(TableCell, { children: _jsx(Chip, { color: getStatusColor(shipment.status), variant: "flat", size: "sm", children: shipment.status.replace(/_/g, ' ') }) }), _jsx(TableCell, { children: _jsx("div", { className: "text-sm text-gray-600 dark:text-gray-400", children: shipment.estimatedDelivery.toLocaleDateString() }) }), _jsx(TableCell, { children: _jsxs(Dropdown, { children: [_jsx(DropdownTrigger, { children: _jsx(Button, { isIconOnly: true, size: "sm", variant: "light", children: _jsx(MoreHorizontal, { size: 16 }) }) }), _jsxs(DropdownMenu, { children: [_jsx(DropdownItem, { startContent: _jsx(Eye, { size: 16 }), onClick: () => handleViewDetails(shipment), children: "View Details" }, "view"), _jsx(DropdownItem, { startContent: _jsx(Edit2, { size: 16 }), onClick: () => handleViewDetails(shipment), children: "Edit" }, "edit")] })] }) })] }, shipment.id))) })] }) }) }), _jsx("div", { className: "flex justify-center", children: _jsx(Pagination, { total: Math.ceil(filteredShipments.length / rowsPerPage), page: page, onChange: setPage }) }), _jsx(ShipmentDetailModal, { shipment: selectedShipment, isOpen: isOpen, onOpenChange: onOpenChange })] }));
};
export default ShipmentsPage;
