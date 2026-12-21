import Contact from "@/components/Contact";
import MobileNav from "@/components/MobileNav";
import BackgroundOrbs from "@/components/BackgroundOrbs";

const ContactPage = () => {
  return (
    <div className="relative isolate min-h-screen bg-background">
      <BackgroundOrbs />
      <MobileNav />
      <main className="relative z-10 pt-20 pb-32">
        <Contact />
      </main>
    </div>
  );
};

export default ContactPage;
