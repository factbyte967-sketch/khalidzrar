import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";
import { v2 as cloudinary } from "cloudinary";

// Define __dirname and __filename equivalent for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Increase payload limits for base64 file uploads (student photos, gallery, certificates)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const DB_PATH = path.join(process.cwd(), "src", "db", "db.json");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Read database helper
function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return {};
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading DB:", error);
    return {};
  }
}

// Write database helper
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error writing DB:", error);
    return false;
  }
}

// ==========================================
// API ROUTES
// ==========================================

// Auth - Admin Login
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  const config = db.config || {};

  const dbUsername = config.adminUsername || "admin";
  const dbPassword = config.adminPassword || "admin123";

  if (username === dbUsername && password === dbPassword) {
    return res.json({
      success: true,
      token: "secret-uloom-academy-token-2026",
      user: { username: dbUsername }
    });
  } else {
    return res.status(401).json({ success: false, message: "Invalid username or password" });
  }
});

// Courses API
app.get("/api/courses", (req, res) => {
  const db = readDB();
  res.json(db.courses || []);
});

app.post("/api/courses", (req, res) => {
  const db = readDB();
  const newCourse = {
    id: `course-${Date.now()}`,
    ...req.body
  };
  db.courses = db.courses || [];
  db.courses.push(newCourse);
  writeDB(db);
  res.json({ success: true, course: newCourse });
});

app.put("/api/courses/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.courses = db.courses || [];
  const index = db.courses.findIndex((c: any) => c.id === id);
  if (index !== -1) {
    db.courses[index] = { ...db.courses[index], ...req.body };
    writeDB(db);
    res.json({ success: true, course: db.courses[index] });
  } else {
    res.status(404).json({ success: false, message: "Course not found" });
  }
});

app.delete("/api/courses/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.courses = db.courses || [];
  const index = db.courses.findIndex((c: any) => c.id === id);
  if (index !== -1) {
    db.courses.splice(index, 1);
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: "Course not found" });
  }
});

// Students API
app.get("/api/students", (req, res) => {
  const db = readDB();
  res.json(db.students || []);
});

app.post("/api/students", (req, res) => {
  const db = readDB();
  const { rollNumber } = req.body;
  
  db.students = db.students || [];
  
  // Check if roll number already exists
  if (db.students.some((s: any) => s.rollNumber.toLowerCase() === rollNumber.toLowerCase())) {
    return res.status(400).json({ success: false, message: "Roll number already exists" });
  }

  const newStudent = { ...req.body };
  db.students.push(newStudent);
  writeDB(db);
  res.json({ success: true, student: newStudent });
});

app.put("/api/students/:rollNumber", (req, res) => {
  const { rollNumber } = req.params;
  const db = readDB();
  db.students = db.students || [];
  const index = db.students.findIndex((s: any) => s.rollNumber.toLowerCase() === rollNumber.toLowerCase());
  
  if (index !== -1) {
    db.students[index] = { ...db.students[index], ...req.body };
    writeDB(db);
    res.json({ success: true, student: db.students[index] });
  } else {
    res.status(404).json({ success: false, message: "Student not found" });
  }
});

app.delete("/api/students/:rollNumber", (req, res) => {
  const { rollNumber } = req.params;
  const db = readDB();
  db.students = db.students || [];
  
  const index = db.students.findIndex((s: any) => s.rollNumber.toLowerCase() === rollNumber.toLowerCase());
  if (index !== -1) {
    db.students.splice(index, 1);
    
    // Also delete any associated results for cleaner cascade
    db.results = db.results || [];
    db.results = db.results.filter((r: any) => r.rollNumber.toLowerCase() !== rollNumber.toLowerCase());
    
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: "Student not found" });
  }
});

// Results API & Search
app.get("/api/results", (req, res) => {
  const db = readDB();
  res.json(db.results || []);
});

// Search Result (Returns student detail merged with exam results)
app.get("/api/results/search/:rollNumber", (req, res) => {
  const { rollNumber } = req.params;
  const db = readDB();
  
  const student = (db.students || []).find(
    (s: any) => s.rollNumber.toLowerCase().trim() === rollNumber.toLowerCase().trim()
  );
  
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found. Please verify the roll number." });
  }
  
  const result = (db.results || []).find(
    (r: any) => r.rollNumber.toLowerCase().trim() === rollNumber.toLowerCase().trim()
  );
  
  if (!result) {
    return res.status(404).json({ 
      success: false, 
      message: "Result not compiled yet for this student.", 
      student 
    });
  }
  
  // Merge student metadata for the report card
  const fullResult = {
    rollNumber: student.rollNumber,
    studentName: student.studentName,
    fatherName: student.fatherName,
    course: student.course,
    session: student.session,
    subjects: result.subjects || [],
    remarks: result.remarks || "",
    status: student.status
  };
  
  res.json({ success: true, result: fullResult });
});

app.post("/api/results", (req, res) => {
  const db = readDB();
  const { rollNumber, subjects, remarks } = req.body;
  
  db.results = db.results || [];
  
  // Verify student exists first
  const studentExists = (db.students || []).some(
    (s: any) => s.rollNumber.toLowerCase() === rollNumber.toLowerCase()
  );
  
  if (!studentExists) {
    return res.status(400).json({ success: false, message: "Cannot add result. Student with this roll number does not exist." });
  }

  const existingIndex = db.results.findIndex(
    (r: any) => r.rollNumber.toLowerCase() === rollNumber.toLowerCase()
  );
  
  const newResultData = {
    id: existingIndex !== -1 ? db.results[existingIndex].id : `res-${Date.now()}`,
    rollNumber,
    subjects,
    remarks
  };
  
  if (existingIndex !== -1) {
    db.results[existingIndex] = newResultData;
  } else {
    db.results.push(newResultData);
  }
  
  writeDB(db);
  res.json({ success: true, result: newResultData });
});

app.delete("/api/results/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.results = db.results || [];
  const index = db.results.findIndex((r: any) => r.id === id);
  if (index !== -1) {
    db.results.splice(index, 1);
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: "Result not found" });
  }
});

// Announcements API
app.get("/api/announcements", (req, res) => {
  const db = readDB();
  res.json(db.announcements || []);
});

app.post("/api/announcements", (req, res) => {
  const db = readDB();
  const newAnn = {
    id: `ann-${Date.now()}`,
    date: new Date().toISOString().split("T")[0],
    ...req.body
  };
  db.announcements = db.announcements || [];
  db.announcements.unshift(newAnn); // Add to beginning
  writeDB(db);
  res.json({ success: true, announcement: newAnn });
});

app.delete("/api/announcements/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.announcements = db.announcements || [];
  const index = db.announcements.findIndex((a: any) => a.id === id);
  if (index !== -1) {
    db.announcements.splice(index, 1);
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: "Announcement not found" });
  }
});

// Gallery API
app.get("/api/gallery", (req, res) => {
  const db = readDB();
  res.json(db.gallery || []);
});

app.post("/api/gallery", (req, res) => {
  const db = readDB();
  const newGal = {
    id: `gal-${Date.now()}`,
    ...req.body
  };
  db.gallery = db.gallery || [];
  db.gallery.push(newGal);
  writeDB(db);
  res.json({ success: true, gallery: newGal });
});

app.delete("/api/gallery/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.gallery = db.gallery || [];
  const index = db.gallery.findIndex((g: any) => g.id === id);
  if (index !== -1) {
    db.gallery.splice(index, 1);
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: "Gallery item not found" });
  }
});

// Testimonials API
app.get("/api/testimonials", (req, res) => {
  const db = readDB();
  res.json(db.testimonials || []);
});

app.post("/api/testimonials", (req, res) => {
  const db = readDB();
  const newTestimonial = {
    id: `test-${Date.now()}`,
    ...req.body
  };
  db.testimonials = db.testimonials || [];
  db.testimonials.push(newTestimonial);
  writeDB(db);
  res.json({ success: true, testimonial: newTestimonial });
});

app.delete("/api/testimonials/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.testimonials = db.testimonials || [];
  const index = db.testimonials.findIndex((t: any) => t.id === id);
  if (index !== -1) {
    db.testimonials.splice(index, 1);
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, message: "Testimonial not found" });
  }
});

// Contact Info API
app.get("/api/contact-info", (req, res) => {
  const db = readDB();
  res.json(db.contactInfo || {});
});

app.put("/api/contact-info", (req, res) => {
  const db = readDB();
  db.contactInfo = { ...db.contactInfo, ...req.body };
  writeDB(db);
  res.json({ success: true, contactInfo: db.contactInfo });
});

// Homepage Slider API
app.get("/api/homepage-slider", (req, res) => {
  const db = readDB();
  res.json(db.homepageSlider || []);
});

app.put("/api/homepage-slider", (req, res) => {
  const db = readDB();
  db.homepageSlider = req.body;
  writeDB(db);
  res.json({ success: true, homepageSlider: db.homepageSlider });
});

// Configuration / Integrations Settings
app.get("/api/settings/config", (req, res) => {
  const db = readDB();
  const fullConfig = db.config || {};
  // Exclude password in response for safety
  const safeConfig = { ...fullConfig };
  delete safeConfig.adminPassword;
  res.json(safeConfig);
});

app.put("/api/settings/config", (req, res) => {
  const db = readDB();
  const currentConfig = db.config || {};
  const newConfig = { ...currentConfig, ...req.body };
  
  // If the password is blank in update, preserve old password
  if (!req.body.adminPassword) {
    newConfig.adminPassword = currentConfig.adminPassword || "admin123";
  }
  
  db.config = newConfig;
  writeDB(db);
  res.json({ success: true, message: "Configuration updated successfully." });
});

// ==========================================
// GOOGLE SHEETS DIRECT SYNC API
// ==========================================
function getSpreadsheetId(input: string): string {
  if (!input) return "";
  const match = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : input;
}

async function googleSheetsRequest(endpoint: string, accessToken: string, options: any = {}) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google Sheets API Error (${response.status}): ${errorText}`);
  }
  return response.json();
}

async function ensureSheetsExist(spreadsheetId: string, accessToken: string, sheetNames: string[]) {
  const meta = await googleSheetsRequest(spreadsheetId, accessToken);
  const existingSheets = (meta.sheets || []).map((s: any) => s.properties.title);
  
  const requests: any[] = [];
  for (const name of sheetNames) {
    if (!existingSheets.includes(name)) {
      requests.push({
        addSheet: {
          properties: {
            title: name
          }
        }
      });
    }
  }
  
  if (requests.length > 0) {
    await googleSheetsRequest(`${spreadsheetId}:batchUpdate`, accessToken, {
      method: "POST",
      body: JSON.stringify({ requests })
    });
  }
}

async function pushToSheets(spreadsheetId: string, accessToken: string, db: any) {
  const sheetNames = ["Courses", "Students", "Results", "Announcements", "Gallery", "Testimonials"];
  await ensureSheetsExist(spreadsheetId, accessToken, sheetNames);
  
  const data: any[] = [];
  
  // 1. Courses
  const coursesHeader = ["ID", "Course Name", "Duration", "Fee (PKR)", "Admission Fee (PKR)", "Description", "Image URL"];
  const coursesRows = (db.courses || []).map((c: any) => [
    c.id || "",
    c.courseName || "",
    c.duration || "",
    c.fee || 0,
    c.admissionFee || 0,
    c.description || "",
    c.imageUrl || ""
  ]);
  data.push({
    range: "Courses!A1",
    values: [coursesHeader, ...coursesRows]
  });

  // 2. Students
  const studentsHeader = ["Roll Number", "Student Name", "Father Name", "CNIC", "Course", "Session", "Phone", "Email", "Status"];
  const studentsRows = (db.students || []).map((s: any) => [
    s.rollNumber || "",
    s.studentName || "",
    s.fatherName || "",
    s.cnic || "",
    s.course || "",
    s.session || "",
    s.phone || "",
    s.email || "",
    s.status || "Active"
  ]);
  data.push({
    range: "Students!A1",
    values: [studentsHeader, ...studentsRows]
  });

  // 3. Results
  const resultsHeader = ["ID", "Roll Number", "Subjects (JSON String)", "Remarks"];
  const resultsRows = (db.results || []).map((r: any) => [
    r.id || "",
    r.rollNumber || "",
    JSON.stringify(r.subjects || []),
    r.remarks || ""
  ]);
  data.push({
    range: "Results!A1",
    values: [resultsHeader, ...resultsRows]
  });

  // 4. Announcements
  const announcementsHeader = ["ID", "Title", "Description", "Date"];
  const announcementsRows = (db.announcements || []).map((a: any) => [
    a.id || "",
    a.title || "",
    a.description || "",
    a.date || ""
  ]);
  data.push({
    range: "Announcements!A1",
    values: [announcementsHeader, ...announcementsRows]
  });

  // 5. Gallery
  const galleryHeader = ["ID", "Title", "Image URL"];
  const galleryRows = (db.gallery || []).map((g: any) => [
    g.id || "",
    g.title || "",
    g.imageUrl || ""
  ]);
  data.push({
    range: "Gallery!A1",
    values: [galleryHeader, ...galleryRows]
  });

  // 6. Testimonials
  const testimonialsHeader = ["ID", "Name", "Course", "Review Text", "Rating (1-5)"];
  const testimonialsRows = (db.testimonials || []).map((t: any) => [
    t.id || "",
    t.name || "",
    t.course || "",
    t.text || "",
    t.rating || 5
  ]);
  data.push({
    range: "Testimonials!A1",
    values: [testimonialsHeader, ...testimonialsRows]
  });

  // Clear sheet content to prevent old rows spilling over
  const clearRequests = sheetNames.map(name => `${name}!A1:Z1000`);
  await googleSheetsRequest(`${spreadsheetId}/values:batchClear`, accessToken, {
    method: "POST",
    body: JSON.stringify({ ranges: clearRequests })
  });

  // Write new bulk data
  await googleSheetsRequest(`${spreadsheetId}/values:batchUpdate`, accessToken, {
    method: "POST",
    body: JSON.stringify({
      valueInputOption: "USER_ENTERED",
      data
    })
  });
}

async function pullFromSheets(spreadsheetId: string, accessToken: string) {
  const sheetNames = ["Courses", "Students", "Results", "Announcements", "Gallery", "Testimonials"];
  
  const meta = await googleSheetsRequest(spreadsheetId, accessToken);
  const existingSheets = (meta.sheets || []).map((s: any) => s.properties.title);
  
  const ranges = sheetNames.filter(name => existingSheets.includes(name)).map(name => `${name}!A1:Z1000`);
  if (ranges.length === 0) {
    throw new Error("No database sheets found. Please use the initialization/Push option to seed sheets first.");
  }
  
  const urlParam = ranges.map(r => `ranges=${encodeURIComponent(r)}`).join("&");
  const batchData = await googleSheetsRequest(`${spreadsheetId}/values:batchGet?${urlParam}`, accessToken);
  
  const valueRanges = batchData.valueRanges || [];
  const sheetsMap: Record<string, any[][]> = {};
  for (const vr of valueRanges) {
    const rangeName = vr.range;
    const sheetName = sheetNames.find(name => rangeName.startsWith(name) || rangeName.startsWith(`'${name}'`));
    if (sheetName) {
      sheetsMap[sheetName] = vr.values || [];
    }
  }
  
  const resultData: any = {};

  // 1. Parse Courses
  if (sheetsMap["Courses"] && sheetsMap["Courses"].length > 1) {
    const rows = sheetsMap["Courses"];
    resultData.courses = rows.slice(1).map((row, idx) => ({
      id: row[0] || `course-${idx + 1}`,
      courseName: row[1] || "",
      duration: row[2] || "",
      fee: Number(row[3]) || 0,
      admissionFee: Number(row[4]) || 0,
      description: row[5] || "",
      imageUrl: row[6] || ""
    })).filter((c: any) => c.courseName);
  }

  // 2. Parse Students
  if (sheetsMap["Students"] && sheetsMap["Students"].length > 1) {
    const rows = sheetsMap["Students"];
    resultData.students = rows.slice(1).map((row) => ({
      rollNumber: row[0] || "",
      studentName: row[1] || "",
      fatherName: row[2] || "",
      cnic: row[3] || "",
      course: row[4] || "",
      session: row[5] || "",
      phone: row[6] || "",
      email: row[7] || "",
      status: row[8] || "Active"
    })).filter((s: any) => s.rollNumber);
  }

  // 3. Parse Results
  if (sheetsMap["Results"] && sheetsMap["Results"].length > 1) {
    const rows = sheetsMap["Results"];
    resultData.results = rows.slice(1).map((row, idx) => {
      let subjects = [];
      try {
        subjects = JSON.parse(row[2] || "[]");
      } catch (e) {
        console.error("Error parsing subjects JSON string:", row[2], e);
      }
      return {
        id: row[0] || `res-${idx + 1}`,
        rollNumber: row[1] || "",
        subjects,
        remarks: row[3] || ""
      };
    }).filter((r: any) => r.rollNumber);
  }

  // 4. Parse Announcements
  if (sheetsMap["Announcements"] && sheetsMap["Announcements"].length > 1) {
    const rows = sheetsMap["Announcements"];
    resultData.announcements = rows.slice(1).map((row, idx) => ({
      id: row[0] || `ann-${idx + 1}`,
      title: row[1] || "",
      description: row[2] || "",
      date: row[3] || new Date().toISOString().split("T")[0]
    })).filter((a: any) => a.title);
  }

  // 5. Parse Gallery
  if (sheetsMap["Gallery"] && sheetsMap["Gallery"].length > 1) {
    const rows = sheetsMap["Gallery"];
    resultData.gallery = rows.slice(1).map((row, idx) => ({
      id: row[0] || `gal-${idx + 1}`,
      title: row[1] || "",
      imageUrl: row[2] || ""
    })).filter((g: any) => g.imageUrl);
  }

  // 6. Parse Testimonials
  if (sheetsMap["Testimonials"] && sheetsMap["Testimonials"].length > 1) {
    const rows = sheetsMap["Testimonials"];
    resultData.testimonials = rows.slice(1).map((row, idx) => ({
      id: row[0] || `test-${idx + 1}`,
      name: row[1] || "",
      course: row[2] || "",
      text: row[3] || "",
      rating: Number(row[4]) || 5
    })).filter((t: any) => t.name);
  }

  return resultData;
}

app.post("/api/sheets/sync", async (req, res) => {
  const { spreadsheetUrl, action } = req.body;
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Missing or invalid Google OAuth Access Token." });
  }
  
  const accessToken = authHeader.split(" ")[1];
  const spreadsheetId = getSpreadsheetId(spreadsheetUrl);
  
  if (!spreadsheetId) {
    return res.status(400).json({ success: false, message: "Invalid or empty Google Spreadsheet URL / ID." });
  }

  try {
    const db = readDB();

    if (action === "check") {
      const meta = await googleSheetsRequest(spreadsheetId, accessToken);
      const existingSheets = (meta.sheets || []).map((s: any) => s.properties.title);
      const title = meta.properties?.title || "Connected Spreadsheet";
      return res.json({
        success: true,
        title,
        existingSheets,
        allFound: ["Courses", "Students", "Results", "Announcements", "Gallery", "Testimonials"].every(name => existingSheets.includes(name))
      });
    }

    if (action === "push") {
      await pushToSheets(spreadsheetId, accessToken, db);
      return res.json({ success: true, message: "Successfully exported and backed up database to Google Sheets!" });
    }

    if (action === "pull") {
      const syncedData = await pullFromSheets(spreadsheetId, accessToken);
      
      // Update local database with synced sheets, preserving any missing keys
      const updatedDB = {
        ...db,
        ...syncedData
      };
      
      writeDB(updatedDB);
      return res.json({ success: true, message: "Successfully synchronized and updated local database from Google Sheets!" });
    }

    return res.status(400).json({ success: false, message: "Unknown action parameter." });
  } catch (err: any) {
    console.error("Sheets Sync Error:", err);
    return res.status(500).json({ success: false, message: err.message || "Failed to communicate with Google Sheets API." });
  }
});

// Database Backup
app.post("/api/settings/backup", (req, res) => {
  try {
    const db = readDB();
    const backupFileName = `backup-${Date.now()}.json`;
    const backupDir = path.join(process.cwd(), "src", "db", "backups");
    
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    
    const backupPath = path.join(backupDir, backupFileName);
    fs.writeFileSync(backupPath, JSON.stringify(db, null, 2), "utf-8");
    
    const size = fs.statSync(backupPath).size;
    
    res.json({
      success: true,
      backupDate: new Date().toISOString(),
      dataSize: size,
      fileName: backupFileName
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: `Backup failed: ${err.message}` });
  }
});

// File upload API (Base64 file receiver - handles student photos, PDFs, gallery images seamlessly)
app.post("/api/upload", async (req, res) => {
  const { fileData, fileName, fileType } = req.body;
  if (!fileData) {
    return res.status(400).json({ success: false, message: "No file data provided." });
  }
  
  try {
    // Check if Cloudinary is configured
    const db = readDB();
    const config = db.config || {};
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || config.cloudinaryCloudName;
    const apiKey = process.env.CLOUDINARY_API_KEY || config.cloudinaryApiKey;
    const apiSecret = process.env.CLOUDINARY_API_SECRET || config.cloudinaryApiSecret;

    if (cloudName && apiKey && apiSecret) {
      try {
        cloudinary.config({
          cloud_name: cloudName,
          api_key: apiKey,
          api_secret: apiSecret,
          secure: true
        });

        // Upload directly to Cloudinary
        const uploadResult = await cloudinary.uploader.upload(fileData, {
          folder: "uloom-academy",
          resource_type: "auto"
        });

        return res.json({
          success: true,
          url: uploadResult.secure_url,
          message: "Uploaded to Cloudinary successfully!"
        });
      } catch (cloudinaryErr: any) {
        console.error("Cloudinary upload failed, falling back to local storage:", cloudinaryErr);
      }
    }

    // Local fallback if Cloudinary is not configured or fails
    const base64Content = fileData.replace(/^data:.*;base64,/, "");
    const buffer = Buffer.from(base64Content, "base64");
    
    const safeName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.\-_]/g, "")}`;
    const targetPath = path.join(UPLOADS_DIR, safeName);
    
    fs.writeFileSync(targetPath, buffer);
    const relativeUrl = `/uploads/${safeName}`;
    
    res.json({
      success: true,
      url: relativeUrl,
      message: "Uploaded successfully (local storage)."
    });
  } catch (err: any) {
    console.error("Upload error:", err);
    res.status(500).json({ success: false, message: `Upload failed: ${err.message}` });
  }
});

// Serve uploads as static resources
app.use("/uploads", express.static(UPLOADS_DIR));

// ==========================================
// VITE OR STATIC FILE MIDDLEWARE
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
