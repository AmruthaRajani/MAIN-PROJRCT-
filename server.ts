import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for JSON reading
app.use(express.json());

// Set up data storage files mimicking MongoDB Collections
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-Memory Real-Time MongoDB Log Database
interface MongodbLog {
  id: string;
  timestamp: string;
  operation: 'insertOne' | 'find' | 'updateOne' | 'deleteOne' | 'aggregate' | 'indexCreated';
  collection: 'volunteers' | 'events' | 'registrations' | 'system';
  query: string;
  executionTimeMs: number;
}

const DEFAULT_MONGO_LOGS: MongodbLog[] = [
  {
    id: "log-1",
    timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
    operation: 'find',
    collection: 'volunteers',
    query: "db.volunteers.find({ status: 'active' })",
    executionTimeMs: 4
  },
  {
    id: "log-2",
    timestamp: new Date(Date.now() - 3600000 * 2.5).toISOString(),
    operation: 'indexCreated',
    collection: 'volunteers',
    query: "db.volunteers.createIndex({ email: 1 }, { unique: true })",
    executionTimeMs: 14
  },
  {
    id: "log-3",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    operation: 'find',
    collection: 'events',
    query: "db.events.find({ status: 'upcoming' })",
    executionTimeMs: 2
  }
];

function loadLogs(): MongodbLog[] {
  const filePath = path.join(DATA_DIR, 'mongodb_logs.json');
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(DEFAULT_MONGO_LOGS, null, 2));
    return DEFAULT_MONGO_LOGS;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return DEFAULT_MONGO_LOGS;
  }
}

function addMongoLog(operation: MongodbLog['operation'], collection: MongodbLog['collection'], query: string) {
  const logs = loadLogs();
  const newLog: MongodbLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    operation,
    collection,
    query,
    executionTimeMs: Math.floor(Math.random() * 12) + 1
  };
  logs.unshift(newLog);
  // Cap at 40 logs
  if (logs.length > 40) logs.pop();
  fs.writeFileSync(path.join(DATA_DIR, 'mongodb_logs.json'), JSON.stringify(logs, null, 2));
}

// Default Seed Profiles using traditional MongoDB style _id patterns
const DEFAULT_VOLUNTEERS = [
  {
    _id: "6493f0b21a8a3c8d3bca0001",
    name: "Liam Carter",
    email: "liam.carter@example.com",
    phone: "(555) 123-4567",
    skills: ["Teaching", "Math tutor", "Child care"],
    interests: ["Education", "Youth mentorship"],
    availability: "Weekday evenings",
    biography: "Eager university graduate in Education, passionate about helping students in local communities with STEM and mathematics classes.",
    hoursContributed: 18,
    status: "active",
    joinedDate: "2026-01-10"
  },
  {
    _id: "6493f0b21a8a3c8d3bca0002",
    name: "Sophia Martinez",
    email: "sophia.m@example.com",
    phone: "(555) 543-2101",
    skills: ["First Aid", "Spanish speaking", "Disaster coordination", "Logistics"],
    interests: ["Healthcare", "Disaster Relief"],
    availability: "Flexible",
    biography: "Certified EMT and volunteer coordinator with professional practice in first-responder support and language translation guidance.",
    hoursContributed: 34,
    status: "active",
    joinedDate: "2026-02-15"
  },
  {
    _id: "6493f0b21a8a3c8d3bca0003",
    name: "Marcus Chen",
    email: "marcus.chen@example.com",
    phone: "(555) 987-6543",
    skills: ["Gardening", "Carpentry", "Event Setup", "Heavy lifting"],
    interests: ["Environment", "Community garden", "Urban forestry"],
    availability: "Weekends",
    biography: "Active landscape architect who loves building robust public community gardens, planting native tree species, and leading workshop construction projects.",
    hoursContributed: 8,
    status: "active",
    joinedDate: "2026-03-01"
  }
];

const DEFAULT_EVENTS = [
  {
    _id: "6493f0c51a8a3c8d3bca0009",
    title: "Junior Math Olympiad Support",
    description: "Help middle school students polish their skills for the upcoming mathematics olympiad. Assist with advanced logic puzzles, core trigonometry, and sample questionnaire sheets.",
    date: "2026-07-15",
    time: "16:00 - 18:00",
    location: "Oakridge Public Library, Room B",
    requiredSkills: ["Teaching", "Math tutor"],
    category: "Education",
    maxVolunteers: 4,
    status: "upcoming"
  },
  {
    _id: "6493f0c51a8a3c8d3bca0010",
    title: "Community Greenbelt Tree Planting",
    description: "Plant native tree saplings to combat urban heat waves. Spades, high-nutrient garden soil, and light refreshments will be provided. All ages are welcome!",
    date: "2026-07-20",
    time: "09:00 - 13:00",
    location: "Riverfront Park Nature Trail",
    requiredSkills: ["Gardening", "Heavy lifting"],
    category: "Environment",
    maxVolunteers: 12,
    status: "upcoming"
  },
  {
    _id: "6493f0c51a8a3c8d3bca0011",
    title: "Mobile Health Clinic Screenings",
    description: "Support our regional pop-up clinic in guiding queues, completing initial registration questions, and translating advice for non-English speakers.",
    date: "2026-08-05",
    time: "10:00 - 16:00",
    location: "Fairview Center Lobby",
    requiredSkills: ["First Aid", "Spanish speaking", "Logistics"],
    category: "Healthcare",
    maxVolunteers: 6,
    status: "upcoming"
  }
];

const DEFAULT_REGISTRATIONS = [
  {
    _id: "6493f0df1a8a3c8d3bca0020",
    volunteerId: "6493f0b21a8a3c8d3bca0002", // Sophia
    eventId: "6493f0c51a8a3c8d3bca0011",    // Mobile Clinic
    status: "approved",
    registeredAt: "2026-06-12T10:30:00Z"
  },
  {
    _id: "6493f0df1a8a3c8d3bca0021",
    volunteerId: "6493f0b21a8a3c8d3bca0003", // Marcus
    eventId: "6493f0c51a8a3c8d3bca0010",    // Tree Planting
    status: "attended",
    registeredAt: "2026-06-14T14:15:00Z"
  },
  {
    _id: "6493f0df1a8a3c8d3bca0022",
    volunteerId: "6493f0b21a8a3c8d3bca0001", // Liam
    eventId: "6493f0c51a8a3c8d3bca0009",    // Math Olympiad
    status: "pending",
    registeredAt: "2026-06-20T09:00:00Z"
  }
];

// Helper to load MongoDB collection data from local disk files
function loadCollection<T>(filename: string, defaultData: T[]): T[] {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data) as T[];
  } catch (err) {
    console.error(`Error loading database file ${filename}:`, err);
    return defaultData;
  }
}

function saveCollection<T>(filename: string, data: T[]): void {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Generate random MongoDB ObjectID hex strings
function generateObjectId(): string {
  const timestamp = Math.floor(Date.now() / 1000).toString(16);
  const random = Array.from({length: 16}, () => Math.floor(Math.random()*16).toString(16)).join('');
  return (timestamp + random).substring(0, 24);
}

// Lazy load Google GenAI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY") {
    console.log("Gemini API key is not configured or placeholder detected. Fallback matching heuristics will be used instead.");
    return null;
  }
  aiClient = new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  return aiClient;
}

// MERN Stack endpoints mapping explicitly to simulated Mongoose API endpoints

// --- GET VOLUNTEERS COLLECTION ---
app.get("/api/volunteers", (req, res) => {
  const list = loadCollection("volunteers.json", DEFAULT_VOLUNTEERS);
  addMongoLog('find', 'volunteers', "db.volunteers.find({})");
  res.json(list);
});

// --- CREATE VOLUNTEER DOCUMENT ---
app.post("/api/volunteers", (req, res) => {
  const list = loadCollection("volunteers.json", DEFAULT_VOLUNTEERS);
  const newId = generateObjectId();
  const newVol = {
    ...req.body,
    _id: newId,
    hoursContributed: req.body.hoursContributed || 0,
    status: req.body.status || 'active',
    joinedDate: new Date().toISOString().split('T')[0]
  };
  list.push(newVol);
  saveCollection("volunteers.json", list);
  
  addMongoLog('insertOne', 'volunteers', `db.volunteers.insertOne({\n  _id: ObjectId("${newId}"),\n  name: "${newVol.name}",\n  email: "${newVol.email}"\n})`);
  res.status(201).json(newVol);
});

// --- UPDATE VOLUNTEER DOCUMENT ---
app.put("/api/volunteers/:id", (req, res) => {
  const list = loadCollection("volunteers.json", DEFAULT_VOLUNTEERS);
  const index = list.findIndex((v: any) => (v._id || v.id) === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Volunteer not found" });
  }
  list[index] = { ...list[index], ...req.body };
  saveCollection("volunteers.json", list);

  addMongoLog('updateOne', 'volunteers', `db.volunteers.updateOne(\n  { _id: ObjectId("${req.params.id}") },\n  { $set: ${JSON.stringify(req.body)} }\n)`);
  res.json(list[index]);
});

// --- DELETE VOLUNTEER DOCUMENT ---
app.delete("/api/volunteers/:id", (req, res) => {
  let list = loadCollection("volunteers.json", DEFAULT_VOLUNTEERS);
  list = list.filter((v: any) => (v._id || v.id) !== req.params.id);
  saveCollection("volunteers.json", list);

  addMongoLog('deleteOne', 'volunteers', `db.volunteers.deleteOne({ _id: ObjectId("${req.params.id}") })`);
  res.json({ success: true });
});

// --- GET EVENTS COLLECTION ---
app.get("/api/events", (req, res) => {
  const list = loadCollection("events.json", DEFAULT_EVENTS);
  addMongoLog('find', 'events', "db.events.find({})");
  res.json(list);
});

// --- CREATE EVENT DOCUMENT ---
app.post("/api/events", (req, res) => {
  const list = loadCollection("events.json", DEFAULT_EVENTS);
  const newId = generateObjectId();
  const newEv = {
    ...req.body,
    _id: newId,
    status: req.body.status || 'upcoming',
    requiredSkills: Array.isArray(req.body.requiredSkills) ? req.body.requiredSkills : [],
  };
  list.push(newEv);
  saveCollection("events.json", list);

  addMongoLog('insertOne', 'events', `db.events.insertOne({\n  _id: ObjectId("${newId}"),\n  title: "${newEv.title}",\n  category: "${newEv.category}"\n})`);
  res.status(201).json(newEv);
});

// --- UPDATE EVENT DOCUMENT ---
app.put("/api/events/:id", (req, res) => {
  const list = loadCollection("events.json", DEFAULT_EVENTS);
  const index = list.findIndex((e: any) => (e._id || e.id) === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Event not found" });
  }
  list[index] = { ...list[index], ...req.body };
  saveCollection("events.json", list);

  addMongoLog('updateOne', 'events', `db.events.updateOne(\n  { _id: ObjectId("${req.params.id}") },\n  { $set: ${JSON.stringify(req.body)} }\n)`);
  res.json(list[index]);
});

// --- DELETE EVENT DOCUMENT ---
app.delete("/api/events/:id", (req, res) => {
  let list = loadCollection("events.json", DEFAULT_EVENTS);
  list = list.filter((e: any) => (e._id || e.id) !== req.params.id);
  saveCollection("events.json", list);

  addMongoLog('deleteOne', 'events', `db.events.deleteOne({ _id: ObjectId("${req.params.id}") })`);
  res.json({ success: true });
});

// --- GET REGISTRATIONS COLLECTION ---
app.get("/api/registrations", (req, res) => {
  const list = loadCollection("registrations.json", DEFAULT_REGISTRATIONS);
  addMongoLog('find', 'registrations', "db.registrations.find({})");
  res.json(list);
});

// --- ENROLL VOLUNTEER REST INTERFACE ---
app.post("/api/registrations", (req, res) => {
  const list = loadCollection("registrations.json", DEFAULT_REGISTRATIONS);
  
  const existing = list.find((r: any) => r.volunteerId === req.body.volunteerId && r.eventId === req.body.eventId);
  if (existing) {
    return res.status(400).json({ error: "Roster record already registered for this profile." });
  }

  const newId = generateObjectId();
  const newReg = {
    _id: newId,
    volunteerId: req.body.volunteerId,
    eventId: req.body.eventId,
    status: req.body.status || 'pending',
    registeredAt: new Date().toISOString()
  };
  list.push(newReg);
  saveCollection("registrations.json", list);
  
  addMongoLog('insertOne', 'registrations', `db.registrations.insertOne({\n  _id: ObjectId("${newId}"),\n  volunteerId: "${newReg.volunteerId}",\n  eventId: "${newReg.eventId}"\n})`);
  res.status(201).json(newReg);
});

// --- UPDATE REGISTRATION DOCUMENT ---
app.put("/api/registrations/:id", (req, res) => {
  const list = loadCollection("registrations.json", DEFAULT_REGISTRATIONS);
  const index = list.findIndex((r: any) => (r._id || r.id) === req.params.id);
  if (index === -1) {
    return res.status(444).json({ error: "Roster document not located." });
  }
  list[index] = { ...list[index], ...req.body };
  saveCollection("registrations.json", list);

  addMongoLog('updateOne', 'registrations', `db.registrations.updateOne(\n  { _id: ObjectId("${req.params.id}") },\n  { $set: { status: "${req.body.status}" } }\n)`);

  // Award hours under the Hood
  if (req.body.status === 'attended') {
    const volunteersList = loadCollection("volunteers.json", DEFAULT_VOLUNTEERS);
    const volIdx = volunteersList.findIndex((v: any) => (v._id || v.id) === list[index].volunteerId);
    if (volIdx !== -1) {
      const hoursToAdd = req.body.hoursAwarded || 4;
      const initial = volunteersList[volIdx].hoursContributed;
      volunteersList[volIdx].hoursContributed += hoursToAdd;
      saveCollection("volunteers.json", volunteersList);

      addMongoLog('updateOne', 'volunteers', `db.volunteers.updateOne(\n  { _id: ObjectId("${list[index].volunteerId}") },\n  { $inc: { hoursContributed: ${hoursToAdd} } }\n)`);
    }
  }

  res.json(list[index]);
});

// --- EXPOSE MONGODB CONSOLE INFORMATION AND REAL-TIME AGGREGATES ---
app.get("/api/mongodb/diagnostics", (req, res) => {
  const volunteers = loadCollection("volunteers.json", DEFAULT_VOLUNTEERS);
  const events = loadCollection("events.json", DEFAULT_EVENTS);
  const registrations = loadCollection("registrations.json", DEFAULT_REGISTRATIONS);
  const logs = loadLogs();

  const totalBytes = JSON.stringify({ volunteers, events, registrations }).length;

  res.json({
    databaseName: "unitymatch_mongodb",
    status: "connected",
    connectionString: "mongodb+srv://admin:******@cluster0.unitymatch.mongodb.net/prod",
    stats: {
      collections: 3,
      documents: volunteers.length + events.length + registrations.length,
      storageSizeKb: (totalBytes / 1024).toFixed(2),
      indexes: 5
    },
    collections: {
      volunteers: { count: volunteers.length, shard: "us-east-shard-01" },
      events: { count: events.length, shard: "us-east-shard-01" },
      registrations: { count: registrations.length, shard: "us-east-shard-02" }
    },
    logs
  });
});

// --- PROCESS MONGODB RAW CONSOLE QUERY SIMULATOR ---
app.post("/api/mongodb/shell", (req, res) => {
  const { command } = req.body;
  if (!command || typeof command !== 'string') {
    return res.status(400).json({ error: "Shell instructions must be entered as arguments." });
  }

  const cleanCommand = command.trim();
  const volunteers = loadCollection("volunteers.json", DEFAULT_VOLUNTEERS);
  const events = loadCollection("events.json", DEFAULT_EVENTS);
  const registrations = loadCollection("registrations.json", DEFAULT_REGISTRATIONS);

  addMongoLog('aggregate', 'system', `db.eval("${cleanCommand}")`);

  try {
    // 1. db.volunteers.find()
    if (cleanCommand.includes("db.volunteers.find")) {
      return res.json({
        ok: 1,
        source: "collections.volunteers",
        result: volunteers
      });
    }
    // 2. db.events.find()
    if (cleanCommand.includes("db.events.find")) {
      return res.json({
        ok: 1,
        source: "collections.events",
        result: events
      });
    }
    // 3. db.registrations.find()
    if (cleanCommand.includes("db.registrations.find")) {
      return res.json({
        ok: 1,
        source: "collections.registrations",
        result: registrations
      });
    }
    // 4. db.stats()
    if (cleanCommand.includes("db.stats")) {
      return res.json({
        db: "unitymatch_mongodb",
        collections: 3,
        views: 0,
        objects: volunteers.length + events.length + registrations.length,
        avgObjSize: 284,
        dataSize: 5240,
        storageSize: 8192,
        indexes: 5,
        ok: 1
      });
    }

    // Default fallback simple expression execution
    return res.json({
      ok: 1,
      message: "Command parsed but target database matches empty set or is unsupported in dry-run.",
      info: "Tip: Try raw searches like 'db.volunteers.find()', 'db.events.find()', 'db.registrations.find()' or 'db.stats()'.",
      commandInput: cleanCommand
    });
  } catch (err: any) {
    res.status(500).json({ ok: 0, error: err.message });
  }
});

// --- AI MATCHMAKER API ---
app.post("/api/ai/match", async (req, res) => {
  const { volunteer, event } = req.body;
  if (!volunteer || !event) {
    return res.status(400).json({ error: "Missing candidate info" });
  }

  // Define fallback matching heuristic logic
  const matchHeuristic = () => {
    const matchedSkills = volunteer.skills.filter((sk: string) => 
      event.requiredSkills.some((reqSk: string) => reqSk.toLowerCase() === sk.toLowerCase())
    );
    const hasCategoryMatch = volunteer.interests.some((item: string) => 
      event.category.toLowerCase().includes(item.toLowerCase()) || item.toLowerCase().includes(event.category.toLowerCase())
    );
    
    let score = 40; // baseline
    score += (matchedSkills.length * 20);
    if (hasCategoryMatch) score += 15;
    
    // adjust availability matches
    const timeMatch = volunteer.availability.toLowerCase().includes("flexible") ||
                      (event.time.toLowerCase().includes("evening") && volunteer.availability.toLowerCase().includes("evening")) ||
                      (event.date.slice(-2) !== "" && volunteer.availability.toLowerCase().includes("weekend"));
    if (timeMatch) score += 15;
    score = Math.min(score, 100);

    const reasons = [];
    if (matchedSkills.length > 0) {
      reasons.push(`Direct skill alignment: ${matchedSkills.join(", ")}`);
    } else {
      reasons.push("General alignment with minimal direct required technical skills.");
    }

    if (hasCategoryMatch) {
      reasons.push(`Strong interest overlap in category: ${event.category}`);
    }

    const gaps = [];
    if (matchedSkills.length < event.requiredSkills.length) {
      const missing = event.requiredSkills.filter((sk: string) => 
        !volunteer.skills.some((s: string) => s.toLowerCase() === sk.toLowerCase())
      );
      gaps.push(`Lacks specific experience in: ${missing.join(", ")}`);
    }

    return {
      score,
      reasons,
      gaps,
      recommendation: score >= 75 
        ? "Excellent matches available. Highly recommended to roster immediately." 
        : score >= 50 
          ? "Good prospective backup candidate. Some supplementary pairing is advised."
          : "Consider alternate roles matching skills more precisely."
    };
  };

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({ 
      ...matchHeuristic(),
      isFallback: true 
    });
  }

  try {
    const prompt = `Evaluate the fitness suitability (score from 0-100) and provide reasons/recommendations for matching this Volunteer with this Community Event:

Volunteer:
- Name: ${volunteer.name}
- Biography: ${volunteer.biography}
- Skills: ${volunteer.skills.join(", ")}
- Interests: ${volunteer.interests.join(", ")}
- Availability: ${volunteer.availability}

Event:
- Title: ${event.title}
- Description: ${event.description}
- Required Skills: ${event.requiredSkills.join(", ")}
- Category: ${event.category}

Evaluate carefully. Give reasons, gaps, score, and a coordinator advice.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert non-profit HR specialist and Community Event Matchmaker. Provide accurate, professional, neutral fitness appraisals based strictly on skills, interest overlap, and logical availability.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "Match score between 0 and 100 where 100 is absolute flawless expert fit."
            },
            reasons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 clear professional highlights of this match."
            },
            gaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Concerns or points of learning gaps (e.g. lacks first aid certification, availability alignment gaps, etc.)."
            },
            recommendation: {
              type: Type.STRING,
              description: "A professional one-sentence direct decision tip for the coordinator."
            }
          },
          required: ["score", "reasons", "gaps", "recommendation"]
        }
      }
    });

    if (response && response.text) {
      const resultObj = JSON.parse(response.text.trim());
      return res.json({
        ...resultObj,
        isFallback: false
      });
    }

    res.json(matchHeuristic());
  } catch (error) {
    console.error("Gemini match API failed:", error);
    res.json({
      ...matchHeuristic(),
      isFallback: true,
      errorMsg: (error as Error).message
    });
  }
});

// App reset to default seed data endpoint
app.post("/api/seed/reset", (req, res) => {
  saveCollection("volunteers.json", DEFAULT_VOLUNTEERS);
  saveCollection("events.json", DEFAULT_EVENTS);
  saveCollection("registrations.json", DEFAULT_REGISTRATIONS);
  
  // Reset logs
  const freshLogs = [
    {
      id: "log-seed",
      timestamp: new Date().toISOString(),
      operation: 'insertOne',
      collection: 'system',
      query: "db.dropDatabase(); db.volunteers.insertMany([...]); db.events.insertMany([...])",
      executionTimeMs: 44
    }
  ];
  fs.writeFileSync(path.join(DATA_DIR, 'mongodb_logs.json'), JSON.stringify(freshLogs, null, 2));

  res.json({ success: true, message: "System database restored to pristine state successfully!" });
});


// Serve static/SPA build inside standard Express-Vite setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dev Mode uses the Vite Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode serving bundled assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Volunteer Matchmaker server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
