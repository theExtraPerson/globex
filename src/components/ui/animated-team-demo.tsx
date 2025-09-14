import { AnimatedTeam } from "./animated-team";

export default function AnimatedTeamDemo() {
  const teamMembers = [
    {
      name:"George William Wilobo",
      role: "Director",
      bio: "With over 15 years in international logistics, Mr. Wilobo leads Globex with a vision to revolutionize freight services between Canada and Uganda.",
      src: "/williamwilobo.jpg",
      email: "wilobogeorge@gmail.com",
      specialties: ["Strategic Planning", "International Trade", "Business Development"],
      experience: "15+ Years"
    },
    {
      name: "Eteru Alfred",
      role: "Operations Director",
      bio: "Peter oversees all operational aspects of Globex's freight services. Her background in supply chain management ensures smooth operations.",
      src: "/eterupeter.jpg",
      email: "peter.eteru@globexfreight.com",
      specialties: ["Supply Chain", "Operations Management", "Process Optimization"],
      experience: "12+ Years"
    },
    {
      name: "Ebuya Arnold",
      role: "Customs & Compliance Manager",
      bio: "Arnold brings deep expertise in international customs regulations and trade compliance, ensuring all shipments clear customs smoothly.",
      src: "/arnoldebuya.jpg",
      email: "ebuyaarnold9@gmail.com",
      specialties: ["Customs Regulations", "Trade Compliance", "Documentation"],
      experience: "10+ Years"
    },
    {
      name: "Tusiime Parvin Mercy",
      role: "Customer Relations Manager",
      bio: "Emma ensures our clients receive exceptional service throughout their shipping journey. Her dedication to customer satisfaction is unmatched.",
      src: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=3560&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      email: "emma.thompson@globexfreight.com",
      specialties: ["Customer Service", "Client Relations", "Account Management"],
      experience: "8+ Years"
    }
  ];
  
  return <AnimatedTeam teamMembers={teamMembers} autoplay={true} />;
}
