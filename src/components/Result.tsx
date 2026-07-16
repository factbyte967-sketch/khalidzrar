import React, { useState } from "react";
import { Search, Download, AlertTriangle, CheckCircle2, FileText, Printer, Award, BookOpen, Clock } from "lucide-react";
import { Result as StudentResult } from "../types";

export default function Result() {
  const [rollNumber, setRollNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<any | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rollNumber.trim()) return;

    setLoading(true);
    setError(null);
    setSearchResult(null);

    try {
      const response = await fetch(`/api/results/search/${rollNumber.trim()}`);
      const data = await response.json();

      if (response.ok && data.success) {
        setSearchResult(data.result);
      } else {
        setError(data.message || "Failed to find result records for the provided roll number.");
      }
    } catch (err) {
      console.error("Search error:", err);
      setError("A connection error occurred. Please check your network and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Helper calculations
  const calculateTotals = () => {
    if (!searchResult || !searchResult.subjects) return { obtained: 0, total: 0, pct: 0 };
    const obtained = searchResult.subjects.reduce((acc: number, sub: any) => acc + sub.marks, 0);
    const total = searchResult.subjects.reduce((acc: number, sub: any) => acc + sub.totalMarks, 0);
    const pct = total > 0 ? (obtained / total) * 100 : 0;
    return { obtained, total, pct };
  };

  const getPercentageGrade = (pct: number) => {
    if (pct >= 90) return "A+";
    if (pct >= 80) return "A";
    if (pct >= 70) return "B";
    if (pct >= 60) return "C";
    if (pct >= 50) return "D";
    return "Fail";
  };

  const { obtained, total, pct } = calculateTotals();
  const calculatedGrade = getPercentageGrade(pct);

  // Trigger Print Friendly PDF Output
  const handlePrint = () => {
    const printContent = document.getElementById("printable-report-card");
    if (!printContent) return;

    const originalContent = document.body.innerHTML;
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Academic Transcript - ${searchResult.studentName}</title>
            <style>
              body { font-family: 'Courier New', Courier, monospace; color: #111; padding: 40px; margin: 0; line-height: 1.5; }
              .header-logo { font-size: 24px; font-weight: bold; text-align: center; color: #065f46; letter-spacing: 2px; }
              .sub-header { font-size: 11px; text-align: center; letter-spacing: 4px; color: #854d0e; font-weight: bold; margin-bottom: 30px; border-bottom: 2px double #065f46; padding-bottom: 15px; }
              .profile-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
              .profile-table td { padding: 8px 12px; font-size: 14px; border: 1px solid #ddd; }
              .profile-table td.label { font-weight: bold; background: #f9f9f9; width: 25%; }
              .marks-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              .marks-table th { background: #065f46; color: white; padding: 12px; text-align: left; font-size: 13px; border: 1px solid #065f46; }
              .marks-table td { padding: 12px; font-size: 13px; border: 1px solid #ddd; }
              .marks-table tr.total-row { font-weight: bold; background: #f9f9f9; }
              .footer-signature { margin-top: 60px; display: flex; justify-content: space-between; }
              .sig-box { border-top: 1px solid #333; width: 220px; text-align: center; font-size: 12px; padding-top: 6px; }
              .stamp-box { border: 3px double #065f46; width: 120px; height: 120px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold; color: #065f46; text-align: center; transform: rotate(-8deg); opacity: 0.85; margin: 0 auto; }
            </style>
          </head>
          <body>
            <div>
              <div class="header-logo">ONLINE ULOOM ISLAMYIA ACADEMY</div>
              <div class="sub-header">OFFICIAL ACADEMIC TRANSCRIPT PORTAL</div>
              
              <table class="profile-table">
                <tr>
                  <td class="label">Student Name</td>
                  <td>${searchResult.studentName}</td>
                  <td class="label">Roll Number</td>
                  <td><strong>${searchResult.rollNumber}</strong></td>
                </tr>
                <tr>
                  <td class="label">Father's Name</td>
                  <td>${searchResult.fatherName}</td>
                  <td class="label">Enrolled Course</td>
                  <td>${searchResult.course}</td>
                </tr>
                <tr>
                  <td class="label">Academic Session</td>
                  <td>${searchResult.session}</td>
                  <td class="label">Status</td>
                  <td>${searchResult.status}</td>
                </tr>
              </table>

              <h3 style="color:#065f46; margin-bottom: 10px;">Subject Wise Marksheets</h3>
              <table class="marks-table">
                <thead>
                  <tr>
                    <th>Subject Title</th>
                    <th style="width: 20%; text-align: center;">Marks Obtained</th>
                    <th style="width: 20%; text-align: center;">Total Marks</th>
                    <th style="width: 20%; text-align: center;">Subject Grade</th>
                  </tr>
                </thead>
                <tbody>
                  ${searchResult.subjects.map((sub: any) => `
                    <tr>
                      <td>${sub.subject}</td>
                      <td style="text-align: center;">${sub.marks}</td>
                      <td style="text-align: center;">${sub.totalMarks}</td>
                      <td style="text-align: center; font-weight: bold;">${sub.grade}</td>
                    </tr>
                  `).join("")}
                  <tr class="total-row">
                    <td>Aggregate Summary</td>
                    <td style="text-align: center;">${obtained}</td>
                    <td style="text-align: center;">${total}</td>
                    <td style="text-align: center; color: #065f46;">${calculatedGrade} (${pct.toFixed(1)}%)</td>
                  </tr>
                </tbody>
              </table>

              <div style="margin-top: 30px; border: 1px solid #eee; padding: 15px; border-radius: 8px; background: #fbfbfb;">
                <strong>Academic Remarks:</strong>
                <p style="font-size: 13px; color: #555; margin: 5px 0 0 0;">${searchResult.remarks || "No supplementary remarks recorded."}</p>
              </div>

              <div class="footer-signature">
                <div class="sig-box">
                  <br/>
                  <span style="font-size:10px; color:#666;">COORDINATOR SIGNATURE</span>
                </div>
                <div>
                  <div class="stamp-box">
                    ACADEMY<br/>SEAL & STAMP<br/>2026
                  </div>
                </div>
                <div class="sig-box">
                  <br/>
                  <span style="font-size:10px; color:#666;">REGISTRAR GENERAL</span>
                </div>
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in space-y-10">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-green dark:text-brand-gold text-xs font-bold font-mono uppercase tracking-widest border border-brand-gold/20">
          <FileText className="w-3.5 h-3.5 text-brand-gold" />
          <span>Student Transcript Portal</span>
        </span>
        <h2 className="text-3xl sm:text-4.5xl font-black text-brand-green dark:text-white tracking-tight font-serif">
          Verify Examination Results
        </h2>
        <div className="w-20 h-1 bg-brand-gold mx-auto rounded-full"></div>
        <p className="text-sm text-gray-500 dark:text-emerald-200">
          Lookup formal academic transcripts, marks cards, grades, and remarks. Input your official Academy Roll Number to fetch data.
        </p>
      </div>

      {/* Query Panel Form */}
      <div className="max-w-md mx-auto">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-green/60 dark:text-brand-gold">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              id="roll-number-input"
              required
              placeholder="Enter Roll No (e.g. AOU-2026-001)"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-brand-border dark:border-brand-border-dark focus:outline-none focus:ring-1 focus:ring-brand-gold focus:border-brand-gold bg-white dark:bg-brand-green/30 text-brand-text dark:text-white text-xs uppercase focus:ring-brand-gold/50 shadow-inner"
            />
          </div>
          <button
            type="submit"
            id="search-result-btn"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-brand-green hover:bg-brand-green-hover disabled:bg-brand-green/80 text-white font-bold text-xs transition-all shadow-md shrink-0 cursor-pointer"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {/* Info Helper Banner */}
        <div className="mt-3 text-[11px] text-gray-400 dark:text-emerald-300 font-mono text-center flex justify-center items-center gap-1.5">
          <span>Try Seed Roll Numbers:</span>
          <span className="font-bold text-brand-green dark:text-brand-gold cursor-pointer hover:underline" onClick={() => setRollNumber("AOU-2026-001")}>AOU-2026-001</span>
          <span>•</span>
          <span className="font-bold text-brand-green dark:text-brand-gold cursor-pointer hover:underline" onClick={() => setRollNumber("AOU-2026-002")}>AOU-2026-002</span>
        </div>
      </div>

      {/* Result Display Grid */}
      {loading && (
        <div className="max-w-2xl mx-auto p-12 text-center">
          <div className="w-12 h-12 border-4 border-brand-green border-t-brand-gold rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-mono text-gray-500 mt-4">Connecting to Database sheets...</p>
        </div>
      )}

      {error && !loading && (
        <div className="max-w-lg mx-auto p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-3.5">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h4 className="font-bold text-emerald-900 dark:text-white text-base">Lookup Error</h4>
          <p className="text-xs text-gray-500 dark:text-emerald-300 leading-relaxed">
            {error}
          </p>
        </div>
      )}

      {searchResult && !loading && (
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Transcript Display Card */}
          <div
            id="printable-report-card"
            className="p-6 md:p-8 rounded-3xl bg-[#FDFBF7] dark:bg-brand-green/20 border border-brand-border dark:border-brand-border-dark shadow-xl relative overflow-hidden"
          >
            {/* Elegant watermark */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] flex items-center justify-center">
              <BookOpen className="w-80 h-80 text-emerald-900" />
            </div>

            {/* Logo details */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-brand-border dark:border-brand-border-dark gap-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-brand-gold tracking-widest uppercase">
                  OFFICIAL MARKSHEET
                </span>
                <h3 className="text-lg md:text-xl font-black text-brand-green dark:text-white mt-1 leading-tight font-serif">
                  Online Uloom Islamyia Academy
                </h3>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-brand-gold/15 text-brand-green dark:text-brand-gold text-xs font-black font-mono border border-brand-gold/30">
                Roll No: {searchResult.rollNumber}
              </span>
            </div>

            {/* Profile Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-brand-border dark:border-brand-border-dark text-xs sm:text-sm">
              <div className="space-y-2">
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-mono">STUDENT NAME:</span>
                  <span className="font-bold text-brand-green dark:text-white font-serif">{searchResult.studentName}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-mono">FATHER NAME:</span>
                  <span className="font-bold text-brand-green dark:text-white font-serif">{searchResult.fatherName}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-mono">ENROLLED COURSE:</span>
                  <span className="font-bold text-brand-green dark:text-white font-serif">{searchResult.course}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="block text-[10px] text-gray-400 uppercase font-mono">SESSION:</span>
                    <span className="font-bold text-brand-green dark:text-white font-mono">{searchResult.session}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400 uppercase font-mono">STATUS:</span>
                    <span className="font-bold text-brand-green dark:text-brand-gold font-bold">{searchResult.status}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subject Marks Table */}
            <div className="py-6 space-y-4">
              <h4 className="font-bold text-brand-green dark:text-white text-sm flex items-center gap-1.5 font-serif">
                <Award className="w-4.5 h-4.5 text-brand-gold" />
                <span>Academic Record Breakdown</span>
              </h4>

              <div className="overflow-x-auto rounded-xl border border-brand-border dark:border-brand-border-dark">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-brand-green dark:bg-brand-green/80 text-white font-mono text-xs border-b border-brand-border dark:border-brand-border-dark">
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3 text-center">Marks</th>
                      <th className="px-4 py-3 text-center">Total</th>
                      <th className="px-4 py-3 text-center">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border dark:divide-brand-border-dark text-xs sm:text-sm text-brand-text dark:text-emerald-100">
                    {searchResult.subjects && searchResult.subjects.map((sub: any, idx: number) => (
                      <tr key={idx} className="hover:bg-brand-green/10">
                        <td className="px-4 py-3 font-medium font-serif">{sub.subject}</td>
                        <td className="px-4 py-3 text-center font-mono font-bold">{sub.marks}</td>
                        <td className="px-4 py-3 text-center font-mono text-gray-400">{sub.totalMarks}</td>
                        <td className="px-4 py-3 text-center font-mono font-black text-brand-green dark:text-brand-gold">
                          {sub.grade}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-brand-gold/10 font-bold border-t-2 border-brand-gold">
                      <td className="px-4 py-3 font-serif">Aggregate Summary</td>
                      <td className="px-4 py-3 text-center font-mono text-brand-green dark:text-brand-gold">{obtained}</td>
                      <td className="px-4 py-3 text-center font-mono text-gray-400">{total}</td>
                      <td className="px-4 py-3 text-center font-mono text-brand-green dark:text-brand-gold">
                        {calculatedGrade} ({pct.toFixed(1)}%)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Remarks Section */}
            <div className="p-4 rounded-xl bg-white dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark shadow-sm">
              <span className="block text-[10px] text-gray-400 uppercase font-mono mb-1">GENERAL REMARKS:</span>
              <p className="text-xs text-gray-600 dark:text-emerald-200 leading-relaxed italic">
                "{searchResult.remarks || "No additional comments recorded. Student demonstrates exemplary behavior."}"
              </p>
            </div>

            {/* Official seal mock details for transcript vibe */}
            <div className="pt-6 mt-6 border-t border-brand-border dark:border-brand-border-dark flex justify-between items-center text-[10px] text-gray-400 font-mono">
              <span>Date Issued: July 2026</span>
              <span className="text-brand-gold font-bold">DIGITALLY SIGNED TRANSCRIPT</span>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex justify-center gap-4">
            <button
              onClick={handlePrint}
              id="download-pdf-btn"
              className="px-6 py-3 rounded-xl bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-xs flex items-center space-x-2 shadow cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Download Transcript PDF</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
