import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateQuote } from '../hooks/useQuotes';
import { Button, Input, Select, SelectItem, Card, CardBody, Spinner, Chip, Divider } from '@heroui/react';
import { Package, MapPin, ArrowRight, Truck, Plane, Ship, DollarSign, Clock, Shield, CheckCircle, TrendingUp, Zap } from 'lucide-react';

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

  const getFreightIcon = (type: string) => {
    switch (type) {
      case 'AIR': return <Plane size={18} />;
      case 'SEA': return <Ship size={18} />;
      default: return <Truck size={18} />;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6">
      {/* Hero Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500/10 to-blue-500/10 dark:from-orange-500/20 dark:to-blue-500/20 px-6 py-3 rounded-full mb-4 shadow-sm">
          <Package className="text-orange-500" size={24} />
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
            Instant Freight Quote
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white mb-3 leading-tight">
          Ship Smarter with{' '}
          <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
            Globex
          </span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Get competitive rates for your international shipments in seconds
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form - 2 columns */}
        <div className="lg:col-span-2">
          <Card className="bg-white dark:bg-gray-800 shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <MapPin className="text-blue-200" size={24} />
                Shipment Details
              </h2>
            </div>
            
            <CardBody className="p-6 sm:p-8">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Route Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">Origin & Destination</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative group">
                      <Input
                        {...register('origin')}
                        label="Origin Location"
                        placeholder="Toronto, Canada"
                        isInvalid={!!errors.origin}
                        errorMessage={errors.origin?.message}
                        classNames={{
                          input: 'text-base text-gray-900 dark:text-white',
                          label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
                          inputWrapper: 'group-hover:border-blue-400 dark:group-hover:border-blue-500 transition-all bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600',
                        }}
                        size="lg"
                        startContent={<MapPin className="text-gray-400" size={20} />}
                      />
                    </div>
                    <div className="relative group">
                      <Input
                        {...register('destination')}
                        label="Destination Location"
                        placeholder="Kampala, Uganda"
                        isInvalid={!!errors.destination}
                        errorMessage={errors.destination?.message}
                        classNames={{
                          input: 'text-base text-gray-900 dark:text-white',
                          label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
                          inputWrapper: 'group-hover:border-blue-400 dark:group-hover:border-blue-500 transition-all bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600',
                        }}
                        size="lg"
                        endContent={<ArrowRight className="text-gray-400" size={20} />}
                      />
                    </div>
                  </div>
                </div>

                <Divider className="my-6" />

                {/* Cargo Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">Cargo Information</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative group">
                      <Input
                        {...register('weight')}
                        label="Weight (kg)"
                        placeholder="100"
                        type="number"
                        step="0.1"
                        isInvalid={!!errors.weight}
                        errorMessage={errors.weight?.message}
                        classNames={{
                          input: 'text-base text-gray-900 dark:text-white',
                          label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
                          inputWrapper: 'group-hover:border-orange-400 dark:group-hover:border-orange-500 transition-all bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600',
                        }}
                        size="lg"
                        startContent={<Package className="text-gray-400" size={20} />}
                      />
                      {weight && typeof weight === 'number' && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium">
                          Est. base: ${(weight * 14).toFixed(2)} CAD
                        </p>
                      )}
                    </div>
                    
                    <div className="relative group">
                      <Select
                        {...register('type')}
                        label="Freight Type"
                        placeholder="Select type"
                        classNames={{
                          trigger: 'group-hover:border-blue-400 dark:group-hover:border-blue-500 transition-all bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600',
                          value: 'text-base text-gray-900 dark:text-white',
                        }}
                        size="lg"
                        startContent={<Shield className="text-gray-400" size={20} />}
                      >
                        {FreightTypes.map((type) => (
                          <SelectItem 
                            key={type.key} 
                            textValue={type.label}
                            startContent={getFreightIcon(type.key)}
                            classNames={{
                              title: 'text-base font-medium',
                            }}
                          >
                            {type.label}
                          </SelectItem>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>

                <Divider className="my-6" />

                {/* Additional Info */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-6 bg-green-500 rounded-full"></div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">Additional Details (Optional)</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                    <Input
                      {...register('dimensions')}
                      label="Dimensions (L × W × H cm)"
                      placeholder="100 × 50 × 50"
                      isInvalid={!!errors.dimensions}
                      errorMessage={errors.dimensions?.message}
                      classNames={{
                        input: 'text-base text-gray-900 dark:text-white',
                        label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
                        inputWrapper: 'group-hover:border-gray-400 dark:group-hover:border-gray-500 transition-all bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600',
                      }}
                      size="lg"
                    />
                    
                    <Input
                      {...register('description')}
                      label="Description"
                      placeholder="Brief description of goods"
                      isInvalid={!!errors.description}
                      errorMessage={errors.description?.message}
                      classNames={{
                        input: 'text-base text-gray-900 dark:text-white',
                        label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
                        inputWrapper: 'group-hover:border-gray-400 dark:group-hover:border-gray-500 transition-all bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600',
                      }}
                      size="lg"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  color="primary"
                  size="lg"
                  className="w-full bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 hover:from-orange-600 hover:via-orange-700 hover:to-orange-800 text-white font-bold py-8 text-xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 mt-8"
                  isLoading={createQuoteMutation.isPending}
                  endContent={!createQuoteMutation.isPending && <ArrowRight size={24} />}
                  startContent={createQuoteMutation.isPending && <Spinner size="sm" className="text-white" />}
                >
                  {createQuoteMutation.isPending ? 'Calculating...' : 'Get Instant Quote'}
                </Button>
              </form>
            </CardBody>
          </Card>
        </div>

        {/* Sidebar - 1 column */}
        <div className="space-y-4">
          {/* Popular Routes */}
          <Card className="bg-gradient-to-br from-blue-50 to-orange-50 dark:from-gray-800 dark:to-gray-700 border border-blue-200 dark:border-gray-600 shadow-lg">
            <CardBody className="p-5">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 text-lg">
                <TrendingUp className="text-blue-500" size={20} />
                Popular Routes
              </h3>
              <div className="space-y-2">
                {PopularRoutes.map((route, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setValue('origin', route.origin);
                      setValue('destination', route.destination);
                    }}
                    className="w-full text-left p-3 rounded-xl bg-white dark:bg-gray-800 hover:bg-gradient-to-r hover:from-blue-50 hover:to-orange-50 dark:hover:bg-gray-600 transition-all text-sm group shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {route.origin.split(',')[0]}
                      </span>
                      <ArrowRight size={16} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                      <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                        {route.destination.split(',')[0]}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* Features */}
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg">
            <CardBody className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                  <Zap className="text-blue-600 dark:text-blue-400" size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Instant Quotes</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Real-time pricing</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-orange-100 dark:bg-orange-900/30 rounded-xl">
                  <Shield className="text-orange-600 dark:text-orange-400" size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Fully Insured</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Complete protection</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-green-100 dark:bg-green-900/30 rounded-xl">
                  <DollarSign className="text-green-600 dark:text-green-400" size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Best Rates</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Competitive pricing</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                  <Clock className="text-purple-600 dark:text-purple-400" size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">24/7 Support</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Always here to help</p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Trust Badge */}
          <Card className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-700 dark:to-gray-600 border border-gray-700 shadow-xl">
            <CardBody className="p-5 text-center">
              <div className="mb-3">
                <CheckCircle className="text-green-400 mx-auto" size={32} />
              </div>
              <p className="text-white font-bold text-sm mb-1">Trusted by 1000+</p>
              <p className="text-gray-300 text-xs">Happy customers worldwide</p>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Success Quote Display */}
      {showQuoteCard && quoteResult && (
        <div className="mt-8 animate-fade-in">
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-400 dark:border-green-600 shadow-2xl">
            <CardBody className="p-8">
              <div className="text-center mb-6">
                <Chip 
                  color="success" 
                  variant="flat"
                  startContent={<CheckCircle size={18} />}
                  className="mb-3 px-4 py-2"
                  size="lg"
                >
                  Quote Generated Successfully
                </Chip>
                <div className="mt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Price</p>
                  <h2 className="text-5xl font-extrabold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    ${quoteResult.cadPrice?.toFixed(2)} CAD
                  </h2>
                  <p className="text-lg text-gray-600 dark:text-gray-400 mt-2 font-medium">
                    ≈ UGX {quoteResult.ugxPrice?.toLocaleString()}
                  </p>
                </div>
              </div>
              
              <Divider className="my-6" />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">From</p>
                  <p className="font-bold text-gray-900 dark:text-white truncate">{quoteResult.origin}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">To</p>
                  <p className="font-bold text-gray-900 dark:text-white truncate">{quoteResult.destination}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">Weight</p>
                  <p className="font-bold text-gray-900 dark:text-white">{quoteResult.weight} kg</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">Type</p>
                  <p className="font-bold text-gray-900 dark:text-white">{quoteResult.type}</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  fullWidth
                  color="primary"
                  size="lg"
                  onClick={() => onSuccess?.(quoteResult.id, quoteResult)}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-6 text-lg shadow-lg hover:shadow-xl flex-1"
                  endContent={<ArrowRight size={20} />}
                >
                  Proceed to Booking
                </Button>
                <Button
                  fullWidth
                  variant="bordered"
                  size="lg"
                  onClick={() => setQuoteResult(null)}
                  className="border-2 border-gray-300 dark:border-gray-600 font-semibold flex-1"
                >
                  New Quote
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}

export default QuoteForm;
