import { IconArrowLeft, IconArrowRight, IconBrandLinkedin, IconMail } from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

type TeamMember = {
  name: string;
  role: string;
  bio: string;
  src: string;
  linkedin?: string;
  email?: string;
  specialties: string[];
  experience: string;
};

export const AnimatedTeam = ({
  teamMembers,
  autoplay = true,
}: {
  teamMembers: TeamMember[];
  autoplay?: boolean;
}) => {
  const [active, setActive] = useState(0);

  const handleNext = () => {
    setActive((prev) => (prev + 1) % teamMembers.length);
  };

  const handlePrev = () => {
    setActive((prev) => (prev - 1 + teamMembers.length) % teamMembers.length);
  };

  const isActive = (index: number) => {
    return index === active;
  };

  useEffect(() => {
    if (autoplay) {
      const interval = setInterval(handleNext, 6000);
      return () => clearInterval(interval);
    }
  }, [autoplay]);

  const randomRotateY = () => {
    return Math.floor(Math.random() * 21) - 10;
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-20 font-sans antialiased md:max-w-6xl md:px-8 lg:px-12">
      <div className="relative grid grid-cols-1 gap-20 md:grid-cols-2">
        <div>
          <div className="relative h-96 w-full">
            <AnimatePresence>
              {teamMembers.map((member, index) => (
                <motion.div
                  key={member.src}
                  initial={{
                    opacity: 0,
                    scale: 0.9,
                    z: -100,
                    rotate: randomRotateY(),
                  }}
                  animate={{
                    opacity: isActive(index) ? 1 : 0.7,
                    scale: isActive(index) ? 1 : 0.95,
                    z: isActive(index) ? 0 : -100,
                    rotate: isActive(index) ? 0 : randomRotateY(),
                    zIndex: isActive(index)
                      ? 40
                      : teamMembers.length + 2 - index,
                    y: isActive(index) ? [0, -20, 0] : 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.9,
                    z: 100,
                    rotate: randomRotateY(),
                  }}
                  transition={{
                    duration: 0.5,
                    ease: "easeInOut",
                    y: {
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  }}
                  className="absolute inset-0 origin-bottom"
                >
                  <div className="relative h-full w-full rounded-3xl overflow-hidden clay-card center-card-glow">
                    <img
                      src={member.src}
                      alt={member.name}
                      width={500}
                      height={600}
                      draggable={false}
                      className="h-full w-full object-cover object-center"
                    />
                    
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    
                    {/* Floating contact icons */}
                    {isActive(index) && (
                      <motion.div
                        className="absolute top-4 right-4 flex gap-2"
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        {member.linkedin && (
                          <motion.a
                            href={member.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-8 h-8 bg-primary/90 backdrop-blur-sm rounded-full flex items-center justify-center clay-button"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <IconBrandLinkedin className="w-4 h-4 text-white" />
                          </motion.a>
                        )}
                        {member.email && (
                          <motion.a
                            href={`mailto:${member.email}`}
                            className="w-8 h-8 bg-secondary/90 backdrop-blur-sm rounded-full flex items-center justify-center clay-button"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <IconMail className="w-4 h-4 text-white" />
                          </motion.a>
                        )}
                      </motion.div>
                    )}

                    {/* Experience badge */}
                    <motion.div 
                      className="absolute bottom-4 left-4 bg-primary/90 backdrop-blur-sm px-3 py-1 rounded-full"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: isActive(index) ? 1 : 0, y: isActive(index) ? 0 : 20 }}
                      transition={{ delay: 0.5 }}
                    >
                      <span className="text-white text-xs font-medium brutalist-text">
                        {member.experience}
                      </span>
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
        
        <div className="flex flex-col justify-between py-4">
          <motion.div
            key={active}
            initial={{
              y: 20,
              opacity: 0,
            }}
            animate={{
              y: 0,
              opacity: 1,
            }}
            exit={{
              y: -20,
              opacity: 0,
            }}
            transition={{
              duration: 0.3,
              ease: "easeInOut",
            }}
          >
            <motion.h3 
              className="brutalist-heading-sm text-foreground mb-2"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {teamMembers[active].name}
            </motion.h3>
            
            <motion.p 
              className="text-primary text-lg font-semibold mb-4 brutalist-text"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              {teamMembers[active].role}
            </motion.p>
            
            <motion.p 
              className="dark:text-orange-300 text-default-600 mb-6 leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {teamMembers[active].bio}
            </motion.p>

            {/* Specialties */}
            <motion.div 
              className="mb-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h4 className="text-sm font-semibold text-foreground brutalist-text mb-3">SPECIALTIES</h4>
              <div className="flex flex-wrap gap-2">
                {teamMembers[active].specialties.map((specialty, index) => (
                  <motion.span
                    key={specialty}
                    className="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-medium"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                  >
                    {specialty}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>
          
          <div className="flex items-center justify-between pt-8 md:pt-0">
            <div className="flex gap-3">
              <button
                onClick={handlePrev}
                className="group/button flex h-10 w-10 items-center justify-center rounded-full bg-default-100 hover:bg-primary hover:text-white transition-all duration-300 clay-button"
              >
                <IconArrowLeft className="h-5 w-5 transition-transform duration-300 group-hover/button:rotate-12" />
              </button>
              <button
                onClick={handleNext}
                className="group/button flex h-10 w-10 items-center justify-center rounded-full bg-default-100 hover:bg-primary hover:text-white transition-all duration-300 clay-button"
              >
                <IconArrowRight className="h-5 w-5 transition-transform duration-300 group-hover/button:-rotate-12" />
              </button>
            </div>
            
            {/* Progress indicators */}
            <div className="flex gap-2">
              {teamMembers.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => setActive(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === active ? 'bg-primary scale-110' : 'bg-default-200 hover:bg-default-300'
                  }`}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
