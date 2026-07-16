import React, { useState } from "react";
import { Search, Clock, BadgeDollarSign, MessageCircle, AlertCircle, Sparkles, HelpCircle } from "lucide-react";
import { Course } from "../types";

interface CoursesProps {
  courses: Course[];
  contactInfo: any;
}

export default function Courses({ courses, contactInfo }: CoursesProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCourses = courses.filter((c) =>
    c.courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEnrollClick = (courseName: string) => {
    const textMessage = encodeURIComponent(
      `Assalamu Alaikum Online Uloom Islamyia Academy,\nI am interested in enrolling in the following course:\n\nCourse Name: ${courseName}\nPlease share the class timing options and admission details.`
    );
    window.open(`https://wa.me/${contactInfo.whatsapp}?text=${textMessage}`, "_blank");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in space-y-10">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-green dark:text-brand-gold text-xs font-bold font-mono uppercase tracking-widest border border-brand-gold/20">
          <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
          <span>Holy Qur'an & Sacred Sciences</span>
        </span>
        <h2 className="text-3xl sm:text-4.5xl font-black text-brand-green dark:text-white tracking-tight font-serif">
          Academy Course Catalog
        </h2>
        <div className="w-20 h-1 bg-brand-gold mx-auto rounded-full"></div>
        <p className="text-sm text-gray-500 dark:text-emerald-200">
          We offer interactive 1-on-1 programs designed for adults, children, and busy scholars worldwide. Toggle search to locate your preferred curriculum.
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-md mx-auto relative shadow-sm">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-green/60 dark:text-brand-gold">
          <Search className="w-5 h-5" />
        </div>
        <input
          type="text"
          id="course-search-input"
          placeholder="Search courses (e.g., Tajweed, Hifz, Alim)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-xl border border-brand-border dark:border-brand-border-dark focus:outline-none focus:ring-1 focus:ring-brand-gold focus:border-brand-gold bg-white dark:bg-brand-green/30 text-brand-text dark:text-white text-xs focus:ring-brand-gold/50 shadow-inner transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3.5 inset-y-0 text-gray-400 hover:text-gray-600 dark:hover:text-white text-xs font-mono"
          >
            Clear
          </button>
        )}
      </div>

      {/* Courses Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="group flex flex-col justify-between rounded-2xl overflow-hidden bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark shadow-sm hover:shadow-xl hover:border-brand-gold dark:hover:border-brand-gold transition-all duration-300"
            >
              {/* Media Card Top */}
              <div className="h-52 overflow-hidden relative bg-brand-green">
                <img
                  src={course.imageUrl}
                  alt={course.courseName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                
                {/* Duration Badge */}
                <span className="absolute top-4 left-4 inline-flex items-center space-x-1 px-3 py-1 bg-brand-green/95 backdrop-blur-sm border border-brand-gold/40 text-brand-gold text-xs font-bold font-mono rounded-lg">
                  <Clock className="w-3.5 h-3.5 mr-1 text-brand-gold" />
                  {course.duration}
                </span>

                {/* Subsidized Admission Tag */}
                <span className="absolute bottom-4 right-4 px-2.5 py-1 bg-brand-gold text-white text-[10px] font-bold font-mono uppercase rounded shadow-md">
                  Admission: Rs. {course.admissionFee || 1000}
                </span>
              </div>

              {/* Content Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <h3 className="text-xl font-bold text-brand-green dark:text-white group-hover:text-brand-gold transition-colors font-serif">
                    {course.courseName}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-emerald-200/85 leading-relaxed">
                    {course.description}
                  </p>
                </div>

                {/* Pricing & CTA Row */}
                <div className="pt-5 border-t border-brand-border dark:border-brand-border-dark flex items-center justify-between">
                  <div>
                    <span className="block text-[9px] text-gray-400 font-mono uppercase tracking-wider">MONTHLY FEE</span>
                    <span className="text-xl font-black text-brand-green dark:text-brand-gold flex items-center">
                      <BadgeDollarSign className="w-4.5 h-4.5 mr-0.5 text-brand-gold" />
                      Rs. {course.fee}
                    </span>
                  </div>

                  <button
                    onClick={() => handleEnrollClick(course.courseName)}
                    id={`enroll-btn-${course.id}`}
                    className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-lg bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-xs shadow hover:shadow-md transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-white" />
                    <span>Enroll Now</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 p-8 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 max-w-md mx-auto space-y-4">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
          <h4 className="text-lg font-bold text-emerald-900 dark:text-white">No courses matched your search</h4>
          <p className="text-xs text-gray-500 dark:text-emerald-300">
            Verify the spelling or browse our complete traditional curriculum listing on this page.
          </p>
          <button
            onClick={() => setSearchQuery("")}
            className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-xs"
          >
            Show All Courses
          </button>
        </div>
      )}

      {/* FAQ Banner */}
      <section className="p-6 rounded-2xl bg-brand-gold/10 dark:bg-brand-green/30 border border-brand-gold/20 dark:border-brand-border-dark flex flex-col md:flex-row items-center gap-6 justify-between max-w-4xl mx-auto">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 rounded-full bg-brand-gold/20 text-brand-gold flex items-center justify-center shrink-0 mt-0.5">
            <HelpCircle className="w-5 h-5 text-brand-gold" />
          </div>
          <div>
            <h4 className="font-bold text-brand-green dark:text-white text-sm font-serif">Need a Custom Study Program?</h4>
            <p className="text-xs text-gray-500 dark:text-emerald-200 mt-1">
              We understand you may want specialized training like Quranic Calligraphy, Sibling Batches, or accelerated Hifz schedules. Reach out to our Registrar directly.
            </p>
          </div>
        </div>
        <button
          onClick={() => handleEnrollClick("Custom Islamic Study Program")}
          className="px-4 py-2 rounded-lg bg-brand-gold text-white hover:bg-brand-gold-dark font-bold text-xs whitespace-nowrap shadow cursor-pointer"
        >
          Request Program
        </button>
      </section>
    </div>
  );
}
