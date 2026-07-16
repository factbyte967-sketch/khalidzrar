import React, { useState, useEffect } from "react";
import { BookOpen, Star, ArrowRight, Shield, Award, Calendar, Volume2, HelpCircle, Phone, MessageSquare, ExternalLink } from "lucide-react";
import { Course, Announcement, GalleryItem, Testimonial } from "../types";

interface HomeProps {
  courses: Course[];
  announcements: Announcement[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  contactInfo: any;
  homepageSlider: any[];
  setActiveTab: (tab: string) => void;
}

export default function Home({
  courses,
  announcements,
  gallery,
  testimonials,
  contactInfo,
  homepageSlider,
  setActiveTab,
}: HomeProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-play homepage slider
  useEffect(() => {
    if (!homepageSlider || homepageSlider.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % homepageSlider.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [homepageSlider]);

  return (
    <div className="space-y-16 animate-fade-in pb-16">
      {/* 1. HERO SLIDER */}
      <section className="relative h-[480px] md:h-[560px] w-full overflow-hidden bg-brand-green">
        {homepageSlider && homepageSlider.map((slide, index) => (
          <div
            key={slide.id || index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            {/* Background Image with Dark Overlay */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${slide.imageUrl})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-green/95 via-brand-green/80 to-brand-green/40" />

            {/* Content Container */}
            <div className="absolute inset-0 flex items-center bg-arabesque opacity-95">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
                <div className="max-w-2xl text-left space-y-6">
                  <span className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-brand-gold/20 border border-brand-gold/40 text-brand-gold text-xs font-bold uppercase font-mono tracking-wider">
                    <Award className="w-3.5 h-3.5 mr-1" />
                    ACCREDITED ONLINE ISLAMIC ACADEMY
                  </span>
                  
                  <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight font-serif">
                    {slide.title}
                  </h2>
                  
                  <p className="text-emerald-100 text-base sm:text-lg leading-relaxed max-w-xl">
                    {slide.subtitle}
                  </p>

                  <div className="flex flex-wrap gap-4 pt-2">
                    <button
                      id={`hero-enroll-btn-${index}`}
                      onClick={() => setActiveTab("courses")}
                      className="px-6 py-3.5 rounded-lg bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-sm shadow-lg border border-brand-gold-dark transition-all duration-300 flex items-center space-x-2 cursor-pointer"
                    >
                      <span>Explore Courses</span>
                      <ArrowRight className="w-4 h-4 text-white" />
                    </button>
                    <button
                      id={`hero-query-btn-${index}`}
                      onClick={() => {
                        const contactSec = document.getElementById("contact-section");
                        if (contactSec) contactSec.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="px-6 py-3.5 rounded-lg bg-white/10 backdrop-blur-sm border border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-white font-bold text-sm transition-all duration-300"
                    >
                      Book 3-Day Free Trial
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Slide Indicators */}
        {homepageSlider && homepageSlider.length > 1 && (
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
            {homepageSlider.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3.5 h-3.5 rounded-full border border-white transition-all ${
                  index === currentSlide ? "bg-brand-gold w-8" : "bg-white/40"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. ACADEMY INTRODUCTION & VISION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-block px-3 py-1 bg-brand-bg text-brand-green rounded text-xs font-extrabold tracking-widest uppercase font-mono border border-brand-border">
              Assalamu Alaikum
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-brand-green dark:text-white tracking-tight leading-tight font-serif">
              Welcome to <span className="text-brand-gold">Online Uloom Islamyia Academy</span>
            </h2>
            <p className="text-gray-600 dark:text-emerald-200/80 leading-relaxed text-sm">
              We welcome you to the premier destination for classical Quranic articulation and specialized Islamic knowledge. Our academy bridges the geographical gap, letting you learn core sciences of Tajweed, Hifz, Tafseer, and prophetic traditions directly from certified, seasoned Islamic scholars from the comfort of your living room.
            </p>
            <p className="text-gray-600 dark:text-emerald-200/80 leading-relaxed text-sm">
              Our unique interactive platform has been specially refined for students of all ages – ranging from little children who are taking their first steps in Noorani Qaida, to professionals pursuing a structured Dars-e-Nizami degree course on evenings and weekends.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="p-4 rounded-xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark">
                <span className="block text-3xl font-bold text-brand-green dark:text-brand-gold">1-on-1</span>
                <span className="text-xs text-gray-500 dark:text-emerald-300 font-mono">Personalized Attention</span>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark">
                <span className="block text-3xl font-bold text-brand-green dark:text-brand-gold">100%</span>
                <span className="text-xs text-gray-500 dark:text-emerald-300 font-mono">Certified Tutors & Qaris</span>
              </div>
            </div>
          </div>

          {/* Decorative Media Frame */}
          <div className="relative">
            <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-brand-green to-brand-gold opacity-30 blur-lg"></div>
            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-brand-border dark:border-brand-border-dark bg-white">
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800"
                alt="Qur'an on Book Stand"
                className="w-full h-[320px] md:h-[380px] object-cover hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-brand-green/95 backdrop-blur-sm p-4 rounded-xl border border-brand-gold/40 text-white">
                <p className="text-xs text-brand-gold font-mono font-bold uppercase">Prophetic Foundation</p>
                <p className="text-xs italic leading-relaxed">"The best amongst you is the one who learns the Quran and teaches it."</p>
                <p className="text-[10px] text-right mt-1 opacity-85 font-mono">- Sahih Al-Bukhari</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE US - Glassmorphism UI & Islamic Pattern */}
      <section className="bg-emerald-900/5 dark:bg-emerald-950/10 py-16 relative">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-gold/10 via-transparent to-transparent opacity-40"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
            <h2 className="text-3xl font-bold font-serif text-brand-green dark:text-white">
              Why Study With Our Academy?
            </h2>
            <div className="w-24 h-1 bg-brand-gold mx-auto rounded-full"></div>
            <p className="text-sm text-gray-500 dark:text-emerald-200">
              We stand apart through our commitment to verified Islamic scholarship, visual clarity, and accessible online scheduling.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark hover:border-brand-gold dark:hover:border-brand-gold shadow-sm hover:shadow-md transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center mb-4 border border-brand-gold/20">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-brand-green dark:text-white mb-2 font-serif">Verified Authenticity</h3>
              <p className="text-xs text-gray-500 dark:text-emerald-200/80 leading-relaxed">
                All syllabus elements follow authentic orthodox methodologies checked by global councils.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark hover:border-brand-gold dark:hover:border-brand-gold shadow-sm hover:shadow-md transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center mb-4 border border-brand-gold/20">
                <Volume2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-brand-green dark:text-white mb-2 font-serif">Interactive 1-on-1</h3>
              <p className="text-xs text-gray-500 dark:text-emerald-200/80 leading-relaxed">
                Receive live, instantaneous audio-video corrections directly from your certified Quran reciting teacher.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark hover:border-brand-gold dark:hover:border-brand-gold shadow-sm hover:shadow-md transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center mb-4 border border-brand-gold/20">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-brand-green dark:text-white mb-2 font-serif">Flexible Timings</h3>
              <p className="text-xs text-gray-500 dark:text-emerald-200/80 leading-relaxed">
                We accommodate different global time zones. Pick any slot that fits your school or work calendar perfectly.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark hover:border-brand-gold dark:hover:border-brand-gold shadow-sm hover:shadow-md transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center mb-4 border border-brand-gold/20">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-brand-green dark:text-white mb-2 font-serif">Affordable Fees</h3>
              <p className="text-xs text-gray-500 dark:text-emerald-200/80 leading-relaxed">
                High-quality education should be accessible. We offer easy monthly payment terms & sibling concessions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED COURSES SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-brand-gold uppercase tracking-widest">
              CURRICULUM HIGHLIGHTS
            </span>
            <h2 className="text-2xl sm:text-3.5xl font-black text-brand-green dark:text-white mt-1 font-serif">
              Featured Academy Courses
            </h2>
          </div>
          <button
            onClick={() => setActiveTab("courses")}
            className="text-brand-green dark:text-brand-gold font-bold hover:underline inline-flex items-center space-x-1 cursor-pointer"
          >
            <span>View All Courses</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.slice(0, 3).map((course) => (
            <div
              key={course.id}
              className="group rounded-2xl overflow-hidden bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark shadow-sm hover:shadow-lg hover:border-brand-gold dark:hover:border-brand-gold transition-all duration-300 flex flex-col"
            >
              <div className="h-48 overflow-hidden relative bg-brand-green">
                <img
                  src={course.imageUrl}
                  alt={course.courseName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <span className="absolute top-4 right-4 px-3 py-1 bg-brand-green/95 backdrop-blur-sm border border-brand-gold/40 text-brand-gold text-xs font-bold font-mono rounded">
                  {course.duration}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-brand-green dark:text-white mb-2 group-hover:text-brand-gold transition-colors font-serif">
                    {course.courseName}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-emerald-200/80 line-clamp-3 leading-relaxed mb-4">
                    {course.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-brand-border dark:border-brand-border-dark flex justify-between items-center">
                  <div>
                    <span className="block text-[10px] text-gray-400 font-mono uppercase">MONTHLY TUITION</span>
                    <span className="text-lg font-black text-brand-green dark:text-brand-gold">
                      Rs. {course.fee}
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveTab("courses")}
                    className="p-2.5 bg-brand-green hover:bg-brand-green-hover text-white rounded-lg transition-all cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. LATEST ANNOUNCEMENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 md:p-12 rounded-3xl bg-[#053f31] text-white relative overflow-hidden border border-brand-gold shadow-xl bg-arabesque">
          <div className="absolute right-0 top-0 w-64 h-64 bg-[#d4af37] opacity-[0.03] rounded-full blur-3xl"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center relative z-10">
            <div>
              <span className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-brand-gold/20 border border-brand-gold/40 text-brand-gold text-[10px] font-mono tracking-widest uppercase mb-3">
                <Volume2 className="w-3.5 h-3.5 mr-1 animate-bounce" />
                Live Notice Board
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight font-serif">
                Latest Announcements & Notices
              </h2>
              <p className="text-xs text-emerald-200/85 mt-2 leading-relaxed">
                Stay updated with the academy's current sessions, Quran recitation events, and calendar shifts.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-4 max-h-[320px] overflow-y-auto pr-2 custom-scrollbar">
              {announcements && announcements.length > 0 ? (
                announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="p-4 rounded-xl bg-brand-green/40 border border-emerald-800 hover:border-brand-gold transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-white text-base leading-snug font-serif">{ann.title}</h4>
                      <span className="text-xs font-mono text-brand-gold shrink-0 ml-4 flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        {ann.date}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-200/90 mt-1.5 leading-relaxed">{ann.description}</p>
                  </div>
                ))
              ) : (
                <div className="text-center p-8 text-emerald-300 font-mono">
                  No announcements published yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. STUDENT & PARENT TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-10">
          <span className="text-xs font-mono font-bold text-brand-gold uppercase tracking-widest">
            GLOBAL REVIEWS
          </span>
          <h2 className="text-3xl font-bold text-brand-green dark:text-white font-serif">
            What Our Students & Parents Say
          </h2>
          <div className="w-16 h-1 bg-brand-gold mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials && testimonials.map((test) => (
            <div
              key={test.id}
              className="p-6 rounded-2xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark shadow-sm flex flex-col justify-between hover:shadow transition-shadow"
            >
              <div>
                <div className="flex items-center space-x-1 mb-4 text-brand-gold">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 fill-current ${
                        i < test.rating ? "text-brand-gold" : "text-gray-200 dark:text-emerald-900"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500 dark:text-emerald-200/80 italic leading-relaxed">
                  "{test.text}"
                </p>
              </div>
              <div className="pt-6 border-t border-brand-border dark:border-brand-border-dark mt-6">
                <h4 className="font-bold text-brand-green dark:text-white text-sm font-serif">{test.name}</h4>
                <p className="text-[10px] text-gray-400 dark:text-emerald-400 font-mono mt-0.5">{test.course}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. CONTACT & TRIAL BOOKING SECTION */}
      <section id="contact-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white dark:bg-brand-green/20 border border-brand-border dark:border-brand-border-dark shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          {/* Contact Details */}
          <div className="p-8 md:p-12 space-y-8 bg-brand-bg dark:bg-brand-green/45">
            <div>
              <span className="text-xs font-mono font-bold text-brand-gold uppercase tracking-widest">
                DIRECT CHANNELS
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-brand-green dark:text-white mt-1 font-serif">
                Have Queries? Get in Touch
              </h2>
              <p className="text-xs text-gray-500 dark:text-emerald-300 mt-2 leading-relaxed">
                Our support team is available around the clock to assist you with class schedules, student queries, or technical orientations.
              </p>
            </div>

            <div className="space-y-4">
              <a
                href={`https://wa.me/${contactInfo.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-4 p-4 rounded-xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark hover:border-brand-gold hover:shadow-sm transition-all"
              >
                <div className="w-12 h-12 rounded-lg bg-brand-gold/10 text-brand-gold flex items-center justify-center font-bold border border-brand-gold/20">
                  <Phone className="w-6 h-6 text-brand-gold" />
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 font-mono uppercase">WHATSAPP CHAT</span>
                  <span className="font-bold text-brand-green dark:text-white text-sm">{contactInfo.whatsapp}</span>
                </div>
              </a>

              <a
                href={`mailto:${contactInfo.email}`}
                className="flex items-center space-x-4 p-4 rounded-xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark hover:border-brand-gold hover:shadow-sm transition-all"
              >
                <div className="w-12 h-12 rounded-lg bg-brand-gold/10 text-brand-gold flex items-center justify-center border border-brand-gold/20">
                  <span className="text-sm font-bold">@</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 font-mono uppercase">EMAIL CORRESPONDENCE</span>
                  <span className="font-bold text-brand-green dark:text-white text-sm break-all">{contactInfo.email}</span>
                </div>
              </a>
            </div>

            <div className="pt-4 border-t border-brand-border dark:border-brand-border-dark">
              <h4 className="font-bold text-brand-green dark:text-white text-sm mb-2 font-serif">Class Timings</h4>
              <p className="text-xs text-gray-500 dark:text-emerald-300 leading-relaxed">
                We operate 24 hours a day, 7 days a week, accommodating custom slots for school children (afternoons), home-makers, and office employees (evenings/mornings).
              </p>
            </div>
          </div>

          {/* Quick Registration / Free Trial Request */}
          <div className="p-8 md:p-12 space-y-6">
            <h3 className="text-xl font-bold text-brand-green dark:text-white font-serif">
              Book a 3-Day Free Trial Session
            </h3>
            <p className="text-xs text-gray-400">
              Submit your inquiry below to receive call verification and scheduling on WhatsApp within 12 hours.
            </p>
            
            <form
              id="trial-booking-form"
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const name = formData.get("name") as string;
                const courseName = formData.get("course") as string;
                const phoneNo = formData.get("phone") as string;
                const msg = formData.get("message") as string;

                // Create custom whatsapp query
                const text = encodeURIComponent(
                  `Assalamu Alaikum Online Uloom Islamyia Academy,\nI would like to register for a 3-Day Free Trial.\n\nName: ${name}\nCourse: ${courseName}\nPhone: ${phoneNo}\nAdditional Notes: ${msg}`
                );
                window.open(`https://wa.me/${contactInfo.whatsapp}?text=${text}`, "_blank");
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Muhammad Ali"
                  className="w-full px-4 py-2.5 rounded-lg border border-brand-border focus:ring-1 focus:ring-brand-gold bg-brand-bg dark:bg-brand-green/30 dark:border-brand-border-dark text-brand-text dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                    Select Course
                  </label>
                  <select
                    name="course"
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-brand-border focus:ring-1 focus:ring-brand-gold bg-brand-bg dark:bg-brand-green/30 dark:border-brand-border-dark text-brand-text dark:text-white text-xs focus:outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.courseName} className="text-brand-green">
                        {c.courseName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                    Contact Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="e.g. 03176395007"
                    className="w-full px-4 py-2.5 rounded-lg border border-brand-border focus:ring-1 focus:ring-brand-gold bg-brand-bg dark:bg-brand-green/30 dark:border-brand-border-dark text-brand-text dark:text-white text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Message / Preferred Class Timings
                </label>
                <textarea
                  name="message"
                  rows={3}
                  placeholder="Write your preferred time slots or age of the student (e.g. For my 8-year old son, evenings 5PM PKT)"
                  className="w-full px-4 py-2.5 rounded-lg border border-brand-border focus:ring-1 focus:ring-brand-gold bg-brand-bg dark:bg-brand-green/30 dark:border-brand-border-dark text-brand-text dark:text-white text-xs focus:outline-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-lg bg-brand-gold text-white hover:bg-brand-gold-dark transition-colors font-bold text-xs flex items-center justify-center space-x-2 shadow cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Submit Booking via WhatsApp</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
