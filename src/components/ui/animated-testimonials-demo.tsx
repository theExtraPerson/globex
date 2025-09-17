import { AnimatedTestimonials } from "./animated-testimonials";

export default function AnimatedTestimonialsDemo() {
  const testimonials = [
    {
      quote:
        "Globex has transformed our supply chain with their reliable shipping services. Their attention to detail and customer service is unmatched.",
      name: "Sara Mkapa",
      designation: "Logistics Manager at TechCorp",
      src: "/testimonialw1.png",
    },
    {
      quote:
        "We've been using Globex for our Uganda-Canada shipments for over 5 years. Their customs expertise and timeliness have saved us countless headaches.",
      name: "David Mukasa",
      designation: "CEO at East African Imports",
      src: "/testimonialm1.png",
    },
    {
      quote:
        "Outstanding support and competitive rates. Globex has been our trusted freight partner for international shipments, delivering on all their promises.",
      name: "Patricia Auma Jane",
      designation: "Supply Chain Director at Northern Industries",
      src: "/testimonialw2.png",
    },
    {
      quote:
        "The scalability and performance of Globex's freight services have been game-changing for our expanding operations across Canada and East Africa.",
      name: "Robert Kigongo",
      designation: "Managing Director at Uganda Trading Co.",
      src: "/testimonialm2.png",
    },
  ];
  return <AnimatedTestimonials testimonials={testimonials} />;
}
