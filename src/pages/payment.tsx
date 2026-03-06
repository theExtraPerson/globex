import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Card,
    CardBody,
    CardHeader,
    Button,
    Divider,
    Input,
    Skeleton,
    RadioGroup,
    Radio,
    Alert
} from '@heroui/react';
import {
    CreditCard,
    Smartphone,
    ArrowLeft,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import {
    Elements,
    PaymentElement,
    useStripe,
    useElements
} from '@stripe/react-stripe-js';
import { useGetInvoice } from '../hooks/useInvoices';
import {
    useCreatePaymentIntent,
    useCreateCheckoutSession,
    useInitiateMomo,
    useGetStripePublicKey
} from '../hooks/usePayments';

const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY || '';
// Only initialize Stripe if the key is present and doesn't look like a placeholder
const isValidKey = stripeKey && !stripeKey.includes('_your_') && stripeKey.startsWith('pk_');
const stripePromise = isValidKey ? loadStripe(stripeKey) : null;

const StripeForm = ({ clientSecret, onSuccess }: { clientSecret: string, onSuccess: () => void }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setProcessing(true);
        const { error: submitError } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: `${window.location.origin}/invoices?payment_success=true`,
            },
        });

        if (submitError) {
            setError(submitError.message || 'An unexpected error occurred.');
        }
        setProcessing(false);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PaymentElement />
            {error && (
                <Alert color="danger" icon={<AlertCircle className="w-4 h-4" />}>
                    {error}
                </Alert>
            )}
            <Button
                type="submit"
                color="primary"
                fullWidth
                size="lg"
                isLoading={processing}
                disabled={!stripe || !elements}
            >
                Pay Now
            </Button>
        </form>
    );
};

export const PaymentPage: React.FC = () => {
    const { invoiceId } = useParams<{ invoiceId: string }>();
    const navigate = useNavigate();
    const { data: invoice, isLoading: isInvoiceLoading } = useGetInvoice(invoiceId!);
    const createPaymentIntent = useCreatePaymentIntent();
    const initiateMomo = useInitiateMomo();

    const [paymentMethod, setPaymentMethod] = useState<'card' | 'momo' | 'flutterwave'>('card');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        if (invoice && paymentMethod === 'card' && !clientSecret) {
            handleCreateIntent();
        }
    }, [invoice, paymentMethod]);

    const handleCreateIntent = async () => {
        try {
            const intent = await createPaymentIntent.mutateAsync({
                invoiceId: invoice!.id,
                amount: invoice!.amount,
                currency: invoice!.currency
            });
            setClientSecret(intent.clientSecret);
        } catch (err) {
            console.error('Failed to create payment intent:', err);
        }
    };

    const handleMomoPayment = async () => {
        try {
            await initiateMomo.mutateAsync({
                invoiceId: invoice!.id,
                amount: invoice!.amount,
                phoneNumber,
                currency: 'UGX'
            });
            setIsSuccess(true);
        } catch (err) {
            console.error('Momo payment failed:', err);
        }
    };

    if (isInvoiceLoading) {
        return (
            <div className="max-w-2xl mx-auto p-4 space-y-6">
                <Skeleton className="h-10 w-48 rounded-lg" />
                <Card className="p-8">
                    <Skeleton className="h-64 rounded-xl" />
                </Card>
            </div>
        );
    }

    if (isSuccess) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center p-4">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center space-y-4 max-w-md"
                >
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                    </div>
                    <h1 className="text-3xl font-bold">Payment Initiated!</h1>
                    <p className="text-gray-600">
                        Please check your phone for a push notification to authorize the payment.
                        Once confirmed, your invoice will be updated automatically.
                    </p>
                    <Button color="primary" variant="flat" onClick={() => navigate('/invoices')}>
                        View Invoices
                    </Button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <Button
                variant="light"
                startContent={<ArrowLeft className="w-4 h-4" />}
                onClick={() => navigate(-1)}
                className="mb-6"
            >
                Back to Invoices
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Method Selection */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border border-gray-100 dark:border-slate-800 shadow-sm">
                        <CardHeader className="px-6 py-4">
                            <h2 className="text-xl font-bold">Choose Payment Method</h2>
                        </CardHeader>
                        <Divider />
                        <CardBody className="p-6">
                            <RadioGroup
                                value={paymentMethod}
                                onValueChange={(val: any) => setPaymentMethod(val)}
                                className="gap-4"
                            >
                                <div className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === 'card' ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' : 'border-gray-100 dark:border-slate-800'
                                    }`} onClick={() => setPaymentMethod('card')}>
                                    <Radio value="card" />
                                    <div className="flex-1 flex justify-between items-center">
                                        <div>
                                            <p className="font-bold">Credit / Debit Card</p>
                                            <p className="text-xs text-gray-500">Stripe Secure Payment</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <CreditCard className="w-5 h-5 text-gray-400" />
                                        </div>
                                    </div>
                                </div>

                                {invoice?.currency === 'UGX' && (
                                    <div className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === 'momo' ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-slate-800'
                                        }`} onClick={() => setPaymentMethod('momo')}>
                                        <Radio value="momo" />
                                        <div className="flex-1 flex justify-between items-center">
                                            <div>
                                                <p className="font-bold">MTN Mobile Money</p>
                                                <p className="text-xs text-gray-500">Fast push-to-pay</p>
                                            </div>
                                            <Smartphone className="w-5 h-5 text-gray-400" />
                                        </div>
                                    </div>
                                )}

                                <div className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === 'flutterwave' ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-900/10' : 'border-gray-100 dark:border-slate-800'
                                    }`} onClick={() => setPaymentMethod('flutterwave')}>
                                    <Radio value="flutterwave" />
                                    <div className="flex-1 flex justify-between items-center">
                                        <div>
                                            <p className="font-bold">Flutterwave</p>
                                            <p className="text-xs text-gray-500">Africa region checkout</p>
                                        </div>
                                        <Globe className="w-5 h-5 text-gray-400" />
                                    </div>
                                </div>
                            </RadioGroup>

                            <div className="mt-8">
                                <AnimatePresence mode="wait">
                                    {paymentMethod === 'card' && (
                                        <motion.div
                                            key="stripe"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                        >
                                            {stripePromise ? (
                                                <Elements stripe={stripePromise} options={{ clientSecret: clientSecret || undefined }}>
                                                    <StripeForm clientSecret={clientSecret || ''} onSuccess={() => setIsSuccess(true)} />
                                                </Elements>
                                            ) : (
                                                <div className="p-6 border-2 border-dashed border-warning/50 rounded-xl bg-warning/5 text-center space-y-3">
                                                    <AlertCircle className="w-8 h-8 text-warning mx-auto" />
                                                    <p className="font-bold text-warning">Stripe Configuration Missing</p>
                                                    <p className="text-sm text-gray-500">
                                                        The Stripe public key is not configured correctly in your project's .env.local file.
                                                        Please set <code>VITE_STRIPE_PUBLIC_KEY</code> to your test public key from the Stripe dashboard.
                                                    </p>
                                                    <Button
                                                        size="sm"
                                                        variant="flat"
                                                        color="warning"
                                                        onClick={() => window.open('https://dashboard.stripe.com/test/apikeys', '_blank')}
                                                    >
                                                        Get API Keys
                                                    </Button>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}

                                    {paymentMethod === 'momo' && (
                                        <motion.div
                                            key="momo"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="space-y-4"
                                        >
                                            <Input
                                                label="Phone Number"
                                                placeholder="256..."
                                                value={phoneNumber}
                                                onChange={(e) => setPhoneNumber(e.target.value)}
                                                startContent={<Smartphone className="w-4 h-4 text-gray-400" />}
                                            />
                                            <Button
                                                color="warning"
                                                fullWidth
                                                size="lg"
                                                className="text-white font-bold"
                                                onClick={handleMomoPayment}
                                                isLoading={initiateMomo.isPending}
                                            >
                                                Request Payment Push
                                            </Button>
                                        </motion.div>
                                    )}

                                    {paymentMethod === 'flutterwave' && (
                                        <motion.div
                                            key="flutterwave"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                        >
                                            <Button color="success" fullWidth size="lg" className="text-white font-bold">
                                                Continue to Flutterwave
                                            </Button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </CardBody>
                    </Card>
                </div>

                {/* Right Column: Order Summary */}
                <div className="space-y-6">
                    <Card className="bg-slate-900 text-white shadow-xl">
                        <CardHeader className="px-6 py-4">
                            <h3 className="font-bold">Invoice Summary</h3>
                        </CardHeader>
                        <Divider className="bg-slate-800" />
                        <CardBody className="p-6 space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400">Invoice #</span>
                                <span className="font-mono">{invoice?.invoiceNumber}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400">Date</span>
                                <span>{new Date(invoice?.createdAt!).toLocaleDateString()}</span>
                            </div>
                            <Divider className="bg-slate-800" />
                            <div className="flex justify-between items-end">
                                <span className="text-slate-400">Total Amount</span>
                                <div className="text-right">
                                    <p className="text-2xl font-bold">{invoice?.amount.toLocaleString()} {invoice?.currency}</p>
                                </div>
                            </div>
                            <div className="pt-4 flex items-center gap-2 text-xs text-slate-400">
                                <ShieldCheck className="w-4 h-4 text-green-500" />
                                <span>Secure SSL Encrypted Payment</span>
                            </div>
                        </CardBody>
                    </Card>
                </div>
            </div>
        </div>
    );
};
