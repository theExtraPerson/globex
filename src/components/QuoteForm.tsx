import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateQuote, useGetQuote } from '../hooks/useQuotes';
import { Button, Input, Select, SelectItem, Card, CardBody, Spinner } from '@heroui/react';

// Validation schema
const quoteSchema = z.object({
  origin: z.string().min(2, 'Origin is required'),
  destination: z.string().min(2, 'Destination is required'),
  weight: z.coerce
    .number()
    .min(0.1, 'Weight must be at least 0.1 kg')
    .max(50000, 'Weight cannot exceed 50,000 kg'),
  dimensions: z.string().optional(),
  description: z.string().optional(),
  type: z.enum(['AIR', 'SEA', 'ROAD']).default('ROAD'),
  declaredValue: z.coerce.number().min(0).optional(),
});

type QuoteFormData = z.infer<typeof quoteSchema>;

interface QuoteFormProps {
  onSuccess?: (quoteId: string, quoteData: any) => void;
  initialData?: Partial<QuoteFormData>;
  showQuoteCard?: boolean;
}

const FreightTypes = [
  { key: 'ROAD', label: 'Road Freight' },
  { key: 'AIR', label: 'Air Freight' },
  { key: 'SEA', label: 'Sea Freight' },
];

const PopularRoutes = [
  { origin: 'Toronto, Canada', destination: 'Kampala, Uganda' },
  { origin: 'Calgary, Canada', destination: 'Accra, Ghana' },
  { origin: 'Vancouver, Canada', destination: 'Cape Town, South Africa' },
  { origin: 'Montreal, Canada', destination: 'Lagos, Nigeria' },
];

export function QuoteForm({ onSuccess, initialData, showQuoteCard = true }: QuoteFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<QuoteFormData>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      type: 'ROAD',
      ...initialData,
    },
  });

  const [quoteResult, setQuoteResult] = useState<any>(null);
  const createQuoteMutation = useCreateQuote();

  const weight = watch('weight');
  const origin = watch('origin');
  const destination = watch('destination');

  const onSubmit = async (data: QuoteFormData) => {
    try {
      const quote = await createQuoteMutation.mutateAsync(data);
      setQuoteResult(quote);
      reset();
      onSuccess?.(quote.id, quote);
    } catch (error) {
      console.error('Failed to create quote:', error);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <Card className="mb-6">
        <CardBody className="p-6">
          <h1 className="text-2xl font-bold mb-6">Get a Freight Quote</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Origin & Destination */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  {...register('origin')}
                  label="Origin City/Location"
                  placeholder="e.g., Toronto, Canada"
                  isInvalid={!!errors.origin}
                  errorMessage={errors.origin?.message}
                />
              </div>
              <div>
                <Input
                  {...register('destination')}
                  label="Destination City/Location"
                  placeholder="e.g., Kampala, Uganda"
                  isInvalid={!!errors.destination}
                  errorMessage={errors.destination?.message}
                />
              </div>
            </div>

            {/* Quick Routes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {PopularRoutes.map((route, idx) => (
                <Button
                  key={idx}
                  variant="bordered"
                  size="sm"
                  onClick={() => {
                    setValue('origin', route.origin);
                    setValue('destination', route.destination);
                  }}
                  className="text-left"
                >
                  {route.origin} → {route.destination}
                </Button>
              ))}
            </div>

            {/* Weight */}
            <div>
              <Input
                {...register('weight')}
                label="Weight (kg)"
                type="number"
                placeholder="Enter weight in kilograms"
                min="0.1"
                step="0.1"
                isInvalid={!!errors.weight}
                errorMessage={errors.weight?.message}
              />
              <p className="text-sm text-gray-600 mt-1">
                At 14 CAD/kg, your base charge will be:{' '}
                <strong>{weight ? (weight * 14).toFixed(2) : '0.00'} CAD</strong>
              </p>
            </div>

            {/* Freight Type */}
            <div>
              <Select
                {...register('type')}
                label="Freight Type"
                placeholder="Select freight type"
              >
                {FreightTypes.map((type) => (
                  <SelectItem key={type.key} value={type.key}>
                    {type.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {/* Dimensions */}
            <div>
              <Input
                {...register('dimensions')}
                label="Dimensions (Optional)"
                placeholder="e.g., 200x150x100 cm"
              />
            </div>

            {/* Declared Value */}
            <div>
              <Input
                {...register('declaredValue')}
                label="Declared Value (CAD) - Optional"
                type="number"
                placeholder="For insurance calculation"
                min="0"
                step="0.01"
              />
            </div>

            {/* Description */}
            <div>
              <Input
                {...register('description')}
                label="Item Description (Optional)"
                placeholder="Describe what you're shipping"
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              color="primary"
              size="lg"
              className="w-full"
              isLoading={createQuoteMutation.isPending}
              disabled={createQuoteMutation.isPending}
            >
              {createQuoteMutation.isPending ? 'Calculating...' : 'Get Quote'}
            </Button>
          </form>
        </CardBody>
      </Card>

      {/* Quote Result */}
      {quoteResult && showQuoteCard && (
        <Card className="border-2 border-green-500">
          <CardBody className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-green-600">✓ Quote Ready!</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Summary */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Shipment Summary</h3>
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>From:</strong> {quoteResult.origin}
                  </p>
                  <p>
                    <strong>To:</strong> {quoteResult.destination}
                  </p>
                  <p>
                    <strong>Weight:</strong> {quoteResult.weight} kg
                  </p>
                  <p>
                    <strong>Type:</strong> {quoteResult.type}
                  </p>
                  {quoteResult.dimensions && (
                    <p>
                      <strong>Dimensions:</strong> {quoteResult.dimensions}
                    </p>
                  )}
                  <p className="text-gray-600">
                    <strong>Valid Until:</strong>{' '}
                    {new Date(quoteResult.validUntil).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Pricing</h3>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Base Charge (14 CAD/kg):</span>
                    <span>{quoteResult.breakdown.baseCharge.toFixed(2)} CAD</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Fuel Surcharge (5%):</span>
                    <span>{quoteResult.breakdown.fuelSurcharge.toFixed(2)} CAD</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Insurance:</span>
                    <span>{quoteResult.breakdown.insurance.toFixed(2)} CAD</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold">
                    <span>Total:</span>
                    <span className="text-lg text-green-600">
                      {quoteResult.cadPrice.toFixed(2)} CAD
                    </span>
                  </div>
                  <div className="bg-blue-50 p-3 rounded mt-3">
                    <p className="text-sm">
                      <strong>In Uganda Shillings:</strong>
                    </p>
                    <p className="text-2xl font-bold text-blue-600">
                      {quoteResult.ugxPrice.toLocaleString()} UGX
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-3">
              <Button
                color="primary"
                size="lg"
                className="flex-1"
                onClick={() => onSuccess?.(quoteResult.id, quoteResult)}
              >
                Proceed to Booking
              </Button>
              <Button
                variant="bordered"
                size="lg"
                className="flex-1"
                onClick={() => {
                  setQuoteResult(null);
                  reset();
                }}
              >
                Get Another Quote
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Loading State */}
      {createQuoteMutation.isPending && (
        <div className="flex justify-center p-8">
          <Spinner label="Calculating your quote..." />
        </div>
      )}

      {/* Error State */}
      {createQuoteMutation.isError && (
        <Card className="border-2 border-red-500">
          <CardBody className="p-6">
            <p className="text-red-600">
              Error creating quote. Please try again.
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

export default QuoteForm;
