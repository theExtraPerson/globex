import React, { useState } from 'react';
import { Card, CardBody, CardHeader, Button, Divider, Badge, Modal, ModalContent, ModalHeader, ModalBody, useDisclosure, Spinner } from '@heroui/react';
import { FileText, Download, Upload, Folder, Trash2, Calendar, HardDrive, Eye, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  category: string;
  uploadedBy?: string;
}

interface DocumentCategory {
  name: string;
  icon: React.ReactNode;
  color: string;
  count: number;
}

export const DocumentsPage: React.FC = () => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Bill of Lading - GLX-123456',
      type: 'PDF',
      size: '2.3 MB',
      date: '2024-01-15',
      category: 'Shipping Documents',
      uploadedBy: 'System'
    },
    {
      id: '2',
      name: 'Commercial Invoice - INV-001',
      type: 'PDF',
      size: '1.8 MB',
      date: '2024-01-14',
      category: 'Financial Documents',
      uploadedBy: 'John Doe'
    },
    {
      id: '3',
      name: 'Customs Declaration',
      type: 'PDF',
      size: '1.2 MB',
      date: '2024-01-13',
      category: 'Customs Documents',
      uploadedBy: 'System'
    },
    {
      id: '4',
      name: 'Packing List - PACK-001',
      type: 'PDF',
      size: '0.9 MB',
      date: '2024-01-12',
      category: 'Shipping Documents',
      uploadedBy: 'Jane Smith'
    }
  ]);

  const categories: DocumentCategory[] = [
    {
      name: 'Shipping Documents',
      icon: <Folder className="w-6 h-6" />,
      color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',
      count: documents.filter(d => d.category === 'Shipping Documents').length
    },
    {
      name: 'Financial Documents',
      icon: <FileText className="w-6 h-6" />,
      color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600',
      count: documents.filter(d => d.category === 'Financial Documents').length
    },
    {
      name: 'Customs Documents',
      icon: <FileText className="w-6 h-6" />,
      color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600',
      count: documents.filter(d => d.category === 'Customs Documents').length
    }
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    setUploadedFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setUploadedFiles(files);
    }
  };

  const handleUpload = async () => {
    if (uploadedFiles.length === 0) return;
    
    setIsUploading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Add files to documents list
      const newDocs = uploadedFiles.map((file, idx) => ({
        id: `doc-${Date.now()}-${idx}`,
        name: file.name,
        type: file.type.split('/').pop() || 'Unknown',
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        date: new Date().toISOString().split('T')[0],
        category: 'Shipping Documents',
        uploadedBy: 'You'
      }));
      
      setDocuments(prev => [...newDocs, ...prev]);
      setUploadedFiles([]);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = (doc: Document) => {
    console.log('Downloading:', doc.name);
  };

  const handleDelete = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <motion.div variants={itemVariants} className="space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
            Documents
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Access and manage your shipping documents securely
          </p>
        </motion.div>

        {/* Categories Overview */}
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <Card key={cat.name} className="border border-gray-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
                <CardBody className="p-6">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${cat.color}`}>
                    {cat.icon}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-medium">{cat.name}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{cat.count}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">documents</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Upload Area */}
        <motion.div variants={itemVariants}>
          <Card className={`border-2 transition-all ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-dashed border-gray-300 dark:border-slate-700'}`}>
            <CardBody className="text-center p-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Upload className="w-12 h-12 text-blue-600 dark:text-blue-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Upload New Documents</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Drag and drop files here or click to browse
                </p>
              </motion.div>
              
              {uploadedFiles.length > 0 && (
                <div className="mt-4 text-left bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    {uploadedFiles.length} file(s) selected:
                  </p>
                  <div className="space-y-1">
                    {uploadedFiles.map((file, idx) => (
                      <p key={idx} className="text-sm text-gray-600 dark:text-gray-400">
                        • {file.name}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
                <label className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  Choose Files
                  <input
                    type="file"
                    multiple
                    onChange={handleFileSelect}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className="hidden"
                  />
                </label>
                {uploadedFiles.length > 0 && (
                  <Button
                    color="success"
                    onClick={handleUpload}
                    isLoading={isUploading}
                    className="px-6 py-3 font-semibold"
                  >
                    {isUploading ? 'Uploading...' : 'Upload Files'}
                  </Button>
                )}
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Documents List */}
        <motion.div variants={itemVariants}>
          <Card className="border border-gray-200 dark:border-slate-700">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-orange-50 dark:from-slate-800 dark:to-slate-700 px-6 py-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                All Documents ({documents.length})
              </h2>
            </CardHeader>
            <Divider />
            <CardBody className="p-0">
              {documents.length > 0 ? (
                <div className="space-y-2 p-4">
                  {documents.map((doc) => (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex justify-between items-start p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors border border-transparent hover:border-gray-200 dark:hover:border-slate-600"
                    >
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg mt-1">
                          <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{doc.name}</h3>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <Badge
                              variant="flat"
                              size="sm"
                              className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                            >
                              {doc.category}
                            </Badge>
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <HardDrive className="w-3 h-3" /> {doc.size}
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {doc.date}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          isIconOnly
                          variant="flat"
                          size="sm"
                          onClick={() => {
                            setSelectedDocument(doc);
                            onOpen();
                          }}
                          className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          isIconOnly
                          variant="flat"
                          size="sm"
                          onClick={() => handleDownload(doc)}
                          className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          isIconOnly
                          variant="flat"
                          size="sm"
                          onClick={() => handleDelete(doc.id)}
                          className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Folder className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 font-medium">No documents yet</p>
                  <p className="text-sm text-gray-400 dark:text-gray-500">Upload your first document to get started</p>
                </div>
              )}
            </CardBody>
          </Card>
        </motion.div>
      </div>

      {/* Document Preview Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
        <ModalContent>
          <ModalHeader className="flex gap-3 items-center">
            <FileText className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-lg font-semibold">{selectedDocument?.name}</p>
              <p className="text-sm text-gray-500">{selectedDocument?.category}</p>
            </div>
          </ModalHeader>
          <Divider />
          <ModalBody className="py-6">
            <div className="space-y-4">
              <div className="bg-gray-100 dark:bg-slate-700 rounded-lg p-8 flex items-center justify-center min-h-[300px]">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">Document preview not available</p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">{selectedDocument?.type} • {selectedDocument?.size}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Uploaded By</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{selectedDocument?.uploadedBy}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Date</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{selectedDocument?.date}</p>
                </div>
              </div>
            </div>
          </ModalBody>
          <Divider />
          <div className="flex gap-2 p-6">
            <Button
              color="primary"
              onClick={() => selectedDocument && handleDownload(selectedDocument)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              startContent={<Download className="w-4 h-4" />}
            >
              Download
            </Button>
            <Button color="default" variant="light" onPress={() => onOpenChange()}>
              Close
            </Button>
          </div>
        </ModalContent>
      </Modal>
    </motion.div>
  );
};
