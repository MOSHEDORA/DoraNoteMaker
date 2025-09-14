import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Brain, Rocket, Play, Youtube, Globe, FileText, ListEnd } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { FileUpload } from "@/components/file-upload";
import { ProcessingStatus } from "@/components/processing-status";
import { NoteDisplay } from "@/components/note-display";
import { NoteLibrary } from "@/components/note-library";
import type { Note } from "@shared/schema";

export default function Home() {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showProcessing, setShowProcessing] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [currentView, setCurrentView] = useState<"input" | "note" | "library">("input");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch notes
  const { data: notes = [] } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
  });

  // YouTube processing mutation
  const youtubeProcessMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest("POST", "/api/process/youtube", { url });
      return response.json();
    },
    onSuccess: (note: Note) => {
      setSelectedNote(note);
      setCurrentView("note");
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({
        title: "Success!",
        description: "YouTube video processed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process YouTube video",
        variant: "destructive",
      });
    },
  });

  // Website processing mutation
  const websiteProcessMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest("POST", "/api/process/website", { url });
      return response.json();
    },
    onSuccess: (note: Note) => {
      setSelectedNote(note);
      setCurrentView("note");
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({
        title: "Success!",
        description: "Website processed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process website",
        variant: "destructive",
      });
    },
  });

  // PDF processing mutation
  const pdfProcessMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/process/pdf", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to process PDF");
      }
      return response.json();
    },
    onSuccess: (note: Note) => {
      setSelectedNote(note);
      setCurrentView("note");
      setSelectedFile(null);
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({
        title: "Success!",
        description: "PDF processed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process PDF",
        variant: "destructive",
      });
    },
  });

  const handleYouTubeSubmit = () => {
    if (!youtubeUrl.trim()) return;
    setShowProcessing(true);
    youtubeProcessMutation.mutate(youtubeUrl);
  };

  const handleWebsiteSubmit = () => {
    if (!websiteUrl.trim()) return;
    setShowProcessing(true);
    websiteProcessMutation.mutate(websiteUrl);
  };

  const handlePdfSubmit = () => {
    if (!selectedFile) return;
    setShowProcessing(true);
    pdfProcessMutation.mutate(selectedFile);
  };

  const handleProcessingComplete = () => {
    setShowProcessing(false);
  };

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setCurrentView("note");
  };

  const handleBackToInput = () => {
    setCurrentView("input");
    setSelectedNote(null);
  };

  const handleViewLibrary = () => {
    setCurrentView("library");
    setSelectedNote(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center">
                <Brain className="text-white h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-primary">NoteGenius</h1>
                <p className="text-xs text-muted-foreground">AI-Powered Learning</p>
              </div>
            </div>
            <nav className="flex items-center space-x-6">
              <Button 
                variant="ghost" 
                onClick={handleBackToInput}
                className={currentView === "input" ? "text-primary" : "text-muted-foreground"}
                data-testid="nav-home"
              >
                Home
              </Button>
              <Button 
                variant="ghost" 
                onClick={handleViewLibrary}
                className={currentView === "library" ? "text-primary" : "text-muted-foreground"}
                data-testid="nav-library"
              >
                Library
              </Button>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="nav-account">
                Account
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section - only show on input view */}
      {currentView === "input" && (
        <section className="py-12 bg-gradient-to-br from-background to-muted">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="animate-slide-up">
              <h2 className="text-4xl md:text-5xl font-bold text-primary mb-6">
                Transform Any Content Into
                <span className="text-secondary"> Smart Notes</span>
              </h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
                Upload PDFs, paste YouTube videos, or share website links. Our AI instantly creates comprehensive notes and animated visual explanations to accelerate your learning.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 transform hover:-translate-y-1 transition-all shadow-lg hover:shadow-xl" data-testid="hero-get-started">
                  <Rocket className="mr-2 h-4 w-4" />
                  Get Started Free
                </Button>
                <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground" data-testid="hero-watch-demo">
                  <Play className="mr-2 h-4 w-4" />
                  Watch Demo
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {currentView === "input" && (
          <>
            {/* Input Methods */}
            <section className="mb-16">
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold text-primary mb-4">Choose Your Content Source</h3>
                <p className="text-lg text-muted-foreground">Upload files or paste links to generate intelligent notes</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {/* YouTube Input */}
                <Card className="note-card border border-border" data-testid="youtube-input-card">
                  <CardContent className="p-8">
                    <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Youtube className="text-red-600 h-8 w-8" />
                      </div>
                      <h4 className="text-xl font-semibold text-card-foreground mb-2">YouTube Videos</h4>
                      <p className="text-muted-foreground">Extract and summarize video content</p>
                    </div>
                    
                    <div className="space-y-4">
                      <Input 
                        type="url" 
                        placeholder="Paste YouTube URL here..."
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        data-testid="youtube-url-input"
                      />
                      <Button 
                        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                        onClick={handleYouTubeSubmit}
                        disabled={!youtubeUrl.trim() || youtubeProcessMutation.isPending}
                        data-testid="youtube-submit-button"
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        {youtubeProcessMutation.isPending ? "Processing..." : "Generate Notes"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Website Input */}
                <Card className="note-card border border-border" data-testid="website-input-card">
                  <CardContent className="p-8">
                    <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Globe className="text-blue-600 h-8 w-8" />
                      </div>
                      <h4 className="text-xl font-semibold text-card-foreground mb-2">Website Articles</h4>
                      <p className="text-muted-foreground">Scrape and analyze web content</p>
                    </div>
                    
                    <div className="space-y-4">
                      <Input 
                        type="url" 
                        placeholder="Paste website URL here..."
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        data-testid="website-url-input"
                      />
                      <Button 
                        className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
                        onClick={handleWebsiteSubmit}
                        disabled={!websiteUrl.trim() || websiteProcessMutation.isPending}
                        data-testid="website-submit-button"
                      >
                        <Globe className="mr-2 h-4 w-4" />
                        {websiteProcessMutation.isPending ? "Processing..." : "Extract Content"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* PDF Upload */}
                <Card className="note-card border border-border" data-testid="pdf-input-card">
                  <CardContent className="p-8">
                    <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FileText className="text-green-600 h-8 w-8" />
                      </div>
                      <h4 className="text-xl font-semibold text-card-foreground mb-2">PDF Documents</h4>
                      <p className="text-muted-foreground">Upload and analyze PDF files</p>
                    </div>
                    
                    <div className="space-y-4">
                      <FileUpload onFileSelect={setSelectedFile} />
                      {selectedFile && (
                        <p className="text-sm text-muted-foreground text-center" data-testid="selected-file-name">
                          Selected: {selectedFile.name}
                        </p>
                      )}
                      <Button 
                        className="w-full bg-success text-success-foreground hover:bg-success/90"
                        onClick={handlePdfSubmit}
                        disabled={!selectedFile || pdfProcessMutation.isPending}
                        data-testid="pdf-submit-button"
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        {pdfProcessMutation.isPending ? "Processing..." : "Process PDF"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Recent Notes Preview */}
            {notes.length > 0 && (
              <section className="mb-16">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-2xl font-bold text-primary mb-2">Recent Notes</h3>
                    <p className="text-muted-foreground">Your latest generated summaries</p>
                  </div>
                  <Button 
                    className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                    onClick={handleViewLibrary}
                    data-testid="view-all-notes"
                  >
                    <ListEnd className="mr-2 h-4 w-4" />
                    View All
                  </Button>
                </div>
                <NoteLibrary 
                  notes={notes.slice(0, 3)} 
                  onSelectNote={handleSelectNote}
                />
              </section>
            )}
          </>
        )}

        {currentView === "note" && selectedNote && (
          <div>
            <div className="mb-6">
              <Button 
                variant="outline" 
                onClick={handleBackToInput}
                data-testid="back-to-input"
              >
                ← Back to Input
              </Button>
            </div>
            <NoteDisplay note={selectedNote} />
          </div>
        )}

        {currentView === "library" && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-3xl font-bold text-primary mb-2">Your Note Library</h3>
                <p className="text-lg text-muted-foreground">All your generated notes and summaries</p>
              </div>
              <Button 
                variant="outline" 
                onClick={handleBackToInput}
                data-testid="back-to-input-from-library"
              >
                ← Back to Input
              </Button>
            </div>
            <NoteLibrary notes={notes} onSelectNote={handleSelectNote} />
          </div>
        )}
      </main>

      {/* Processing Status Modal */}
      <ProcessingStatus 
        isVisible={showProcessing} 
        onComplete={handleProcessingComplete}
      />
    </div>
  );
}
