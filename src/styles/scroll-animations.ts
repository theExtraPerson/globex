// Scroll animation utilities for brutalist minimalist design
export const scrollAnimations = {
  // Fade in on scroll
  fadeInOnScroll: {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { duration: 0.8 }
    }
  },

  // Slide up on scroll
  slideUpOnScroll: {
    hidden: { opacity: 0, y: 60 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  },

  // Scale in on scroll
  scaleInOnScroll: {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { 
      opacity: 1,
      scale: 1,
      transition: { duration: 0.7 }
    }
  },

  // Slide left on scroll
  slideLeftOnScroll: {
    hidden: { opacity: 0, x: -60 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.8 }
    }
  },

  // Slide right on scroll
  slideRightOnScroll: {
    hidden: { opacity: 0, x: 60 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.8 }
    }
  }
};

export const staggerChildrenContainer = {
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  }
};

// Hover animations
export const hoverAnimations = {
  button: {
    whileHover: { scale: 1.05, y: -2 },
    whileTap: { scale: 0.95 }
  },
  
  card: {
    whileHover: { y: -8, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }
  },

  link: {
    whileHover: { x: 4 },
    transition: { duration: 0.2 }
  }
};

// Carousel animations
export const carouselAnimations = {
  slide: {
    hidden: { opacity: 0, x: 100 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.6 }
    },
    exit: { 
      opacity: 0, 
      x: -100,
      transition: { duration: 0.6 }
    }
  },

  container: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  }
};

export default scrollAnimations;
