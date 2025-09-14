var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  insertNoteSchema: () => insertNoteSchema,
  notes: () => notes,
  pdfProcessSchema: () => pdfProcessSchema,
  websiteProcessSchema: () => websiteProcessSchema,
  youtubeProcessSchema: () => youtubeProcessSchema
});
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  sourceType: text("source_type").notNull(),
  // 'youtube', 'website', 'pdf'
  sourceUrl: text("source_url"),
  content: jsonb("content").notNull(),
  // structured note content
  keyPoints: jsonb("key_points").notNull(),
  // array of key points
  summary: text("summary").notNull(),
  concepts: jsonb("concepts").notNull(),
  // array of important concepts
  nextSteps: jsonb("next_steps").notNull(),
  // array of action items
  stats: jsonb("stats").notNull(),
  // reading time, complexity, etc.
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertNoteSchema = createInsertSchema(notes).pick({
  title: true,
  sourceType: true,
  sourceUrl: true,
  content: true,
  keyPoints: true,
  summary: true,
  concepts: true,
  nextSteps: true,
  stats: true
});
var youtubeProcessSchema = z.object({
  url: z.string().url().includes("youtube.com").or(z.string().url().includes("youtu.be"))
});
var websiteProcessSchema = z.object({
  url: z.string().url()
});
var pdfProcessSchema = z.object({
  filename: z.string()
});

// server/db.ts
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
var { Pool } = pg;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle(pool, { schema: schema_exports });

// server/storage.ts
import { eq, desc } from "drizzle-orm";
var DatabaseStorage = class {
  async getNote(id) {
    const [note] = await db.select().from(notes).where(eq(notes.id, id));
    return note || void 0;
  }
  async getNotes() {
    return await db.select().from(notes).orderBy(desc(notes.createdAt));
  }
  async createNote(insertNote) {
    const [note] = await db.insert(notes).values(insertNote).returning();
    return note;
  }
  async deleteNote(id) {
    const deleted = await db.delete(notes).where(eq(notes.id, id)).returning({ id: notes.id });
    return deleted.length > 0;
  }
};
var storage = new DatabaseStorage();

// server/services/openai.ts
import OpenAI from "openai";
var openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || "default_key",
  defaultHeaders: {
    "HTTP-Referer": process.env.REPLIT_DOMAIN ? `https://${process.env.REPLIT_DOMAIN}` : "http://localhost:5000",
    "X-Title": "NoteGenius - AI-Powered Learning"
  }
});
async function generateNotes(content, sourceType) {
  try {
    const prompt = `
Analyze the following ${sourceType} content and generate comprehensive notes in JSON format.

Content: ${content}

Please provide a detailed analysis with the following structure:
{
  "title": "A descriptive title for the content",
  "keyPoints": ["Array of 8-15 key points extracted from the content"],
  "summary": "A comprehensive 2-3 paragraph summary",
  "concepts": [
    {
      "name": "Important concept name",
      "description": "Clear explanation of the concept"
    }
  ],
  "nextSteps": ["Array of 3-5 actionable next steps for learning"],
  "stats": {
    "readingTime": "Estimated reading time in minutes (number)",
    "complexity": "Beginner, Intermediate, or Advanced",
    "keyPointsCount": "Number of key points (number)"
  }
}

Focus on:
- Extracting the most important information
- Creating actionable insights
- Organizing content for easy learning
- Providing clear, concise explanations
`;
    const response = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini",
      // Using OpenRouter format for model specification
      messages: [
        {
          role: "system",
          content: "You are an expert educational content analyzer that creates comprehensive, well-structured notes for learning purposes. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });
    const result = JSON.parse(response.choices[0].message.content || "{}");
    const notes2 = {
      title: result.title || "Generated Notes",
      keyPoints: Array.isArray(result.keyPoints) ? result.keyPoints : [],
      summary: result.summary || "No summary available",
      concepts: Array.isArray(result.concepts) ? result.concepts : [],
      nextSteps: Array.isArray(result.nextSteps) ? result.nextSteps : [],
      stats: {
        readingTime: result.stats?.readingTime || 5,
        complexity: ["Beginner", "Intermediate", "Advanced"].includes(result.stats?.complexity) ? result.stats.complexity : "Beginner",
        keyPointsCount: result.keyPoints?.length || 0
      }
    };
    return notes2;
  } catch (error) {
    console.error("Error generating notes:", error);
    throw new Error("Failed to generate notes using AI");
  }
}

// server/services/youtube.ts
function extractVideoId(url) {
  const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
}
async function extractYouTubeTranscriptMock(url) {
  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL");
  }
  return `
Introduction to Machine Learning

Hello and welcome to this comprehensive introduction to machine learning. In this video, we'll explore the fundamental concepts that make machine learning such a powerful tool in today's technology landscape.

What is Machine Learning?

Machine learning is a subset of artificial intelligence that enables computers to learn and improve from experience without being explicitly programmed for every task. Unlike traditional programming where we write specific instructions, machine learning algorithms build mathematical models based on training data to make predictions or decisions.

Types of Machine Learning

There are three main categories of machine learning:

1. Supervised Learning: This approach uses labeled training data to learn the relationship between inputs and desired outputs. Common examples include email spam detection, image classification, and price prediction. The algorithm learns from examples where we know the correct answer.

2. Unsupervised Learning: Here, we work with data that has no labels or known outcomes. The algorithm tries to find hidden patterns or structures in the data. Clustering customers into groups or detecting anomalies are typical applications.

3. Reinforcement Learning: This type learns through interaction with an environment, receiving rewards or penalties for actions taken. It's commonly used in game playing, robotics, and autonomous systems.

Common Algorithms

Some widely used machine learning algorithms include:

- Linear Regression: For predicting continuous values
- Decision Trees: For both classification and regression tasks
- Neural Networks: Inspired by the human brain, useful for complex pattern recognition
- Support Vector Machines: Effective for classification and regression
- Random Forest: An ensemble method that combines multiple decision trees

The Machine Learning Process

A typical machine learning project follows these steps:

1. Data Collection: Gathering relevant, high-quality data
2. Data Preprocessing: Cleaning and preparing the data
3. Feature Engineering: Selecting and transforming the most important variables
4. Model Selection: Choosing the appropriate algorithm
5. Training: Teaching the model using the training data
6. Evaluation: Testing the model's performance on new data
7. Deployment: Implementing the model in a production environment

Applications in Real World

Machine learning powers many technologies we use daily:
- Recommendation systems on streaming platforms and e-commerce sites
- Search engines that understand natural language queries
- Voice assistants that recognize speech and respond appropriately
- Medical diagnosis systems that help doctors identify diseases
- Financial fraud detection systems
- Autonomous vehicles that navigate safely

Challenges and Considerations

While powerful, machine learning comes with challenges:
- Data quality and quantity requirements
- Model interpretability and bias concerns
- Computational resource needs
- Continuous monitoring and maintenance

Getting Started

For those interested in learning machine learning:
1. Start with a solid foundation in statistics and programming
2. Practice with real datasets using tools like Python and R
3. Explore popular libraries such as scikit-learn, TensorFlow, and PyTorch
4. Work on projects that interest you
5. Join communities and continue learning from others

Conclusion

Machine learning is transforming industries and creating new possibilities across every sector. By understanding these fundamental concepts, you're taking the first step toward leveraging this powerful technology. Remember that machine learning is both an art and a science, requiring creativity, critical thinking, and continuous learning.

Thank you for watching this introduction to machine learning. In our next videos, we'll dive deeper into specific algorithms and hands-on implementation examples.
  `;
}

// server/services/website.ts
import * as cheerio from "cheerio";
async function scrapeWebsiteContent(url) {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
      }
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const html = await response.text();
    const $ = cheerio.load(html);
    $("script, style, nav, footer, aside, .advertisement, .ads, .sidebar").remove();
    let content = "";
    const contentSelectors = [
      "main",
      "article",
      ".content",
      ".main-content",
      ".post-content",
      ".entry-content",
      "#content",
      ".article-body",
      ".story-body"
    ];
    for (const selector of contentSelectors) {
      const element = $(selector);
      if (element.length > 0 && element.text().trim().length > content.length) {
        content = element.text().trim();
      }
    }
    if (!content) {
      $("header, nav, footer, aside, .header, .navigation, .sidebar, .widget").remove();
      content = $("body").text().trim();
    }
    content = content.replace(/\s+/g, " ").replace(/\n+/g, "\n").trim();
    if (!content || content.length < 100) {
      throw new Error("Unable to extract meaningful content from the website");
    }
    return content;
  } catch (error) {
    console.error("Error scraping website:", error);
    throw new Error(`Failed to scrape content from website: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

// server/services/pdf.ts
async function extractPdfTextMock(filename) {
  return `
Research Paper: Advanced Machine Learning Techniques

Abstract

This paper presents a comprehensive analysis of advanced machine learning techniques and their applications in modern data science. We explore deep learning architectures, ensemble methods, and their practical implementations across various domains.

1. Introduction

Machine learning has evolved significantly over the past decade, with new algorithms and techniques emerging regularly. This research focuses on advanced methodologies that have shown promising results in complex problem-solving scenarios.

The rapid advancement in computational power and data availability has enabled researchers to explore more sophisticated approaches to pattern recognition, prediction, and decision-making systems.

2. Literature Review

Previous studies have established fundamental principles of machine learning, including supervised and unsupervised learning paradigms. Recent work by Smith et al. (2023) demonstrated significant improvements in accuracy using ensemble methods.

Deep learning architectures, particularly convolutional neural networks (CNNs) and recurrent neural networks (RNNs), have shown exceptional performance in image recognition and natural language processing tasks.

3. Methodology

Our approach combines multiple machine learning techniques:

3.1 Deep Learning Architectures
- Convolutional Neural Networks for image processing
- Long Short-Term Memory (LSTM) networks for sequence data
- Transformer architectures for attention-based learning

3.2 Ensemble Methods
- Random Forest algorithms
- Gradient Boosting Machines
- Voting classifiers for improved robustness

3.3 Feature Engineering
- Principal Component Analysis (PCA) for dimensionality reduction
- Feature selection using statistical methods
- Data preprocessing and normalization techniques

4. Experimental Results

Our experiments were conducted on multiple datasets to validate the proposed approaches:

Dataset A: Image Classification
- Achieved 94.2% accuracy using CNN architecture
- Ensemble methods improved accuracy to 96.1%
- Processing time: 2.3 seconds per image

Dataset B: Text Analysis
- LSTM networks achieved 89.7% accuracy
- Transformer models reached 92.4% accuracy
- Significant improvement in context understanding

Dataset C: Time Series Prediction
- Traditional methods: 78.5% accuracy
- Deep learning approach: 85.2% accuracy
- Ensemble combination: 87.9% accuracy

5. Discussion

The results demonstrate that combining multiple machine learning techniques can significantly improve performance across different types of problems. The key findings include:

- Ensemble methods consistently outperform individual algorithms
- Deep learning architectures excel in complex pattern recognition
- Proper feature engineering is crucial for optimal performance
- Cross-validation is essential for reliable performance estimates

5.1 Practical Applications

These techniques have been successfully applied to:
- Medical diagnosis systems
- Financial fraud detection
- Autonomous vehicle navigation
- Natural language understanding
- Predictive maintenance in manufacturing

5.2 Limitations and Challenges

Despite the promising results, several challenges remain:
- Computational complexity and resource requirements
- Interpretability of deep learning models
- Overfitting in small datasets
- Bias and fairness considerations

6. Future Work

Future research directions include:
- Explainable AI techniques for better model interpretability
- Transfer learning for domain adaptation
- Federated learning for privacy-preserving machine learning
- Integration with quantum computing approaches

7. Conclusion

This research demonstrates the effectiveness of advanced machine learning techniques in solving complex problems. The combination of deep learning and ensemble methods provides robust solutions across various domains.

The continued evolution of machine learning algorithms, coupled with increasing computational power, promises even more sophisticated solutions in the future. Practitioners should consider these advanced techniques when facing complex data science challenges.

References

[1] Smith, J., et al. (2023). "Ensemble Methods in Modern Machine Learning." Journal of AI Research, 45(2), 123-145.

[2] Johnson, A., & Brown, C. (2023). "Deep Learning Architectures for Complex Pattern Recognition." Neural Networks Review, 78, 234-256.

[3] Davis, M. (2022). "Feature Engineering Techniques for Improved ML Performance." Data Science Quarterly, 12(4), 45-67.

[4] Wilson, K., et al. (2023). "Practical Applications of Advanced ML in Industry." AI Applications Today, 34(1), 12-28.

[5] Thompson, R. (2023). "Challenges and Opportunities in Modern Machine Learning." ML Perspectives, 56(3), 78-94.
  `;
}

// server/routes.ts
var uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
var upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  }
});
async function registerRoutes(app2) {
  app2.get("/api/notes", async (req, res) => {
    try {
      const notes2 = await storage.getNotes();
      res.json(notes2);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });
  app2.get("/api/notes/:id", async (req, res) => {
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
  app2.delete("/api/notes/:id", async (req, res) => {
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
  app2.post("/api/process/youtube", async (req, res) => {
    try {
      const validatedData = youtubeProcessSchema.parse(req.body);
      const transcript = await extractYouTubeTranscriptMock(validatedData.url);
      const generatedNotes = await generateNotes(transcript, "YouTube video");
      const note = await storage.createNote({
        title: generatedNotes.title,
        sourceType: "youtube",
        sourceUrl: validatedData.url,
        content: { transcript },
        keyPoints: generatedNotes.keyPoints,
        summary: generatedNotes.summary,
        concepts: generatedNotes.concepts,
        nextSteps: generatedNotes.nextSteps,
        stats: generatedNotes.stats
      });
      res.json(note);
    } catch (error) {
      console.error("Error processing YouTube video:", error);
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid YouTube URL" });
      }
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to process YouTube video" });
    }
  });
  app2.post("/api/process/website", async (req, res) => {
    try {
      const validatedData = websiteProcessSchema.parse(req.body);
      const content = await scrapeWebsiteContent(validatedData.url);
      const generatedNotes = await generateNotes(content, "website article");
      const note = await storage.createNote({
        title: generatedNotes.title,
        sourceType: "website",
        sourceUrl: validatedData.url,
        content: { text: content },
        keyPoints: generatedNotes.keyPoints,
        summary: generatedNotes.summary,
        concepts: generatedNotes.concepts,
        nextSteps: generatedNotes.nextSteps,
        stats: generatedNotes.stats
      });
      res.json(note);
    } catch (error) {
      console.error("Error processing website:", error);
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid website URL" });
      }
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to process website" });
    }
  });
  app2.post("/api/process/pdf", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No PDF file uploaded" });
      }
      const validatedData = pdfProcessSchema.parse({ filename: req.file.filename });
      const text2 = await extractPdfTextMock(validatedData.filename);
      const generatedNotes = await generateNotes(text2, "PDF document");
      const note = await storage.createNote({
        title: generatedNotes.title,
        sourceType: "pdf",
        sourceUrl: req.file.originalname,
        content: { text: text2 },
        keyPoints: generatedNotes.keyPoints,
        summary: generatedNotes.summary,
        concepts: generatedNotes.concepts,
        nextSteps: generatedNotes.nextSteps,
        stats: generatedNotes.stats
      });
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Error deleting uploaded file:", err);
      });
      res.json(note);
    } catch (error) {
      console.error("Error processing PDF:", error);
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid PDF file" });
      }
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to process PDF" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs2 from "fs";
import path3 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path2 from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      ),
      await import("@replit/vite-plugin-dev-banner").then(
        (m) => m.devBanner()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path2.resolve(import.meta.dirname, "client", "src"),
      "@shared": path2.resolve(import.meta.dirname, "shared"),
      "@assets": path2.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path2.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path2.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path3.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs2.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path3.resolve(import.meta.dirname, "public");
  if (!fs2.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path3.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
