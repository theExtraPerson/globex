import { AnimatedTestimonials } from "./animated-testimonials";

export default function AnimatedTestimonialsDemo() {
  const testimonials = [
    {
      quote:
        "Globex has transformed our supply chain with their reliable shipping services. Their attention to detail and customer service is unmatched.",
      name: "Sara Mkapa",
      designation: "Logistics Manager at TechCorp",
      src: "/womantwo.jpg",
    },
    {
      quote:
        "We've been using Globex for our Uganda-Canada shipments for over 5 years. Their customs expertise and timeliness have saved us countless headaches.",
      name: "David Mukasa",
      designation: "CEO at East African Imports",
      src: "/manone.jpg",
    },
    {
      quote:
        "The tracking system and customer portal make managing our shipments incredibly easy. Globex provides transparency at every step of the shipping process.",
      name: "Michael Chen",
      designation: "Operations Director at Global Retail",
      src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=3540&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      quote:
        "Outstanding support and competitive rates. Globex has been our trusted freight partner for international shipments, delivering on all their promises.",
      name: "Patricia Williams",
      designation: "Supply Chain Director at Northern Industries",
      src: "/womantwo.jpg",
    },
    {
      quote:
        "The scalability and performance of Globex's freight services have been game-changing for our expanding operations across Canada and East Africa.",
      name: "Robert Kigongo",
      designation: "Managing Director at Uganda Trading Co.",
      src: "/mantwo.jpg",
    },
  ];
  return <AnimatedTestimonials testimonials={testimonials} />;
}
