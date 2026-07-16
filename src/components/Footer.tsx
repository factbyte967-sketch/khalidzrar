import React from "react";
import { Mail, Phone, MapPin, BookOpen, Clock } from "lucide-react";

interface FooterProps {
  setActiveTab: (tab: string) => void;
  contactInfo: {
    email: string;
    whatsapp: string;
    phone: string;
    address: string;
  };
}

export default function Footer({ setActiveTab, contactInfo }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#053a2c] text-emerald-100 border-t-4 border-brand-gold relative overflow-hidden transition-colors duration-300">
      {/* Decorative Islamic geometric background vector approximation */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-arabesque"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Academy Info */}
          <div className="space-y-4 col-span-1 md:col-span-1">
            <div className="flex items-center space-x-3" onClick={() => setActiveTab("home")}>
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-900 text-gold-400 border border-[#d4af37]">
                <BookOpen className="w-5 h-5 text-[#d4af37]" />
              </div>
              <h3 className="text-lg font-bold font-sans text-white tracking-wide">
                Online Uloom Islamyia Academy
              </h3>
            </div>
            <p className="text-sm text-emerald-200/80 leading-relaxed font-sans">
              Dedicated to delivering world-class Islamic learning and Quranic fluency online with interactive 1-on-1 certified native tutors.
            </p>
            <div className="flex items-center space-x-2 text-xs text-amber-400 font-mono">
              <Clock className="w-4 h-4 text-[#d4af37]" />
              <span>Classes running 24/7 globally</span>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div>
            <h4 className="text-brand-gold font-bold text-sm tracking-widest uppercase mb-4 font-mono border-b border-white/10 pb-2">
              QUICK NAVIGATION
            </h4>
            <ul className="space-y-2 text-sm text-emerald-200/80">
              <li>
                <button onClick={() => setActiveTab("home")} className="hover:text-brand-gold transition-colors">
                  Home Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("courses")} className="hover:text-brand-gold transition-colors">
                  Courses & Syllabi
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("fees")} className="hover:text-brand-gold transition-colors">
                  Pricing & Fees
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("result")} className="hover:text-brand-gold transition-colors">
                  Student Portal (Results)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab("about")} className="hover:text-brand-gold transition-colors">
                  About the Academy
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-brand-gold font-bold text-sm tracking-widest uppercase mb-4 font-mono border-b border-white/10 pb-2">
              GET IN TOUCH
            </h4>
            <ul className="space-y-3.5 text-sm text-emerald-200/80">
              <li className="flex items-start space-x-2.5">
                <Mail className="w-4.5 h-4.5 text-brand-gold mt-0.5 shrink-0" />
                <a href={`mailto:${contactInfo.email}`} className="hover:text-brand-gold transition-all break-all">
                  {contactInfo.email}
                </a>
              </li>
              <li className="flex items-start space-x-2.5">
                <Phone className="w-4.5 h-4.5 text-brand-gold mt-0.5 shrink-0" />
                <a href={`https://wa.me/${contactInfo.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-brand-gold transition-all">
                  WhatsApp: {contactInfo.whatsapp}
                </a>
              </li>
              <li className="flex items-start space-x-2.5">
                <Phone className="w-4.5 h-4.5 text-brand-gold mt-0.5 shrink-0" />
                <span>Call: {contactInfo.phone || "+92 317 6395007"}</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <MapPin className="w-4.5 h-4.5 text-brand-gold mt-0.5 shrink-0" />
                <span>{contactInfo.address}</span>
              </li>
            </ul>
          </div>

          {/* Islamic Prayer Reminder/Quote */}
          <div className="space-y-3">
            <h4 className="text-brand-gold font-bold text-sm tracking-widest uppercase mb-4 font-mono border-b border-white/10 pb-2">
              DIVINE INSPIRATION
            </h4>
            <p className="text-xs text-amber-100/90 italic font-serif leading-relaxed">
              "Say, 'O My Lord, increase me in knowledge.'"
            </p>
            <p className="text-xs text-emerald-300 font-mono text-right">- Surah Taha (20:114)</p>
            <div className="pt-2">
              <div className="flex space-x-3 justify-start">
                {/* Custom WhatsApp Button */}
                <a
                  href={`https://wa.me/${contactInfo.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-2 px-3/5 py-1.5 rounded bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-xs transition-colors shadow"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 text-center text-xs text-emerald-300/60 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <p>© {currentYear} Online Uloom Islamyia Academy. All rights reserved.</p>
          <p className="font-mono text-[10px] tracking-wider text-brand-gold">
            KNOWLEDGE • TAJWEED • HUFFADH • SCHOLARSHIP
          </p>
        </div>
      </div>
    </footer>
  );
}
