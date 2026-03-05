import React from 'react';
import { Accordion, AccordionItem, Card, CardBody } from '@heroui/react';
import { HelpCircle, Truck, ShieldCheck, Mail, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const faqData = [
    {
        category: 'Shipping & Logistics',
        icon: <Truck className="w-5 h-5 text-blue-600" />,
        items: [
            {
                question: 'How long does shipping from Canada to Uganda typically take?',
                answer: 'Air freight typically takes 7-10 working days, while sea freight can take between 45-60 days depending on the port of origin and clearance speed.'
            },
            {
                question: 'Do you offer door-to-door delivery in East Africa?',
                answer: 'Yes, we provide door-to-door services in Kampala, Entebbe, and Jinja (Uganda), as well as major cities in Kenya and Tanzania.'
            },
            {
                question: 'What items are prohibited from shipping?',
                answer: 'Prohibited items include hazardous materials (class 1-9), flammable liquids, firearms, narcotics, and perishable goods without proper cold chain arrangements.'
            }
        ]
    },
    {
        category: 'Tracking & Security',
        icon: <ShieldCheck className="w-5 h-5 text-green-600" />,
        items: [
            {
                question: 'How can I track my shipment?',
                answer: 'You can use your tracking number on our website tracking page. Real-time updates are provided at ogni major milestone: Warehouse Received, Exported, Arrived at Destination, and Out for Delivery.'
            },
            {
                question: 'Is my shipment insured?',
                answer: 'Standard shipments are insured up to 100 CAD. For higher value items, we offer comprehensive cargo insurance at 2% of the declared value.'
            }
        ]
    },
    {
        category: 'Payments & Fees',
        icon: <Info className="w-5 h-5 text-orange-600" />,
        items: [
            {
                question: 'What payment methods do you accept?',
                answer: 'We accept Credit/Debit cards (Stripe), Mobile Money (MTN/Airtel via Flutterwave), and bank transfers.'
            },
            {
                question: 'Are customs duties included in the shipping price?',
                answer: 'Usually, our freight quotes exclude customs duties and taxes unless specified as a DDP (Delivered Duty Paid) service. These are calculated by local revenue authorities upon arrival.'
            }
        ]
    }
];

export const FAQPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 px-4">
            <div className="max-w-4xl mx-auto space-y-12">
                <div className="text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-center"
                    >
                        <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-2xl">
                            <HelpCircle className="w-8 h-8 text-blue-600" />
                        </div>
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl font-bold text-gray-900 dark:text-white"
                    >
                        Frequently Asked Questions
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto"
                    >
                        Everything you need to know about our international freight services, tracking, and payments.
                    </motion.p>
                </div>

                <div className="space-y-8">
                    {faqData.map((section, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 + 0.3 }}
                            className="space-y-4"
                        >
                            <div className="flex items-center gap-3 ml-2">
                                {section.icon}
                                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">{section.category}</h2>
                            </div>
                            <Card className="border-none shadow-sm overflow-hidden">
                                <CardBody className="p-0">
                                    <Accordion
                                        variant="light"
                                        itemClasses={{
                                            title: "text-base font-semibold py-4 px-6",
                                            content: "text-sm text-gray-600 dark:text-gray-400 pb-4 px-6 leading-relaxed",
                                            trigger: "hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                                        }}
                                    >
                                        {section.items.map((item, i) => (
                                            <AccordionItem key={i} aria-label={item.question} title={item.question}>
                                                {item.answer}
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </CardBody>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="bg-blue-600 rounded-3xl p-8 text-white text-center space-y-6 shadow-xl"
                >
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold">Still have questions?</h2>
                        <p className="text-blue-100">Our customer support team is ready to help you 24/7.</p>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Button
                            size="lg"
                            className="bg-white text-blue-600 font-bold"
                            startContent={<Mail className="w-4 h-4" />}
                        >
                            Email Support
                        </Button>
                        <Button
                            size="lg"
                            variant="bordered"
                            className="border-white text-white font-bold"
                            startContent={<HelpCircle className="w-4 h-4" />}
                        >
                            Live Chat
                        </Button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
