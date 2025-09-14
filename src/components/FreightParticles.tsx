import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface FreightElement {
  id: number;
  type: 'ship' | 'plane' | 'truck' | 'container' | 'package' | 'dot';
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  opacity: number;
  trail: { x: number; y: number }[];
}

export const FreightParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const elementsRef = useRef<FreightElement[]>([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Freight shipping colors (blue/orange theme)
  const colors = {
    blue: ['#3b82f6', '#1d4ed8', '#2563eb', '#1e40af', '#60a5fa'],
    orange: ['#f97316', '#ea580c', '#fb923c', '#c2410c', '#fdba74'],
    neutral: ['#64748b', '#475569', '#94a3b8']
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateDimensions = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      setDimensions({ width: rect.width, height: rect.height });
    };

    const createFreightElement = (id: number): FreightElement => {
      const types: FreightElement['type'][] = ['ship', 'plane', 'truck', 'container', 'package', 'dot'];
      const type = types[Math.floor(Math.random() * types.length)];
      
      let color: string;
      let size: number;
      let speedX: number;
      let speedY: number;
      
      // Different properties based on element type
      switch (type) {
        case 'ship':
          color = colors.blue[Math.floor(Math.random() * colors.blue.length)];
          size = Math.random() * 8 + 12;
          speedX = Math.random() * 0.8 + 0.2;
          speedY = (Math.random() - 0.5) * 0.3;
          break;
        case 'plane':
          color = colors.orange[Math.floor(Math.random() * colors.orange.length)];
          size = Math.random() * 6 + 8;
          speedX = Math.random() * 1.5 + 1;
          speedY = (Math.random() - 0.5) * 0.8;
          break;
        case 'truck':
          color = colors.blue[Math.floor(Math.random() * colors.blue.length)];
          size = Math.random() * 7 + 10;
          speedX = Math.random() * 0.6 + 0.4;
          speedY = (Math.random() - 0.5) * 0.2;
          break;
        case 'container':
          color = colors.orange[Math.floor(Math.random() * colors.orange.length)];
          size = Math.random() * 5 + 6;
          speedX = Math.random() * 0.4 + 0.1;
          speedY = (Math.random() - 0.5) * 0.4;
          break;
        case 'package':
          color = colors.neutral[Math.floor(Math.random() * colors.neutral.length)];
          size = Math.random() * 4 + 3;
          speedX = (Math.random() - 0.5) * 0.6;
          speedY = (Math.random() - 0.5) * 0.6;
          break;
        default: // dot
          color = [...colors.blue, ...colors.orange][Math.floor(Math.random() * 10)];
          size = Math.random() * 3 + 1;
          speedX = (Math.random() - 0.5) * 0.5;
          speedY = (Math.random() - 0.5) * 0.5;
          break;
      }

      return {
        id,
        type,
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size,
        speedX,
        speedY,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        color,
        opacity: Math.random() * 0.4 + 0.3,
        trail: []
      };
    };

    const initElements = () => {
      elementsRef.current = [];
      const elementCount = Math.floor((canvas.width * canvas.height) / 10000); // Responsive count
      for (let i = 0; i < Math.min(elementCount, 35); i++) {
        elementsRef.current.push(createFreightElement(i));
      }
    };

    const drawShippingRoutes = () => {
      // Draw shipping route lines
      ctx.strokeStyle = colors.blue[1] + '15';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 10]);
      
      // Horizontal routes
      for (let i = 0; i < 3; i++) {
        const y = (canvas.height / 4) * (i + 1);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      
      // Vertical routes
      ctx.strokeStyle = colors.orange[1] + '10';
      for (let i = 0; i < 4; i++) {
        const x = (canvas.width / 5) * (i + 1);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      ctx.setLineDash([]);
    };

    const drawShip = (ctx: CanvasRenderingContext2D, element: FreightElement) => {
      ctx.save();
      ctx.translate(element.x, element.y);
      ctx.rotate(element.rotation);
      ctx.fillStyle = element.color;
      
      // Ship hull
      ctx.beginPath();
      ctx.ellipse(0, 0, element.size, element.size * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Ship deck
      ctx.fillStyle = element.color + '80';
      ctx.fillRect(-element.size * 0.6, -element.size * 0.2, element.size * 1.2, element.size * 0.4);
      
      ctx.restore();
    };

    const drawPlane = (ctx: CanvasRenderingContext2D, element: FreightElement) => {
      ctx.save();
      ctx.translate(element.x, element.y);
      ctx.rotate(element.rotation);
      ctx.fillStyle = element.color;
      
      // Plane body
      ctx.beginPath();
      ctx.ellipse(0, 0, element.size, element.size * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Wings
      ctx.fillRect(-element.size * 0.8, -element.size * 0.1, element.size * 1.6, element.size * 0.2);
      
      ctx.restore();
    };

    const drawTruck = (ctx: CanvasRenderingContext2D, element: FreightElement) => {
      ctx.save();
      ctx.translate(element.x, element.y);
      ctx.rotate(element.rotation);
      ctx.fillStyle = element.color;
      
      // Truck cabin
      ctx.fillRect(-element.size * 0.3, -element.size * 0.4, element.size * 0.6, element.size * 0.8);
      
      // Truck trailer
      ctx.fillStyle = element.color + '80';
      ctx.fillRect(element.size * 0.3, -element.size * 0.3, element.size * 0.8, element.size * 0.6);
      
      ctx.restore();
    };

    const drawContainer = (ctx: CanvasRenderingContext2D, element: FreightElement) => {
      ctx.save();
      ctx.translate(element.x, element.y);
      ctx.rotate(element.rotation);
      ctx.fillStyle = element.color;
      
      // Container box
      ctx.fillRect(-element.size, -element.size * 0.4, element.size * 2, element.size * 0.8);
      
      // Container stripes
      ctx.fillStyle = element.color + '60';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(-element.size + i * (element.size * 0.6), -element.size * 0.4, element.size * 0.1, element.size * 0.8);
      }
      
      ctx.restore();
    };

    const drawPackage = (ctx: CanvasRenderingContext2D, element: FreightElement) => {
      ctx.save();
      ctx.translate(element.x, element.y);
      ctx.rotate(element.rotation);
      ctx.fillStyle = element.color;
      
      // Package box
      ctx.fillRect(-element.size * 0.5, -element.size * 0.5, element.size, element.size);
      
      // Package tape
      ctx.fillStyle = element.color + '40';
      ctx.fillRect(-element.size * 0.5, -element.size * 0.1, element.size, element.size * 0.2);
      ctx.fillRect(-element.size * 0.1, -element.size * 0.5, element.size * 0.2, element.size);
      
      ctx.restore();
    };

    const drawDot = (ctx: CanvasRenderingContext2D, element: FreightElement) => {
      ctx.save();
      ctx.fillStyle = element.color;
      ctx.globalAlpha = element.opacity;
      ctx.beginPath();
      ctx.arc(element.x, element.y, element.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const updateElements = () => {
      elementsRef.current.forEach(element => {
        // Update position
        element.x += element.speedX;
        element.y += element.speedY;
        element.rotation += element.rotationSpeed;

        // Update trail for moving elements
        if (element.type !== 'dot') {
          element.trail.push({ x: element.x, y: element.y });
          if (element.trail.length > 8) {
            element.trail.shift();
          }
        }

        // Wrap around edges with some offset
        if (element.x > canvas.width + element.size * 2) {
          element.x = -element.size * 2;
        }
        if (element.x < -element.size * 2) {
          element.x = canvas.width + element.size * 2;
        }
        if (element.y > canvas.height + element.size * 2) {
          element.y = -element.size * 2;
        }
        if (element.y < -element.size * 2) {
          element.y = canvas.height + element.size * 2;
        }

        // Slightly vary opacity for breathing effect
        element.opacity += (Math.random() - 0.5) * 0.01;
        element.opacity = Math.max(0.1, Math.min(0.8, element.opacity));
      });
    };

    const drawElements = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw shipping routes first (background)
      drawShippingRoutes();

      elementsRef.current.forEach(element => {
        ctx.globalAlpha = element.opacity;

        // Draw trails for moving elements
        if (element.trail.length > 1 && element.type !== 'dot') {
          ctx.strokeStyle = element.color + '20';
          ctx.lineWidth = 1;
          ctx.beginPath();
          element.trail.forEach((point, index) => {
            if (index === 0) {
              ctx.moveTo(point.x, point.y);
            } else {
              ctx.lineTo(point.x, point.y);
            }
          });
          ctx.stroke();
        }

        // Draw the element
        switch (element.type) {
          case 'ship':
            drawShip(ctx, element);
            break;
          case 'plane':
            drawPlane(ctx, element);
            break;
          case 'truck':
            drawTruck(ctx, element);
            break;
          case 'container':
            drawContainer(ctx, element);
            break;
          case 'package':
            drawPackage(ctx, element);
            break;
          case 'dot':
            drawDot(ctx, element);
            break;
        }
      });

      ctx.globalAlpha = 1;
    };

    const animate = () => {
      updateElements();
      drawElements();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    // Initialize
    updateDimensions();
    initElements();
    animate();

    // Handle resize
    const handleResize = () => {
      updateDimensions();
      initElements();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: 0.6 }}
      />
      
      {/* Additional decorative elements */}
      <motion.div
        className="absolute top-4 left-4 w-3 h-3 bg-primary rounded-full"
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.4, 0.8, 0.4]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      <motion.div
        className="absolute bottom-6 right-8 w-4 h-4 bg-secondary"
        animate={{
          rotate: [0, 180, 360],
          scale: [1, 1.2, 1]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      
      <motion.div
        className="absolute top-1/2 right-4 w-2 h-8 bg-gradient-to-b from-primary to-transparent"
        animate={{
          height: [8, 24, 8],
          opacity: [0.3, 0.7, 0.3]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1
        }}
      />
      
      <motion.div
        className="absolute bottom-4 left-1/3 w-6 h-2 bg-orange-400/30 rounded-full"
        animate={{
          width: [6, 18, 6],
          opacity: [0.2, 0.6, 0.2]
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5
        }}
      />
    </div>
  );
};
