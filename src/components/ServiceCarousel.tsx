import React, { useEffect, useState, useRef } from 'react';
import { Card, CardBody } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion, AnimatePresence } from 'framer-motion';
import { TSParticlesBackground } from './TSParticlesBackground';

interface Service {
  icon: string;
  title: string;
  description: string;
  image: string;
  color: string;
}

const services: Service[] = [
  {
    icon: "lucide:ship",
    title: "Sea Freight",
    description: "International sea freight solutions for large cargo with competitive rates and reliable schedules.",
    image: "https://images.unsplash.com/photo-1494412552100-42e187e8346b?auto=format&fit=crop&q=80&w=800",
    color: "#3A6EA5"
  },
  {
    icon: "lucide:plane",
    title: "Air Freight",
    description: "Express air freight services for time-sensitive shipments with global coverage and tracking.",
    image: "https://images.unsplash.com/photo-1544016768-982d1554f0b9?auto=format&fit=crop&q=80&w=800",
    color: "#F56200"
  },
  {
    icon: "lucide:truck",
    title: "Road Transport",
    description: "Efficient road transportation with extensive network coverage across Canada and Uganda.",
    image: "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&q=80&w=800",
    color: "#3A6EA5"
  },
  {
    icon: "lucide:package",
    title: "Warehousing",
    description: "Secure storage facilities with inventory management and distribution services.",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=800",
    color: "#F56200"
  },
  {
    icon: "lucide:clipboard-check",
    title: "Customs Clearance",
    description: "Expert handling of customs documentation and regulatory compliance for smooth border crossings.",
    image: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=800",
    color: "#3A6EA5"
  },
  {
    icon: "lucide:route",
    title: "Supply Chain",
    description: "End-to-end supply chain solutions tailored to your specific business requirements.",
    image: "https://images.unsplash.com/photo-1566576721346-d4a3b4eaad5b?auto=format&fit=crop&q=80&w=800",
    color: "#F56200"
  }
];

export const ServiceCarousel: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % services.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + services.length) % services.length);
  };

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full overflow-hidden">
      <div
        ref={containerRef}
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
        style={{ transform: `translateX(-${currentIndex * (100 / (window.innerWidth < 768 ? 1 : 3))}%)` }}
      >
        {services.map((service, index) => (
          <div
            key={index}
            className="w-full md:w-1/3 flex-shrink-0 px-2 md:px-4"
          >
            <motion.div
              className="relative h-[500px] overflow-hidden group cursor-pointer border-[3px] border-black dark:border-white"
              whileHover={{ scale: 0.98 }}
              transition={{ duration: 0.4 }}
            >
              {/* Image Overlay */}
              <div className="absolute inset-0">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-110 group-hover:scale-100"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500"></div>
                {/* Brand Color Tint on Hover */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-500"
                  style={{ backgroundColor: service.color }}
                ></div>
              </div>

              {/* Content */}
              <div className="absolute bottom-0 left-0 p-8 w-full">
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className="w-12 h-12 flex items-center justify-center bg-white text-black rounded-none shadow-brutal"
                    style={{ borderLeft: `6px solid ${service.color}` }}
                  >
                    <Icon icon={service.icon} width={24} height={24} />
                  </div>
                  <h3 className="text-2xl font-black uppercase text-white tracking-tighter leading-none">
                    {service.title}
                  </h3>
                </div>
                <p className="text-white/80 text-sm font-medium leading-relaxed max-w-xs transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  {service.description}
                </p>
              </div>

              {/* Top Right Label */}
              <div className="absolute top-0 right-0 p-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 vertical-text py-4">
                  GLOBEX SERVICES // {index + 1}
                </span>
              </div>
            </motion.div>
          </div>
        ))}
      </div>

      {/* Navigation Controls */}
      <div className="flex justify-between items-center mt-12">
        <div className="flex gap-2">
          {services.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-2 transition-all duration-500 ${i === currentIndex ? 'w-12 bg-accent-orange' : 'w-4 bg-black/10 dark:bg-white/10'}`}
            />
          ))}
        </div>
        <div className="flex gap-4">
          <button
            onClick={prev}
            className="p-4 border-[3px] border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
          >
            <Icon icon="lucide:arrow-left" width={24} height={24} />
          </button>
          <button
            onClick={next}
            className="p-4 border-[3px] border-black dark:border-white bg-black text-white dark:bg-white dark:text-black hover:bg-accent-orange dark:hover:bg-accent-orange transition-all"
          >
            <Icon icon="lucide:arrow-right" width={24} height={24} />
          </button>
        </div>
      </div>

      <style>{`
        .vertical-text {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
        .shadow-brutal {
          box-shadow: 4px 4px 0px 0px rgba(0,0,0,1);
        }
      `}</style>
    </div>
  );
};
