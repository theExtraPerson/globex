import React, { useEffect, useState, useRef } from 'react';
import { Card, CardBody } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion, AnimatePresence } from 'framer-motion';
import { TSParticlesBackground } from './TSParticlesBackground';

interface Service {
  icon: string;
  title: string;
  description: string;
  color: string;
  gradient: string;
}

const services: Service[] = [
  {
    icon: "lucide:ship",
    title: "Sea Freight",
    description: "International sea freight solutions for large cargo with competitive rates and reliable schedules.",
    color: "text-blue-600",
    gradient: "from-blue-500/10 to-cyan-500/10"
  },
  {
    icon: "lucide:plane",
    title: "Air Freight", 
    description: "Express air freight services for time-sensitive shipments with global coverage and tracking.",
    color: "text-orange-600",
    gradient: "from-orange-500/10 to-red-500/10"
  },
  {
    icon: "lucide:truck",
    title: "Road Transport",
    description: "Efficient road transportation with extensive network coverage across Canada and Uganda.",
    color: "text-green-600",
    gradient: "from-green-500/10 to-emerald-500/10"
  },
  {
    icon: "lucide:package",
    title: "Warehousing",
    description: "Secure storage facilities with inventory management and distribution services.",
    color: "text-purple-600",
    gradient: "from-purple-500/10 to-violet-500/10"
  },
  {
    icon: "lucide:clipboard-check",
    title: "Customs Clearance",
    description: "Expert handling of customs documentation and regulatory compliance for smooth border crossings.",
    color: "text-indigo-600",
    gradient: "from-indigo-500/10 to-blue-500/10"
  },
  {
    icon: "lucide:route",
    title: "Supply Chain",
    description: "End-to-end supply chain solutions tailored to your specific business requirements.",
    color: "text-rose-600",
    gradient: "from-rose-500/10 to-pink-500/10"
  }
];

export const ServiceCarousel: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [visibleCards, setVisibleCards] = useState<number[]>([]);
  const [direction, setDirection] = useState(0); // 0 for next, 1 for prev
  const intervalRef = useRef<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Initialize with first three cards
  useEffect(() => {
    setVisibleCards([0, 1, 2]);
    startAutoPlay();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startAutoPlay = () => {
    intervalRef.current = setInterval(() => {
      if (!isAnimating) {
        nextSlide();
      }
    }, 2500); // Increased speed to 2.5 seconds
  };

  const stopAutoPlay = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const nextSlide = async () => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    
    // Calculate next cards to show
    const nextIndex = (currentIndex + 1) % services.length;
    const nextVisibleCards = [
      nextIndex,
      (nextIndex + 1) % services.length,
      (nextIndex + 2) % services.length
    ];

    // Update visible cards immediately for framer-motion to handle
    setCurrentIndex(nextIndex);
    setVisibleCards(nextVisibleCards);

    setTimeout(() => {
      setIsAnimating(false);
    }, 400); // Adjusted duration to match framer-motion's transition
  };

  const prevSlide = async () => {
    if (isAnimating) return;

    setIsAnimating(true);
    setDirection(1); // Set direction to previous

    const prevIndex = (currentIndex - 1 + services.length) % services.length;
    const prevVisibleCards = [
      prevIndex,
      (prevIndex + 1) % services.length,
      (prevIndex + 2) % services.length
    ];

    setCurrentIndex(prevIndex);
    setVisibleCards(prevVisibleCards);

    setTimeout(() => {
      setIsAnimating(false);
      setDirection(0); // Reset direction after animation
    }, 400); // Adjusted duration to match framer-motion's transition
  };

  const getCardPosition = (visibleIndex: number) => {
    const positions = [
      { x: 0, z: 100, scale: 1, opacity: 1, rotateY: 0 }, // Center card
      { x: 320, z: 50, scale: 0.9, opacity: 0.8, rotateY: -10 }, // Right card
      { x: -320, z: 50, scale: 0.9, opacity: 0.8, rotateY: 10 }, // Left card
    ];
    return positions[visibleIndex];
  };

  return (
    <div className="relative w-full overflow-hidden py-8">
      {/* TSParticles Background */}
      <TSParticlesBackground variant="services" style={{ mixBlendMode: 'screen', opacity: 0.95 }} />
      
      {/* Background decorative elements */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 rounded-3xl"></div>
      <div className="absolute top-4 right-4 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-4 left-4 w-24 h-24 bg-secondary/10 rounded-full blur-2xl"></div>
      
      {/* Animated geometric shapes */}
      <motion.div
        className="absolute top-20 left-20 w-6 h-6 bg-primary/20 transform rotate-45"
        animate={{ 
          rotate: [45, 225, 45],
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3]
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-20 right-20 w-4 h-4 bg-secondary/30 rounded-full"
        animate={{ 
          y: [0, -20, 0],
          scale: [1, 1.3, 1],
          opacity: [0.4, 0.8, 0.4]
        }}
        transition={{ duration: 3, repeat: Infinity, delay: 1 }}
      />
      
      {/* Carousel Container */}
      <div 
        ref={carouselRef}
        className="relative flex items-center justify-center min-h-[400px] perspective-1000"
        onMouseEnter={stopAutoPlay}
        onMouseLeave={startAutoPlay}
      >
        {/* Navigation Buttons */}
        <button
          onClick={() => {
            stopAutoPlay();
            prevSlide();
            startAutoPlay();
          }}
          className="absolute left-4 z-50 p-3 rounded-full bg-default-100/70 backdrop-blur-md shadow-lg hover:bg-default-200/90 transition-all duration-300 transform -translate-y-1/2 top-1/2"
          aria-label="Previous service"
        >
          <Icon icon="lucide:chevron-left" className="text-foreground" width={24} height={24} />
        </button>
        <button
          onClick={() => {
            stopAutoPlay();
            nextSlide();
            startAutoPlay();
          }}
          className="absolute right-4 z-50 p-3 rounded-full bg-default-100/70 backdrop-blur-md shadow-lg hover:bg-default-200/90 transition-all duration-300 transform -translate-y-1/2 top-1/2"
          aria-label="Next service"
        >
          <Icon icon="lucide:chevron-right" className="text-foreground" width={24} height={24} />
        </button>

        <AnimatePresence mode="wait">
          {visibleCards.map((serviceIndex, visibleIndex) => {
            const service = services[serviceIndex];
            const position = getCardPosition(visibleIndex);
            const isCenterCard = visibleIndex === 0;
            
            return (
              <motion.div
                key={serviceIndex} // Changed key to serviceIndex
                className="absolute"
                initial={{
                  x: direction === 0 ? (position.x > 0 ? 600 : position.x < 0 ? -600 : 0) : (position.x > 0 ? -600 : position.x < 0 ? 600 : 0),
                  y: 0,
                  z: 0,
                  scale: 0.5,
                  opacity: 0,
                  rotateY: position.rotateY
                }}
                animate={{
                  x: position.x,
                  y: 0,
                  z: position.z,
                  scale: position.scale,
                  opacity: position.opacity,
                  rotateY: position.rotateY
                }}
                exit={{
                  x: direction === 0 ? (position.x > 0 ? -600 : position.x < 0 ? 600 : 0) : (position.x > 0 ? 600 : position.x < 0 ? -600 : 0),
                  scale: 0.3,
                  opacity: 0,
                  rotateY: position.rotateY
                }}
                transition={{
                  type: "spring",
                  stiffness: 80,
                  damping: 15,
                  duration: 0.4 // Increased speed
                }}
                style={{
                  zIndex: isCenterCard ? 100 : 50 - visibleIndex * 10,
                  transformStyle: 'preserve-3d'
                }}
              >
                <Card className={`w-72 h-80 clay-card border-2 carousel-card ${isCenterCard ? 'border-primary/30 shadow-2xl center-card-glow' : 'border-default/10'} 
                  transition-all duration-300 hover:scale-105 hover:shadow-2xl bg-gradient-to-br ${service.gradient} ${isCenterCard ? 'float-animation' : ''}`}>
                  <CardBody className="p-8 flex flex-col items-center text-center relative overflow-hidden">
                    {/* Background icon */}
                    <div className="absolute top-4 right-4 opacity-5">
                      <Icon icon={service.icon} width={120} height={120} />
                    </div>
                    
                    {/* Main content */}
                    <div className="relative z-10">
                      <motion.div
                        className={`w-20 h-20 ${isCenterCard ? 'bg-primary' : 'bg-default-100'} 
                          flex items-center justify-center rounded-2xl mb-6 shadow-lg`}
                        animate={isCenterCard ? { 
                          scale: [1, 1.1, 1],
                          rotate: [0, 5, -5, 0] 
                        } : {}}
                        transition={isCenterCard ? { 
                          duration: 2,
                          repeat: Infinity,
                          repeatType: "reverse" 
                        } : {}}
                      >
                        <Icon
                          icon={service.icon}
                          className={isCenterCard ? "text-white" : service.color}
                          width={40}
                          height={40}
                        />
                      </motion.div>
                      
                      <motion.h3 
                        className={`text-lg mb-4 cal-sans font-medium ${isCenterCard ? 'text-primary' : 'text-foreground'}`}
                        animate={isCenterCard ? { scale: [1, 1.02, 1] } : {}}
                        transition={isCenterCard ? { duration: 1.5, repeat: Infinity, repeatType: "reverse" } : {}}
                      >
                        {service.title}
                      </motion.h3>
                      
                      <p className={`text-sm leading-relaxed ${isCenterCard ? 'text-foreground' : 'text-default-600'}`}>
                        {service.description}
                      </p>
                      
                      {/* Decorative elements */}
                      {isCenterCard && (
                        <>
                          <motion.div
                            className="absolute -top-2 -left-2 w-4 h-4 bg-primary rounded-full"
                            animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          />
                          <motion.div
                            className="absolute -bottom-2 -right-2 w-3 h-3 bg-secondary rounded-full"
                            animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
                            transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                          />
                        </>
                      )}
                    </div>
                  </CardBody>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {/* Loading cards animation on sides */}
        <motion.div
          className="absolute -left-96 top-1/2 transform -translate-y-1/2"
          animate={{ 
            x: [0, 50, 0],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{ 
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Card className="w-64 h-72 clay-card border border-default/10 bg-gradient-to-br from-default/5 to-primary/5">
            <CardBody className="p-6 flex items-center justify-center opacity-40">
              <Icon icon="lucide:loader-2" className="animate-spin text-primary" width={48} height={48} />
            </CardBody>
          </Card>
        </motion.div>
        
        <motion.div
          className="absolute -right-96 top-1/2 transform -translate-y-1/2"
          animate={{ 
            x: [0, -50, 0],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{ 
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5
          }}
        >
          <Card className="w-64 h-72 clay-card border border-default/10 bg-gradient-to-br from-default/5 to-secondary/5">
            <CardBody className="p-6 flex items-center justify-center opacity-40">
              <Icon icon="lucide:loader-2" className="animate-spin text-secondary" width={48} height={48} />
            </CardBody>
          </Card>
        </motion.div>
      </div>
      
      {/* Progress indicators */}
      <div className="flex justify-center mt-8 space-x-2">
        {services.map((_, index) => (
          <motion.div
            key={index}
            className={`w-3 h-3 rounded-full cursor-pointer transition-all duration-300 ${
              index === currentIndex 
                ? 'bg-primary shadow-lg' 
                : 'bg-default-200 hover:bg-default-300'
            }`}
            onClick={() => {
              if (!isAnimating) {
                stopAutoPlay();
                setCurrentIndex(index);
                setVisibleCards([
                  index,
                  (index + 1) % services.length,
                  (index + 2) % services.length
                ]);
                setTimeout(startAutoPlay, 1000);
              }
            }}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
          />
        ))}
      </div>
      
      {/* Auto-play indicator */}
      <div className="flex justify-center mt-4">
        <motion.div 
          className="flex items-center space-x-2 px-4 py-2 bg-default-100/50 rounded-full backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          >
            <Icon icon="lucide:refresh-cw" className="text-primary" width={16} height={16} />
          </motion.div>
          <span className="text-xs text-default-600 font-medium">Auto-rotating every 3s</span>
        </motion.div>
      </div>
    </div>
  );
};
