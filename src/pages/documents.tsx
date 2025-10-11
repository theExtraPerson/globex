import React from 'react';
import { Card, CardBody, CardHeader } from '@heroui/react';
import { FileText, Download, Upload, Folder } from 'lucide-react';

export const DocumentsPage: React.FC = () => {
  const documents = [
    {
      name: 'Bill of Lading - GLX-123456',
      type: 'PDF',
      size: '2.3 MB',
      date: '2024-01-15',
      category: 'Shipping Documents'
    },
    {
      name: 'Commercial Invoice - INV-001',
      type: 'PDF',
      size: '1.8 MB',
      date: '2024-01-14',
      category: 'Financial Documents'
    },
    {
      name: 'Customs Declaration',
      type: 'PDF',
      size: '1.2 MB',
      date: '2024-01-13',
      category: 'Customs Documents'
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Documents</h1>
        <p className="text-default-500">Access and manage your shipping documents</p>
      </div>

      <div className="grid gap-4">
        {documents.map((doc, index) => (
          <Card key={index} className="p-4">
            <CardBody>
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  <FileText className="w-8 h-8 text-primary mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold">{doc.name}</h3>
                    <p className="text-default-500">{doc.category}</p>
                    <p className="text-sm text-default-400">
                      {doc.type} • {doc.size} • {doc.date}
                    </p>
                  </div>
                </div>
                <button className="flex items-center gap-2 px-3 py-1 bg-primary text-white rounded-md text-sm">
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <Card className="border-dashed border-2 border-default-300">
          <CardBody className="text-center p-8">
            <Upload className="w-12 h-12 text-default-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload New Document</h3>
            <p className="text-default-500 mb-4">
              Drag and drop files here or click to browse
            </p>
            <button className="px-4 py-2 bg-primary text-white rounded-md">
              Choose Files
            </button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
