import React, { useState, useEffect } from "react";
import {
  Lock, KeyRound, ShieldAlert, Users, BookOpen, FileText, Bell, Image, Database,
  Plus, Edit, Trash2, Search, Upload, RefreshCw, CheckCircle2, AlertCircle, Save, Settings, Copy, Eye, EyeOff
} from "lucide-react";
import { Course, Student, Result, Announcement, GalleryItem, Testimonial } from "../types";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase SDK for direct Google Sheets sync
let auth: any = null;
let provider: any = null;
try {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  provider = new GoogleAuthProvider();
  provider.addScope("https://www.googleapis.com/auth/spreadsheets");
  provider.addScope("https://www.googleapis.com/auth/drive.readonly");
} catch (e) {
  console.error("Failed to initialize Firebase applet auth provider:", e);
}

interface AdminPanelProps {
  courses: Course[];
  students: Student[];
  results: Result[];
  announcements: Announcement[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  contactInfo: any;
  homepageSlider: any[];
  onRefreshData: () => Promise<void>;
  showToast: (msg: string, type: "success" | "error") => void;
}

export default function AdminPanel({
  courses,
  students,
  results,
  announcements,
  gallery,
  testimonials,
  contactInfo,
  homepageSlider,
  onRefreshData,
  showToast,
}: AdminPanelProps) {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Active Section
  const [activeTab, setActiveTab] = useState<"stats" | "students" | "results" | "courses" | "notices" | "media" | "config">("stats");

  // CRUD operation states
  const [searchStudent, setSearchStudent] = useState("");
  const [searchResult, setSearchResult] = useState("");
  const [searchCourse, setSearchCourse] = useState("");

  // Sub-forms toggle
  const [studentFormOpen, setStudentFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentFormData, setStudentFormData] = useState<Partial<Student>>({
    rollNumber: "", studentName: "", fatherName: "", cnic: "", course: "", session: "2026", phone: "", email: "", status: "Active"
  });

  const [resultFormOpen, setResultFormOpen] = useState(false);
  const [editingResult, setEditingResult] = useState<Result | null>(null);
  const [resultRollNumber, setResultRollNumber] = useState("");
  const [resultSubjects, setResultSubjects] = useState<{ subject: string; marks: number; totalMarks: number; grade: string }[]>([]);
  const [resultRemarks, setResultRemarks] = useState("");

  const [courseFormOpen, setCourseFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseFormData, setCourseFormData] = useState<Partial<Course>>({
    courseName: "", duration: "", fee: 0, admissionFee: 0, description: "", imageUrl: ""
  });

  const [annFormOpen, setAnnFormOpen] = useState(false);
  const [annFormData, setAnnFormData] = useState({ title: "", description: "" });

  const [galFormOpen, setGalFormOpen] = useState(false);
  const [galFormData, setGalFormData] = useState({ title: "", imageUrl: "" });

  // Config parameters
  const [configData, setConfigData] = useState({
    adminUsername: "admin",
    adminPassword: "",
    cloudinaryCloudName: "",
    cloudinaryApiKey: "",
    cloudinaryApiSecret: "",
    cloudinaryPreset: "",
    googleAppsScriptUrl: ""
  });

  const [contactFormData, setContactFormData] = useState({ ...contactInfo });

  // Google Sheets Direct Connect States
  const [googleUser, setGoogleUser] = useState<any | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [spreadsheetUrl, setSpreadsheetUrl] = useState("https://docs.google.com/spreadsheets/d/15Zy0Kj9pw66Yag09JBXXSTaAHLZgTknnyaH4bpoQ8cI/edit?gid=0#gid=0");
  const [checkingSheet, setCheckingSheet] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ checked: boolean; title: string; existingSheets: string[]; allFound: boolean } | null>(null);
  const [syncLoading, setSyncLoading] = useState<string | null>(null); // "pull" or "push"

  useEffect(() => {
    if (auth) {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          setGoogleUser(user);
        } else {
          setGoogleUser(null);
          setGoogleToken(null);
        }
      });
      return () => unsubscribe();
    }
  }, []);

  const handleGoogleSignIn = async () => {
    if (!auth || !provider) {
      showToast("Google Auth provider could not be initialized.", "error");
      return;
    }
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;
      if (token) {
        setGoogleUser(result.user);
        setGoogleToken(token);
        showToast(`Connected to Google: ${result.user.displayName}`, "success");
        checkSpreadsheetConnection(token);
      } else {
        showToast("Failed to retrieve Google API Access Token.", "error");
      }
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      showToast(error.message || "Google Authentication failed.", "error");
    }
  };

  const checkSpreadsheetConnection = async (token: string) => {
    if (!spreadsheetUrl) {
      showToast("Please enter a valid Google Spreadsheet URL.", "error");
      return;
    }
    setCheckingSheet(true);
    try {
      const response = await fetch("/api/sheets/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          spreadsheetUrl,
          action: "check"
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setSyncStatus({
          checked: true,
          title: data.title,
          existingSheets: data.existingSheets,
          allFound: data.allFound
        });
        showToast("Spreadsheet connected & verified successfully!", "success");
      } else {
        showToast(data.message || "Failed to connect to spreadsheet. Verify shared link settings.", "error");
      }
    } catch (err: any) {
      console.error("Spreadsheet Check Error:", err);
      showToast(err.message || "Failed to communicate with Sheets API.", "error");
    } finally {
      setCheckingSheet(false);
    }
  };

  const handleSheetSync = async (action: "pull" | "push") => {
    const token = googleToken;
    if (!token) {
      showToast("Please sign in with Google first.", "error");
      return;
    }
    
    const confirmMsg = action === "pull" 
      ? "Pulling data will OVERWRITE your local website database with the data from Google Sheets. Are you sure you want to proceed?"
      : "Pushing data will OVERWRITE the spreadsheets with your current local website database. Are you sure you want to proceed?";
    
    if (!window.confirm(confirmMsg)) {
      return;
    }

    setSyncLoading(action);
    try {
      const response = await fetch("/api/sheets/sync", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          spreadsheetUrl,
          action
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        showToast(data.message, "success");
        if (action === "pull") {
          await onRefreshData();
        } else {
          checkSpreadsheetConnection(token);
        }
      } else {
        showToast(data.message || `Failed to perform synchronization: ${action}`, "error");
      }
    } catch (err: any) {
      console.error(`Sync Error for ${action}:`, err);
      showToast(err.message || `Failed to sync database.`, "error");
    } finally {
      setSyncLoading(null);
    }
  };

  // Load configs on component mount
  useEffect(() => {
    // Check local storage for persistent session
    const savedToken = localStorage.getItem("uloom_admin_token");
    if (savedToken) {
      setIsAuthenticated(true);
    }
    fetchConfig();
    setContactFormData({ ...contactInfo });
  }, [isAuthenticated, contactInfo]);

  const fetchConfig = async () => {
    try {
      const res = await fetch("/api/settings/config");
      if (res.ok) {
        const data = await res.json();
        setConfigData({
          adminUsername: data.adminUsername || "admin",
          adminPassword: "",
          cloudinaryCloudName: data.cloudinaryCloudName || "",
          cloudinaryApiKey: data.cloudinaryApiKey || "",
          cloudinaryApiSecret: data.cloudinaryApiSecret || "",
          cloudinaryPreset: data.cloudinaryPreset || "",
          googleAppsScriptUrl: data.googleAppsScriptUrl || ""
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        localStorage.setItem("uloom_admin_token", data.token);
        setIsAuthenticated(true);
        showToast("Login successful. Welcome back!", "success");
      } else {
        setAuthError(data.message || "Invalid administrative credentials.");
      }
    } catch (err) {
      setAuthError("Failed to connect to full-stack login API.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("uloom_admin_token");
    setIsAuthenticated(false);
    showToast("Logged out successfully.", "success");
  };

  // Base64 file uploader handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, onComplete: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileData: base64Data,
            fileName: file.name,
            fileType: file.type
          })
        });
        const data = await response.json();
        if (response.ok && data.success) {
          onComplete(data.url);
          showToast(`Uploaded file: ${file.name} successfully.`, "success");
        } else {
          showToast(data.message || "Failed to upload file.", "error");
        }
      } catch (err) {
        showToast("Network failure uploading media asset.", "error");
      }
    };
    reader.readAsDataURL(file);
  };

  // ------------------------------------------
  // STUDENTS CRUD
  // ------------------------------------------
  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!editingStudent;
    const url = isEdit ? `/api/students/${editingStudent.rollNumber}` : "/api/students";
    const method = isEdit ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studentFormData)
      });
      const data = await response.json();

      if (response.ok && data.success) {
        showToast(`Student record ${isEdit ? "updated" : "added"} successfully.`, "success");
        setStudentFormOpen(false);
        setEditingStudent(null);
        await onRefreshData();
      } else {
        showToast(data.message || "Operation failed.", "error");
      }
    } catch (err) {
      showToast("Network failure communicating with API.", "error");
    }
  };

  const deleteStudent = async (rollNo: string) => {
    if (!window.confirm(`Are you absolutely sure you want to delete student Roll No: ${rollNo}? This will cascade and delete associated results.`)) return;

    try {
      const response = await fetch(`/api/students/${rollNo}`, { method: "DELETE" });
      if (response.ok) {
        showToast("Student deleted successfully.", "success");
        await onRefreshData();
      } else {
        showToast("Failed to delete student.", "error");
      }
    } catch (err) {
      showToast("Network failure communicating with API.", "error");
    }
  };

  const startEditStudent = (student: Student) => {
    setEditingStudent(student);
    setStudentFormData({ ...student });
    setStudentFormOpen(true);
  };

  // ------------------------------------------
  // RESULTS CRUD
  // ------------------------------------------
  const handleAddSubjectField = () => {
    setResultSubjects([...resultSubjects, { subject: "", marks: 0, totalMarks: 100, grade: "" }]);
  };

  const handleRemoveSubjectField = (idx: number) => {
    const list = [...resultSubjects];
    list.splice(idx, 1);
    setResultSubjects(list);
  };

  const handleSubjectChange = (idx: number, field: string, val: any) => {
    const list = [...resultSubjects];
    const item = { ...list[idx], [field]: val };
    
    // Auto calculate grade for subject
    if (field === "marks" || field === "totalMarks") {
      const obtained = field === "marks" ? Number(val) : item.marks;
      const total = field === "totalMarks" ? Number(val) : item.totalMarks;
      const pct = total > 0 ? (obtained / total) * 100 : 0;
      
      if (pct >= 90) item.grade = "A+";
      else if (pct >= 80) item.grade = "A";
      else if (pct >= 70) item.grade = "B";
      else if (pct >= 60) item.grade = "C";
      else if (pct >= 50) item.grade = "D";
      else item.grade = "Fail";
    }
    
    list[idx] = item;
    setResultSubjects(list);
  };

  const handleResultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultRollNumber.trim()) {
      showToast("Please enter a valid Roll Number.", "error");
      return;
    }
    if (resultSubjects.length === 0) {
      showToast("Please add at least one subject subject result.", "error");
      return;
    }

    try {
      const response = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rollNumber: resultRollNumber.toUpperCase().trim(),
          subjects: resultSubjects,
          remarks: resultRemarks
        })
      });
      const data = await response.json();

      if (response.ok && data.success) {
        showToast("Transcript saved successfully.", "success");
        setResultFormOpen(false);
        setEditingResult(null);
        setResultRollNumber("");
        setResultSubjects([]);
        setResultRemarks("");
        await onRefreshData();
      } else {
        showToast(data.message || "Failed to save transcript.", "error");
      }
    } catch (err) {
      showToast("Network error submitting result.", "error");
    }
  };

  const startEditResult = (res: Result) => {
    setEditingResult(res);
    setResultRollNumber(res.rollNumber);
    setResultSubjects(res.subjects);
    setResultRemarks(res.remarks);
    setResultFormOpen(true);
  };

  const deleteResult = async (id: string) => {
    if (!window.confirm("Delete this compiled transcript record?")) return;
    try {
      const res = await fetch(`/api/results/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Transcript deleted.", "success");
        await onRefreshData();
      }
    } catch (e) {
      showToast("Network error deleting transcript.", "error");
    }
  };

  // ------------------------------------------
  // COURSES CRUD
  // ------------------------------------------
  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!editingCourse;
    const url = isEdit ? `/api/courses/${editingCourse.id}` : "/api/courses";
    const method = isEdit ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(courseFormData)
      });
      const data = await response.json();

      if (response.ok && data.success) {
        showToast(`Course details ${isEdit ? "updated" : "added"} successfully.`, "success");
        setCourseFormOpen(false);
        setEditingCourse(null);
        await onRefreshData();
      } else {
        showToast(data.message || "Course saving failed.", "error");
      }
    } catch (err) {
      showToast("Network failure communicating with API.", "error");
    }
  };

  const deleteCourse = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this course from catalog?")) return;
    try {
      const res = await fetch(`/api/courses/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Course removed.", "success");
        await onRefreshData();
      }
    } catch (e) {
      showToast("Network error removing course.", "error");
    }
  };

  const startEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseFormData({ ...course });
    setCourseFormOpen(true);
  };

  // ------------------------------------------
  // NOTICES / ANNOUNCEMENTS CRUD
  // ------------------------------------------
  const handleAnnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(annFormData)
      });
      if (res.ok) {
        showToast("Notice pushed successfully.", "success");
        setAnnFormData({ title: "", description: "" });
        setAnnFormOpen(false);
        await onRefreshData();
      }
    } catch (e) {
      showToast("Failed to push announcement.", "error");
    }
  };

  const deleteAnnouncement = async (id: string) => {
    try {
      const res = await fetch(`/api/announcements/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Notice removed.", "success");
        await onRefreshData();
      }
    } catch (e) {
      showToast("Failed to delete.", "error");
    }
  };

  // ------------------------------------------
  // GALLERY CRUD
  // ------------------------------------------
  const handleGalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(galFormData)
      });
      if (res.ok) {
        showToast("Gallery image logged.", "success");
        setGalFormData({ title: "", imageUrl: "" });
        setGalFormOpen(false);
        await onRefreshData();
      }
    } catch (e) {
      showToast("Failed to log gallery image.", "error");
    }
  };

  const deleteGallery = async (id: string) => {
    try {
      const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Gallery asset deleted.", "success");
        await onRefreshData();
      }
    } catch (e) {
      showToast("Failed to delete.", "error");
    }
  };

  // ------------------------------------------
  // SYSTEM CONFIG & DB BACKUP
  // ------------------------------------------
  const handleConfigSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(configData)
      });
      if (res.ok) {
        showToast("Administrative system configuration synchronized.", "success");
        fetchConfig();
      } else {
        showToast("Failed to update config.", "error");
      }
    } catch (e) {
      showToast("Network error syncing configurations.", "error");
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/contact-info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactFormData)
      });
      if (res.ok) {
        showToast("Public contact information synchronized successfully.", "success");
        await onRefreshData();
      }
    } catch (e) {
      showToast("Network error syncing contact details.", "error");
    }
  };

  const triggerBackup = async () => {
    try {
      const res = await fetch("/api/settings/backup", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        const sizeKB = (data.dataSize / 1024).toFixed(1);
        showToast(`Database Backup Successful! File: ${data.fileName} (${sizeKB} KB)`, "success");
      } else {
        showToast("Database backup trigger failed.", "error");
      }
    } catch (e) {
      showToast("Network error compiling backup archive.", "error");
    }
  };

  // Google Apps Script source code generator text
  const appsScriptCode = `/**
 * Google Apps Script Backend for Online Uloom Islamyia Academy
 * Sheet names required: Students, Results, Courses, FeeStructure, Announcements, Gallery
 */

function doGet(e) {
  var action = e.parameter.action;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (action === "getCourses") {
    var sheet = ss.getSheetByName("Courses");
    var values = sheet.getDataRange().getValues();
    var data = [];
    for (var i = 1; i < values.length; i++) {
      data.push({
        courseName: values[i][0],
        duration: values[i][1],
        fee: Number(values[i][2]),
        description: values[i][3],
        imageUrl: values[i][4]
      });
    }
    return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
  }
  
  if (action === "getResults") {
    var rollNo = e.parameter.rollNumber;
    var resultSheet = ss.getSheetByName("Results");
    var values = resultSheet.getDataRange().getValues();
    var matchedResult = null;
    
    for (var i = 1; i < values.length; i++) {
      if (values[i][0].toString().toLowerCase() === rollNo.toLowerCase()) {
        matchedResult = {
          rollNumber: values[i][0],
          subject: values[i][1],
          marks: Number(values[i][2]),
          totalMarks: Number(values[i][3]),
          grade: values[i][4],
          remarks: values[i][5]
        };
        break;
      }
    }
    return ContentService.createTextOutput(JSON.stringify(matchedResult)).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  var params = JSON.parse(e.postData.contents);
  var action = params.action;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (action === "addStudent") {
    var sheet = ss.getSheetByName("Students");
    sheet.appendRow([
      params.rollNumber,
      params.studentName,
      params.fatherName,
      params.cnic,
      params.course,
      params.session,
      params.phone,
      params.email,
      "Active"
    ]);
    return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
  }
}`;

  // ------------------------------------------
  // CONDITIONAL RENDER FOR ADMINISTRATIVE LOGIN
  // ------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 animate-fade-in">
        <div className="bg-white dark:bg-emerald-950 rounded-3xl border border-emerald-100 dark:border-emerald-900 shadow-xl overflow-hidden">
          <div className="bg-emerald-850 p-6 text-center border-b border-[#d4af37]">
            <div className="w-12 h-12 rounded-full bg-emerald-900 text-gold-400 border border-[#d4af37] flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6 text-[#d4af37]" />
            </div>
            <h3 className="font-extrabold text-white text-lg font-sans">Administrative Console</h3>
            <p className="text-xs text-emerald-300 font-mono mt-1">SECURED AREA INTERNET GATEWAY</p>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {authError && (
              <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Username</label>
              <input
                type="text"
                required
                id="admin-username"
                placeholder="e.g., admin"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-emerald-100 dark:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-emerald-50/10 dark:bg-emerald-950 text-emerald-900 dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  id="admin-password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-emerald-100 dark:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-emerald-50/10 dark:bg-emerald-950 text-emerald-900 dark:text-white text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-emerald-700"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="admin-login-btn"
              className="w-full py-3 px-4 rounded-lg bg-emerald-750 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center space-x-2 border border-emerald-600"
            >
              <KeyRound className="w-4.5 h-4.5 text-amber-300" />
              <span>Authenticate Access</span>
            </button>
            <div className="text-center text-[10px] text-gray-400 font-mono mt-4">
              <span>Default Credentials: admin / admin123</span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ------------------------------------------
  // RENDER MAIN AUTHENTICATED ADMIN PANEL
  // ------------------------------------------
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in space-y-8 pb-16">
      
      {/* Console Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-emerald-950 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-900 shadow-sm">
        <div>
          <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
            MANAGEMENT HUB CONTROL PANEL
          </span>
          <h2 className="text-2xl font-black text-emerald-900 dark:text-white mt-0.5">
            Academy Admin Dashboard
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={triggerBackup}
            className="px-4 py-2 text-xs font-bold rounded-lg border border-[#d4af37] text-amber-600 hover:bg-[#d4af37]/10 flex items-center gap-1.5"
          >
            <Database className="w-4 h-4" />
            <span>Backup Database</span>
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-red-500 hover:bg-red-600 text-white flex items-center gap-1.5"
          >
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Grid: Navigation Sidebar & Detail Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar Drawer */}
        <div className="lg:col-span-1 space-y-1 bg-white dark:bg-emerald-950/60 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/80 h-fit">
          {[
            { id: "stats", label: "Stats & Overview", icon: Settings },
            { id: "students", label: "Manage Students", icon: Users },
            { id: "results", label: "Manage Results", icon: FileText },
            { id: "courses", label: "Manage Courses", icon: BookOpen },
            { id: "notices", label: "Announcements", icon: Bell },
            { id: "media", label: "Gallery & Sliders", icon: Image },
            { id: "config", label: "System Sync Config", icon: Database },
          ].map((tab) => {
            const Icon = tab.icon;
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold flex items-center space-x-3 transition-all ${
                  isTabActive
                    ? "bg-emerald-700 text-white dark:bg-[#d4af37] dark:text-emerald-950"
                    : "text-emerald-800 hover:bg-emerald-50 dark:text-emerald-200 dark:hover:bg-emerald-900/40"
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Detail Canvas Panel */}
        <div className="lg:col-span-3 bg-white dark:bg-emerald-950/40 rounded-2xl border border-emerald-100 dark:border-emerald-900 p-6 min-h-[480px]">
          
          {/* ==================================== */}
          {/* 1. STATS TAB */}
          {/* ==================================== */}
          {activeTab === "stats" && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-emerald-900 dark:text-white border-b pb-2 mb-4">
                Dashboard Metrics & Quick Insights
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/10 text-center">
                  <span className="block text-2xl font-black text-emerald-700">{students.length}</span>
                  <span className="text-xs font-mono text-gray-400">Total Enrolled Students</span>
                </div>
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/10 text-center">
                  <span className="block text-2xl font-black text-emerald-700">{courses.length}</span>
                  <span className="text-xs font-mono text-gray-400">Published Courses</span>
                </div>
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/10 text-center">
                  <span className="block text-2xl font-black text-emerald-700">{results.length}</span>
                  <span className="text-xs font-mono text-gray-400">Compiled Results</span>
                </div>
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/10 text-center">
                  <span className="block text-2xl font-black text-emerald-700">{announcements.length}</span>
                  <span className="text-xs font-mono text-gray-400">Live Notice Bulletins</span>
                </div>
                <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/10 text-center col-span-2 md:col-span-1">
                  <span className="block text-2xl font-black text-emerald-700">{gallery.length}</span>
                  <span className="text-xs font-mono text-gray-400">Gallery Media Items</span>
                </div>
              </div>

              {/* Tips */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-[#d4af37]/30 text-xs text-amber-800 dark:text-amber-400 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-bold">Sync Gateway Ready</p>
                  <p className="leading-relaxed text-gray-500 dark:text-emerald-300">
                    Your database has been backed up locally inside the docker runtime. To deploy and synchronize student records with real **Google Sheets**, configure your custom Web App trigger URL inside the **System Sync Config** tab.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ==================================== */}
          {/* 2. STUDENTS TAB */}
          {/* ==================================== */}
          {activeTab === "students" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-lg font-bold text-emerald-900 dark:text-white">Student Registration Database</h3>
                <button
                  onClick={() => {
                    setEditingStudent(null);
                    setStudentFormData({
                      rollNumber: `AOU-2026-00${students.length + 1}`,
                      studentName: "", fatherName: "", cnic: "", course: courses[0]?.courseName || "", session: "2026", phone: "", email: "", status: "Active"
                    });
                    setStudentFormOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Register Student</span>
                </button>
              </div>

              {/* Student Query Input */}
              <div className="relative shadow-sm max-w-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><Search className="w-4 h-4" /></div>
                <input
                  type="text"
                  placeholder="Filter name or Roll number..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border rounded-xl bg-white text-xs text-emerald-950 focus:outline-none"
                />
              </div>

              {/* Form Modal mock */}
              {studentFormOpen && (
                <div className="p-5 rounded-2xl border bg-emerald-50/20 dark:bg-emerald-950/30 border-emerald-100 animate-slide-in">
                  <h4 className="font-bold text-sm text-emerald-900 dark:text-white mb-4">{editingStudent ? "Edit Student Details" : "Register New Scholar Profile"}</h4>
                  
                  <form onSubmit={handleStudentSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">ROLL NUMBER (UNIQUE)</label>
                      <input
                        type="text" required
                        disabled={!!editingStudent}
                        value={studentFormData.rollNumber}
                        onChange={(e) => setStudentFormData({ ...studentFormData, rollNumber: e.target.value.toUpperCase() })}
                        className="w-full p-2 border rounded text-xs uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">STUDENT FULL NAME</label>
                      <input
                        type="text" required
                        value={studentFormData.studentName}
                        onChange={(e) => setStudentFormData({ ...studentFormData, studentName: e.target.value })}
                        className="w-full p-2 border rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">FATHER FULL NAME</label>
                      <input
                        type="text" required
                        value={studentFormData.fatherName}
                        onChange={(e) => setStudentFormData({ ...studentFormData, fatherName: e.target.value })}
                        className="w-full p-2 border rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">CNIC / BAY FORM NUMBER</label>
                      <input
                        type="text" required
                        value={studentFormData.cnic}
                        onChange={(e) => setStudentFormData({ ...studentFormData, cnic: e.target.value })}
                        className="w-full p-2 border rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">ASSIGNED COURSE</label>
                      <select
                        value={studentFormData.course}
                        onChange={(e) => setStudentFormData({ ...studentFormData, course: e.target.value })}
                        className="w-full p-2 border rounded text-xs"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.courseName}>{c.courseName}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">ACADEMIC SESSION</label>
                      <input
                        type="text" required
                        value={studentFormData.session}
                        onChange={(e) => setStudentFormData({ ...studentFormData, session: e.target.value })}
                        className="w-full p-2 border rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">CONTACT EMAIL</label>
                      <input
                        type="email" required
                        value={studentFormData.email}
                        onChange={(e) => setStudentFormData({ ...studentFormData, email: e.target.value })}
                        className="w-full p-2 border rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">PHONE / WHATSAPP NUMBER</label>
                      <input
                        type="text" required
                        value={studentFormData.phone}
                        onChange={(e) => setStudentFormData({ ...studentFormData, phone: e.target.value })}
                        className="w-full p-2 border rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono">STUDENT STATUS</label>
                      <select
                        value={studentFormData.status}
                        onChange={(e) => setStudentFormData({ ...studentFormData, status: e.target.value as any })}
                        className="w-full p-2 border rounded text-xs"
                      >
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>

                    <div className="md:col-span-2 pt-2 flex justify-end gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setStudentFormOpen(false)}
                        className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-700 text-white rounded hover:bg-emerald-600 font-bold"
                      >
                        Save Student Record
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Table List of Students */}
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-emerald-50/50">
                    <tr className="border-b">
                      <th className="p-3">Roll No</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Course</th>
                      <th className="p-3">WhatsApp No</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50/40">
                    {students
                      .filter((s) => s.studentName.toLowerCase().includes(searchStudent.toLowerCase()) || s.rollNumber.toLowerCase().includes(searchStudent.toLowerCase()))
                      .map((student) => (
                        <tr key={student.rollNumber}>
                          <td className="p-3 font-mono font-bold">{student.rollNumber}</td>
                          <td className="p-3">{student.studentName}</td>
                          <td className="p-3 font-semibold">{student.course}</td>
                          <td className="p-3 font-mono">{student.phone}</td>
                          <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">{student.status}</span></td>
                          <td className="p-3 flex items-center justify-center gap-1.5">
                            <button onClick={() => startEditStudent(student)} className="p-1 hover:text-emerald-700 text-gray-500"><Edit className="w-4 h-4" /></button>
                            <button onClick={() => deleteStudent(student.rollNumber)} className="p-1 hover:text-red-600 text-gray-500"><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================== */}
          {/* 3. RESULTS TAB */}
          {/* ==================================== */}
          {activeTab === "results" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-lg font-bold text-emerald-900 dark:text-white">Exam Result Marksheets</h3>
                <button
                  onClick={() => {
                    setEditingResult(null);
                    setResultRollNumber("");
                    setResultSubjects([]);
                    setResultRemarks("");
                    setResultFormOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Compile Result Card</span>
                </button>
              </div>

              {/* Dynamic Transcript form */}
              {resultFormOpen && (
                <div className="p-5 rounded-2xl border bg-emerald-50/20 dark:bg-emerald-950/30 border-emerald-100 space-y-4 animate-slide-in">
                  <h4 className="font-bold text-sm text-emerald-900 dark:text-white">
                    {editingResult ? "Edit Examination Result Record" : "Compile Formal Academic Transcript Card"}
                  </h4>

                  <form onSubmit={handleResultSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                      <div className="md:col-span-1">
                        <label className="block text-[10px] text-gray-400 font-mono uppercase">Enter Scholar Roll Number</label>
                        <input
                          type="text" required
                          placeholder="e.g. AOU-2026-001"
                          value={resultRollNumber}
                          onChange={(e) => setResultRollNumber(e.target.value.toUpperCase())}
                          className="w-full p-2 border rounded text-xs uppercase"
                        />
                      </div>
                      <div className="md:col-span-2 text-xs text-amber-600 font-semibold font-mono pb-2">
                        {students.some(s => s.rollNumber.toLowerCase() === resultRollNumber.toLowerCase()) ? (
                          <span className="text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            Verified Scholar Profile: {students.find(s => s.rollNumber.toLowerCase() === resultRollNumber.toLowerCase())?.studentName}
                          </span>
                        ) : (
                          <span className="text-amber-600 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" /> Unrecognized or Empty Roll Number.
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Subject Wise Multi-Items Form */}
                    <div className="space-y-2 border-t pt-4">
                      <div className="flex justify-between items-center">
                        <h5 className="text-xs font-bold font-mono text-gray-400">SUBJECT-WISE CREDIT POINTS & MARKS</h5>
                        <button
                          type="button"
                          onClick={handleAddSubjectField}
                          className="px-3 py-1 bg-emerald-100 hover:bg-[#d4af37] text-emerald-800 text-[10px] font-bold rounded"
                        >
                          + Add Subject Row
                        </button>
                      </div>

                      {resultSubjects.map((sub, idx) => (
                        <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center bg-white dark:bg-emerald-950/40 p-2 rounded border">
                          <input
                            type="text" required
                            placeholder="Subject Title (e.g. Recitation Theory)"
                            value={sub.subject}
                            onChange={(e) => handleSubjectChange(idx, "subject", e.target.value)}
                            className="p-1.5 border rounded text-xs col-span-1 md:col-span-2 text-emerald-950"
                          />
                          <div className="grid grid-cols-2 gap-1 col-span-1">
                            <input
                              type="number" required
                              placeholder="Obtained"
                              value={sub.marks || ""}
                              onChange={(e) => handleSubjectChange(idx, "marks", e.target.value)}
                              className="p-1.5 border rounded text-xs font-mono text-center text-emerald-950"
                            />
                            <input
                              type="number" required
                              placeholder="Total"
                              value={sub.totalMarks || ""}
                              onChange={(e) => handleSubjectChange(idx, "totalMarks", e.target.value)}
                              className="p-1.5 border rounded text-xs font-mono text-center text-emerald-950"
                            />
                          </div>
                          <div className="flex justify-between items-center px-2">
                            <span className="font-mono font-bold text-emerald-700 text-xs">{sub.grade || "Auto"}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveSubjectField(idx)}
                              className="text-red-500 hover:text-red-700 text-xs"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono uppercase">Academic Remarks / Evaluation Comments</label>
                      <textarea
                        rows={2} required
                        value={resultRemarks}
                        onChange={(e) => setResultRemarks(e.target.value)}
                        className="w-full p-2 border rounded text-xs"
                        placeholder="e.g. Excellent grasp of phonetic articulation rules, beautiful recitation tone."
                      />
                    </div>

                    <div className="flex justify-end gap-2 text-xs border-t pt-4">
                      <button
                        type="button"
                        onClick={() => setResultFormOpen(false)}
                        className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-700 text-white rounded hover:bg-emerald-600 font-bold"
                      >
                        Submit Official Transcript
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Compiled Transcript List */}
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-emerald-50/50">
                    <tr className="border-b">
                      <th className="p-3">Roll No</th>
                      <th className="p-3">Subjects Included</th>
                      <th className="p-3 text-center">Score Summary</th>
                      <th className="p-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50/40 font-sans">
                    {results.map((res) => (
                      <tr key={res.id}>
                        <td className="p-3 font-mono font-bold">{res.rollNumber}</td>
                        <td className="p-3">{res.subjects.map((s) => s.subject).join(", ")}</td>
                        <td className="p-3 text-center font-mono font-bold text-emerald-800 dark:text-emerald-300">
                          {res.subjects.reduce((sum, s) => sum + s.marks, 0)} / {res.subjects.reduce((sum, s) => sum + s.totalMarks, 0)}
                        </td>
                        <td className="p-3 flex items-center justify-center gap-1.5">
                          <button onClick={() => startEditResult(res)} className="p-1 hover:text-emerald-700 text-gray-500"><Edit className="w-4.5 h-4.5" /></button>
                          <button onClick={() => deleteResult(res.id!)} className="p-1 hover:text-red-600 text-gray-500"><Trash2 className="w-4.5 h-4.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================== */}
          {/* 4. COURSES TAB */}
          {/* ==================================== */}
          {activeTab === "courses" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-lg font-bold text-emerald-900 dark:text-white">Academy Syllabus & Pricing List</h3>
                <button
                  onClick={() => {
                    setEditingCourse(null);
                    setCourseFormData({
                      courseName: "", duration: "", fee: 0, admissionFee: 0, description: "", imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800"
                    });
                    setCourseFormOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Course</span>
                </button>
              </div>

              {/* Course creation form */}
              {courseFormOpen && (
                <div className="p-5 rounded-2xl border bg-emerald-50/20 dark:bg-emerald-950/30 border-emerald-100 animate-slide-in">
                  <h4 className="font-bold text-sm text-emerald-900 dark:text-white mb-4">
                    {editingCourse ? "Edit Course Configurations" : "Launch New Educational Program Course"}
                  </h4>

                  <form onSubmit={handleCourseSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] text-gray-400 font-mono">COURSE NAME</label>
                        <input
                          type="text" required
                          value={courseFormData.courseName}
                          onChange={(e) => setCourseFormData({ ...courseFormData, courseName: e.target.value })}
                          className="w-full p-2 border rounded text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-400 font-mono">STUDY DURATION</label>
                        <input
                          type="text" required
                          placeholder="e.g., 6 Months"
                          value={courseFormData.duration}
                          onChange={(e) => setCourseFormData({ ...courseFormData, duration: e.target.value })}
                          className="w-full p-2 border rounded text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-400 font-mono">ADMISSION REGISTRATION FEE (PKR)</label>
                        <input
                          type="number" required
                          value={courseFormData.admissionFee}
                          onChange={(e) => setCourseFormData({ ...courseFormData, admissionFee: Number(e.target.value) })}
                          className="w-full p-2 border rounded text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-400 font-mono">MONTHLY TUITION FEE (PKR)</label>
                        <input
                          type="number" required
                          value={courseFormData.fee}
                          onChange={(e) => setCourseFormData({ ...courseFormData, fee: Number(e.target.value) })}
                          className="w-full p-2 border rounded text-xs font-mono"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] text-gray-400 font-mono">SYLLABUS GRAPHIC / REPRESENTATIVE IMAGE URL</label>
                        <div className="flex gap-2">
                          <input
                            type="text" required
                            value={courseFormData.imageUrl}
                            onChange={(e) => setCourseFormData({ ...courseFormData, imageUrl: e.target.value })}
                            className="w-full p-2 border rounded text-xs"
                          />
                          <div className="relative shrink-0">
                            <input
                              type="file"
                              accept="image/*"
                              id="course-image-upload"
                              onChange={(e) => handleFileUpload(e, (url) => setCourseFormData({ ...courseFormData, imageUrl: url }))}
                              className="hidden"
                            />
                            <label
                              htmlFor="course-image-upload"
                              className="p-2.5 bg-gray-100 hover:bg-gray-200 border rounded cursor-pointer text-xs flex items-center gap-1.5 text-emerald-950 font-bold"
                            >
                              <Upload className="w-4.5 h-4.5" />
                              <span>Upload</span>
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[10px] text-gray-400 font-mono">DETAILED DESCRIPTION</label>
                        <textarea
                          rows={3} required
                          value={courseFormData.description}
                          onChange={(e) => setCourseFormData({ ...courseFormData, description: e.target.value })}
                          className="w-full p-2 border rounded text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 text-xs border-t pt-4">
                      <button
                        type="button"
                        onClick={() => setCourseFormOpen(false)}
                        className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-700 text-white rounded hover:bg-emerald-600 font-bold"
                      >
                        Save Course Configuration
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Table List of courses */}
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-emerald-50/50">
                    <tr className="border-b">
                      <th className="p-3">Course Name</th>
                      <th className="p-3">Duration</th>
                      <th className="p-3 font-mono">Admission</th>
                      <th className="p-3 font-mono">Monthly</th>
                      <th className="p-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50/40">
                    {courses.map((course) => (
                      <tr key={course.id}>
                        <td className="p-3 font-bold text-emerald-950 dark:text-white">{course.courseName}</td>
                        <td className="p-3 font-semibold">{course.duration}</td>
                        <td className="p-3 font-mono text-gray-500">Rs. {course.admissionFee || 1000}</td>
                        <td className="p-3 font-mono text-emerald-700 dark:text-emerald-300 font-bold">Rs. {course.fee}</td>
                        <td className="p-3 flex items-center justify-center gap-1.5">
                          <button onClick={() => startEditCourse(course)} className="p-1 hover:text-emerald-700 text-gray-500"><Edit className="w-4.5 h-4.5" /></button>
                          <button onClick={() => deleteCourse(course.id!)} className="p-1 hover:text-red-600 text-gray-500"><Trash2 className="w-4.5 h-4.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================== */}
          {/* 5. ANNOUNCEMENTS / NOTICES TAB */}
          {/* ==================================== */}
          {activeTab === "notices" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-lg font-bold text-emerald-900 dark:text-white">Notice Board Bulletins</h3>
                <button
                  onClick={() => setAnnFormOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Push Notice</span>
                </button>
              </div>

              {annFormOpen && (
                <form onSubmit={handleAnnSubmit} className="p-4 bg-emerald-50/20 rounded-xl border border-emerald-100 space-y-3 animate-slide-in">
                  <h4 className="font-bold text-xs uppercase text-emerald-900">Push live Notice to Homepage Billboard</h4>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">NOTICE TITLE</label>
                    <input
                      type="text" required
                      placeholder="e.g. Eid-ul-Adha Holidays schedule"
                      value={annFormData.title}
                      onChange={(e) => setAnnFormData({ ...annFormData, title: e.target.value })}
                      className="w-full p-2 border rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">NOTICE SUMMARY / CONTENT</label>
                    <textarea
                      rows={3} required
                      placeholder="e.g. Classes will remain closed from Tuesday..."
                      value={annFormData.description}
                      onChange={(e) => setAnnFormData({ ...annFormData, description: e.target.value })}
                      className="w-full p-2 border rounded text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2 text-xs">
                    <button type="button" onClick={() => setAnnFormOpen(false)} className="px-3 py-1.5 bg-gray-100 rounded">Cancel</button>
                    <button type="submit" className="px-4 py-1.5 bg-emerald-750 hover:bg-emerald-700 text-white font-bold rounded">Push Notice</button>
                  </div>
                </form>
              )}

              {/* Table List */}
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-emerald-50/50">
                    <tr className="border-b">
                      <th className="p-3">Notice Title</th>
                      <th className="p-3">Published Date</th>
                      <th className="p-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50/40">
                    {announcements.map((ann) => (
                      <tr key={ann.id}>
                        <td className="p-3 font-bold text-emerald-950 dark:text-white">{ann.title}</td>
                        <td className="p-3 font-mono text-gray-400">{ann.date}</td>
                        <td className="p-3 text-center">
                          <button onClick={() => deleteAnnouncement(ann.id)} className="p-1 hover:text-red-600 text-gray-500"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================== */}
          {/* 6. MEDIA & GALLERY TAB */}
          {/* ==================================== */}
          {activeTab === "media" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="text-lg font-bold text-emerald-900 dark:text-white">Gallery & Slides Media Asset Pool</h3>
                <button
                  onClick={() => setGalFormOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log Media Image</span>
                </button>
              </div>

              {galFormOpen && (
                <form onSubmit={handleGalSubmit} className="p-4 bg-emerald-50/20 rounded-xl border border-emerald-100 space-y-3 animate-slide-in">
                  <h4 className="font-bold text-xs uppercase text-emerald-900">Log New Symmetrical Gallery Image</h4>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">ASSET IMAGE TITLE / EVENT</label>
                    <input
                      type="text" required
                      placeholder="e.g. Annual Quran Recital 2026"
                      value={galFormData.title}
                      onChange={(e) => setGalFormData({ ...galFormData, title: e.target.value })}
                      className="w-full p-2 border rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">MEDIA GRAPHIC URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text" required
                        placeholder="Select image file or paste URL..."
                        value={galFormData.imageUrl}
                        onChange={(e) => setGalFormData({ ...galFormData, imageUrl: e.target.value })}
                        className="w-full p-2 border rounded text-xs"
                      />
                      <div className="relative shrink-0">
                        <input
                          type="file"
                          accept="image/*"
                          id="gallery-image-upload"
                          onChange={(e) => handleFileUpload(e, (url) => setGalFormData({ ...galFormData, imageUrl: url }))}
                          className="hidden"
                        />
                        <label
                          htmlFor="gallery-image-upload"
                          className="p-2.5 bg-gray-100 hover:bg-gray-200 border rounded cursor-pointer text-xs flex items-center gap-1.5 text-[#065f46] font-bold"
                        >
                          <Upload className="w-4.5 h-4.5" />
                          <span>Upload</span>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 text-xs">
                    <button type="button" onClick={() => setGalFormOpen(false)} className="px-3 py-1.5 bg-gray-100 rounded">Cancel</button>
                    <button type="submit" className="px-4 py-1.5 bg-emerald-750 hover:bg-emerald-700 text-white font-bold rounded">Log Image</button>
                  </div>
                </form>
              )}

              {/* Grid representation */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {gallery.map((gal) => (
                  <div key={gal.id} className="group relative rounded-xl overflow-hidden border border-emerald-50 bg-emerald-900 aspect-square">
                    <img src={gal.imageUrl} alt={gal.title} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                    <div className="absolute inset-x-0 bottom-0 bg-emerald-950/85 backdrop-blur-sm p-2 flex justify-between items-center">
                      <span className="text-[10px] font-bold text-white block truncate w-3/4">{gal.title}</span>
                      <button onClick={() => deleteGallery(gal.id)} className="text-red-400 hover:text-red-600 p-1"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================================== */}
          {/* 7. SYSTEM SYNC CONFIG TAB */}
          {/* ==================================== */}
          {activeTab === "config" && (
            <div className="space-y-8">
              
              {/* Public Contact details */}
              <form onSubmit={handleContactSubmit} className="space-y-4 border-b pb-6">
                <h3 className="text-sm font-bold font-mono text-gray-400 flex items-center gap-1">
                  <Settings className="w-4 h-4 text-[#d4af37]" />
                  <span>PUBLIC CONTACT INFORMATION CARD</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">REGISTRATION PRIMARY EMAIL</label>
                    <input
                      type="email" required
                      value={contactFormData.email}
                      onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">WHATSAPP CHANNEL NO (WITHOUT SPACES / PLUS)</label>
                    <input
                      type="text" required
                      value={contactFormData.whatsapp}
                      onChange={(e) => setContactFormData({ ...contactFormData, whatsapp: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">OFFICIAL TELEPHONE NO</label>
                    <input
                      type="text" required
                      value={contactFormData.phone}
                      onChange={(e) => setContactFormData({ ...contactFormData, phone: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">REGISTRY HUB PHYSICAL ADDRESS</label>
                    <input
                      type="text" required
                      value={contactFormData.address}
                      onChange={(e) => setContactFormData({ ...contactFormData, address: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                </div>
                <button type="submit" className="px-4 py-2 bg-emerald-800 text-white hover:bg-emerald-700 rounded text-xs font-bold flex items-center gap-1.5">
                  <Save className="w-4 h-4 text-amber-300" />
                  <span>Save Contact Coordinates</span>
                </button>
              </form>

              {/* Cloudinary & Google Sheets */}
              <form onSubmit={handleConfigSubmit} className="space-y-4 border-b pb-6">
                <h3 className="text-sm font-bold font-mono text-gray-400 flex items-center gap-1">
                  <Database className="w-4 h-4 text-[#d4af37]" />
                  <span>GOOGLE SHEETS & CLOUDINARY API BRIDGES</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">ADMIN USERNAME</label>
                    <input
                      type="text" required
                      value={configData.adminUsername}
                      onChange={(e) => setConfigData({ ...configData, adminUsername: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">ADMIN PASSWORD (LEAVE BLANK TO UNCHANGE)</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={configData.adminPassword}
                      onChange={(e) => setConfigData({ ...configData, adminPassword: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-gray-400 font-mono">GOOGLE APPS SCRIPT WEB APP API URL</label>
                    <input
                      type="text"
                      placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                      value={configData.googleAppsScriptUrl}
                      onChange={(e) => setConfigData({ ...configData, googleAppsScriptUrl: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">CLOUDINARY CLOUD NAME</label>
                    <input
                      type="text"
                      placeholder="e.g. uloom-academy"
                      value={configData.cloudinaryCloudName}
                      onChange={(e) => setConfigData({ ...configData, cloudinaryCloudName: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">CLOUDINARY API KEY</label>
                    <input
                      type="text"
                      placeholder="e.g. 713539517383292"
                      value={configData.cloudinaryApiKey}
                      onChange={(e) => setConfigData({ ...configData, cloudinaryApiKey: e.target.value })}
                      className="w-full p-2 border rounded font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">CLOUDINARY API SECRET</label>
                    <input
                      type="password"
                      placeholder="••••••••••••••••"
                      value={configData.cloudinaryApiSecret}
                      onChange={(e) => setConfigData({ ...configData, cloudinaryApiSecret: e.target.value })}
                      className="w-full p-2 border rounded font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono">CLOUDINARY UPLOAD PRESET (UNSIGNED)</label>
                    <input
                      type="text"
                      placeholder="e.g. presets_unsigned"
                      value={configData.cloudinaryPreset}
                      onChange={(e) => setConfigData({ ...configData, cloudinaryPreset: e.target.value })}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                </div>
                <button type="submit" className="px-4 py-2 bg-emerald-800 text-white hover:bg-emerald-700 rounded text-xs font-bold flex items-center gap-1.5">
                  <Save className="w-4 h-4 text-amber-300" />
                  <span>Synchronize API Bridges</span>
                </button>
              </form>

              {/* Google Sheets Direct Connect */}
              <div className="space-y-4 bg-emerald-50/15 dark:bg-emerald-950/40 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-900/60 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-emerald-100/50 dark:border-emerald-900/50 pb-4">
                  <div>
                    <h3 className="text-sm font-bold font-mono text-emerald-900 dark:text-[#d4af37] flex items-center gap-1.5">
                      <Database className="w-5 h-5 text-amber-500 shrink-0" />
                      <span>DIRECT GOOGLE SHEETS CLOUD SYNC</span>
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-emerald-300 mt-1">
                      Direct, secure bidirectional synchronization between your website's database and Google Sheets using Google OAuth.
                    </p>
                  </div>
                  <div>
                    {!googleUser ? (
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        className="px-4 py-2 bg-emerald-850 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center gap-2 border border-emerald-700 shadow-sm transition-all cursor-pointer"
                      >
                        <Lock className="w-4 h-4 text-amber-300" />
                        <span>Sign In with Google</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-emerald-850 dark:text-white block">{googleUser.displayName}</span>
                          <span className="text-[9px] text-gray-400 block font-mono">{googleUser.email}</span>
                        </div>
                        {googleUser.photoURL && (
                          <img src={googleUser.photoURL} alt="Google Profile" className="w-8 h-8 rounded-full border border-[#d4af37]" referrerPolicy="no-referrer" />
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (auth) auth.signOut();
                          }}
                          className="px-2 py-1 border border-red-200 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-[10px] font-bold rounded-lg transition-all"
                        >
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 font-mono mb-1.5">
                        GOOGLE SPREADSHEET LINK / ID
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={spreadsheetUrl}
                          onChange={(e) => setSpreadsheetUrl(e.target.value)}
                          placeholder="https://docs.google.com/spreadsheets/d/..."
                          className="flex-1 p-2.5 text-xs border rounded-xl bg-white dark:bg-emerald-950 text-emerald-900 dark:text-white focus:outline-emerald-600 border-emerald-100 dark:border-emerald-900 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => checkSpreadsheetConnection(googleToken || "")}
                          disabled={checkingSheet || !googleToken}
                          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                        >
                          {checkingSheet ? (
                            <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                          ) : (
                            <Search className="w-4 h-4 text-amber-300" />
                          )}
                          <span>Verify</span>
                        </button>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1">
                        Ensure the spreadsheet has sharing settings enabled so your authenticated user can view/edit it.
                      </p>
                    </div>

                    {googleToken && syncStatus && (
                      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl border border-emerald-100 dark:border-emerald-900/50 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                            Spreadsheet Name: <span className="font-mono text-amber-600 dark:text-amber-400 font-extrabold">{syncStatus.title}</span>
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${syncStatus.allFound ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                            {syncStatus.allFound ? "All Tables Active" : "Partial Database"}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {["Courses", "Students", "Results", "Announcements", "Gallery", "Testimonials"].map((name) => {
                            const exists = syncStatus.existingSheets.includes(name);
                            return (
                              <div
                                key={name}
                                className={`p-2 rounded-lg text-center border flex flex-col justify-center ${
                                  exists
                                    ? "bg-green-50/50 dark:bg-green-950/20 border-green-200 dark:border-green-900/50 text-green-700 dark:text-green-400"
                                    : "bg-gray-50 dark:bg-gray-900/20 border-gray-100 dark:border-gray-900 text-gray-400"
                                }`}
                              >
                                <span className="text-[10px] font-bold block">{name}</span>
                                <span className="text-[8px] font-mono mt-0.5">
                                  {exists ? "● Configured" : "○ Missing"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="bg-white dark:bg-emerald-950 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/80 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="text-[11px] font-black text-emerald-950 dark:text-white uppercase font-mono tracking-wider">
                        Sync Operations Console
                      </h4>
                      <p className="text-[10px] text-gray-400 leading-relaxed mt-1">
                        Use <strong>Pull Data</strong> to update your website database with current rows from Google Sheets. Use <strong>Push Data</strong> to overwrite your Google Sheet with the current state of this website's database.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => handleSheetSync("pull")}
                        disabled={!googleToken || !!syncLoading}
                        className="w-full py-2.5 px-4 bg-emerald-850 hover:bg-emerald-800 disabled:opacity-40 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 border border-emerald-700 shadow-sm transition-all"
                      >
                        {syncLoading === "pull" ? (
                          <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                        ) : (
                          <RefreshCw className="w-4 h-4 text-amber-300" />
                        )}
                        <span>Pull Data (Sheets &rarr; Web DB)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSheetSync("push")}
                        disabled={!googleToken || !!syncLoading}
                        className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-[#d4af37] disabled:opacity-40 text-emerald-850 dark:bg-emerald-900/40 dark:text-amber-300 hover:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 border border-emerald-200 dark:border-emerald-800 transition-all"
                      >
                        {syncLoading === "push" ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Database className="w-4 h-4" />
                        )}
                        <span>Push Data (Web DB &rarr; Sheets)</span>
                      </button>
                    </div>

                    {!googleToken && (
                      <div className="text-[10px] text-amber-600 dark:text-amber-400 font-mono text-center bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                        * Please Sign In with Google to authorize connection
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Copyable Google Apps Script Code block */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold font-mono text-gray-400">GOOGLE APPS SCRIPT SOURCE CODE</h4>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(appsScriptCode);
                      showToast("Google Apps Script code copied to clipboard!", "success");
                    }}
                    className="px-3 py-1 bg-emerald-50 hover:bg-[#d4af37] text-emerald-800 text-[10px] font-bold rounded flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Source Code</span>
                  </button>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-emerald-300 leading-relaxed">
                  To connect your real Google Sheets, create a new spreadsheet with the required sheets: **Students**, **Results**, **Courses**, **Announcements**, and **Gallery**. Go to Extensions &rarr; Apps Script, paste this copied code, deploy as a Web App, select "Anyone" under access, and paste the execution URL inside the input box above.
                </p>
                <div className="p-3 bg-emerald-950 text-emerald-200 rounded-xl font-mono text-[10px] overflow-x-auto max-h-[160px] custom-scrollbar border border-emerald-900">
                  <pre>{appsScriptCode}</pre>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
