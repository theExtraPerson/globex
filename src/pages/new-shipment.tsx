import React, { useState } from 'react';
import { Card, CardBody, CardHeader, Input, Button, Select, SelectItem, Textarea } from '@heroui/react';
import { Package, MapPin, DollarSign } from 'lucide-react';

export const NewShipmentPage: React.FC = () => {
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    weight: '',
    dimensions: '',
    description: '',
    serviceType: '',
    value: ''
  });

  const serviceTypes = [
    { key: 'sea_freight', label: 'Sea Freight' },
    { key: 'air_freight', label: 'Air Freight' },
    { key: 'road_transport', label: 'Road Transport' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log('Form submitted:', formData);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">New Shipment</h1>
        <p className="text-default-500">Create a new freight shipment request</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6">
          {/* Origin & Destination */}
          <Card>
            <CardHeader className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">Origin & Destination</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Origin"
                  placeholder="Enter origin city/country"
                  value={formData.origin}
                  onChange={(e) => setFormData({...formData, origin: e.target.value})}
                  required
                />
                <Input
                  label="Destination"
                  placeholder="Enter destination city/country"
                  value={formData.destination}
                  onChange={(e) => setFormData({...formData, destination: e.target.value})}
                  required
                />
              </div>
            </CardBody>
          </Card>

          {/* Shipment Details */}
          <Card>
            <CardHeader className="flex items-center gap-3">
              <Package className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">Shipment Details</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Weight (kg)"
                  placeholder="Enter weight"
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({...formData, weight: e.target.value})}
                  required
                />
                <Input
                  label="Dimensions (L x W x H)"
                  placeholder="e.g., 100x50x30 cm"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({...formData, dimensions: e.target.value})}
                  required
                />
              </div>
              <Textarea
                label="Description"
                placeholder="Describe the contents of your shipment"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
              />
            </CardBody>
          </Card>

          {/* Service & Value */}
          <Card>
            <CardHeader className="flex items-center gap-3">
              <DollarSign className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">Service & Value</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Select
                  label="Service Type"
                  placeholder="Select service type"
                  value={formData.serviceType}
                  onChange={(e) => setFormData({...formData, serviceType: e.target.value})}
                  required
                >
                  {serviceTypes.map((type) => (
                    <SelectItem key={type.key} >
                      {type.label}
                    </SelectItem>
                  ))}
                </Select>
                <Input
                  label="Declared Value (CAD)"
                  placeholder="Enter declared value"
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData({...formData, value: e.target.value})}
                  required
                />
              </div>
            </CardBody>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button
              type="submit"
              color="primary"
              size="lg"
              className="px-8"
            >
              Create Shipment
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
