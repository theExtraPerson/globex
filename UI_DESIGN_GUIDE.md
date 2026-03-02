# GLOBEX UI Redesign - Visual & Component Guide

## 🎭 Design System Overview

### Color Palette
```
PRIMARY:     #000000 (Black)
SECONDARY:   #FFFFFF (White)
TEXT:        #1E293B (Dark Gray)
MUTED:       #64748B (Light Gray)
BORDERS:     Black/White @ 10-30% opacity
```

### Typography Hierarchy

#### Hero Titles
```
TEXT: SHIP SMARTER
FONT: Bold/Black, UPPERCASE, 80px+ 
TRACKING: Tighter (-3px)
LINE HEIGHT: 1.1
```

#### Section Titles
```
TEXT: WHY CHOOSE GLOBEX
FONT: Bold, UPPERCASE, 56px+
TRACKING: Tight (-2px)
LINE HEIGHT: 1.2
```

#### Body Text
```
TEXT: International logistics simplified...
FONT: Regular, Sentence case, 16-20px
TRACKING: Normal (0)
LINE HEIGHT: 1.6+
```

#### Labels
```
TEXT: QUICK LINKS
FONT: Bold, UPPERCASE, 12px
TRACKING: Wide (0.1em)
```

---

## 🧩 Component Patterns

### Primary Button
```tsx
<button className="px-8 py-6 bg-black dark:bg-white text-white dark:text-black 
  font-black uppercase text-base tracking-wider hover:opacity-80 
  transition-opacity duration-200">
  Get Quote
</button>
```
**Usage**: Main CTAs, High-priority actions

### Secondary Button
```tsx
<button className="px-8 py-6 border-2 border-black dark:border-white 
  text-black dark:text-white font-black uppercase text-base tracking-wider 
  hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200">
  Track Shipment
</button>
```
**Usage**: Alternative CTAs, Less priority actions

### Feature Card
```tsx
<div className="p-8 border-2 border-black dark:border-white 
  hover:border-black/50 transition-colors">
  <div className="w-12 h-12 border-2 border-black dark:border-white flex 
    items-center justify-center mb-6">
    <Icon className="w-6 h-6" />
  </div>
  <h3 className="text-xl font-bold uppercase mb-3">Title</h3>
  <p className="text-base text-black/70 dark:text-white/70">Description</p>
</div>
```
**Usage**: Feature grids, Service listings

### Stat Block
```tsx
<div className="p-6 border-l-4 border-black dark:border-white bg-black/2">
  <p className="font-bold text-lg mb-2">8K+</p>
  <p className="text-black/70 dark:text-white/70">Shipments Delivered</p>
</div>
```
**Usage**: Key metrics, achievements

### Form Input
```tsx
<input className="px-4 py-3 bg-transparent border-2 border-black 
  dark:border-white text-black dark:text-white placeholder-black/40 
  dark:placeholder-white/40 focus:outline-none" />
```
**Usage**: Contact forms, Search fields

---

## 🎬 Animation Patterns

### Fade In on Scroll
```tsx
<motion.div
  initial={{ opacity: 0 }}
  whileInView={{ opacity: 1 }}
  viewport={{ once: true }}
  transition={{ duration: 0.8 }}
>
  Content
</motion.div>
```

### Slide Up on Scroll
```tsx
<motion.div
  initial={{ opacity: 0, y: 40 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{ duration: 0.8 }}
>
  Content
</motion.div>
```

### Stagger Children
```tsx
<motion.div
  initial="hidden"
  whileInView="visible"
  variants={{ 
    visible: { 
      transition: { staggerChildren: 0.15 }
    }
  }}
>
  {items.map((item) => (
    <motion.div variants={fadeInUp} key={item.id}>
      {item.content}
    </motion.div>
  ))}
</motion.div>
```

### Hover Effects
```tsx
<motion.button
  whileHover={{ scale: 1.05, y: -2 }}
  whileTap={{ scale: 0.95 }}
>
  Click me
</motion.button>
```

---

## 📱 Responsive Breakpoints

### Mobile (< 768px)
- Single column layout
- Larger touch targets (48px minimum)
- Hamburger menu navigation
- Full-width buttons
- Text size: 16px+ (prevents zoom)
- Padding: 16px-24px

### Tablet (768px - 1024px)
- Two column grid for features
- Horizontal menu starts
- Padding: 24px-32px
- Text adjusts for readability

### Desktop (> 1024px)
- Multi-column grids
- Full horizontal navigation
- Larger text sizes
- Maximum width containers (max-w-7xl)
- Padding: 32px-48px

---

## 🔄 Page Structure Template

### Hero Section
```
┌────────────────────────────────────────┐
│        BG Gradient + Grid Pattern       │
│                                        │
│  Overline (small, muted)               │
│  HUGE HEADLINE                         │
│  Subheading (light, 18-24px)           │
│                                        │
│  [Primary CTA]  [Secondary CTA]        │
│                                        │
└────────────────────────────────────────┘
```

### Feature Section
```
┌────────────────────────────────────────┐
│         SECTION TITLE                  │
│         _______ (border line)          │
│                                        │
│  ┌─────┐  ┌─────┐  ┌─────┐           │
│  │Icon │  │Icon │  │Icon │           │
│  │Card │  │Card │  │Card │           │
│  └─────┘  └─────┘  └─────┘           │
│                                        │
│  ┌─────┐  ┌─────┐  ┌─────┐           │
│  │Icon │  │Icon │  │Icon │           │
│  │Card │  │Card │  │Card │           │
│  └─────┘  └─────┘  └─────┘           │
│                                        │
└────────────────────────────────────────┘
```

### Timeline Section
```
┌────────────────────────────────────────┐
│         SECTION TITLE                  │
│                                        │
│  ┌────┐  2014: Founded GLOBEX          │
│  │2014│                                │
│  └────┘  ┌────┐  2016: Expanded        │
│          │2016│                        │
│          └────┘  ┌────┐  2018: 5K      │
│                  │2018│                │
│                  └────┘                │
│                                        │
└────────────────────────────────────────┘
```

---

## 🎯 Navigation Architecture

### Navbar Components
```
┌─────────────────────────────────────────┐
│ [GX] | HOME | ABOUT | TRACKING | ...    │
│      ..................              │
│      Theme  [Primary CTA / Avatar]     │
└─────────────────────────────────────────┘

NOT LOGGED IN:
Right side: [LOGIN Button]

LOGGED IN:
Right side: [Avatar] → Account Dropdown
              ↓
              Profile
              Go to Dashboard
              Logout
```

### Menu Structure
```
├── Home
│   ├── Hero (What is GLOBEX)
│   ├── Why Choose (6 features)
│   ├── Services Carousel
│   ├── Stats
│   └── CTA Section
│
├── About
│   ├── Hero (Company story)
│   ├── Mission
│   ├── Core Values (5 cards)
│   ├── Timeline (2014-2024)
│   ├── Why Choose GLOBEX
│   └── CTA Section
│
├── Tracking
│   └── [Existing implementation]
│
├── Contact (Combined)
│   ├── Hero
│   ├── Tab 1: Contact Form
│   ├── Tab 2: Locations
│   │   ├── Map
│   │   └── Location Cards
│   ├── Tab 3: FAQ
│   └── CTA Section
│
└── Dashboard
    └── [Protected - login required]
```

---

## 🎨 Footer Structure

```
┌──────────────────────────────────────────┐
│ ┌─────────┐ ┌──────────┐ ┌────────────┐ │
│ │ Brand   │ │ Quick    │ │ Locations  │ │
│ │ + Social│ │ Links    │ │ Canada/UG  │ │
│ └─────────┘ └──────────┘ └────────────┘ │
│                                          │
│ ┌──────────────────────────────────────┐ │
│ │         Get in Touch                 │ │
│ │  Phone | Email | Hours               │ │
│ └──────────────────────────────────────┘ │
│                                          │
│ ┌──────────────────────────────────────┐ │
│ │     Email Subscribe Section          │ │
│ │  [input]        [Subscribe Button]   │ │
│ └──────────────────────────────────────┘ │
│                                          │
│ © 2024 | Privacy | Terms | Accessibility│
└──────────────────────────────────────────┘
```

---

## ✨ Special Effects

### Border Animations
```tsx
<div className="hover:border-black/30 dark:hover:border-white/30 
  transition-colors duration-300 border-2 border-black/10 dark:border-white/10">
  Content
</div>
```

### Opacity Transitions
```tsx
<div className="hover:opacity-80 transition-opacity duration-200">
  Button
</div>
```

### Scale on Hover
```tsx
<motion.div
  whileHover={{ scale: 1.05, y: -4 }}
  className="cursor-pointer"
>
  Interactive Element
</motion.div>
```

---

## 🛠️ Implementation Checklist

- ✅ Token system in `src/styles/brutalist.tokens.ts`
- ✅ Animation utilities in `src/styles/scroll-animations.ts`
- ✅ Responsive navbar with account icon
- ✅ Home page with hero and features
- ✅ About page with timeline
- ✅ Combined contact/locations with tabs
- ✅ Footer with newsletter
- ✅ Smooth animations on scroll
- ✅ Dark mode support
- ✅ Mobile responsive
- ✅ Accessibility considerations
- ✅ Consistent typography
- ✅ Border-based design elements

---

## 🚀 Quick Start for New Pages

When creating new pages, follow this template:

```tsx
import { motion } from 'framer-motion';
import { Button } from '@heroui/react';

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 }
  }
};

export const NewPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="h-screen flex items-center pt-16 md:pt-0">
        <motion.div variants={staggerContainer}>
          <motion.h1 variants={fadeInUp} className="text-7xl font-black uppercase">
            HEADLINE
          </motion.h1>
          <motion.p variants={fadeInUp} className="text-xl">Subtext</motion.p>
          <motion.div variants={fadeInUp}>
            <Button className="px-8 py-6 bg-black text-white font-black">
              CTA
            </Button>
          </motion.div>
        </motion.div>
      </section>

      {/* Feature Section */}
      <section className="py-32 border-t border-black/10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          {/* Content */}
        </motion.div>
      </section>
    </div>
  );
};
```

---

## 📊 Design Statistics

- **Total Pages Redesigned**: 4 (Home, About, Contact, Footer)
- **Animation Types**: 8 (Fade, Slide, Scale, Stagger, etc.)
- **Component Patterns**: 10+ (Buttons, Cards, Forms, etc.)
- **Responsive Breakpoints**: 3 (Mobile, Tablet, Desktop)
- **Color Variations**: Black/White (light/dark modes)
- **Typography Scales**: 6 (Hero, Section, Subtitle, Body, Small, Label)

---

**Last Updated**: March 2, 2026  
**Status**: Production Ready ✅
