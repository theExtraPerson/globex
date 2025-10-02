import React from 'react';
import { 
  Modal, 
  ModalContent, 
  ModalHeader, 
  ModalBody, 
  ModalFooter, 
  Button, 
  Input, 
  Textarea, 
  Select, 
  SelectItem, 
  Card, 
  CardBody, 
  RadioGroup,
  Radio,
  Checkbox
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { shipmentManager } from '../../utils/dataManager';
import { useAuth } from '../../contexts/AuthContext';

interface ShipmentBookingModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (shipment: any) => void;
}

interface BookingForm {
  // Origin & Destination
  originCountry: string;
  originCity: string;
  originAddress: string;
  destinationCountry: string;
  destinationCity: string;
  destinationAddress: string;
  
  // Shipment Details
  shipmentType: 'sea_freight' | 'air_freight' | 'road_transport';
  packageType: 'box' | 'envelope' | 'pallet' | 'container' | 'other';
  weight: string;
  dimensions: string;
  description: string;
  declaredValue: string;
  
  // Special Services
  insurance: boolean;
  customsClearance: boolean;
  doorToDoor: boolean;
  expressHandling: boolean;
  
  // Contact Information
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  receiverName: string;
  receiverPhone: string;
  receiverEmail: string;
}

const initialForm: BookingForm = {
  originCountry: '',
  originCity: '',
  originAddress: '',
  destinationCountry: '',
  destinationCity: '',
  destinationAddress: '',
  shipmentType: 'sea_freight',
  packageType: 'box',
  weight: '',
  dimensions: '',
  description: '',
  declaredValue: '',
  insurance: false,
  customsClearance: true,
  doorToDoor: false,
  expressHandling: false,
  senderName: '',
  senderPhone: '',
  senderEmail: '',
  receiverName: '',
  receiverPhone: '',
  receiverEmail: ''
};

export const ShipmentBookingModal: React.FC<ShipmentBookingModalProps> = ({
  isOpen,
  onOpenChange,
  onSuccess
}) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = React.useState(1);
  const [form, setForm] = React.useState<BookingForm>(initialForm);
  const [isLoading, setIsLoading] = React.useState(false);
  const [estimatedCost, setEstimatedCost] = React.useState<{ cad: number; ugx: number } | null>(null);

  const totalSteps = 4;

  // Exchange rate and pricing
  const CAD_TO_UGX_RATE = 2800;
  const basePricing = {
    sea_freight: 12, // CAD per kg
    air_freight: 25, // CAD per kg
    road_transport: 18 // CAD per kg
  };

  const countries = [
    { value: 'canada', label: 'Canada' },
    { value: 'uganda', label: 'Uganda' },
    { value: 'usa', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'kenya', label: 'Kenya' },
    { value: 'tanzania', label: 'Tanzania' }
  ];

  const packageTypes = [
    { value: 'box', label: 'Box/Parcel', icon: 'lucide:package' },
    { value: 'envelope', label: 'Envelope/Document', icon: 'lucide:mail' },
    { value: 'pallet', label: 'Pallet', icon: 'lucide:layers' },
    { value: 'container', label: 'Container', icon: 'lucide:container' },
    { value: 'other', label: 'Other', icon: 'lucide:help-circle' }
  ];

  const updateForm = (field: keyof BookingForm, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    
    // Calculate estimated cost when relevant fields change
    if (field === 'weight' || field === 'shipmentType' || field === 'insurance') {
      calculateEstimatedCost({ ...form, [field]: value });
    }
  };

  const calculateEstimatedCost = (formData: BookingForm) => {
    if (!formData.weight || isNaN(parseFloat(formData.weight))) {
      setEstimatedCost(null);
      return;
    }

    const weight = parseFloat(formData.weight);
    const basePrice = weight * basePricing[formData.shipmentType];
    
    // Add service costs
    let totalCad = basePrice;
    if (formData.insurance) totalCad += basePrice * 0.02; // 2% for insurance
    if (formData.doorToDoor) totalCad += 50; // Fixed door-to-door fee
    if (formData.expressHandling) totalCad += basePrice * 0.25; // 25% surcharge

    const totalUgx = totalCad * CAD_TO_UGX_RATE;

    setEstimatedCost({ cad: totalCad, ugx: totalUgx });
  };

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 1:
        return !!(form.originCountry && form.originCity && form.destinationCountry && form.destinationCity);
      case 2:
        return !!(form.weight && form.description);
      case 3:
        return !!(form.senderName && form.senderPhone && form.receiverName && form.receiverPhone);
      case 4:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateCurrentStep() && currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create shipment record
      const shipmentData = {
        id: '',
        userId: user?.id || '',
        trackingNumber: '',
        origin: `${form.originCity}, ${form.originCountry}`,
        destination: `${form.destinationCity}, ${form.destinationCountry}`,
        type: form.shipmentType,
        status: 'pending' as const,
        weight: parseFloat(form.weight),
        dimensions: form.dimensions,
        description: form.description,
        cadPrice: estimatedCost?.cad || 0,
        ugxPrice: estimatedCost?.ugx || 0,
        estimatedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days
        createdAt: '',
        updatedAt: '',
        senderDetails: {
          name: form.senderName,
          phone: form.senderPhone,
          email: form.senderEmail,
          address: form.originAddress
        },
        receiverDetails: {
          name: form.receiverName,
          phone: form.receiverPhone,
          email: form.receiverEmail,
          address: form.destinationAddress
        },
        services: {
          insurance: form.insurance,
          customsClearance: form.customsClearance,
          doorToDoor: form.doorToDoor,
          expressHandling: form.expressHandling
        },
        declaredValue: parseFloat(form.declaredValue) || 0,
        statusHistory: []
      };
      
      const savedShipment = shipmentManager.create(shipmentData);
      
      // Reset form and close modal
      setForm(initialForm);
      setCurrentStep(1);
      setEstimatedCost(null);
      
      if (onSuccess) {
        onSuccess(savedShipment);
      }
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating shipment:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold brutalist-text mb-4">ORIGIN & DESTINATION</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <h4 className="font-medium text-primary">FROM (Origin)</h4>
                  <Select
                    label="Country"
                    placeholder="Select origin country"
                    selectedKeys={form.originCountry ? [form.originCountry] : []}
                    onSelectionChange={(keys) => updateForm('originCountry', Array.from(keys)[0])}
                    classNames={{
                      base: "bg-orange-800",
                      trigger: "bg-orange-800",
                      value: "text-white",
                      listbox: "bg-orange-800 text-white"
                    }}
                  >
                    {countries.map((country) => (
                      <SelectItem key={country.value} >
                        {country.label}
                      </SelectItem>
                    ))}
                  </Select>
                  <Input
                    label="City"
                    placeholder="Enter origin city"
                    value={form.originCity}
                    onValueChange={(value) => updateForm('originCity', value)}
                    startContent={<Icon icon="lucide:map-pin" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                  <Textarea
                    label="Address"
                    placeholder="Enter complete address"
                    value={form.originAddress}
                    onValueChange={(value) => updateForm('originAddress', value)}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium text-secondary">TO (Destination)</h4>
                  <Select
                    label="Country"
                    placeholder="Select destination country"
                    selectedKeys={form.destinationCountry ? [form.destinationCountry] : []}
                    onSelectionChange={(keys) => updateForm('destinationCountry', Array.from(keys)[0])}
                    classNames={{
                      base: "bg-orange-800",
                      trigger: "bg-orange-800",
                      value: "text-white",
                      listbox: "bg-orange-800 text-white"
                    }}
                  >
                    {countries.map((country) => (
                      <SelectItem key={country.value}>
                        {country.label}
                      </SelectItem>
                    ))}
                  </Select>
                  <Input
                    label="City"
                    placeholder="Enter destination city"
                    value={form.destinationCity}
                    onValueChange={(value) => updateForm('destinationCity', value)}
                    startContent={<Icon icon="lucide:map-pin" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                  <Textarea
                    label="Address"
                    placeholder="Enter complete address"
                    value={form.destinationAddress}
                    onValueChange={(value) => updateForm('destinationAddress', value)}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold brutalist-text mb-4">SHIPMENT DETAILS</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-3">Shipping Method</label>
                  <RadioGroup
                    value={form.shipmentType}
                    onValueChange={(value) => updateForm('shipmentType', value)}
                    orientation="horizontal"
                  >
                    <Radio value="air_freight">
                      <div className="flex items-center gap-2">
                        <Icon icon="lucide:plane" />
                        <span>Air Freight (CAD $14/kg)</span>
                      </div>
                    </Radio>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Package Type"
                    placeholder="Select package type"
                    selectedKeys={form.packageType ? [form.packageType] : []}
                    onSelectionChange={(keys) => updateForm('packageType', Array.from(keys)[0])}
                    classNames={{
                      base: "bg-orange-800",
                      trigger: "bg-orange-800",
                      value: "text-white",
                      listbox: "bg-orange-800 text-white"
                    }}
                  >
                    {packageTypes.map((type) => (
                      <SelectItem 
                        key={type.value} 
                        startContent={<Icon icon={type.icon} />}
                      >
                        {type.label}
                      </SelectItem>
                    ))}
                  </Select>
                  <Input
                    label="Weight (kg)"
                    placeholder="Enter weight"
                    type="number"
                    value={form.weight}
                    onValueChange={(value) => updateForm('weight', value)}
                    startContent={<Icon icon="lucide:weight" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Declared Value (CAD)"
                    placeholder="Enter value"
                    type="number"
                    value={form.declaredValue}
                    onValueChange={(value) => updateForm('declaredValue', value)}
                    startContent={<Icon icon="lucide:dollar-sign" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                </div>

                <Textarea
                  label="Package Description"
                  placeholder="Describe the contents of your package"
                  value={form.description}
                  onValueChange={(value) => updateForm('description', value)}
                  minRows={3}
                  classNames={{
                    inputWrapper: "bg-orange-800",
                    input: "text-white placeholder:text-orange-200"
                  }}
                />

                {/* Services */}
                <div>
                  <label className="block text-sm font-medium mb-3">Additional Services</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Checkbox
                      isSelected={form.insurance}
                      onValueChange={(checked) => updateForm('insurance', checked)}
                    >
                      Insurance Coverage (+2%)
                    </Checkbox>
                    <Checkbox
                      isSelected={form.customsClearance}
                      onValueChange={(checked) => updateForm('customsClearance', checked)}
                    >
                      Customs Clearance (Included)
                    </Checkbox>
                    <Checkbox
                      isSelected={form.doorToDoor}
                      onValueChange={(checked) => updateForm('doorToDoor', checked)}
                    >
                      Door-to-Door (+CAD $50)
                    </Checkbox>
                    <Checkbox
                      isSelected={form.expressHandling}
                      onValueChange={(checked) => updateForm('expressHandling', checked)}
                    >
                      Express Handling (+25%)
                    </Checkbox>
                  </div>
                </div>

                {/* Cost Estimate */}
                {estimatedCost && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-primary/5 rounded-lg border border-primary/20"
                  >
                    <h4 className="font-bold text-primary mb-2">Estimated Cost</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-primary">CAD ${estimatedCost.cad.toFixed(2)}</p>
                        <p className="text-sm text-foreground/60">Canadian Dollars</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-secondary">UGX {estimatedCost.ugx.toLocaleString()}</p>
                        <p className="text-sm text-foreground/60">Ugandan Shillings</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold brutalist-text mb-4">CONTACT INFORMATION</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-primary">Sender Details</h4>
                  <Input
                    label="Full Name"
                    placeholder="Enter sender's name"
                    value={form.senderName}
                    onValueChange={(value) => updateForm('senderName', value)}
                    startContent={<Icon icon="lucide:user" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                  <Input
                    label="Phone Number"
                    placeholder="Enter phone number"
                    value={form.senderPhone}
                    onValueChange={(value) => updateForm('senderPhone', value)}
                    startContent={<Icon icon="lucide:phone" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                  <Input
                    label="Email Address"
                    placeholder="Enter email"
                    type="email"
                    value={form.senderEmail}
                    onValueChange={(value) => updateForm('senderEmail', value)}
                    startContent={<Icon icon="lucide:mail" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium text-secondary">Receiver Details</h4>
                  <Input
                    label="Full Name"
                    placeholder="Enter receiver's name"
                    value={form.receiverName}
                    onValueChange={(value) => updateForm('receiverName', value)}
                    startContent={<Icon icon="lucide:user" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                  <Input
                    label="Phone Number"
                    placeholder="Enter phone number"
                    value={form.receiverPhone}
                    onValueChange={(value) => updateForm('receiverPhone', value)}
                    startContent={<Icon icon="lucide:phone" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                  <Input
                    label="Email Address"
                    placeholder="Enter email"
                    type="email"
                    value={form.receiverEmail}
                    onValueChange={(value) => updateForm('receiverEmail', value)}
                    startContent={<Icon icon="lucide:mail" className="text-orange-200" />}
                    classNames={{
                      inputWrapper: "bg-orange-800",
                      input: "text-white placeholder:text-orange-200"
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold brutalist-text mb-4">REVIEW & CONFIRM</h3>
              <div className="space-y-4">
                <Card className="shadow-neumorphic">
                  <CardBody className="p-6">
                    <h4 className="font-bold mb-3">Route</h4>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="font-medium">{form.originCity}</p>
                        <p className="text-sm text-foreground/60 capitalize">{form.originCountry}</p>
                      </div>
                      <div className="flex-1 flex items-center">
                        <div className="flex-1 h-px bg-primary"></div>
                        <Icon icon="lucide:arrow-right" className="text-primary mx-2" />
                        <div className="flex-1 h-px bg-primary"></div>
                      </div>
                      <div className="text-center">
                        <p className="font-medium">{form.destinationCity}</p>
                        <p className="text-sm text-foreground/60 capitalize">{form.destinationCountry}</p>
                      </div>
                    </div>
                  </CardBody>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="shadow-clay">
                    <CardBody className="p-4">
                      <h4 className="font-bold mb-2">Shipment Details</h4>
                      <div className="space-y-1 text-sm">
                        <p><span className="font-medium">Type:</span> {form.shipmentType.replace('_', ' ')}</p>
                        <p><span className="font-medium">Weight:</span> {form.weight} kg</p>
                        <p><span className="font-medium">Package:</span> {form.packageType}</p>
                        {form.dimensions && <p><span className="font-medium">Dimensions:</span> {form.dimensions}</p>}
                      </div>
                    </CardBody>
                  </Card>

                  <Card className="shadow-clay">
                    <CardBody className="p-4">
                      <h4 className="font-bold mb-2">Services</h4>
                      <div className="space-y-1 text-sm">
                        <p>✓ Customs Clearance</p>
                        {form.insurance && <p>✓ Insurance Coverage</p>}
                        {form.doorToDoor && <p>✓ Door-to-Door Delivery</p>}
                        {form.expressHandling && <p>✓ Express Handling</p>}
                      </div>
                    </CardBody>
                  </Card>
                </div>

                {estimatedCost && (
                  <Card className="shadow-orange">
                    <CardBody className="p-6">
                      <h4 className="font-bold text-primary mb-4 text-lg">Total Estimated Cost</h4>
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-3xl font-bold text-primary">CAD ${estimatedCost.cad.toFixed(2)}</p>
                          <p className="text-sm text-foreground/60">Canadian Dollars</p>
                        </div>
                        <div>
                          <p className="text-3xl font-bold text-secondary">UGX {estimatedCost.ugx.toLocaleString()}</p>
                          <p className="text-sm text-foreground/60">Ugandan Shillings</p>
                        </div>
                      </div>
                      <div className="mt-4 p-3 bg-warning/10 rounded-lg border border-warning/20">
                        <p className="text-sm text-warning">
                          <Icon icon="lucide:info" className="inline mr-1" height={14} width={14} />
                          This is an estimate. Final costs may vary based on actual measurements and additional services.
                        </p>
                      </div>
                    </CardBody>
                  </Card>
                )}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onOpenChange={onOpenChange}
      placement="center"
      size="5xl"
      backdrop="opaque"
      scrollBehavior="inside"
      classNames={{
        backdrop: "bg-gradient-to-t from-orange-900 to-orange-900/10 backdrop-opacity-20"
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1 pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl brutalist-text">CREATE NEW SHIPMENT</h2>
                  <p className="text-dark-500">Book your international shipping</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-primary font-medium">Step {currentStep} of {totalSteps}</span>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-default-100 rounded-full h-2 mt-4">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                />
              </div>
            </ModalHeader>
            
            <ModalBody className="py-4">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStep()}
              </motion.div>
            </ModalBody>
            
            <ModalFooter className="pt-4">
              <div className="flex justify-between items-center w-full">
                <div>
                  {currentStep > 1 && (
                    <Button 
                      variant="flat"
                      onPress={handlePrevious}
                      startContent={<Icon icon="lucide:arrow-left" />}
                    >
                      Previous
                    </Button>
                  )}
                </div>
                
                <div className="flex gap-3">
                  <Button 
                    color="danger" 
                    variant="flat" 
                    onPress={onClose}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                  
                  {currentStep < totalSteps ? (
                    <Button 
                      color="primary"
                      onPress={handleNext}
                      isDisabled={!validateCurrentStep()}
                      endContent={<Icon icon="lucide:arrow-right" />}
                      className="brutalist-text"
                    >
                      Next
                    </Button>
                  ) : (
                    <Button 
                      color="primary"
                      onPress={handleSubmit}
                      isLoading={isLoading}
                      startContent={!isLoading ? <Icon icon="lucide:send" /> : null}
                      className="brutalist-text shadow-orange"
                    >
                      {isLoading ? "CREATING SHIPMENT..." : "BOOK SHIPMENT"}
                    </Button>
                  )}
                </div>
              </div>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};
