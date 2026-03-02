/**
 * Admin Shipments Management
 * Shipment table with filters, status updates, and bulk actions
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Card,
  Button,
  Input,
  Select,
  SelectItem,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Textarea,
  useDisclosure,
  Checkbox,
  Pagination,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem
} from '@heroui/react';
import {
  Search,
  Filter,
  Eye,
  Edit2,
  Truck,
  MapPin,
  Calendar,
  MoreHorizontal,
  Download,
  RefreshCw
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
import {
  AdminShipment,
  ShipmentStatus,
  ShipmentFilter,
  COUNTRY_CONFIG
} from '../types/admin';

// Mock shipment data
const MOCK_SHIPMENTS: AdminShipment[] = [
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
const getStatusColor = (status: ShipmentStatus) => {
  const colors: Record<ShipmentStatus, 'success' | 'warning' | 'primary' | 'danger' | 'secondary'> = {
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

const getTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    'SEA_FREIGHT': '⛴️',
    'AIR_FREIGHT': '✈️',
    'ROAD_TRANSPORT': '🚛',
    'RAIL_FREIGHT': '🚂'
  };
  return icons[type] || '📦';
};

// ========== SHIPMENT DETAIL MODAL ==========

interface ShipmentModalProps {
  shipment: AdminShipment | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate?: (shipment: AdminShipment, newStatus: ShipmentStatus, notes: string) => void;
}

const ShipmentDetailModal: React.FC<ShipmentModalProps> = ({
  shipment,
  isOpen,
  onOpenChange,
  onUpdate
}) => {
  const [newStatus, setNewStatus] = useState<ShipmentStatus>(shipment?.status || 'PENDING');
  const [notes, setNotes] = useState(shipment?.notes || '');

  if (!shipment) return null;

  const availableStatuses: ShipmentStatus[] = [
    'PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED',
    'IN_TRANSIT', 'CUSTOMS_CLEARANCE', 'OUT_FOR_DELIVERY',
    'DELIVERED', 'CANCELLED'
  ];

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{getTypeIcon(shipment.type)}</span>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {shipment.trackingNumber}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {shipment.customerName}
                  </p>
                </div>
              </div>
            </ModalHeader>
            <ModalBody className="space-y-4">
              {/* Route Information */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">FROM</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {shipment.origin}
                    </p>
                  </div>
                  <Truck
                    size={24}
                    className="text-blue-500 mx-4"
                  />
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 text-right">TO</p>
                    <p className="font-semibold text-gray-900 dark:text-white text-right">
                      {shipment.destination}
                    </p>
                  </div>
                </div>
              </div>

              {/* Shipment Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Weight</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {shipment.weight} kg
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Type</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {shipment.type.replace(/_/g, ' ')}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Created</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {shipment.createdAt.toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Est. Delivery</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {shipment.estimatedDelivery.toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Customer Info */}
              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">CUSTOMER</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {shipment.customerName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {shipment.customerEmail}
                </p>
              </div>

              {/* Status Update */}
              <div className="border-t dark:border-gray-700 pt-4 space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-900 dark:text-white mb-2 block">
                    Current Status
                  </label>
                  <Chip
                    color={getStatusColor(shipment.status)}
                    variant="flat"
                    size="lg"
                  >
                    {shipment.status.replace(/_/g, ' ')}
                  </Chip>
                </div>

                <Select
                  label="Update Status"
                  placeholder="Select new status"
                  selectedKeys={[newStatus]}
                  onChange={(e) => setNewStatus(e.target.value as ShipmentStatus)}
                  size="sm"
                >
                  {availableStatuses.map(status => (
                    <SelectItem key={status} textValue={status}>
                      {status.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </Select>

                <Textarea
                  label="Notes / Location Update"
                  placeholder="Add notes or current location..."
                  value={notes}
                  onValueChange={setNotes}
                  minRows={3}
                  size="sm"
                />
              </div>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onClick={onClose}>
                Close
              </Button>
              <Button
                color="primary"
                onClick={() => {
                  onUpdate?.(shipment, newStatus, notes);
                  onClose();
                }}
              >
                Update Shipment
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

// ========== MAIN SHIPMENTS PAGE ==========

export const ShipmentsPage: React.FC = () => {
  const { hasPermission, setFilters, filters } = useAdmin();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShipment, setSelectedShipment] = useState<AdminShipment | null>(null);
  const [statusFilter, setStatusFilter] = useState<Set<string>>(new Set(['IN_TRANSIT', 'DISPATCHED']));
  const [typeFilter, setTypeFilter] = useState<Set<string>>(new Set());
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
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

  const handleViewDetails = (shipment: AdminShipment) => {
    setSelectedShipment(shipment);
    onOpen();
  };

  const handleBulkStatusUpdate = (newStatus: ShipmentStatus) => {
    console.log('Bulk update to', newStatus, 'for', Array.from(selectedRows));
    // In production, would call API
    alert(`Updating ${selectedRows.size} shipments to ${newStatus}`);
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
              Shipments
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {filteredShipments.length} shipments{selectedRows.size > 0 && ` • ${selectedRows.size} selected`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              isIconOnly
              variant="bordered"
              startContent={<RefreshCw size={20} />}
            />
            <Button
              startContent={<Download size={20} />}
              color="primary"
              variant="bordered"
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
          placeholder="Search tracking #, customer, location..."
          startContent={<Search size={18} />}
          size="sm"
          value={searchQuery}
          onValueChange={setSearchQuery}
          className="sm:flex-1"
        />

        <Select
          placeholder="Status"
          selectedKeys={statusFilter}
          onSelectionChange={(keys) => setStatusFilter(keys as Set<string>)}
          size="sm"
          className="sm:w-40"
        >
          {['PENDING', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].map(status => (
            <SelectItem key={status} textValue={status}>
              {status.replace(/_/g, ' ')}
            </SelectItem>
          ))}
        </Select>

        <Select
          placeholder="Type"
          selectedKeys={typeFilter}
          onSelectionChange={(keys) => setTypeFilter(keys as Set<string>)}
          size="sm"
          className="sm:w-40"
        >
          {['SEA_FREIGHT', 'AIR_FREIGHT', 'ROAD_TRANSPORT', 'RAIL_FREIGHT'].map(type => (
            <SelectItem key={type} textValue={type}>
              {type.replace(/_/g, ' ')}
            </SelectItem>
          ))}
        </Select>

        {(statusFilter.size > 0 || typeFilter.size > 0) && (
          <Button
            isIconOnly
            variant="light"
            size="sm"
            onClick={() => {
              setStatusFilter(new Set());
              setTypeFilter(new Set());
            }}
          >
            <Filter size={18} />
          </Button>
        )}
      </motion.div>

      {/* Bulk Actions */}
      {selectedRows.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
        >
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {selectedRows.size} selected
          </span>
          <Dropdown>
            <DropdownTrigger>
              <Button size="sm" color="primary" variant="flat">
                Bulk Actions
              </Button>
            </DropdownTrigger>
            <DropdownMenu>
              <DropdownItem
                key="dispatch"
                onClick={() => handleBulkStatusUpdate('DISPATCHED')}
              >
                Mark as Dispatched
              </DropdownItem>
              <DropdownItem
                key="intransit"
                onClick={() => handleBulkStatusUpdate('IN_TRANSIT')}
              >
                Mark as In Transit
              </DropdownItem>
              <DropdownItem
                key="delivered"
                onClick={() => handleBulkStatusUpdate('DELIVERED')}
              >
                Mark as Delivered
              </DropdownItem>
              <DropdownItem
                key="cancel"
                color="danger"
                onClick={() => handleBulkStatusUpdate('CANCELLED')}
              >
                Cancel Shipments
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
          <Button
            size="sm"
            variant="light"
            onClick={() => setSelectedRows(new Set())}
          >
            Clear
          </Button>
        </motion.div>
      )}

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="p-0 bg-white dark:bg-gray-800 overflow-hidden">
          <Table
            aria-label="Shipments table"
            selectedKeys={selectedRows}
            onSelectionChange={(keys) => setSelectedRows(keys as Set<string>)}
            selectionMode="multiple"
            classNames={{
              th: 'bg-gray-100 dark:bg-gray-700/50',
              tr: 'hover:bg-gray-50 dark:hover:bg-gray-700/50 transition'
            }}
          >
            <TableHeader>
              <TableColumn>{' '}</TableColumn>
              <TableColumn>TRACKING</TableColumn>
              <TableColumn>CUSTOMER</TableColumn>
              <TableColumn>ROUTE</TableColumn>
              <TableColumn>TYPE</TableColumn>
              <TableColumn>STATUS</TableColumn>
              <TableColumn>ETA</TableColumn>
              <TableColumn className="w-12">ACTIONS</TableColumn>
            </TableHeader>
            <TableBody emptyContent="No shipments found">
              {paginatedShipments.map((shipment) => (
                <TableRow key={shipment.id}>
                  <TableCell>{shipment.trackingNumber.slice(0, 3)}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {shipment.trackingNumber}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {shipment.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {shipment.customerName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {shipment.customerEmail}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="text-gray-900 dark:text-white">{shipment.origin}</p>
                      <p className="text-gray-600 dark:text-gray-400">→ {shipment.destination}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-lg">
                      {getTypeIcon(shipment.type)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={getStatusColor(shipment.status)}
                      variant="flat"
                      size="sm"
                    >
                      {shipment.status.replace(/_/g, ' ')}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {shipment.estimatedDelivery.toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Dropdown>
                      <DropdownTrigger>
                        <Button
                          isIconOnly
                          size="sm"
                          variant="light"
                        >
                          <MoreHorizontal size={16} />
                        </Button>
                      </DropdownTrigger>
                      <DropdownMenu>
                        <DropdownItem
                          key="view"
                          startContent={<Eye size={16} />}
                          onClick={() => handleViewDetails(shipment)}
                        >
                          View Details
                        </DropdownItem>
                        <DropdownItem
                          key="edit"
                          startContent={<Edit2 size={16} />}
                          onClick={() => handleViewDetails(shipment)}
                        >
                          Edit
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
          total={Math.ceil(filteredShipments.length / rowsPerPage)}
          page={page}
          onChange={setPage}
        />
      </div>

      {/* Detail Modal */}
      <ShipmentDetailModal
        shipment={selectedShipment}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
      />
    </div>
  );
};

export default ShipmentsPage;
