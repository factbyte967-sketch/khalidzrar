import React from "react";
import { Mail, Phone, MapPin, Heart, Target, Compass, Award, ExternalLink, ShieldCheck } from "lucide-react";

interface AboutUsProps {
  contactInfo: {
    email: string;
    whatsapp: string;
    phone: string;
    address: string;
  };
}

export default function AboutUs({ contactInfo }: AboutUsProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in space-y-16 pb-16">
      {/* 1. Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-green dark:text-brand-gold text-xs font-bold font-mono uppercase tracking-widest border border-brand-gold/20">
          <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" />
          <span>Our Legacy & Dedication</span>
        </span>
        <h2 className="text-3xl sm:text-4.5xl font-black text-brand-green dark:text-white tracking-tight font-serif">
          About Our Academy
        </h2>
        <div className="w-20 h-1 bg-brand-gold mx-auto rounded-full"></div>
        <p className="text-sm text-gray-500 dark:text-emerald-200">
          Bridging distance with technology to deliver traditional, authentic Islamic scholarship and Quranic recitation models globally.
        </p>
      </div>

      {/* 2. Mission & Vision Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Mission */}
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-brand-green/20 border border-brand-border dark:border-brand-border-dark shadow-sm flex flex-col space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center border border-brand-gold/20">
            <Target className="w-6 h-6 text-brand-gold" />
          </div>
          <h3 className="text-xl font-bold text-brand-green dark:text-white font-serif">Our Mission</h3>
          <p className="text-sm text-gray-500 dark:text-emerald-200/80 leading-relaxed">
            To provide high-quality, authentic, and accessible Quranic and Islamic education to Muslims worldwide. We utilize advanced interactive technology, pairing students with certified Qaris and scholars for rigorous learning of sacred sciences.
          </p>
        </div>

        {/* Vision */}
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-brand-green/20 border border-brand-border dark:border-brand-border-dark shadow-sm flex flex-col space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center border border-brand-gold/20">
            <Compass className="w-6 h-6 text-brand-gold" />
          </div>
          <h3 className="text-xl font-bold text-brand-green dark:text-white font-serif">Our Vision</h3>
          <p className="text-sm text-gray-500 dark:text-emerald-200/80 leading-relaxed">
            To become a leading global online institute that fosters academic excellence, spiritual purification, and beautiful Quranic recitation, enabling the next generation of Muslims to preserve their faith, values, and scholarship with pride and integrity.
          </p>
        </div>

        {/* Values */}
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-brand-green/20 border border-brand-border dark:border-brand-border-dark shadow-sm flex flex-col space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-gold/10 text-brand-green dark:text-brand-gold flex items-center justify-center border border-brand-gold/20">
            <Heart className="w-6 h-6 text-brand-gold" />
          </div>
          <h3 className="text-xl font-bold text-brand-green dark:text-white font-serif">Core Values</h3>
          <p className="text-sm text-gray-500 dark:text-emerald-200/80 leading-relaxed">
            Everything we do is guided by absolute **Sincerity (Ikhlas)**, strict adherence to **Orthodox Authenticity (Itqan)**, **Compassion** in pedagogy for young children, and total **Transparency** in operations.
          </p>
        </div>
      </section>

      {/* 3. Detailed Profile segment */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="relative">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-brand-gold to-brand-green opacity-20 blur-md"></div>
          <img
            src="https://images.unsplash.com/photo-1597935258735-e254c1839512?auto=format&fit=crop&q=80&w=800"
            alt="Mosque Symmetrical Architecture"
            className="w-full h-[320px] md:h-[400px] object-cover rounded-2xl shadow-md border border-brand-border dark:border-brand-border-dark"
          />
        </div>

        <div className="space-y-6">
          <span className="text-xs font-mono font-bold text-brand-gold uppercase tracking-widest block">
            HOW WE OPERATE
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-brand-green dark:text-white tracking-tight font-serif">
            Comprehensive Traditional Pedagogies
          </h3>
          <p className="text-sm text-gray-500 dark:text-emerald-200/90 leading-relaxed">
            Online Uloom Islamyia Academy was established to solve a growing problem for Muslim households in non-majority regions: the absence of qualified, structured, safe, and orthodox Islamic learning centers.
          </p>
          <p className="text-sm text-gray-500 dark:text-emerald-200/90 leading-relaxed">
            By hosting high-bandwidth, digital classroom models, we replicate the traditional physical 'Madrasah' atmosphere. Our teachers undergo thorough examination for proper lineage, articulation accuracy, and teaching temperament. We deliver customized progress cards, weekly retention trials, and structured certificates upon course graduation.
          </p>
          
          <div className="space-y-3 pt-2">
            <div className="flex items-center space-x-3 text-sm text-brand-green dark:text-emerald-200">
              <Award className="w-5 h-5 text-brand-gold" />
              <span className="font-bold font-serif">Sanad-Holding Quran Reciters</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-brand-green dark:text-emerald-200">
              <Award className="w-5 h-5 text-brand-gold" />
              <span className="font-bold font-serif">Complete Syllabi for Sibling Cohorts</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-brand-green dark:text-emerald-200">
              <Award className="w-5 h-5 text-brand-gold" />
              <span className="font-bold font-serif">Multi-Language Support (Urdu, English, Arabic)</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Complete Contact Details */}
      <section className="p-8 md:p-12 rounded-3xl bg-brand-gold/10 dark:bg-brand-green/30 border border-brand-border dark:border-brand-border-dark shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Contact Details Column */}
          <div className="space-y-6 lg:col-span-1">
            <div>
              <span className="text-xs font-mono font-bold text-brand-gold uppercase tracking-widest">
                ACADEMY ADDRESS BOOK
              </span>
              <h3 className="text-xl md:text-2xl font-black text-brand-green dark:text-white mt-1 font-serif">
                Contact Credentials
              </h3>
            </div>

            <div className="space-y-4 text-sm text-gray-600 dark:text-emerald-200">
              <div className="flex items-start space-x-3">
                <Mail className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-gray-400 font-mono font-bold">EMAIL ADDRESS:</span>
                  <a href={`mailto:${contactInfo.email}`} className="font-bold text-brand-green dark:text-white hover:underline break-all font-serif">
                    {contactInfo.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Phone className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-gray-400 font-mono font-bold">WHATSAPP CHAT:</span>
                  <a href={`https://wa.me/${contactInfo.whatsapp}`} target="_blank" rel="noreferrer" className="font-bold text-brand-green dark:text-white hover:underline font-serif">
                    {contactInfo.whatsapp}
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Phone className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-gray-400 font-mono font-bold">REGISTRATION PHONE:</span>
                  <span className="font-bold text-brand-green dark:text-white font-serif">{contactInfo.phone || "+92 317 6395007"}</span>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] text-gray-400 font-mono font-bold">PHYSICAL REGISTRATION HUB:</span>
                  <span className="font-bold text-brand-green dark:text-white leading-tight block font-serif">
                    {contactInfo.address}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Aesthetic Map Frame Placeholder */}
          <div className="lg:col-span-2 relative h-[280px] md:h-full rounded-2xl overflow-hidden border border-brand-border dark:border-brand-border-dark bg-brand-green/80 shadow-inner flex items-center justify-center">
            {/* Elegant stylized Map Graphic placeholder using styled divs representing a satellite network */}
            <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay" style={{ backgroundImage: `url(https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=800)` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-green via-brand-green/80 to-brand-green/60" />
            
            <div className="relative text-center p-6 space-y-4 z-10 max-w-sm">
              <MapPin className="w-10 h-10 text-brand-gold mx-auto animate-bounce" />
              <h4 className="font-bold text-white text-base font-serif">Global Online Service Coverage</h4>
              <p className="text-xs text-emerald-200/80 leading-relaxed">
                While our academic coordination center is based in Islamabad, Pakistan, our digital servers, certified teachers, and online classrooms cater to student clusters across the **United States**, **United Kingdom**, **Europe**, and **Gulf States** 24/7.
              </p>
              <div className="inline-flex items-center space-x-1 px-3 py-1 bg-brand-green/80 text-brand-gold border border-brand-gold/30 rounded font-mono text-[10px]">
                <span>SERVERS ACTIVE WORLDWIDE</span>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
