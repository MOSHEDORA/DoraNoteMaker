import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  className?: string;
}

export function FileUpload({ onFileSelect, className }: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setDragOver(false);
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: false,
    onDragEnter: () => setDragOver(true),
    onDragLeave: () => setDragOver(false),
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "upload-zone rounded-lg p-6 text-center cursor-pointer transition-all",
        isDragActive && "drag-over",
        className
      )}
      data-testid="pdf-upload-zone"
    >
      <input {...getInputProps()} data-testid="pdf-file-input" />
      
      <div className="space-y-3">
        {isDragActive ? (
          <FileText className="mx-auto h-12 w-12 text-accent" />
        ) : (
          <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
        )}
        
        <div>
          <p className="text-muted-foreground mb-2">
            {isDragActive ? "Drop PDF here" : "Drag & drop PDF here"}
          </p>
          <p className="text-sm text-muted-foreground">or click to browse</p>
        </div>
      </div>
    </div>
  );
}
