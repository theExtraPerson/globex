/**
 * Admin Quotes Management
 * Quote approval, rejection, and management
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
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Textarea,
  useDisclosure,
  Pagination,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Select,
  SelectItem
} from '@heroui/react';
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Eye,
  MoreHorizontal,
  Filter
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
import { AdminQuote, QuoteStatus } from '../types/admin';

// Mock quotes data
const MOCK_QUOTES: AdminQuote[] = [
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

const getStatusColor = (status: QuoteStatus) => {
  const colors: Record<QuoteStatus, 'success' | 'warning' | 'danger' | 'secondary'> = {
    'PENDING': 'warning',
    'ACCEPTED': 'success',
    'CONVERTED': 'success',
    'EXPIRED': 'danger',
    'REJECTED': 'danger'
  };
  return colors[status];
};

const getStatusIcon = (status: QuoteStatus) => {
  const icons = {
    'PENDING': <Clock size={16} />,
    'ACCEPTED': <CheckCircle size={16} />,
    'CONVERTED': <CheckCircle size={16} />,
    'EXPIRED': <XCircle size={16} />,
    'REJECTED': <XCircle size={16} />
  };
  return icons[status];
};

// ========== QUOTE DECISION MODAL ==========

interface QuoteDecisionModalProps {
  quote: AdminQuote | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove?: (quoteId: string, notes: string) => void;
  onReject?: (quoteId: string, reason: string) => void;
}

const QuoteDecisionModal: React.FC<QuoteDecisionModalProps> = ({
  quote,
  isOpen,
  onOpenChange,
  onApprove,
  onReject
}) => {
  const [decision, setDecision] = useState<'approve' | 'reject' | null>(null);
  const [notes, setNotes] = useState('');

  if (!quote) return null;

  const isValidPrice = quote.cadPrice > 0 && quote.ugxPrice > 0;

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Review Quote
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {quote.customerName}
                </p>
              </div>
            </ModalHeader>
            <ModalBody className="space-y-4">
              {/* Quote Summary */}
              <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">FROM</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {quote.origin}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">TO</p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {quote.destination}
                    </p>
                  </div>
                </div>

                <div className="border-t dark:border-gray-600 pt-3">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    WEIGHT & DIMENSIONS
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {quote.weight}kg • {quote.dimensions}
                  </p>
                </div>

                <div className="border-t dark:border-gray-600 pt-3">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    PRICING
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">CAD</p>
                      <p className="font-bold text-lg text-green-600">
                        ${quote.cadPrice.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">UGX</p>
                      <p className="font-bold text-lg text-green-600">
                        UGX {(quote.ugxPrice / 1000000).toFixed(2)}M
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decision Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  color="success"
                  variant={decision === 'approve' ? 'solid' : 'bordered'}
                  startContent={<CheckCircle size={18} />}
                  onClick={() => setDecision('approve')}
                  className="text-white"
                >
                  Approve
                </Button>
                <Button
                  color="danger"
                  variant={decision === 'reject' ? 'solid' : 'bordered'}
                  startContent={<XCircle size={18} />}
                  onClick={() => setDecision('reject')}
                  className="text-white"
                >
                  Reject
                </Button>
              </div>

              {/* Notes */}
              {decision && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <Textarea
                    label={decision === 'approve' ? 'Approval Notes' : 'Rejection Reason'}
                    placeholder={decision === 'approve' ? 
                      'Optional notes for customer...' : 
                      'Explain why quote is rejected...'}
                    value={notes}
                    onValueChange={setNotes}
                    minRows={3}
                    size="sm"
                  />
                </motion.div>
              )}
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onClick={onClose}>
                Cancel
              </Button>
              {decision === 'approve' && (
                <Button
                  color="success"
                  onClick={() => {
                    onApprove?.(quote.id, notes);
                    onClose();
                  }}
                  className="text-white"
                >
                  Approve Quote
                </Button>
              )}
              {decision === 'reject' && (
                <Button
                  color="danger"
                  onClick={() => {
                    onReject?.(quote.id, notes);
                    onClose();
                  }}
                  className="text-white"
                >
                  Reject Quote
                </Button>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

// ========== MAIN QUOTES PAGE ==========

export const QuotesPage: React.FC = () => {
  const { hasPermission } = useAdmin();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuote, setSelectedQuote] = useState<AdminQuote | null>(null);
  const [statusFilter, setStatusFilter] = useState<Set<string>>(new Set(['PENDING']));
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

  const handleApprove = (quoteId: string, notes: string) => {
    console.log('Approved quote', quoteId, 'with notes:', notes);
    alert(`Quote ${quoteId} approved!`);
  };

  const handleReject = (quoteId: string, reason: string) => {
    console.log('Rejected quote', quoteId, 'with reason:', reason);
    alert(`Quote ${quoteId} rejected!`);
  };

  const canApproveQuotes = hasPermission('canApproveQuotes');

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
              Quotes
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {MOCK_QUOTES.filter(q => q.status === 'PENDING').length} pending approval
            </p>
          </div>
          {canApproveQuotes && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-3 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                <span className="font-bold">
                  {MOCK_QUOTES.filter(q => q.status === 'PENDING').length}
                </span> quotes awaiting your approval
              </p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <Input
          placeholder="Search customer, routes..."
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
          {['PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED'].map(status => (
            <SelectItem key={status} textValue={status}>
              {status}
            </SelectItem>
          ))}
        </Select>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="p-0 bg-white dark:bg-gray-800 overflow-hidden">
          <Table
            aria-label="Quotes table"
            classNames={{
              th: 'bg-gray-100 dark:bg-gray-700/50',
              tr: 'hover:bg-gray-50 dark:hover:bg-gray-700/50 transition'
            }}
          >
            <TableHeader>
              <TableColumn>CUSTOMER</TableColumn>
              <TableColumn>ROUTE</TableColumn>
              <TableColumn>WEIGHT</TableColumn>
              <TableColumn>PRICING (CAD)</TableColumn>
              <TableColumn>STATUS</TableColumn>
              <TableColumn>EXPIRES</TableColumn>
              <TableColumn className="w-12">ACTIONS</TableColumn>
            </TableHeader>
            <TableBody emptyContent="No quotes found">
              {paginatedQuotes.map((quote) => (
                <TableRow key={quote.id}>
                  <TableCell>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {quote.customerName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {quote.customerEmail}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="text-gray-900 dark:text-white">{quote.origin}</p>
                      <p className="text-gray-600 dark:text-gray-400">→ {quote.destination}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {quote.weight}kg
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="font-bold text-green-600">
                        ${quote.cadPrice.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        UGX {(quote.ugxPrice / 1000000).toFixed(1)}M
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip
                      startContent={getStatusIcon(quote.status)}
                      color={getStatusColor(quote.status)}
                      variant="flat"
                      size="sm"
                    >
                      {quote.status}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {quote.validUntil.toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    {canApproveQuotes && quote.status === 'PENDING' && (
                      <Button
                        isIconOnly
                        size="sm"
                        color="primary"
                        variant="light"
                        onClick={() => {
                          setSelectedQuote(quote);
                          onOpen();
                        }}
                      >
                        <Eye size={16} />
                      </Button>
                    )}
                    {!canApproveQuotes && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        No action
                      </span>
                    )}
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
          total={Math.ceil(filteredQuotes.length / rowsPerPage)}
          page={page}
          onChange={setPage}
        />
      </div>

      {/* Decision Modal */}
      <QuoteDecisionModal
        quote={selectedQuote}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};

export default QuotesPage;
