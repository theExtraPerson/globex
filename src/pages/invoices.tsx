import React, { useState } from 'react';
import { Card, CardBody, Spinner, Button, Chip, Pagination } from '@heroui/react';
import { Download, Eye, FileText, AlertCircle, CreditCard } from 'lucide-react';
import { useGetInvoices } from '../hooks/useInvoices';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export const InvoicesPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const { data: response, isLoading, isError, error } = useGetInvoices(page);

  const invoices = response?.data || [];
  const totalPages = response?.pages || 1;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'success';
      case 'PENDING': return 'warning';
      case 'OVERDUE': return 'danger';
      case 'CANCELLED': return 'default';
      default: return 'default';
    }
  };

  const handlePayNow = (id: string) => {
    navigate(`/payment/${id}`);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Spinner color="warning" size="lg" />
        <p className="text-default-500 font-medium">Loading your invoices...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="bg-danger/10 border-none">
          <CardBody className="flex flex-col items-center py-10 space-y-4">
            <AlertCircle className="w-12 h-12 text-danger" />
            <div className="text-center">
              <h3 className="text-xl font-bold text-danger">Failed to load invoices</h3>
              <p className="text-danger/80 mt-1">{(error as any)?.message || 'Something went wrong while fetching your billing data.'}</p>
            </div>
            <Button color="danger" variant="flat" onClick={() => window.location.reload()}>Try Again</Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Invoices</h1>
          <p className="text-default-500">Manage your billing and freight service payments</p>
        </div>
        <div className="flex items-center bg-default-100 rounded-lg p-1">
          <Button variant="light" size="sm" className="font-medium">All</Button>
          <Button variant="light" size="sm" className="text-default-500">Unpaid</Button>
          <Button variant="light" size="sm" className="text-default-500">Paid</Button>
        </div>
      </div>

      {invoices.length > 0 ? (
        <div className="space-y-4">
          <div className="grid gap-4">
            {invoices.map((invoice) => (
              <Card key={invoice.id} className="p-2 hover:shadow-md transition-shadow">
                <CardBody>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-default-100 rounded-xl">
                        <FileText className="w-6 h-6 text-default-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold">{invoice.invoiceNumber || `INV-${invoice.id.slice(0, 8).toUpperCase()}`}</h3>
                          <Chip size="sm" color={getStatusColor(invoice.status)} variant="flat" className="font-semibold uppercase tracking-wider">
                            {invoice.status}
                          </Chip>
                        </div>
                        <p className="text-default-500 text-sm mt-0.5">
                          {invoice.shipment?.trackingNumber ? `Shipment: ${invoice.shipment.trackingNumber}` : 'General Freight Services'}
                        </p>
                        <p className="text-xs text-default-400 mt-1">
                          Due Date: {format(new Date(invoice.dueDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4">
                      <div className="text-left md:text-right">
                        <p className="text-2xl font-black text-primary">
                          {invoice.currency} {invoice.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                        {invoice.paidAt && (
                          <p className="text-xs text-success font-medium">
                            Paid on {format(new Date(invoice.paidAt), 'MMM dd, yyyy')}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {invoice.status === 'PENDING' || invoice.status === 'OVERDUE' ? (
                          <Button
                            color="primary"
                            size="sm"
                            startContent={<CreditCard className="w-4 h-4" />}
                            onClick={() => handlePayNow(invoice.id)}
                            className="font-bold shadow-lg shadow-primary/20"
                          >
                            Pay Now
                          </Button>
                        ) : null}
                        <Button isIconOnly variant="flat" size="sm" className="bg-default-100"><Eye className="w-4 h-4" /></Button>
                        <Button isIconOnly variant="flat" size="sm" className="bg-default-100"><Download className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <Pagination
                total={totalPages}
                page={page}
                onChange={setPage}
                color="warning"
                variant="flat"
                showControls
              />
            </div>
          )}
        </div>
      ) : (
        <Card className="bg-default-50 border-dashed border-2 border-default-200 shadow-none">
          <CardBody className="flex flex-col items-center py-20 space-y-4 text-center">
            <div className="p-5 bg-default-100 rounded-full">
              <FileText className="w-12 h-12 text-default-300" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-default-600">No invoices yet</h3>
              <p className="text-default-400 mt-1 max-w-sm">When you book shipments or receive services, your invoices will appear here for payment and history.</p>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
