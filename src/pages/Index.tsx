import { lazy, Suspense, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileNav from "@/components/MobileNav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import TechStack from "@/components/TechStack";
import Projects from "@/components/Projects";
import Education from "@/components/Education";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { MessageCircle, LogOut, LogIn } from "lucide-react";

const Portfolio3DScene = lazy(() => import("@/components/Portfolio3DScene"));

const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 300);
    return () => window.clearTimeout(timer);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
  };

  const handleChatClick = () => {
    if (user) {
      navigate("/chat");
    } else {
      navigate("/auth", { state: { redirectTo: "/chat" } });
    }
  };

  return (
    <div className="relative isolate min-h-screen bg-background">
      {sceneReady && (
        <Suspense fallback={null}>
          <Portfolio3DScene />
        </Suspense>
      )}
      {/* Animated grid background */}
      <div className="fixed inset-0 pointer-events-none z-[1] opacity-[0.035]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          animation: 'gridMove 20s linear infinite',
        }}
      />
      {/* User buttons - top right */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={handleChatClick}
          className="rounded-full gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Chat</span>
        </Button>
        {user ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={handleLogout}
            className="rounded-full gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate("/auth")}
            className="rounded-full gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span className="hidden sm:inline">Login</span>
          </Button>
        )}
      </div>
      
      <div className="relative z-10">
        <MobileNav />
      </div>
      <main className="relative z-10">
        <Hero />
        <Projects />
        <About />
        <TechStack />
        <Education />
      </main>
    </div>
  );
};

export default Index;