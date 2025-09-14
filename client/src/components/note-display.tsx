import { useState } from "react";
import { 
  Key, 
  FileText, 
  Lightbulb, 
  CheckSquare, 
  Bookmark, 
  Share2, 
  Download,
  Play,
  BarChart3,
  Link
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Note } from "@shared/schema";

interface NoteDisplayProps {
  note: Note;
}

export function NoteDisplay({ note }: NoteDisplayProps) {
  const [checkedSteps, setCheckedSteps] = useState<Set<number>>(new Set());

  const handleStepToggle = (index: number) => {
    setCheckedSteps(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const getSourceIcon = () => {
    switch (note.sourceType) {
      case "youtube":
        return "fab fa-youtube";
      case "website": 
        return "fas fa-globe";
      case "pdf":
        return "fas fa-file-pdf";
      default:
        return "fas fa-file";
    }
  };

  const getSourceColor = () => {
    switch (note.sourceType) {
      case "youtube":
        return "bg-red-100 text-red-600";
      case "website":
        return "bg-blue-100 text-blue-600";
      case "pdf":
        return "bg-green-100 text-green-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Main Notes Panel */}
      <div className="lg:col-span-2">
        <Card className="note-card overflow-hidden" data-testid="main-note-panel">
          {/* Notes Header */}
          <div className="p-6 border-b border-border bg-gradient-to-r from-primary/5 to-secondary/5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xl font-semibold text-card-foreground mb-1" data-testid="note-title">
                  {note.title}
                </h4>
                <div className="flex items-center space-x-2">
                  <div className={`w-5 h-5 rounded flex items-center justify-center ${getSourceColor()}`}>
                    <i className={`${getSourceIcon()} text-xs`} />
                  </div>
                  <p className="text-muted-foreground text-sm" data-testid="note-source">
                    From: {note.sourceUrl || 'Unknown source'}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button variant="ghost" size="icon" data-testid="bookmark-note">
                  <Bookmark className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" data-testid="share-note">
                  <Share2 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" data-testid="download-note">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Notes Content */}
          <CardContent className="p-6 space-y-6">
            {/* Key Points Section */}
            {Array.isArray(note.keyPoints) && note.keyPoints.length > 0 && (
              <div data-testid="key-points-section">
                <h5 className="text-lg font-semibold text-card-foreground mb-3 flex items-center">
                  <Key className="text-accent mr-2 h-5 w-5" />
                  Key Points
                </h5>
                <div className="space-y-3">
                  {(note.keyPoints as string[]).map((point, index) => (
                    <div key={index} className="flex items-start space-x-3" data-testid={`key-point-${index}`}>
                      <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                      <p className="text-muted-foreground">{point}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary Section */}
            {note.summary && (
              <div data-testid="summary-section">
                <h5 className="text-lg font-semibold text-card-foreground mb-3 flex items-center">
                  <FileText className="text-secondary mr-2 h-5 w-5" />
                  Summary
                </h5>
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-muted-foreground leading-relaxed">{note.summary}</p>
                </div>
              </div>
            )}

            {/* Important Concepts */}
            {Array.isArray(note.concepts) && note.concepts.length > 0 && (
              <div data-testid="concepts-section">
                <h5 className="text-lg font-semibold text-card-foreground mb-3 flex items-center">
                  <Lightbulb className="text-yellow-500 mr-2 h-5 w-5" />
                  Important Concepts
                </h5>
                <div className="grid md:grid-cols-2 gap-4">
                  {(note.concepts as Array<{ name: string; description: string }>).map((concept, index) => (
                    <div key={index} className="p-4 border border-border rounded-lg" data-testid={`concept-${index}`}>
                      <h6 className="font-medium text-card-foreground mb-2">{concept.name}</h6>
                      <p className="text-sm text-muted-foreground">{concept.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Next Steps */}
            {Array.isArray(note.nextSteps) && note.nextSteps.length > 0 && (
              <div data-testid="next-steps-section">
                <h5 className="text-lg font-semibold text-card-foreground mb-3 flex items-center">
                  <CheckSquare className="text-primary mr-2 h-5 w-5" />
                  Next Steps
                </h5>
                <div className="space-y-2">
                  {(note.nextSteps as string[]).map((step, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-muted rounded-lg" data-testid={`next-step-${index}`}>
                      <Checkbox 
                        checked={checkedSteps.has(index)}
                        onCheckedChange={() => handleStepToggle(index)}
                        className="w-4 h-4"
                      />
                      <span className={`text-muted-foreground ${checkedSteps.has(index) ? 'line-through opacity-60' : ''}`}>
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Visual Explanation */}
        <Card className="note-card overflow-hidden" data-testid="visual-explanation">
          <div className="p-4 border-b border-border bg-gradient-to-r from-accent/10 to-secondary/10">
            <h5 className="font-semibold text-card-foreground flex items-center">
              <Play className="text-accent mr-2 h-4 w-4" />
              Visual Explanation
            </h5>
          </div>
          <CardContent className="p-6">
            <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-lg p-6 text-center min-h-[200px] flex items-center justify-center">
              <div className="space-y-4">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-full mx-auto animate-pulse-slow" />
                <p className="text-muted-foreground">Interactive Content Flow</p>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90" size="sm" data-testid="play-animation">
                  <Play className="mr-1 h-3 w-3" />
                  Play Animation
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="note-card" data-testid="content-stats">
          <CardContent className="p-6">
            <h5 className="font-semibold text-card-foreground mb-4 flex items-center">
              <BarChart3 className="text-primary mr-2 h-4 w-4" />
              Content Stats
            </h5>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Reading Time</span>
                <span className="font-medium text-card-foreground" data-testid="reading-time">
                  {(note.stats as any)?.readingTime || 0} min
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Key Points</span>
                <span className="font-medium text-card-foreground" data-testid="key-points-count">
                  {(note.stats as any)?.keyPointsCount || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Complexity</span>
                <span className="font-medium text-accent" data-testid="complexity-level">
                  {(note.stats as any)?.complexity || 'Unknown'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Generated</span>
                <span className="font-medium text-card-foreground" data-testid="generated-time">
                  {note.createdAt ? new Date(note.createdAt).toLocaleDateString() : 'Unknown'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Related Topics */}
        <Card className="note-card" data-testid="related-topics">
          <CardContent className="p-6">
            <h5 className="font-semibold text-card-foreground mb-4 flex items-center">
              <Link className="text-secondary mr-2 h-4 w-4" />
              Related Topics
            </h5>
            <div className="space-y-2">
              <Button 
                variant="ghost" 
                className="w-full justify-start p-3 h-auto text-left"
                data-testid="related-topic-1"
              >
                <div>
                  <div className="font-medium text-card-foreground">Advanced Concepts</div>
                  <div className="text-sm text-muted-foreground">Dive deeper into the subject</div>
                </div>
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start p-3 h-auto text-left"
                data-testid="related-topic-2"
              >
                <div>
                  <div className="font-medium text-card-foreground">Practical Applications</div>
                  <div className="text-sm text-muted-foreground">Real-world implementations</div>
                </div>
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start p-3 h-auto text-left"
                data-testid="related-topic-3"
              >
                <div>
                  <div className="font-medium text-card-foreground">Further Reading</div>
                  <div className="text-sm text-muted-foreground">Additional resources and materials</div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
