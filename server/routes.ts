import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { generateNotes } from "./services/openai";
import { extractYouTubeTranscriptMock } from "./services/youtube";
import { scrapeWebsiteContent } from "./services/website";
import { extractPdfTextMock } from "./services/pdf";
import { youtubeProcessSchema, websiteProcessSchema, pdfProcessSchema } from "@shared/schema";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Enhanced PDF validation - check both mimetype and file extension
    // Note: file.size is not available at filter time, so we rely on limits.fileSize
    const isPdfMimetype = file.mimetype === 'application/pdf';
    const isPdfExtension = file.originalname.toLowerCase().endsWith('.pdf');
    
    if (isPdfMimetype && isPdfExtension) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed (check file extension and format)'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all notes
  app.get("/api/notes", async (req, res) => {
    try {
      const notes = await storage.getNotes();
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  // Get single note
  app.get("/api/notes/:id", async (req, res) => {
    try {
      const note = await storage.getNote(req.params.id);
      if (!note) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.json(note);
    } catch (error) {
      console.error("Error fetching note:", error);
      res.status(500).json({ message: "Failed to fetch note" });
    }
  });

  // Delete note
  app.delete("/api/notes/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteNote(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.json({ message: "Note deleted successfully" });
    } catch (error) {
      console.error("Error deleting note:", error);
      res.status(500).json({ message: "Failed to delete note" });
    }
  });

  // Process YouTube video
  app.post("/api/process/youtube", async (req, res) => {
    try {
      const validatedData = youtubeProcessSchema.parse(req.body);
      
      // Extract transcript from YouTube video
      const transcript = await extractYouTubeTranscriptMock(validatedData.url);
      
      // Generate notes using AI
      const generatedNotes = await generateNotes(transcript, "YouTube video");
      
      // Save to storage
      const note = await storage.createNote({
        title: generatedNotes.title,
        sourceType: "youtube",
        sourceUrl: validatedData.url,
        content: { transcript },
        keyPoints: generatedNotes.keyPoints,
        summary: generatedNotes.summary,
        concepts: generatedNotes.concepts,
        nextSteps: generatedNotes.nextSteps,
        stats: generatedNotes.stats,
      });

      res.json(note);
    } catch (error) {
      console.error("Error processing YouTube video:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid YouTube URL" });
      }
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to process YouTube video" });
    }
  });

  // Process website URL
  app.post("/api/process/website", async (req, res) => {
    try {
      const validatedData = websiteProcessSchema.parse(req.body);
      
      // Scrape content from website
      const content = await scrapeWebsiteContent(validatedData.url);
      
      // Generate notes using AI
      const generatedNotes = await generateNotes(content, "website article");
      
      // Save to storage
      const note = await storage.createNote({
        title: generatedNotes.title,
        sourceType: "website",
        sourceUrl: validatedData.url,
        content: { text: content },
        keyPoints: generatedNotes.keyPoints,
        summary: generatedNotes.summary,
        concepts: generatedNotes.concepts,
        nextSteps: generatedNotes.nextSteps,
        stats: generatedNotes.stats,
      });

      res.json(note);
    } catch (error) {
      console.error("Error processing website:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid website URL" });
      }
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to process website" });
    }
  });

  // Process PDF upload
  app.post("/api/process/pdf", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No PDF file uploaded" });
      }

      const validatedData = pdfProcessSchema.parse({ filename: req.file.filename });
      
      // Extract text from PDF
      const text = await extractPdfTextMock(validatedData.filename);
      
      // Generate notes using AI
      const generatedNotes = await generateNotes(text, "PDF document");
      
      // Save to storage
      const note = await storage.createNote({
        title: generatedNotes.title,
        sourceType: "pdf",
        sourceUrl: req.file.originalname,
        content: { text },
        keyPoints: generatedNotes.keyPoints,
        summary: generatedNotes.summary,
        concepts: generatedNotes.concepts,
        nextSteps: generatedNotes.nextSteps,
        stats: generatedNotes.stats,
      });

      // Clean up uploaded file
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Error deleting uploaded file:", err);
      });

      res.json(note);
    } catch (error) {
      console.error("Error processing PDF:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid PDF file" });
      }
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to process PDF" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
