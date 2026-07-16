/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Courses from "./components/Courses";
import FeeStructure from "./components/FeeStructure";
import Result from "./components/Result";
import AboutUs from "./components/AboutUs";
import AdminPanel from "./components/AdminPanel";
import { Course, Student, Result as StudentResult, Announcement, GalleryItem, Testimonial, ContactInfo } from "./types";
import { BookOpen, Star, Sparkles, CheckCircle2, AlertCircle, X } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Core database collections
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    email: "khalidzrar100@gmail.com",
    whatsapp: "03176395007",
    phone: "+923176395007",
    address: "Online Academy, Sector G-11, Islamabad, Pakistan"
  });
  const [homepageSlider, setHomepageSlider] = useState<any[]>([]);

  // Toast State
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "success" | "error" }[]>([]);

  // 1. Theme Management (Sync with Document and localStorage)
  useEffect(() => {
    const savedTheme = localStorage.getItem("uloom_theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    const initialDark = savedTheme ? savedTheme === "dark" : systemPrefersDark;
    setDarkMode(initialDark);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("uloom_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("uloom_theme", "light");
    }
  }, [darkMode]);

  // 2. Fetch all collections from full-stack Express API
  const fetchAllData = async () => {
    try {
      // Parallelize fetches for high speed
      const [
        coursesRes,
        studentsRes,
        resultsRes,
        annRes,
        galRes,
        testRes,
        contactRes,
        sliderRes
      ] = await Promise.all([
        fetch("/api/courses").then(r => r.json()),
        fetch("/api/students").then(r => r.json()),
        fetch("/api/results").then(r => r.json()),
        fetch("/api/announcements").then(r => r.json()),
        fetch("/api/gallery").then(r => r.json()),
        fetch("/api/testimonials").then(r => r.json()),
        fetch("/api/contact-info").then(r => r.json()),
        fetch("/api/homepage-slider").then(r => r.json())
      ]);

      setCourses(coursesRes);
      setStudents(studentsRes);
      setResults(resultsRes);
      setAnnouncements(annRes);
      setGallery(galRes);
      setTestimonials(testRes);
      
      if (contactRes && contactRes.email) {
        setContactInfo(contactRes);
      }
      
      setHomepageSlider(sliderRes);
    } catch (err) {
      console.error("Failed to load backend configurations:", err);
      showToast("Could not sync database with server. Operating on fallback.", "error");
    } finally {
      // Small artificial timer for premium entrance transition feel
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // 3. Custom Toast Helper
  const showToast = (message: string, type: "success" | "error") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // ------------------------------------------
  // PREMIUM LOADERS & GLOBAL ANCHOR TEMPLATES
  // ------------------------------------------
  if (loading) {
    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#faf9f6] dark:bg-[#071914] text-emerald-950 dark:text-emerald-50 transition-colors duration-500">
        <div className="space-y-6 text-center max-w-sm px-6">
          {/* Golden geometric rotating loader */}
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-800/10 dark:border-emerald-100/10"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-amber-500 dark:border-t-[#d4af37] animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-emerald-800 dark:text-[#d4af37]" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl font-bold tracking-tight text-emerald-900 dark:text-white">Uloom Islamyia Academy</h2>
            <p className="text-xs text-amber-600 dark:text-[#d4af37] font-mono tracking-widest font-semibold uppercase">
              Bismillah-ir-Rahman-ir-Rahim
            </p>
            <p className="text-[11px] text-gray-400">Loading sacred sciences curriculum...</p>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------
  // CORE COMPONENT ROUTING CANVAS
  // ------------------------------------------
  const renderActiveComponent = () => {
    switch (activeTab) {
      case "home":
        return (
          <Home
            courses={courses}
            announcements={announcements}
            gallery={gallery}
            testimonials={testimonials}
            contactInfo={contactInfo}
            homepageSlider={homepageSlider}
            setActiveTab={setActiveTab}
          />
        );
      case "courses":
        return <Courses courses={courses} contactInfo={contactInfo} />;
      case "fees":
        return <FeeStructure courses={courses} contactInfo={contactInfo} />;
      case "result":
        return <Result />;
      case "about":
        return <AboutUs contactInfo={contactInfo} />;
      case "admin":
        return (
          <AdminPanel
            courses={courses}
            students={students}
            results={results}
            announcements={announcements}
            gallery={gallery}
            testimonials={testimonials}
            contactInfo={contactInfo}
            homepageSlider={homepageSlider}
            onRefreshData={fetchAllData}
            showToast={showToast}
          />
        );
      default:
        return (
          <Home
            courses={courses}
            announcements={announcements}
            gallery={gallery}
            testimonials={testimonials}
            contactInfo={contactInfo}
            homepageSlider={homepageSlider}
            setActiveTab={setActiveTab}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-brand-bg-dark text-brand-text dark:text-brand-text-dark transition-colors duration-300 relative overflow-x-hidden font-sans">
      
      {/* Decorative Top Gold Bar */}
      <div className="h-1.5 bg-gradient-to-r from-brand-green via-brand-gold to-brand-green w-full shrink-0 z-50"></div>

      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Content Stage */}
      <main className="flex-grow">
        {renderActiveComponent()}
      </main>

      {/* Footer Details */}
      <Footer setActiveTab={setActiveTab} contactInfo={contactInfo} />

      {/* Toast Overlay Container */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-xl border shadow-lg pointer-events-auto flex items-start space-x-3 animate-slide-in ${
              toast.type === "success"
                ? "bg-emerald-550 border-emerald-600 text-white dark:bg-emerald-950 dark:border-emerald-800"
                : "bg-red-500 border-red-600 text-white dark:bg-red-950 dark:border-red-900"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-200 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 text-xs font-semibold leading-relaxed">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-white hover:opacity-80 p-0.5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
