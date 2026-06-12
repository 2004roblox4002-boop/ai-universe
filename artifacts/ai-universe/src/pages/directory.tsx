import { Layout } from "@/components/layout";
import { useListAiModels, useGetAiStats } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Globe, Code2, Sparkles, Filter, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function DirectoryPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");

  const { data: stats, isLoading: statsLoading } = useGetAiStats();
  
  // Create debounced search value for the API
  const { data: models, isLoading: modelsLoading } = useListAiModels({ 
    search: search || undefined, 
    category: category || undefined 
  });

  const categories = ["LLM", "Image", "Audio", "Video", "Code", "3D", "Agent", "Other"];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="flex flex-col items-center text-center mb-16 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Discover the Galaxy of Intelligence</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-tight bg-clip-text text-transparent bg-gradient-to-br from-white to-white/50">
            The Definitive <br className="hidden md:block" /> AI Directory
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore, filter, and discover the world's most powerful artificial intelligence models. From open-source foundational models to cutting-edge commercial APIs.
          </p>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 w-full max-w-4xl">
            {[
              { label: "Total Models", value: stats?.totalModels },
              { label: "Companies", value: stats?.totalCompanies },
              { label: "Open Source", value: stats?.openSourceCount },
              { label: "Categories", value: stats?.totalCategories },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center justify-center p-4 rounded-xl bg-card border border-white/5 shadow-lg backdrop-blur-sm">
                {statsLoading ? (
                  <Skeleton className="h-8 w-16 mb-1 bg-white/10" />
                ) : (
                  <span className="text-3xl font-mono font-bold text-primary">{stat.value || 0}</span>
                )}
                <span className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by name, company, or tags..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-14 bg-card/50 border-white/10 focus-visible:border-primary/50 focus-visible:ring-primary/20 text-lg rounded-xl"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            <Button 
              variant={category === "" ? "default" : "outline"} 
              onClick={() => setCategory("")}
              className={`rounded-xl h-14 px-6 ${category === "" ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border-white/10 hover:border-primary/50 hover:text-primary bg-card/50"}`}
            >
              All
            </Button>
            {categories.map((c) => (
              <Button 
                key={c}
                variant={category === c ? "default" : "outline"}
                onClick={() => setCategory(c)}
                className={`rounded-xl h-14 px-6 ${category === c ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border-white/10 hover:border-primary/50 hover:text-primary bg-card/50"}`}
              >
                {c}
              </Button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {modelsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="bg-card/50 border-white/5 p-6 h-[280px] flex flex-col rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <Skeleton className="w-12 h-12 rounded-lg bg-white/10" />
                  <Skeleton className="w-20 h-6 rounded-full bg-white/10" />
                </div>
                <Skeleton className="w-3/4 h-6 mb-2 bg-white/10" />
                <Skeleton className="w-1/2 h-4 mb-4 bg-white/10" />
                <Skeleton className="w-full h-16 bg-white/10" />
              </Card>
            ))}
          </div>
        ) : models && models.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {models.map((model) => (
              <Link key={model.id} href={`/ai/${model.id}`}>
                <Card className="group cursor-pointer bg-card/40 hover:bg-card border-white/5 hover:border-primary/30 transition-all duration-300 p-6 h-full flex flex-col rounded-2xl overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:to-transparent transition-all duration-500" />
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl group-hover:scale-110 group-hover:border-primary/30 transition-all duration-300 shadow-lg">
                        {model.logoEmoji}
                      </div>
                      <Badge variant="outline" className="bg-white/5 border-white/10 font-mono text-xs text-muted-foreground group-hover:text-primary transition-colors">
                        {model.category}
                      </Badge>
                    </div>
                    
                    <h3 className="text-xl font-bold mb-1 text-white group-hover:text-primary transition-colors">{model.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 font-medium flex items-center gap-2">
                      {model.company} <span className="w-1 h-1 rounded-full bg-white/20" /> {model.releaseYear}
                    </p>
                    
                    <p className="text-sm text-muted-foreground/80 line-clamp-3 mb-6">
                      {model.description}
                    </p>
                  </div>
                  
                  <div className="mt-auto relative z-10 flex items-center gap-2 flex-wrap">
                    {model.isOpenSource && (
                      <Badge className="bg-secondary/20 text-secondary border-secondary/30 hover:bg-secondary/30">
                        <Code2 className="w-3 h-3 mr-1" /> Open Source
                      </Badge>
                    )}
                    {model.isFree && (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30">
                        Free
                      </Badge>
                    )}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-card/20 rounded-3xl border border-white/5">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No models found</h3>
            <p className="text-muted-foreground">Try adjusting your search or category filter.</p>
            <Button variant="outline" onClick={() => { setSearch(""); setCategory(""); }} className="mt-6 border-white/10">
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
