import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero"
import FeaturesSection from "@/components/landing/FeaturesSection"
import ContactSection from "@/components/landing/ContactSection"
import Footer from "@/components/layout/Footer"
import About from "@/components/landing/AboutSection";

export default function Home() {
  return (
    <>
      <main>
        <Navbar />
        <Hero />
        <About />
        <FeaturesSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
