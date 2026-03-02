import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Input, Textarea, Tabs, Tab } from '@heroui/react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, ArrowRight } from 'lucide-react';
import { LeafletMap, type LocationData } from '../components/map/LeafletMap';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const locations: LocationData[] = [
    {
      id: 'canada-toronto',
      name: 'Toronto, Canada',
      country: 'Canada',
      city: 'Toronto',
      address: '2 Kelvin Avenue, Toronto, ON M4C 5C8, Canada',
      phones: ['+1 (437) 288-9826', '+1 (647) 702-2922'],
      email: 'canada@globexfreight.com',
      coordinates: [43.6747, -79.3520],
      services: ['Air Freight', 'Sea Freight', 'Customs Clearance', 'Warehousing', 'Road Transport']
    },
    {
      id: 'uganda-kampala',
      name: 'Kampala, Uganda',
      country: 'Uganda',
      city: 'Kampala',
      address: 'KRSNA Mart, 2 Kololo Hill Drive, Kisementi, Kampala',
      phones: ['+256 (0) 776-942-209', '+256 (0) 757-121-409'],
      email: 'uganda@globexfreight.com',
      coordinates: [0.3354, 32.5829],
      services: ['Customs Clearance', 'Local Distribution', 'Warehousing', 'Road Transport', 'Air Freight']
    }
  ];

  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.7, ease: "easeOut" }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Reset form
      setFormData({ name: '', email: '', subject: '', message: '' });
      setSubmitStatus('success');
      
      // Reset status after 3 seconds
      setTimeout(() => setSubmitStatus('idle'), 3000);
    } catch (error) {
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus('idle'), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* HERO SECTION */}
      <section className="relative h-[60vh] md:h-screen flex items-center justify-center overflow-hidden pt-16 md:pt-0">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/5 via-background to-accent-orange/5 -z-10"></div>
        <div className="absolute inset-0 opacity-[0.03] bg-grid-pattern -z-10"></div>

        <div className="max-w-4xl px-4 md:px-6 lg:px-8 py-20 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.p
              variants={fadeInUp}
              className="text-xs md:text-sm font-bold uppercase tracking-[0.15em] text-black/60 dark:text-white/60 mb-4"
            >
              Let's Connect
            </motion.p>

            <motion.h1
              variants={fadeInUp}
              className="text-5xl md:text-7xl lg:text-8xl font-bebas font-black uppercase leading-tight tracking-tighter mb-6 md:mb-8 text-transparent bg-clip-text bg-gradient-to-r from-accent-blue via-accent-orange to-accent-blue"
            >
              Get in<br />Touch
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl lg:text-2xl max-w-3xl mx-auto leading-relaxed text-accent-gray dark:text-gray-400 font-light"
            >
              Questions about shipping, rates, or services? Our team is here to help.
              Reach out anytime—we respond within 2 hours.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* MAIN CONTENT TABS */}
      <section className="py-20 md:py-32 border-t border-accent-blue/20 dark:border-accent-orange/20 bg-gradient-to-br from-slate-50 dark:from-slate-900 via-background to-blue-50 dark:to-slate-900">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
          <Tabs
            aria-label="Contact options"
            classNames={{
              base: "w-full",
              tabList: "gap-6 w-full border-b border-accent-blue/20 dark:border-accent-orange/20",
              cursor: "bg-gradient-to-r from-accent-blue to-accent-orange",
              tab: "max-w-fit px-0 h-12 font-bebas font-black uppercase text-sm md:text-base tracking-wider text-accent-gray dark:text-gray-400 group-data-[selected=true]:text-accent-blue dark:group-data-[selected=true]:text-accent-orange",
              tabContent: "group-data-[selected=true]:text-accent-gray dark:group-data-[selected=true]:text-gray-300"
            }}
            defaultValue="contact"
          >
            {/* CONTACT FORM TAB */}
            <Tab key="contact" title="Contact Form">
              <motion.div
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
                className="py-12 md:py-16"
              >
                <div className="max-w-2xl mx-auto">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <motion.div variants={fadeInUp}>
                      <label className="block text-sm font-bold uppercase tracking-wider mb-3 text-accent-blue dark:text-accent-blue/80">
                        Full Name
                      </label>
                      <Input
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Your full name"
                        className="bg-white dark:bg-slate-800 border-2 border-accent-blue/20 dark:border-accent-blue/30 hover:border-accent-blue/40 focus:border-accent-blue/60"
                        required
                      />
                    </motion.div>

                    <motion.div variants={fadeInUp}>
                      <label className="block text-sm font-bold uppercase tracking-wider mb-3 text-accent-orange dark:text-accent-orange/80">
                        Email Address
                      </label>
                      <Input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="your@email.com"
                        className="bg-white dark:bg-slate-800 border-2 border-accent-orange/20 dark:border-accent-orange/30 hover:border-accent-orange/40 focus:border-accent-orange/60"
                        required
                      />
                    </motion.div>

                    <motion.div variants={fadeInUp}>
                      <label className="block text-sm font-bold uppercase tracking-wider mb-3 text-accent-blue dark:text-accent-blue/80">
                        Subject
                      </label>
                      <Input
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        placeholder="How can we help?"
                        className="bg-white dark:bg-slate-800 border-2 border-accent-blue/20 dark:border-accent-blue/30 hover:border-accent-blue/40 focus:border-accent-blue/60"
                        required
                      />
                    </motion.div>

                    <motion.div variants={fadeInUp}>
                      <label className="block text-sm font-bold uppercase tracking-wider mb-3 text-accent-orange dark:text-accent-orange/80">
                        Message
                      </label>
                      <Textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Tell us more..."
                        minRows={6}
                        className="bg-white dark:bg-slate-800 border-2 border-accent-orange/20 dark:border-accent-orange/30 hover:border-accent-orange/40 focus:border-accent-orange/60"
                        required
                      />
                    </motion.div>

                    <motion.div variants={fadeInUp}>
                      <Button
                        type="submit"
                        isLoading={isSubmitting}
                        className="w-full px-8 py-6 bg-accent-blue hover:bg-accent-blue/90 text-white font-black uppercase text-sm md:text-base tracking-wider transition-colors duration-200 border-2 border-accent-blue"
                      >
                        {isSubmitting ? 'Sending...' : 'Send Message'}
                      </Button>

                      {submitStatus === 'success' && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="mt-4 text-center text-green-600 dark:text-green-400 font-semibold"
                        >
                          ✓ Message sent successfully!
                        </motion.p>
                      )}
                      {submitStatus === 'error' && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="mt-4 text-center text-red-600 dark:text-red-400 font-semibold"
                        >
                          ✗ Error sending message. Please try again.
                        </motion.p>
                      )}
                    </motion.div>
                  </form>
                </div>
              </motion.div>
            </Tab>

            {/* LOCATIONS TAB */}
            <Tab key="locations" title="Locations & Hours">
              <motion.div
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
                className="py-12 md:py-16"
              >
                {/* Map Container */}
                <motion.div variants={fadeInUp} className="mb-16 rounded-lg overflow-hidden border-2 border-black/10 dark:border-white/10 h-96 md:h-[500px]">
                  <LeafletMap locations={locations} />
                </motion.div>

                {/* Location Cards */}
                <motion.div
                  variants={staggerContainer}
                  className="grid grid-cols-1 md:grid-cols-2 gap-8"
                >
                  {locations.map((location) => (
                    <motion.div
                      key={location.id}
                      variants={fadeInUp}
                      className="p-8 border-2 border-black dark:border-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-300"
                    >
                      <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-6 text-black dark:text-white">
                        {location.name}
                      </h3>

                      {/* Location Details */}
                      <div className="space-y-5 mb-8">
                        <div className="flex gap-4 items-start">
                          <MapPin className="w-5 h-5 text-black dark:text-white flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-black dark:text-white mb-1">{location.address}</p>
                          </div>
                        </div>

                        <div className="flex gap-4 items-start">
                          <Phone className="w-5 h-5 text-black dark:text-white flex-shrink-0 mt-0.5" />
                          <div>
                            {location.phones.map((phone, idx) => (
                              <p key={idx} className="text-black/80 dark:text-white/80">{phone}</p>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-4 items-start">
                          <Mail className="w-5 h-5 text-black dark:text-white flex-shrink-0 mt-0.5" />
                          <p className="text-black/80 dark:text-white/80">{location.email}</p>
                        </div>

                        <div className="flex gap-4 items-start">
                          <Clock className="w-5 h-5 text-black dark:text-white flex-shrink-0 mt-0.5" />
                          <p className="text-black/80 dark:text-white/80">Mon - Fri: 8:00 AM - 6:00 PM<br />Sat & Sun: By Appointment</p>
                        </div>
                      </div>

                      {/* Services */}
                      <div className="pt-6 border-t border-black/10 dark:border-white/10">
                        <p className="text-xs font-bold uppercase tracking-wider text-black/60 dark:text-white/60 mb-3">Services</p>
                        <div className="flex flex-wrap gap-2">
                          {location.services.slice(0, 3).map((service, idx) => (
                            <span key={idx} className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-black/5 dark:bg-white/5 border border-black/20 dark:border-white/20 text-black/70 dark:text-white/70 rounded">
                              {service}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            </Tab>

            {/* FAQ TAB */}
            <Tab key="faq" title="FAQ">
              <motion.div
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
                className="py-12 md:py-16"
              >
                <div className="max-w-2xl space-y-6">
                  {[
                    {
                      question: 'How long does shipping take?',
                      answer: 'Standard air freight takes 3-5 business days. Sea freight typically takes 2-3 weeks. Road transport varies by distance. We provide exact timelines with each quote.'
                    },
                    {
                      question: 'Do you handle customs clearance?',
                      answer: 'Yes, we provide comprehensive customs clearance services. Our team handles all documentation and ensures smooth border crossing for both import and export shipments.'
                    },
                    {
                      question: 'What is your on-time delivery rate?',
                      answer: 'We maintain a 98% on-time delivery rate. In the rare case of delays, we communicate immediately and work to minimize impact.'
                    },
                    {
                      question: 'Are all shipments insured?',
                      answer: 'Yes, all shipments include full insurance coverage. For high-value items, we can arrange additional coverage at your request.'
                    },
                    {
                      question: 'How can I track my shipment?',
                      answer: 'Use our tracking page with your tracking number for real-time updates. You\'ll receive email and SMS notifications at each milestone.'
                    },
                    {
                      question: 'What payment methods do you accept?',
                      answer: 'We accept credit cards, bank transfers, and digital payment methods. Invoices can be generated for corporate accounts.'
                    }
                  ].map((faq, idx) => (
                    <motion.div
                      key={idx}
                      variants={fadeInUp}
                      className="p-6 md:p-8 border-2 border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 transition-colors duration-300"
                    >
                      <h3 className="text-lg md:text-xl font-bold uppercase tracking-wide mb-4 text-black dark:text-white">
                        {faq.question}
                      </h3>
                      <p className="text-base text-black/70 dark:text-white/70 leading-relaxed">
                        {faq.answer}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </Tab>
          </Tabs>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20 md:py-32 bg-gradient-to-r from-accent-blue/5 to-accent-orange/5 dark:from-accent-blue/10 dark:to-accent-orange/10 border-t border-accent-blue/20 dark:border-accent-orange/20">
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.h2
              variants={fadeInUp}
              className="text-4xl md:text-5xl lg:text-6xl font-bebas font-black uppercase tracking-tighter mb-6 text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-accent-orange"
            >
              Ready to Ship?
            </motion.h2>
            
            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl text-accent-gray dark:text-gray-400 mb-8 max-w-2xl mx-auto"
            >
              Get a quote now and experience the GLOBEX difference.
            </motion.p>

            <motion.div
              variants={fadeInUp}
              className="flex flex-col md:flex-row gap-4 justify-center items-center"
            >
              <Button
                as={RouterLink}
                to="/new-shipment"
                className="px-8 md:px-10 py-6 md:py-7 bg-accent-blue hover:bg-accent-blue/90 text-white font-black uppercase text-sm md:text-base tracking-wider transition-colors duration-200 w-full md:w-auto flex items-center justify-center gap-2 border-2 border-accent-blue"
              >
                Get Quote <ArrowRight className="w-5 h-5" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
