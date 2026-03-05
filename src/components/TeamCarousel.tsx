import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Icon } from '@iconify/react';

interface TeamMember {
    name: string;
    role: string;
    image: string;
    bio: string;
}

const team: TeamMember[] = [
    {
        name: "Robert Kizito",
        role: "Founding Director",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
        bio: "Visionary leader with 15+ years in global logistics and supply chain optimization."
    },
    {
        name: "James Walusimbi",
        role: "Operations Manager",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400",
        bio: "Expert in complex air and sea freight coordination across African trade corridors."
    },
    {
        name: "Sarah Nakimera",
        role: "Head of Logistics",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400",
        bio: "Leading our global distribution network with a focus on efficiency and safety."
    },
    {
        name: "David Mukasa",
        role: "Customs Specialist",
        image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400",
        bio: "Specialist in international trade regulations and seamless customs clearance."
    }
];

export const TeamCarousel: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const next = () => {
        setCurrentIndex((prev) => (prev + 1) % team.length);
    };

    const prev = () => {
        setCurrentIndex((prev) => (prev - 1 + team.length) % team.length);
    };

    return (
        <div className="relative w-full py-12">
            <div className="flex flex-col md:flex-row items-center gap-12">
                {/* Profile Image & Bio */}
                <div className="w-full md:w-1/2 relative aspect-square overflow-hidden border-[6px] border-black dark:border-white shadow-brutal">
                    <motion.img
                        key={currentIndex}
                        initial={{ opacity: 0, scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6 }}
                        src={team[currentIndex].image}
                        alt={team[currentIndex].name}
                        className="w-full h-full object-cover grayscale"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-black p-8">
                        <motion.p
                            key={team[currentIndex].bio}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-white/80 text-lg leading-relaxed italic"
                        >
                            "{team[currentIndex].bio}"
                        </motion.p>
                    </div>
                </div>

                {/* Info & Navigation */}
                <div className="w-full md:w-1/2">
                    <motion.div
                        key={team[currentIndex].name}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <p className="text-accent-orange font-black uppercase tracking-[0.2em] mb-4">Meet The Experts</p>
                        <h3 className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-none mb-4 text-black dark:text-white">
                            {team[currentIndex].name.split(' ')[0]}<br />
                            <span className="text-accent-steel-blue">{team[currentIndex].name.split(' ')[1]}</span>
                        </h3>
                        <p className="text-2xl font-bold uppercase tracking-tight text-black/60 dark:text-white/60 mb-12">
                            {team[currentIndex].role}
                        </p>
                    </motion.div>

                    {/* Controls */}
                    <div className="flex items-center gap-8">
                        <div className="flex gap-4">
                            <button
                                onClick={prev}
                                className="p-5 border-[3px] border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
                            >
                                <Icon icon="lucide:arrow-left" width={28} height={28} />
                            </button>
                            <button
                                onClick={next}
                                className="p-5 border-[3px] border-black dark:border-white bg-black text-white dark:bg-white dark:text-black hover:bg-accent-orange transition-all"
                            >
                                <Icon icon="lucide:arrow-right" width={28} height={28} />
                            </button>
                        </div>
                        <div className="text-sm font-black uppercase tracking-widest text-black/30 dark:text-white/30">
                            0{currentIndex + 1} / 0{team.length}
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
        .shadow-brutal {
          box-shadow: 10px 10px 0px 0px rgba(0,0,0,1);
        }
        .dark .shadow-brutal {
          box-shadow: 10px 10px 0px 0px rgba(255,255,255,0.2);
        }
      `}</style>
        </div>
    );
};
