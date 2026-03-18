import React, { useState } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Input,
  Textarea,
  Divider,
  Progress,
  Alert,
} from '@heroui/react';
import QuoteForm from './QuoteForm';
import { useCreateShipment } from '../hooks/useShipments';
import { notificationTriggerService } from '../services/notificationTriggerService';
import { AlertCircle, CheckCircle, Truck, MapPin, Clock, FileText } from 'lucide-react';

interface BookingStep {
  number: number;
  label: string;
  description: string;
}

const STEPS: BookingStep[] = [
  { number: 1, label: 'Get a Quote', description: 'Enter shipment details' },
  { number: 2, label: 'Review', description: 'Verify quote details' },
  { number: 3, label: 'Shipping Details', description: 'Recipient information' },
  { number: 4, label: 'Confirmation', description: 'Complete your booking' },
];

interface ShipmentBookingFlowProps {
  onSuccess?: (trackingNumber: string) => void;
}

export const ShipmentBookingFlow: React.FC<ShipmentBookingFlowProps> = ({ onSuccess }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [quoteData, setQuoteData] = useState<any>(null);
  const [shippingDetails, setShippingDetails] = useState({
    recipientName: '',
    recipientEmail: '',
    recipientAddress: '',
    recipientPhone: '',
    pickupLocation: '',
    pickupDate: '',
    specialInstructions: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any>(null);

  const createShipmentMutation = useCreateShipment();

  // Step 1: Quote Form Success
  const handleQuoteSuccess = (quoteId: string, quote: any) => {
    setQuoteData({ id: quoteId, ...quote });
    setCurrentStep(2);
    setApiError(null);
  };

  // Step 3: Validate Shipping Details
  const validateShippingDetails = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!shippingDetails.recipientName.trim()) {
      newErrors.recipientName = 'Recipient name is required';
    }
    if (!shippingDetails.recipientEmail.trim()) {
      newErrors.recipientEmail = 'Recipient email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingDetails.recipientEmail)) {
      newErrors.recipientEmail = 'Valid email address is required';
    }
    if (!shippingDetails.recipientAddress.trim()) {
      newErrors.recipientAddress = 'Recipient address is required';
    }
    if (!shippingDetails.recipientPhone.trim()) {
      newErrors.recipientPhone = 'Recipient phone is required';
    }
    if (!/^\d{10,}/.test(shippingDetails.recipientPhone.replace(/\D/g, ''))) {
      newErrors.recipientPhone = 'Valid phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Step 4: Submit Booking
  const handleBooking = async () => {
    if (!validateShippingDetails()) {
      return;
    }

    try {
      setApiError(null);
      const result = await createShipmentMutation.mutateAsync({
        quoteId: quoteData.id,
        ...shippingDetails,
      });

      setSuccessData(result);
      setCurrentStep(5); // Success screen

      // Trigger email notification for new shipment
      notificationTriggerService.triggerShipmentCreated({
        shipmentId: result.id,
        trackingNumber: result.trackingNumber,
        recipientName: shippingDetails.recipientName,
        recipientEmail: shippingDetails.recipientEmail,
        origin: result.origin || shippingDetails.pickupLocation,
        destination: result.destination || shippingDetails.recipientAddress,
        estimatedDelivery: result.estimatedDelivery,
      });

      if (onSuccess) {
        onSuccess(result.trackingNumber);
      }
    } catch (error: any) {
      setApiError(error.response?.data?.message || 'Failed to create shipment');
    }
  };

  // Navigation
  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setApiError(null);
    }
  };

  const handleNext = () => {
    if (currentStep === 3) {
      if (!validateShippingDetails()) return;
    }
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      setApiError(null);
    }
  };

  const handleReset = () => {
    setCurrentStep(1);
    setQuoteData(null);
    setShippingDetails({
      recipientName: '',
      recipientEmail: '',
      recipientAddress: '',
      recipientPhone: '',
      pickupLocation: '',
      pickupDate: '',
      specialInstructions: '',
    });
    setErrors({});
    setApiError(null);
    setSuccessData(null);
  };

  // Success Screen (Step 5)
  if (currentStep === 5 && successData) {
    return (
      <div className="w-full max-w-2xl mx-auto py-8">
        <Card className="border-2 border-success">
          <CardBody className="gap-6 p-8">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-success" />
              </div>
              <h2 className="text-3xl font-bold text-success">Booking Confirmed!</h2>
              <p className="text-center text-default-500">
                Your shipment has been successfully booked. You can track it anytime using your tracking number.
              </p>
            </div>

            <Divider />

            {/* Tracking Number */}
            <div className="bg-default-50 p-4 rounded-lg border border-default-200">
              <p className="text-sm text-default-500 mb-2">Tracking Number</p>
              <p className="text-2xl font-bold text-primary font-mono">
                {successData.trackingNumber}
              </p>
            </div>

            {/* Shipment Summary */}
            <div className="grid gap-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-default-500">Origin → Destination</p>
                  <p className="font-semibold">{successData.origin} → {successData.destination}</p>
                </div>
                <Truck className="w-5 h-5 text-primary" />
              </div>

              <Divider />

              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-default-500">Estimated Delivery</p>
                  <p className="font-semibold">
                    {new Date(successData.estimatedDelivery).toLocaleDateString()}
                  </p>
                </div>
                <Clock className="w-5 h-5 text-primary" />
              </div>

              <Divider />

              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-default-500">Total Cost</p>
                  <p className="font-semibold">
                    CAD ${successData.cadPrice.toFixed(2)}
                  </p>
                  <p className="text-sm text-default-400">
                    UGX {successData.ugxPrice.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <Divider />

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                fullWidth
                color="primary"
                size="lg"
                onClick={() => window.location.href = `/tracking?number=${successData.trackingNumber}`}
              >
                Track Shipment
              </Button>
              <Button
                fullWidth
                variant="bordered"
                size="lg"
                onClick={handleReset}
              >
                Book Another
              </Button>
            </div>

            <p className="text-sm text-center text-default-500 pt-2">
              A confirmation email has been sent to your registered email address.
            </p>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-8">
      {/* Progress Indicator */}
      <div className="mb-8">
        <Progress
          value={(currentStep / 4) * 100}
          className="mb-4"
          color="primary"
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              role="button"
              tabIndex={0}
              aria-label={`Go to step ${step.number}: ${step.label}`}
              aria-current={currentStep === step.number ? 'step' : undefined}
              className={`p-3 rounded-lg text-center cursor-pointer transition-all ${
                currentStep === step.number
                  ? 'bg-primary text-white'
                  : currentStep > step.number
                    ? 'bg-success/10 text-success'
                    : 'bg-default-100 text-default-500'
              }`}
            >
              <p className="font-semibold text-sm">Step {step.number}</p>
              <p className="text-xs text-inherit/70">{step.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Error Alert */}
      {apiError && (
        <Alert
          isClosable
          onClose={() => setApiError(null)}
          color="danger"
          icon={<AlertCircle className="w-5 h-5" />}
          title="Booking Error"
          className="mb-6"
        >
          {apiError}
        </Alert>
      )}

      {/* Step 1: Quote Form */}
      {currentStep === 1 && (
        <div>
          <QuoteForm
            onSuccess={handleQuoteSuccess}
            showQuoteCard={true}
          />
          <div className="flex justify-end gap-3 mt-6">
            <Button isDisabled color="default" variant="bordered">
              Previous
            </Button>
            <Button isDisabled color="primary">
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Review Quote */}
      {currentStep === 2 && quoteData && (
        <Card>
          <CardHeader className="flex gap-3 items-center">
            <FileText className="w-5 h-5 text-primary" />
            <div>
              <p className="font-semibold">Review Your Quote</p>
              <p className="text-sm text-default-500">Verify all details before proceeding</p>
            </div>
          </CardHeader>
          <Divider />
          <CardBody className="gap-6">
            {/* Quote Details */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-default-500 mb-2">Route</p>
                <p className="font-semibold flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {quoteData.origin} → {quoteData.destination}
                </p>
              </div>

              <div>
                <p className="text-sm text-default-500 mb-2">Weight</p>
                <p className="font-semibold">{quoteData.weight} kg</p>
              </div>

              <div>
                <p className="text-sm text-default-500 mb-2">Freight Type</p>
                <p className="font-semibold">{quoteData.type || 'Standard'}</p>
              </div>

              <div>
                <p className="text-sm text-default-500 mb-2">Dimensions</p>
                <p className="font-semibold">{quoteData.dimensions}</p>
              </div>
            </div>

            <Divider />

            {/* Pricing Breakdown */}
            <div>
              <p className="font-semibold mb-4">Pricing Breakdown</p>
              {quoteData.breakdown && (
                <div className="space-y-2 bg-default-50 p-4 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span>Base Charge:</span>
                    <span>${quoteData.breakdown.baseCharge?.toFixed(2)} CAD</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Fuel Surcharge (5%):</span>
                    <span>${quoteData.breakdown.fuelSurcharge?.toFixed(2)} CAD</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Insurance:</span>
                    <span>${quoteData.breakdown.insurance?.toFixed(2)} CAD</span>
                  </div>
                  <Divider className="my-2" />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>
                      ${quoteData.cadPrice?.toFixed(2)} CAD
                    </span>
                  </div>
                  <p className="text-sm text-default-500 mt-2">
                    ≈ UGX {quoteData.ugxPrice?.toLocaleString()}
                  </p>
                </div>
              )}
            </div>

            {quoteData.description && (
              <>
                <Divider />
                <div>
                  <p className="text-sm text-default-500 mb-2">Description</p>
                  <p className="font-semibold">{quoteData.description}</p>
                </div>
              </>
            )}

            <Divider />

            {/* Navigation */}
            <div className="flex justify-between gap-3 pt-4">
              <Button
                fullWidth
                variant="bordered"
                onClick={handlePrevious}
              >
                Back
              </Button>
              <Button
                fullWidth
                color="primary"
                onClick={handleNext}
              >
                Continue
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Step 3: Shipping Details */}
      {currentStep === 3 && quoteData && (
        <Card>
          <CardHeader className="flex gap-3 items-center">
            <Truck className="w-5 h-5 text-primary" />
            <div>
              <p className="font-semibold">Shipping Details</p>
              <p className="text-sm text-default-500">Recipient and pickup information</p>
            </div>
          </CardHeader>
          <Divider />
          <CardBody className="gap-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Recipient Name"
                placeholder="John Doe"
                value={shippingDetails.recipientName}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, recipientName: e.target.value })
                }
                isInvalid={!!errors.recipientName}
                errorMessage={errors.recipientName}
                required
              />

              <Input
                label="Recipient Email"
                placeholder="john@example.com"
                type="email"
                value={shippingDetails.recipientEmail}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, recipientEmail: e.target.value })
                }
                isInvalid={!!errors.recipientEmail}
                errorMessage={errors.recipientEmail}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Recipient Phone"
                placeholder="+256 700 123456"
                value={shippingDetails.recipientPhone}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, recipientPhone: e.target.value })
                }
                isInvalid={!!errors.recipientPhone}
                errorMessage={errors.recipientPhone}
                required
              />

              <Input
                label="Recipient Address"
                placeholder="123 Main St, Kampala, Uganda"
                value={shippingDetails.recipientAddress}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, recipientAddress: e.target.value })
                }
                isInvalid={!!errors.recipientAddress}
                errorMessage={errors.recipientAddress}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Pickup Location"
                placeholder="Warehouse address or your location"
                value={shippingDetails.pickupLocation}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, pickupLocation: e.target.value })
                }
              />

              <Input
                label="Preferred Pickup Date"
                type="date"
                value={shippingDetails.pickupDate}
                onChange={(e) =>
                  setShippingDetails({ ...shippingDetails, pickupDate: e.target.value })
                }
              />
            </div>

            <Textarea
              label="Special Instructions"
              placeholder="e.g., Fragile items, keep cool, handle with care..."
              value={shippingDetails.specialInstructions}
              onChange={(e) =>
                setShippingDetails({
                  ...shippingDetails,
                  specialInstructions: e.target.value,
                })
              }
              rows={4}
            />

            <Divider className="my-4" />

            {/* Navigation */}
            <div className="flex justify-between gap-3 pt-4">
              <Button
                fullWidth
                variant="bordered"
                onClick={handlePrevious}
              >
                Back
              </Button>
              <Button
                fullWidth
                color="primary"
                onClick={handleNext}
              >
                Review & Book
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Step 4: Confirmation */}
      {currentStep === 4 && quoteData && (
        <Card>
          <CardHeader className="flex gap-3 items-center">
            <CheckCircle className="w-5 h-5 text-success" />
            <div>
              <p className="font-semibold">Confirm Your Booking</p>
              <p className="text-sm text-default-500">Review everything before booking</p>
            </div>
          </CardHeader>
          <Divider />
          <CardBody className="gap-6">
            {/* Shipment Overview */}
            <div>
              <p className="font-semibold mb-4 flex items-center gap-2">
                <Truck className="w-4 h-4" />
                Shipment Summary
              </p>
              <div className="space-y-3 bg-default-50 p-4 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-sm text-default-500">From</span>
                  <span className="font-semibold">{quoteData.origin}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-default-500">To</span>
                  <span className="font-semibold">{quoteData.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-default-500">Weight</span>
                  <span className="font-semibold">{quoteData.weight} kg</span>
                </div>
              </div>
            </div>

            {/* Recipient Summary */}
            <div>
              <p className="font-semibold mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Recipient Information
              </p>
              <div className="space-y-2 bg-default-50 p-4 rounded-lg text-sm">
                <p><span className="text-default-500">Name:</span> {shippingDetails.recipientName}</p>
                <p><span className="text-default-500">Phone:</span> {shippingDetails.recipientPhone}</p>
                <p><span className="text-default-500">Address:</span> {shippingDetails.recipientAddress}</p>
              </div>
            </div>

            {/* Price Summary */}
            <div>
              <p className="font-semibold mb-4">Final Pricing</p>
              <div className="space-y-2 bg-primary/5 p-4 rounded-lg border border-primary/20">
                <div className="flex justify-between">
                  <span className="text-default-500">Subtotal</span>
                  <span>${quoteData.cadPrice?.toFixed(2)} CAD</span>
                </div>
                <Divider className="my-2" />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total Amount</span>
                  <span>${quoteData.cadPrice?.toFixed(2)} CAD</span>
                </div>
                <p className="text-sm text-default-500 mt-2">
                  ≈ UGX {quoteData.ugxPrice?.toLocaleString()}
                </p>
              </div>
            </div>

            <Divider />

            {/* Terms & Conditions */}
            <div className="flex gap-3 p-3 bg-warning/5 rounded-lg border border-warning/20">
              <input type="checkbox" className="mt-1" id="agree-terms" />
              <label htmlFor="agree-terms" className="text-sm text-default-600">
                I agree to the <a href="#" className="text-primary hover:underline">terms and conditions</a> and confirm all information is accurate.
              </label>
            </div>

            <Divider />

            {/* Navigation */}
            <div className="flex justify-between gap-3 pt-4">
              <Button
                fullWidth
                variant="bordered"
                onClick={handlePrevious}
              >
                Back
              </Button>
              <Button
                fullWidth
                color="success"
                size="lg"
                isLoading={createShipmentMutation.isPending}
                onClick={handleBooking}
              >
                Confirm & Book
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
