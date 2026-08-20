import SiteHeader from "@/components/landing/SiteHeader";
import HeroStack from "@/components/landing/HeroStack";
import Marquee from "@/components/landing/Marquee";
import HowItWorks from "@/components/landing/HowItWorks";
import ImpactCounters from "@/components/landing/ImpactCounters";
import FeaturedOpportunities from "@/components/landing/FeaturedOpportunities";
import Testimonials from "@/components/landing/Testimonials";
import ClosingCTA from "@/components/landing/ClosingCTA";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroStack />
        <Marquee />
        <HowItWorks />
        <ImpactCounters />
        <FeaturedOpportunities />
        <Testimonials />
        <ClosingCTA />
      </main>
      <Footer />
    </>
  );
}
