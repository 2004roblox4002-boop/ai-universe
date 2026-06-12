import { Link, useLocation } from "wouter";
import { ReactNode } from "react";
import { Search, MessageSquare, Menu, TerminalSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/30">
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:border-primary/50 transition-colors">
                <TerminalSquare className="w-5 h-5 text-primary" />
              </div>
              <span className="font-bold text-lg tracking-tight uppercase">AI Universe</span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-6">
              <Link 
                href="/" 
                className={`text-sm font-medium transition-colors hover:text-primary ${location === "/" ? "text-primary" : "text-muted-foreground"}`}
              >
                Directory
              </Link>
              <Link 
                href="/chat" 
                className={`text-sm font-medium transition-colors hover:text-primary flex items-center gap-2 ${location.startsWith("/chat") ? "text-primary" : "text-muted-foreground"}`}
              >
                <MessageSquare className="w-4 h-4" />
                NexusAI Chat
              </Link>
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="outline" className="hidden md:flex border-white/10 hover:border-primary/50 hover:bg-primary/10 hover:text-primary transition-all">
              Submit AI Model
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Subtle cosmic background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none opacity-50 mix-blend-screen" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary/10 blur-[120px] rounded-full pointer-events-none opacity-30 mix-blend-screen" />
        
        <div className="relative z-10 flex-1 flex flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}
