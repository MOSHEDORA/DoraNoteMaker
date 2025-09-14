import { useEffect, useState } from "react";
import { Cog, CheckCircle, Circle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface ProcessingStep {
  id: string;
  label: string;
  status: "pending" | "processing" | "completed";
}

interface ProcessingStatusProps {
  isVisible: boolean;
  onComplete?: () => void;
}

export function ProcessingStatus({ isVisible, onComplete }: ProcessingStatusProps) {
  const [progress, setProgress] = useState(0);
  const [steps, setSteps] = useState<ProcessingStep[]>([
    { id: "extract", label: "Content extraction completed", status: "pending" },
    { id: "generate", label: "Generating AI notes...", status: "pending" },
    { id: "visual", label: "Creating visual explanations", status: "pending" },
  ]);

  useEffect(() => {
    if (!isVisible) return;

    // Simulate processing steps
    const timer = setTimeout(() => {
      setProgress(33);
      setSteps(prev => prev.map(step => 
        step.id === "extract" ? { ...step, status: "completed" } : step
      ));

      setTimeout(() => {
        setProgress(66);
        setSteps(prev => prev.map(step => 
          step.id === "generate" 
            ? { ...step, status: "processing" }
            : step.id === "extract" 
            ? { ...step, status: "completed" }
            : step
        ));

        setTimeout(() => {
          setProgress(100);
          setSteps(prev => prev.map(step => ({ ...step, status: "completed" })));
          
          setTimeout(() => {
            onComplete?.();
          }, 1000);
        }, 2000);
      }, 1500);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Cog className="h-8 w-8 text-accent animate-spin" />
            </div>
            <h4 className="text-xl font-semibold text-card-foreground mb-2">
              Processing Your Content
            </h4>
            <p className="text-muted-foreground">
              Our AI is analyzing and generating comprehensive notes...
            </p>
          </div>

          {/* Progress Bar */}
          <div className="bg-muted rounded-full h-3 mb-6">
            <div 
              className="progress-bar h-3 rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Processing Steps */}
          <div className="space-y-3" data-testid="processing-steps">
            {steps.map((step) => (
              <div 
                key={step.id}
                className={cn(
                  "flex items-center",
                  step.status === "completed" && "text-success",
                  step.status === "processing" && "text-accent",
                  step.status === "pending" && "text-muted-foreground"
                )}
                data-testid={`step-${step.id}`}
              >
                {step.status === "completed" && (
                  <CheckCircle className="mr-3 h-5 w-5" />
                )}
                {step.status === "processing" && (
                  <Cog className="mr-3 h-5 w-5 animate-spin" />
                )}
                {step.status === "pending" && (
                  <Circle className="mr-3 h-5 w-5" />
                )}
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
