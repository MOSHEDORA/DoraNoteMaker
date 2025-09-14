import { ArrowRight, Youtube, Globe, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Note } from "@shared/schema";

interface NoteLibraryProps {
  notes: Note[];
  onSelectNote: (note: Note) => void;
}

export function NoteLibrary({ notes, onSelectNote }: NoteLibraryProps) {
  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case "youtube":
        return <Youtube className="h-5 w-5 text-red-600" />;
      case "website":
        return <Globe className="h-5 w-5 text-blue-600" />;
      case "pdf":
        return <FileText className="h-5 w-5 text-green-600" />;
      default:
        return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  const getSourceColor = (sourceType: string) => {
    switch (sourceType) {
      case "youtube":
        return "bg-red-100";
      case "website":
        return "bg-blue-100";
      case "pdf":
        return "bg-green-100";
      default:
        return "bg-gray-100";
    }
  };

  const getSourceLabel = (sourceType: string) => {
    switch (sourceType) {
      case "youtube":
        return "YouTube";
      case "website":
        return "Website";
      case "pdf":
        return "PDF";
      default:
        return "Document";
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  };

  if (notes.length === 0) {
    return (
      <div className="text-center py-12" data-testid="empty-library">
        <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold text-card-foreground mb-2">No notes yet</h3>
        <p className="text-muted-foreground">Generate your first note from a YouTube video, website, or PDF</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6" data-testid="note-library">
      {notes.map((note) => (
        <Card 
          key={note.id} 
          className="note-card overflow-hidden cursor-pointer"
          onClick={() => onSelectNote(note)}
          data-testid={`library-note-${note.id}`}
        >
          <CardContent className="p-0">
            <div className="p-4 border-b border-border">
              <div className="flex items-center space-x-3 mb-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getSourceColor(note.sourceType)}`}>
                  {getSourceIcon(note.sourceType)}
                </div>
                <div className="flex-1 min-w-0">
                  <h6 className="font-medium text-card-foreground truncate" data-testid="library-note-title">
                    {note.title}
                  </h6>
                  <p className="text-sm text-muted-foreground" data-testid="library-note-meta">
                    {getSourceLabel(note.sourceType)} • {formatTimeAgo(new Date(note.createdAt))}
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3" data-testid="library-note-summary">
                {note.summary}
              </p>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground" data-testid="library-note-points">
                  {(note.stats as any)?.keyPointsCount || 0} key points
                </span>
                <Button variant="ghost" size="sm" className="text-accent hover:text-accent/80 p-0 h-auto">
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
