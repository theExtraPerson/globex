import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button, ButtonGroup } from '@heroui/react';

interface ImageItem {
  src: string;
  alt: string;
  width: number;
  height: number;
}

const images: ImageItem[] = [
  { src: '/warehouse.jpg', alt: 'We handle all types of cargo, and freight.', width: 800, height: 1200 },
  { src: '/airlanding.jpg', alt: 'By air, we fly right to the Pearl of Africa', width: 800, height: 400 },
  { src: '/warehouse1.jpg', alt: 'The dopest deals around town.', width: 800, height: 700 },
  { src: '/warehouse4.jpg', alt: 'Trust us to serve you, better everyday.', width: 1200, height: 800 },
  { src: '/warehouse3.jpg', alt: 'Safely packaged, right to your door step.', width: 800, height: 1200 },
  { src: '/ships.jpg', alt: 'By sea, we ship all freight and container.', width: 800, height: 600 },
  { src: '/tracking.jpg', alt: 'Just in time to hit all delivery schedules', width: 1200, height: 533 },
];

export const ImageGallery: React.FC = () => {
  const [gridCols, setGridCols] = useState<'grid-cols-1' | 'grid-cols-2' | 'grid-cols-4'>('grid-cols-2');
  const [activeButton, setActiveButton] = useState<number>(2);

  const getGridClasses = () => {
    switch (gridCols) {
      case 'grid-cols-1':
        return 'grid-cols-1';
      case 'grid-cols-2':
        return 'grid-cols-2';
      case 'grid-cols-4':
        return 'grid-cols-4';
      default:
        return 'grid-cols-2';
    }
  };

  const handleButtonClick = (cols: 'grid-cols-1' | 'grid-cols-2' | 'grid-cols-4', buttonNum: number) => {
    setGridCols(cols);
    setActiveButton(buttonNum);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">Image Gallery</h1>
        <p className="text-lg text-gray-600 mb-6">Click on the buttons to change the grid view.</p>
        <ButtonGroup>
          <Button 
            onClick={() => handleButtonClick('grid-cols-1', 1)}
            color={activeButton === 1 ? 'primary' : 'default'}
            variant={activeButton === 1 ? 'solid' : 'bordered'}
          >
            1
          </Button>
          <Button 
            onClick={() => handleButtonClick('grid-cols-2', 2)}
            color={activeButton === 2 ? 'primary' : 'default'}
            variant={activeButton === 2 ? 'solid' : 'bordered'}
          >
            2
          </Button>
          <Button 
            onClick={() => handleButtonClick('grid-cols-4', 4)}
            color={activeButton === 4 ? 'primary' : 'default'}
            variant={activeButton === 4 ? 'solid' : 'bordered'}
          >
            4
          </Button>
        </ButtonGroup>
      </div>

      <div className={`grid gap-4 ${getGridClasses()} sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4`}>
        {images.map((image, index) => (
          <motion.div
            key={index}
            className="relative overflow-hidden rounded-lg shadow-lg"
            whileHover={{ scale: 1.05, boxShadow: '0 10px 20px rgba(245, 206, 206, 0.2)' }}
            transition={{ duration: 0.3 }}
          >
            <img
              src={image.src}
              alt={image.alt}
              className="w-full h-auto object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-25 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300">
              <p className="text-white text-lg font-semibold">{image.alt}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
