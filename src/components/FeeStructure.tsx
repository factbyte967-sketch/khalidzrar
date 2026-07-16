import React, { useState } from "react";
import { Search, Info, HelpCircle, BadgeCheck, Calculator, Coins } from "lucide-react";
import { Course } from "../types";

interface FeeStructureProps {
  courses: Course[];
  contactInfo: any;
}

export default function FeeStructure({ courses, contactInfo }: FeeStructureProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currency, setCurrency] = useState<"PKR" | "USD" | "GBP">("PKR");

  // Conversion rates (approximate for display)
  const exchangeRates = {
    PKR: 1,
    USD: 0.0036, // 1 PKR = 0.0036 USD
    GBP: 0.0028, // 1 PKR = 0.0028 GBP
  };

  const currencySymbols = {
    PKR: "Rs. ",
    USD: "$",
    GBP: "£",
  };

  const formatFee = (amountPKR: number) => {
    const rate = exchangeRates[currency];
    const converted = amountPKR * rate;
    if (currency === "PKR") {
      return `Rs. ${amountPKR.toLocaleString()}`;
    }
    return `${currencySymbols[currency]}${converted.toFixed(1)}`;
  };

  const filteredCourses = courses.filter((c) =>
    c.courseName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFeeInquiry = (courseName: string) => {
    const textMessage = encodeURIComponent(
      `Assalamu Alaikum Online Uloom Islamyia Academy,\nI would like to inquire about the payment methods and discount structures for the following course:\n\nCourse Name: ${courseName}\nPlease share overseas payment options.`
    );
    window.open(`https://wa.me/${contactInfo.whatsapp}?text=${textMessage}`, "_blank");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in space-y-10">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-green dark:text-brand-gold text-xs font-bold font-mono uppercase tracking-widest border border-brand-gold/20">
          <Coins className="w-3.5 h-3.5 text-brand-gold" />
          <span>Transparent Pricing</span>
        </span>
        <h2 className="text-3xl sm:text-4.5xl font-black text-brand-green dark:text-white tracking-tight font-serif">
          Academy Fee Structure
        </h2>
        <div className="w-20 h-1 bg-brand-gold mx-auto rounded-full"></div>
        <p className="text-sm text-gray-500 dark:text-emerald-200">
          We maintain transparent, accessible rates with no hidden costs. Select your preferred currency below to view regional estimates.
        </p>
      </div>

      {/* Currency Toggle & Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between max-w-4xl mx-auto bg-brand-bg dark:bg-brand-green/30 p-4 rounded-2xl border border-brand-border dark:border-brand-border-dark">
        {/* Currency Switcher */}
        <div className="flex items-center space-x-2 bg-white dark:bg-brand-green/35 p-1.5 rounded-xl border border-brand-border dark:border-brand-border-dark shrink-0">
          <span className="text-[10px] font-mono font-bold text-gray-400 px-2 uppercase">CURRENCY:</span>
          {(["PKR", "USD", "GBP"] as const).map((curr) => (
            <button
              key={curr}
              onClick={() => setCurrency(curr)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currency === curr
                  ? "bg-brand-green text-white dark:bg-brand-gold dark:text-brand-green"
                  : "text-gray-500 hover:text-brand-green dark:text-emerald-300 dark:hover:text-brand-gold"
              }`}
            >
              {curr}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="w-full md:max-w-xs relative shadow-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-brand-green/60 dark:text-brand-gold">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            id="fee-search-input"
            placeholder="Filter by course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-brand-border dark:border-brand-border-dark focus:outline-none focus:ring-1 focus:ring-brand-gold focus:border-brand-gold bg-white dark:bg-brand-green/20 text-brand-text dark:text-white text-xs"
          />
        </div>
      </div>

      {/* Pricing Table Content */}
      <div className="max-w-4xl mx-auto overflow-hidden rounded-2xl border border-brand-border dark:border-brand-border-dark shadow-md bg-white dark:bg-brand-green/30">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="fee-table">
            <thead>
              <tr className="bg-brand-green dark:bg-brand-green/80 text-white border-b border-brand-gold font-serif text-xs sm:text-sm">
                <th className="px-6 py-4.5 font-bold tracking-wide">Course</th>
                <th className="px-6 py-4.5 font-bold tracking-wide">Admission Fee</th>
                <th className="px-6 py-4.5 font-bold tracking-wide">Monthly Fee</th>
                <th className="px-6 py-4.5 font-bold tracking-wide">Duration</th>
                <th className="px-6 py-4.5 font-bold tracking-wide text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border dark:divide-brand-border-dark text-xs sm:text-sm">
              {filteredCourses.length > 0 ? (
                filteredCourses.map((course, idx) => (
                  <tr
                    key={course.id || idx}
                    className="hover:bg-brand-bg dark:hover:bg-brand-green/10 transition-colors"
                  >
                    <td className="px-6 py-4.5">
                      <span className="font-bold text-brand-green dark:text-white block font-serif">
                        {course.courseName}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 font-mono text-gray-500 dark:text-emerald-200">
                      {formatFee(course.admissionFee || 1000)}
                    </td>
                    <td className="px-6 py-4.5 font-mono">
                      <span className="font-extrabold text-brand-green dark:text-brand-gold">
                        {formatFee(course.fee)}
                      </span>
                    </td>
                    <td className="px-6 py-4.5">
                      <span className="inline-block px-2.5 py-1 rounded bg-brand-gold/10 text-brand-green dark:text-brand-gold font-mono text-xs border border-brand-gold/20">
                        {course.duration}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <button
                        onClick={() => handleFeeInquiry(course.courseName)}
                        className="px-3.5 py-1.5 rounded-lg bg-brand-green/10 hover:bg-brand-gold text-brand-green hover:text-white font-bold text-xs transition-colors cursor-pointer"
                      >
                        Inquire
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-gray-400 font-mono">
                    No matching course fees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Financial Assistance & Policies */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
        {/* Assistance */}
        <div className="p-6 rounded-2xl bg-[#FDFBF7] dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark flex items-start space-x-4 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center shrink-0 mt-0.5 border border-brand-gold/20">
            <Calculator className="w-5 h-5 text-brand-gold" />
          </div>
          <div>
            <h4 className="font-bold text-brand-green dark:text-white text-sm flex items-center font-serif">
              Sibling & Referral Discounts
            </h4>
            <p className="text-xs text-gray-500 dark:text-emerald-300 mt-1 leading-relaxed">
              We offer a **15% tuition concession** for the second sibling enrolled from the same household, and a **10% discount** when you refer a student who joins our active classes.
            </p>
          </div>
        </div>

        {/* Admission policies */}
        <div className="p-6 rounded-2xl bg-[#FDFBF7] dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark flex items-start space-x-4 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center shrink-0 mt-0.5 border border-brand-gold/20">
            <BadgeCheck className="w-5 h-5 text-brand-gold" />
          </div>
          <div>
            <h4 className="font-bold text-brand-green dark:text-white text-sm font-serif">
              Free Trial Guarantee
            </h4>
            <p className="text-xs text-gray-500 dark:text-emerald-300 mt-1 leading-relaxed">
              Admission fees are **only charged** after you complete your 3-day free trial sessions and decide to continue your formal curriculum classes with your matched Qari.
            </p>
          </div>
        </div>
      </div>

      {/* Billing Support Banner */}
      <section className="p-6 rounded-2xl bg-brand-gold/10 border border-brand-gold/20 dark:border-brand-border-dark flex flex-col md:flex-row items-center gap-6 justify-between max-w-4xl mx-auto">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 rounded-full bg-brand-gold/20 text-brand-gold flex items-center justify-center shrink-0 mt-0.5 border border-brand-gold/30">
            <Info className="w-5 h-5 text-brand-gold" />
          </div>
          <div>
            <h4 className="font-bold text-brand-green dark:text-white text-sm font-serif">Payment Methods Information</h4>
            <p className="text-xs text-gray-500 dark:text-emerald-200 mt-1">
              We support direct Local Bank Transfers, Easypaisa, JazzCash (for Pakistan), and secure online debit/credit cards, PayPal, and Stripe payment transfers for international overseas students.
            </p>
          </div>
        </div>
        <button
          onClick={() => handleFeeInquiry("General Payment Query")}
          className="px-4 py-2 rounded-lg bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-xs whitespace-nowrap cursor-pointer shadow"
        >
          Billing Support Chat
        </button>
      </section>
    </div>
  );
}
