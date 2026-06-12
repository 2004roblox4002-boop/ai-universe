import { Layout } from "@/components/layout";
import { useGetAiModel } from "@workspace/api-client-react";
import { getGetAiModelQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Globe, Code2, Calendar, Building2, ExternalLink, CheckCircle2 } from "lucide-react";
import { Link, useParams } from "wouter";

export default function AiDetailPage() {
  const { id } = useParams();
  const modelId = parseInt(id || "0", 10);
  
  const { data: model, isLoading, isError } = useGetAiModel(modelId, { 
    query: { enabled: !!modelId, queryKey: getGetAiModelQueryKey(modelId) } 
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <Skeleton className="w-24 h-6 mb-8 bg-white/10" />
          <div className="flex items-center gap-6 mb-8">
            <Skeleton className="w-24 h-24 rounded-2xl bg-white/10" />
            <div className="space-y-4 flex-1">
              <Skeleton className="w-1/2 h-10 bg-white/10" />
              <Skeleton className="w-1/3 h-6 bg-white/10" />
            </div>
          </div>
          <Skeleton className="w-full h-40 rounded-2xl bg-white/10" />
        </div>
      </Layout>
    );
  }

  if (isError || !model) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Model not found</h2>
          <Link href="/">
            <Button variant="outline" className="border-white/10">Return to Directory</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-10 group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Directory
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-card border border-white/10 flex items-center justify-center text-5xl sm:text-7xl shadow-2xl shadow-primary/10">
                {model.logoEmoji}
              </div>
              <div className="pt-2">
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-mono tracking-wider">
                    {model.category}
                  </Badge>
                  {model.isOpenSource && (
                    <Badge variant="outline" className="bg-secondary/10 text-secondary border-secondary/20">
                      Open Source
                    </Badge>
                  )}
                </div>
                <h1 className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight text-white">{model.name}</h1>
                <p className="text-xl text-muted-foreground">{model.company}</p>
              </div>
            </div>

            <Card className="bg-card/50 border-white/5 p-8 rounded-3xl backdrop-blur-sm">
              <h3 className="text-lg font-semibold mb-4 text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                About this Model
              </h3>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {model.description}
              </p>
            </Card>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Capabilities & Tags</h3>
              <div className="flex flex-wrap gap-2">
                {model.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-white/5 hover:bg-white/10 text-white border-white/10 px-4 py-2 text-sm font-medium">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="bg-card border-white/10 p-6 rounded-3xl sticky top-24">
              <h3 className="text-lg font-semibold mb-6 text-white border-b border-white/5 pb-4">Details</h3>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Company</p>
                    <p className="font-medium text-white">{model.company}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Release Year</p>
                    <p className="font-medium text-white">{model.releaseYear}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground shrink-0">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Access</p>
                    <p className="font-medium text-white">
                      {model.isOpenSource ? "Open Source" : "Proprietary"}
                      <span className="mx-2 text-white/20">•</span>
                      {model.isFree ? "Free to use" : "Paid / Commercial"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/5">
                <Button className="w-full h-12 text-base font-semibold gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all rounded-xl" asChild>
                  <a href={model.website} target="_blank" rel="noopener noreferrer">
                    Visit Website <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
