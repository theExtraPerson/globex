/**
 * Admin Quotes Management Page
 * Quote approval workflow with CRUD operations
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Card, Button, Table, TableHeader, TableColumn, TableBody, TableRow,
  TableCell, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter,
  Input, Select, SelectItem, Chip, Textarea, useDisclosure, Pagination,
  Badge, Skeleton, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem
} from '@heroui/react';
import {
  Search, CheckCircle, XCircle, Eye, FileText, DollarSign, Calendar,
  AlertCircle, RefreshCw, Download, Clock, MapPin, WeightIcon, Filter,
  MoreHorizontal
} from 'lucide-react';
import { useAdmin } from '../contexts/AdminContext';
import { quoteService } from '../services/quoteService';
import { AdminQuote, QuoteStatus } from '../types/admin';
import { PaginatedResponse } from '../services/api';

const getStatusColor = (status: QuoteStatus) => {
  const colors = {
    PENDING: 'warning' as const,
    ACCEPTED: 'success' as const,
    CONVERTED: 'success' as const,
    REJECTED: 'danger' as const,
    EXPIRED: 'secondary' as const,
  };
  return colors[status] ?? 'default' as const;
};

interface QuoteDetailModalProps {
  quote: AdminQuote | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove?: (quoteId: string, notes: string) => void;
  onReject?: (quoteId: string, reason: string) => void;
}

const QuoteDetailModal: React.FC<QuoteDetailModalProps> = ({
  quote,
  isOpen,
  onOpenChange,
  onApprove,
  onReject,
}) => {
  const [notes, setNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  if (!quote) return null;

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-primary" />
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Quote Details
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {quote.id}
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
                      {quote.origin}
                    </p>
                  </div>
                  <MapPin className="w-6 h-6 text-blue-500 mx-4" />
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1 text-right">TO</p>
                    <p className="font-semibold text-gray-900 dark:text-white text-right">
                      {quote.destination}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quote Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Weight</p>
                  <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <WeightIcon className="w-4 h-4" />
                    {quote.weight} kg
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Dimensions</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {quote.dimensions || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Created Date</p>
                  <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {quote.createdAt.toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Valid Until</p>
                  <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {quote.validUntil.toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Pricing */}
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Total Price</span>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <span className="text-2xl font-bold text-primary">
                      ${quote.cadPrice.toFixed(2)} CAD
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  ≈ UGX {quote.ugxPrice.toLocaleString()}
                </p>
              </div>

              {/* Customer Info */}
              <div className="border-t dark:border-gray-700 pt-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Customer</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {quote.customerName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {quote.customerEmail}
                </p>
              </div>

              {/* Description */}
              {quote.description && (
                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Description</p>
                  <p className="text-gray-900 dark:text-white">{quote.description}</p>
                </div>
              )}

              {/* Status Update Section */}
              {quote.status === 'PENDING' && (
                <div className="border-t dark:border-gray-700 pt-4 space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-900 dark:text-white mb-2 block">
                      Approval Notes (Optional)
                    </label>
                    <Textarea
                      placeholder="Add any notes or special instructions..."
                      value={notes}
                      onValueChange={setNotes}
                      minRows={3}
                      size="sm"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-900 dark:text-white mb-2 block">
                      Rejection Reason (If Rejecting)
                    </label>
                    <Textarea
                      placeholder="Provide reason for rejection..."
                      value={rejectionReason}
                      onValueChange={setRejectionReason}
                      minRows={2}
                      size="sm"
                    />
                  </div>
                </div>
              )}
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onClick={onClose}>
                Close
              </Button>
              {quote.status === 'PENDING' && (
                <>
                  <Button
                    color="danger"
                    variant="bordered"
                    onClick={() => {
                      onReject?.(quote.id, rejectionReason);
                      onClose();
                    }}
                    startContent={<XCircle size={18} />}
                  >
                    Reject
                  </Button>
                  <Button
                    color="success"
                    onClick={() => {
                      onApprove?.(quote.id, notes);
                      onClose();
                    }}
                    startContent={<CheckCircle size={18} />}
                  >
                    Approve Quote
                  </Button>
                </>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export const QuotesPage: React.FC = () => {
  const { hasPermission, currentUser } = useAdmin();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [isLoading, setIsLoading] = useState(true);
  const [quotesData, setQuotesData] = useState<PaginatedResponse<AdminQuote> | null>(null);
  const [selectedQuote, setSelectedQuote] = useState<AdminQuote | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Set<string>>(new Set(['PENDING']));
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const rowsPerPage = 20;

  // Load quotes from API
  useEffect(() => {
    const loadQuotes = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const statusValues = Array.from(statusFilter);
        const response = await quoteService.getQuotes({
          status: statusValues[0] as QuoteStatus,
          page,
          limit: rowsPerPage,
          search: searchQuery || undefined,
        });

        setQuotesData(response);
      } catch (err) {
        console.error('Failed to load quotes:', err);
        setError(err instanceof Error ? err.message : 'Failed to load quotes');
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(loadQuotes, 300);
    return () => clearTimeout(debounceTimer);
  }, [page, statusFilter, searchQuery]);

  const handleViewDetails = async (quote: AdminQuote) => {
    try {
      const fullQuote = await quoteService.getQuote(quote.id);
      setSelectedQuote(fullQuote);
      onOpen();
    } catch (err) {
      console.error('Failed to load quote details:', err);
      alert('Failed to load quote details');
    }
  };

  const handleApprove = async (quoteId: string, notes: string) => {
    try {
      await quoteService.approveQuote(quoteId, notes);
      // Refresh the list
      const response = await quoteService.getQuotes({
        page,
        limit: rowsPerPage,
        status: statusFilter.has('PENDING') ? 'PENDING' : undefined,
      });
      setQuotesData(response);
      alert('Quote approved successfully! Converting to shipment...');
    } catch (err) {
      console.error('Failed to approve quote:', err);
      alert('Failed to approve quote');
    }
  };

  const handleReject = async (quoteId: string, reason: string) => {
    try {
      await quoteService.rejectQuote(quoteId, reason || 'No reason provided');
      // Refresh the list
      const response = await quoteService.getQuotes({
        page,
        limit: rowsPerPage,
        status: statusFilter.has('PENDING') ? 'PENDING' : undefined,
      });
      setQuotesData(response);
      alert('Quote rejected successfully');
    } catch (err) {
      console.error('Failed to reject quote:', err);
      alert('Failed to reject quote');
    }
  };

  const handleExport = async () => {
    try {
      const statusValues = Array.from(statusFilter);
      const response = await quoteService.getQuotes({
        page: 1,
        limit: 100,
        status: statusValues[0] as QuoteStatus,
      });

      const blob = new Blob([JSON.stringify(response.data, null, 2)], {
        type: 'application/json',
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `quotes-${new Date().toISOString().split('T')[0]}.json`;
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

  const filteredQuotes = quotesData?.data || [];
  const totalItems = quotesData?.total || 0;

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
              {isLoading ? 'Loading...' : `${totalItems} quotes`}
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
          placeholder="Search by origin, destination, customer..."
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
          {['PENDING', 'ACCEPTED', 'CONVERTED', 'REJECTED', 'EXPIRED'].map((status) => (
            <SelectItem key={status} textValue={status}>
              {status}
            </SelectItem>
          ))}
        </Select>

        {statusFilter.size > 0 && (
          <Button
            isIconOnly
            variant="light"
            size="sm"
            onClick={() => setStatusFilter(new Set())}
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
        <Card className="p-4 bg-warning/10 border border-warning/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-warning-600 dark:text-warning-400">Pending</p>
              <p className="text-2xl font-bold text-warning-700 dark:text-warning-300">
                {quotesData?.data.filter(q => q.status === 'PENDING').length || 0}
              </p>
            </div>
            <Clock className="w-8 h-8 text-warning-500" />
          </div>
        </Card>

        <Card className="p-4 bg-success/10 border border-success/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-success-600 dark:text-success-400">Accepted</p>
              <p className="text-2xl font-bold text-success-700 dark:text-success-300">
                {quotesData?.data.filter(q => q.status === 'ACCEPTED').length || 0}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-success-500" />
          </div>
        </Card>

        <Card className="p-4 bg-danger/10 border border-danger/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-danger-600 dark:text-danger-400">Rejected</p>
              <p className="text-2xl font-bold text-danger-700 dark:text-danger-300">
                {quotesData?.data.filter(q => q.status === 'REJECTED').length || 0}
              </p>
            </div>
            <XCircle className="w-8 h-8 text-danger-500" />
          </div>
        </Card>

        <Card className="p-4 bg-secondary/10 border border-secondary/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">Total Value</p>
              <p className="text-2xl font-bold text-secondary-700 dark:text-secondary-300">
                ${filteredQuotes.reduce((sum, q) => sum + q.cadPrice, 0).toFixed(0)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-secondary-500" />
          </div>
        </Card>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="p-0 bg-white dark:bg-gray-800 overflow-hidden">
          <Table aria-label="Quotes table">
            <TableHeader>
              <TableColumn>QUOTE ID</TableColumn>
              <TableColumn>CUSTOMER</TableColumn>
              <TableColumn>ROUTE</TableColumn>
              <TableColumn>WEIGHT</TableColumn>
              <TableColumn>PRICE</TableColumn>
              <TableColumn>STATUS</TableColumn>
              <TableColumn>VALID UNTIL</TableColumn>
              <TableColumn className="w-12">ACTIONS</TableColumn>
            </TableHeader>
            <TableBody
              emptyContent={isLoading ? "Loading quotes..." : "No quotes found"}
              isLoading={isLoading}
            >
              {filteredQuotes.map((quote) => (
                <TableRow key={quote.id}>
                  <TableCell>
                    <div className="font-mono text-sm font-semibold">
                      {quote.id.slice(0, 8)}...
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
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
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {quote.weight} kg
                    </span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-semibold text-primary">
                        ${quote.cadPrice.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        UGX {quote.ugxPrice.toLocaleString()}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip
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
                          onClick={() => handleViewDetails(quote)}
                        >
                          View Details
                        </DropdownItem>
                        {(() => {
                          if (quote.status === 'PENDING') {
                            return (
                              <>
                                <DropdownItem
                                  key="approve"
                                  startContent={<CheckCircle size={16} className="text-success" />}
                                  className="text-success"
                                  onClick={() => handleApprove(quote.id, '')}
                                >
                                  Approve
                                </DropdownItem>
                                <DropdownItem
                                  key="reject"
                                  startContent={<XCircle size={16} className="text-danger" />}
                                  className="text-danger"
                                  onClick={() => handleReject(quote.id, '')}
                                >
                                  Reject
                                </DropdownItem>
                              </>
                            );
                          }
                          return null;
                        })()}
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
      <QuoteDetailModal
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
