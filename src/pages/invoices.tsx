import React from 'react';
import { Card, CardBody } from '@heroui/react';
import { Download, Eye } from 'lucide-react';

export const InvoicesPage: React.FC = () => {
  const invoices = [
    {
      id: 'INV-001',
      date: '2024-01-15',
      amount: '$1,250.00',
      status: 'Paid',
      description: 'Freight Services - Toronto to Kampala'
    },
    {
      id: 'INV-002',
      date: '2024-01-10',
      amount: '$850.00',
      status: 'Pending',
      description: 'Air Freight - Vancouver to Entebbe'
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Invoices</h1>
        <p className="text-default-500">Manage your freight service invoices</p>
      </div>

      <div className="grid gap-4">
        {invoices.map((invoice) => (
          <Card key={invoice.id} className="p-4">
            <CardBody>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{invoice.id}</h3>
                  <p className="text-default-500">{invoice.description}</p>
                  <p className="text-sm text-default-400">Date: {invoice.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-primary">{invoice.amount}</p>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    invoice.status === 'Paid' 
                      ? 'bg-success-100 text-success-800' 
                      : 'bg-warning-100 text-warning-800'
                  }`}>
                    {invoice.status}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button className="flex items-center gap-2 px-3 py-1 bg-primary text-white rounded-md text-sm">
                  <Eye className="w-4 h-4" />
                  View
                </button>
                <button className="flex items-center gap-2 px-3 py-1 bg-default-100 text-foreground rounded-md text-sm">
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
};
