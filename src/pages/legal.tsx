import React from 'react';
import { Card, CardBody } from '@heroui/react';

const LegalPageLayout: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">{title}</h1>
            <Card className="border-none shadow-sm">
                <CardBody className="p-8 prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed">
                    {children}
                </CardBody>
            </Card>
            <p className="text-sm text-gray-500 text-center">Last Updated: March 2026</p>
        </div>
    </div>
);

export const PrivacyPolicy: React.FC = () => (
    <LegalPageLayout title="Privacy Policy">
        <section className="space-y-4">
            <h2 className="text-xl font-bold mt-0">1. Information We Collect</h2>
            <p>Globex Freight Services collects personal information to provide our shipping services. This includes contact details, cargo information, and payment data.</p>

            <h2 className="text-xl font-bold">2. How We Use Your Data</h2>
            <p>We use your data to process shipments, provide real-time tracking, generate invoices, and communicate service updates. We do not sell your personal data to third parties.</p>

            <h2 className="text-xl font-bold">3. Data Security</h2>
            <p>We implement industry-standard security measures, including SSL encryption for all data transfers and secure payment processing through certified providers like Stripe and Flutterwave.</p>

            <h2 className="text-xl font-bold">4. Your Rights</h2>
            <p>Users have the right to access, correct, or request deletion of their personal information through their account settings or by contacting our support team.</p>
        </section>
    </LegalPageLayout>
);

export const TermsOfService: React.FC = () => (
    <LegalPageLayout title="Terms of Service">
        <section className="space-y-4">
            <h2 className="text-xl font-bold mt-0">1. Service Agreement</h2>
            <p>By using Globex, you agree to our terms for international freight management, routing, and logistics services.</p>

            <h2 className="text-xl font-bold">2. User Responsibilities</h2>
            <p>Users are responsible for providing accurate cargo descriptions, weights, and dimensions. Inaccurate information may lead to re-rating or shipment delays.</p>

            <h2 className="text-xl font-bold">3. Prohibited Items</h2>
            <p>Users must not ship hazardous materials, illegal substances, or restricted items without proper authorization and documentation.</p>

            <h2 className="text-xl font-bold">4. Limitation of Liability</h2>
            <p>Globex's liability for loss or damage is limited according to international conventions unless additional insurance is purchased at the time of booking.</p>
        </section>
    </LegalPageLayout>
);

export const ShippingTerms: React.FC = () => (
    <LegalPageLayout title="Shipping Terms & Conditions">
        <section className="space-y-4">
            <h2 className="text-xl font-bold mt-0">1. Delivery Timelines</h2>
            <p>Timelines provided for Air and Sea freight are estimates and may be affected by customs clearance, weather, and carrier schedules.</p>

            <h2 className="text-xl font-bold">2. Customs and Duties</h2>
            <p>Import duties, taxes, and customs fees are the responsibility of the consignee unless otherwise specified in a DDP agreement.</p>

            <h2 className="text-xl font-bold">3. Packaging Requirements</h2>
            <p>All items must be securely packaged to withstand international transport. Improperly packaged items may be refused at our warehouse.</p>
        </section>
    </LegalPageLayout>
);

export const RefundPolicy: React.FC = () => (
    <LegalPageLayout title="Refund Policy">
        <section className="space-y-4">
            <h2 className="text-xl font-bold mt-0">1. Cancellation Policy</h2>
            <p>Bookings can be cancelled for a full refund before the cargo is picked up or dropped off at our warehouse.</p>

            <h2 className="text-xl font-bold">2. Service Issues</h2>
            <p>Refunds for service delays or failures are evaluated on a case-by-case basis according to the service level agreement.</p>

            <h2 className="text-xl font-bold">3. Processing Time</h2>
            <p>Approved refunds are processed back to the original payment method within 5-10 business days.</p>
        </section>
    </LegalPageLayout>
);
