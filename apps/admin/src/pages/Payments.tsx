/**
 * Admin Payments Management Page
 * Monitor and manage customer payments
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Card, Button, Table, TableHeader, TableColumn, TableBody, TableRow,
  TableCell, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter,
  Input, Select, SelectItem, Chip, useDisclosure, Divider
} from '@heroui/react';
import {
  Search, Filter, CheckCircle, Clock, AlertCircle, Download,
  Eye, MoreHorizontal, CreditCard, DollarSign, Calendar
} from 'lucide-react';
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

// ========== PAYMENT DETAIL MODAL ==========

interface PaymentDetailModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  payment: typeof MOCK_PAYMENTS[0] | null;
}

const PaymentDetailModal: React.FC<PaymentDetailModalProps> = ({
  isOpen,
  onOpenChange,
  payment
}) => {
  if (!payment) return null;

  const getStatusColor = (status: string) => {
    const colors: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
      COMPLETED: 'success',
      PENDING: 'warning',
      OVERDUE: 'danger',
      REFUNDED: 'default'
    };
    return colors[status] || 'default';
  };

  const isOverdue = new Date(payment.dueDate) < new Date();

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
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Payment Details
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {payment.id} • {payment.invoiceId}
              </p>
            </ModalHeader>

            <ModalBody className="space-y-4">
              {/* Payment Info */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Payment Information
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Amount
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {payment.amount.toLocaleString()} {payment.currency}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Status
                    </p>
                    <Chip
                      size="sm"
                      color={getStatusColor(payment.status)}
                      variant="flat"
                    >
                      {payment.status}
                    </Chip>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Customer Information
                </h3>
                <div className="space-y-2">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Name
                    </p>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {payment.customer}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {payment.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Dates */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Payment Dates
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Payment Date
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(payment.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${
                    isOverdue && payment.status === 'PENDING'
                      ? 'bg-red-50 dark:bg-red-900/20'
                      : 'bg-gray-50 dark:bg-gray-700/50'
                  }`}>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Due Date
                    </p>
                    <p className={isOverdue && payment.status === 'PENDING' ? 'text-red-600 font-semibold' : 'text-gray-900 dark:text-white'}>
                      {new Date(payment.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <Divider className="dark:bg-gray-700" />

              {/* Transaction Info */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Transaction Details
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-400">Method</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {payment.method}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-400">
                      Reference
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {payment.reference}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600 dark:text-gray-400">
                      Description
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white text-right">
                      {payment.description}
                    </span>
                  </div>
                </div>
              </div>
            </ModalBody>

            <ModalFooter>
              <Button
                variant="light"
                onPress={onClose}
              >
                Close
              </Button>
              {payment.status === 'PENDING' && (
                <Button
                  color="success"
                  startContent={<CheckCircle size={18} />}
                  onPress={onClose}
                >
                  Mark as Completed
                </Button>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

// ========== PAYMENTS PAGE ==========

export const PaymentsPage: React.FC = () => {
  const { hasPermission } = useAdmin();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [searchValue, setSearchValue] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<typeof MOCK_PAYMENTS[0] | null>(null);

  const canViewPayments = hasPermission('canViewPayments');

  const filteredPayments = useMemo(() => {
    return MOCK_PAYMENTS.filter((payment) => {
      const matchesSearch =
        payment.customer.toLowerCase().includes(searchValue.toLowerCase()) ||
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

  const getStatusColor = (status: string) => {
    const colors: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
      COMPLETED: 'success',
      PENDING: 'warning',
      OVERDUE: 'danger',
      REFUNDED: 'default'
    };
    return colors[status] || 'default';
  };

  const handleViewPayment = (payment: typeof MOCK_PAYMENTS[0]) => {
    setSelectedPayment(payment);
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
              Payments
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Monitor and manage customer payments
            </p>
          </div>
          <Button
            startContent={<Download size={18} />}
            color="primary"
            variant="bordered"
          >
            Export
          </Button>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">
                  Completed
                </p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.completed}
                </h3>
              </div>
              <CheckCircle size={20} className="text-green-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">
                  Pending
                </p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.pending}
                </h3>
              </div>
              <Clock size={20} className="text-blue-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-4 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">
                  Overdue
                </p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.overdue}
                </h3>
              </div>
              <AlertCircle size={20} className="text-red-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase mb-1">
                  Total Received
                </p>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  ${(stats.totalReceived / 1000).toFixed(1)}K
                </h3>
              </div>
              <DollarSign size={20} className="text-purple-600" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <Input
          placeholder="Search by customer, invoice, or payment ID..."
          startContent={<Search size={18} />}
          value={searchValue}
          onValueChange={setSearchValue}
          size="sm"
          className="sm:flex-1"
        />
        <Select
          placeholder="All Statuses"
          selectedKeys={selectedStatus ? [selectedStatus] : []}
          onChange={(e) => setSelectedStatus(e.target.value)}
          size="sm"
          className="sm:w-40"
        >
          <SelectItem key="COMPLETED" textValue="Completed">Completed</SelectItem>
          <SelectItem key="PENDING" textValue="Pending">Pending</SelectItem>
          <SelectItem key="OVERDUE" textValue="Overdue">Overdue</SelectItem>
          <SelectItem key="REFUNDED" textValue="Refunded">Refunded</SelectItem>
        </Select>
      </motion.div>

      {/* Payments Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="bg-white dark:bg-gray-800">
          <Table
            aria-label="Payments table"
            classNames={{
              base: 'dark:bg-gray-800',
              table: 'dark:bg-gray-800',
              thead: '[&>tr]:first:bg-gray-100 dark:[&>tr]:first:bg-gray-700',
              th: 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
            }}
          >
            <TableHeader>
              <TableColumn>Payment ID</TableColumn>
              <TableColumn>Customer</TableColumn>
              <TableColumn>Invoice</TableColumn>
              <TableColumn>Amount</TableColumn>
              <TableColumn>Method</TableColumn>
              <TableColumn>Status</TableColumn>
              <TableColumn>Due Date</TableColumn>
              <TableColumn>Actions</TableColumn>
            </TableHeader>
            <TableBody
              items={filteredPayments}
              emptyContent="No payments found"
            >
              {(payment) => (
                <TableRow key={payment.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <TableCell>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {payment.id}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {payment.customer}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {payment.email}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {payment.invoiceId}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {payment.amount.toLocaleString()} {payment.currency}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {payment.method}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="sm"
                      color={getStatusColor(payment.status)}
                      variant="flat"
                    >
                      {payment.status}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(payment.dueDate).toLocaleDateString()}
                    </p>
                  </TableCell>
                  <TableCell>
                    <motion.div whileHover={{ scale: 1.05 }}>
                      <Button
                        isIconOnly
                        variant="light"
                        size="sm"
                        startContent={<Eye size={16} />}
                        onPress={() => handleViewPayment(payment)}
                      />
                    </motion.div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </motion.div>

      {/* Payment Detail Modal */}
      <PaymentDetailModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        payment={selectedPayment}
      />
    </div>
  );
};

export default PaymentsPage;
