import Hero from "@/components/home/hero";
import FeaturedServices from "@/components/home/featured-services";
import HowItWorks from "@/components/home/how-it-works";
import Categories from "@/components/home/categories";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturedServices />
      <HowItWorks />
      <Categories />
    </main>
  );
}
