import React, { useState, useEffect, useRef, createContext, useContext, useCallback } from "react";
import { BrowserRouter, Routes, Route, Link, useParams } from "react-router-dom";
import "./App.css";

// ═══════════════════════════════════════════
// GOOGLE OAUTH — Replace with your Client ID
// Get it from console.cloud.google.com
// ═══════════════════════════════════════════
const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

// ═══════════════════════════════════════════
// THEME CONTEXT
// ═══════════════════════════════════════════
const ThemeCtx = createContext();
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("kx-theme");
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("kx-theme", theme);
  }, [theme]);
  const toggle = () => setTheme(t => t === "dark" ? "light" : "dark");
  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>;
}
const useTheme = () => useContext(ThemeCtx);

// ═══════════════════════════════════════════
// AUTH CONTEXT — localStorage only, no backend
// ═══════════════════════════════════════════
const AuthCtx = createContext();
function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("kx-user")); } catch { return null; }
  });
  const signIn = (userData) => {
    localStorage.setItem("kx-user", JSON.stringify(userData));
    setUser(userData);
  };
  const signOut = () => {
    localStorage.removeItem("kx-user");
    setUser(null);
  };
  return <AuthCtx.Provider value={{ user, signIn, signOut }}>{children}</AuthCtx.Provider>;
}
const useAuth = () => useContext(AuthCtx);

// ═══════════════════════════════════════════
// PREMIUM DOMAIN ICONS — Animated SVGs
// ═══════════════════════════════════════════
const DomainIcons = {
  ai: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.8" className="icon-pulse-el"/>
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke={color} strokeWidth="1.8" strokeLinecap="round" className="icon-spin-ray"/>
      <path d="M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M16.3 7.7l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke={color} strokeWidth="1.4" strokeLinecap="round" className="icon-spin-ray"/>
    </svg>
  ),
  ml: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 17L8 11L12 14L16 8L21 12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="icon-draw"/>
      <circle cx="8" cy="11" r="1.8" fill={color} className="icon-node"/>
      <circle cx="12" cy="14" r="1.8" fill={color} className="icon-node"/>
      <circle cx="16" cy="8" r="1.8" fill={color} className="icon-node"/>
    </svg>
  ),
  iot: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="2.5" fill={color} className="icon-pulse-el"/>
      <path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7" stroke={color} strokeWidth="1.6" strokeLinecap="round" className="icon-wave"/>
      <path d="M5.5 5.5a9.5 9.5 0 0 0 0 13M18.5 5.5a9.5 9.5 0 0 1 0 13" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity=".5" className="icon-wave-outer"/>
    </svg>
  ),
  cyber: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2L4 6V12C4 16.4 7.4 20.5 12 22C16.6 20.5 20 16.4 20 12V6L12 2Z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" className="icon-shield"/>
      <path d="M9 12L11 14L15 10" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  fullstack: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 9L4 12L8 15" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="icon-bracket"/>
      <path d="M16 9L20 12L16 15" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="icon-bracket"/>
      <path d="M14 6L10 18" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity=".7"/>
    </svg>
  ),
  cloud: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M18 10h-1.3A7 7 0 1 0 6 17h12a3 3 0 0 0 0-7z" stroke={color} strokeWidth="1.7" strokeLinejoin="round" className="icon-cloud-float"/>
    </svg>
  ),
  quantum: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.5" className="icon-orbit1"/>
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.5" transform="rotate(60 12 12)" className="icon-orbit2"/>
      <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke={color} strokeWidth="1.5" transform="rotate(-60 12 12)" className="icon-orbit3"/>
      <circle cx="12" cy="12" r="2" fill={color} className="icon-pulse-el"/>
    </svg>
  ),
  embedded: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" stroke={color} strokeWidth="1.7" className="icon-chip"/>
      <path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  ),
  data: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="14" width="4" height="7" rx="1" fill={color} opacity=".5" className="icon-bar1"/>
      <rect x="10" y="9" width="4" height="12" rx="1" fill={color} opacity=".7" className="icon-bar2"/>
      <rect x="17" y="4" width="4" height="17" rx="1" fill={color} className="icon-bar3"/>
    </svg>
  ),
  ev: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M23 7H14L10 17H1" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="icon-bolt"/>
      <path d="M13 2v5M11 17v5" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity=".5"/>
    </svg>
  ),
  automation: ({ color }) => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.7" className="icon-gear-center"/>
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke={color} strokeWidth="1.6" strokeLinecap="round" className="icon-spin-ray"/>
    </svg>
  ),
};

// ═══════════════════════════════════════════
// KELVORNEX DATA — From Brochure
// ═══════════════════════════════════════════
const DOMAINS = [
  { id:"ai", title:"Artificial Intelligence", desc:"Build intelligent systems that perceive, reason, and act in real-world environments. From NLP to computer vision, go from theory to production.", color:"#1d6aff" },
  { id:"ml", title:"Machine Learning & Deep Learning", desc:"Neural architectures, model training pipelines, and production ML deployment at scale. Torch, TensorFlow, HuggingFace and beyond.", color:"#4f46e5" },
  { id:"iot", title:"Internet of Things (IoT)", desc:"Connect physical devices, sensors, and actuators with intelligent firmware and cloud backends. Build smart systems end-to-end.", color:"#0891b2" },
  { id:"cyber", title:"Cybersecurity & Ethical Hacking", desc:"Penetration testing, threat modeling, OWASP top 10, and secure system design. Train like an attacker, defend like a professional.", color:"#dc2626" },
  { id:"fullstack", title:"Full Stack Software Development", desc:"End-to-end web and mobile development — React, Node.js, databases, and cloud deployment. Ship real products from day one.", color:"#059669" },
  { id:"cloud", title:"Cloud Computing", desc:"AWS, Azure, GCP architecture, containers, serverless, and FinOps practices. Get certified. Build scalable systems.", color:"#d97706" },
  { id:"quantum", title:"Quantum Computing", desc:"Quantum algorithms, Qiskit, quantum circuits, and real-world quantum advantage. Be ahead of the next computing revolution.", color:"#7c3aed" },
  { id:"embedded", title:"Embedded Systems", desc:"Microcontrollers, RTOS, hardware-software co-design, and rapid prototyping. Bridge the physical and digital worlds.", color:"#65a30d" },
  { id:"data", title:"Data Science & Analytics", desc:"Python, Pandas, statistical modeling, visualization, and business intelligence. Turn raw data into career-defining insights.", color:"#ea580c" },
  { id:"ev", title:"Electric Vehicle Technology", desc:"EV powertrain, battery management systems, charging infrastructure design, and power electronics for the future of mobility.", color:"#0d9488" },
  { id:"automation", title:"Industrial Automation & PLC", desc:"SCADA, PLC programming, robotics integration, and Industry 4.0 deployments. The future of manufacturing runs on this.", color:"#4f46e5" },
];

const EVENTS = [
  // ── UPCOMING 2026 EVENTS ──────────────────────────────────────────
  {
    id:"quantum-bec-2026",
    title:"Quantum Computing Workshop — BEC",
    type:"Workshop",
    date:"March 9–14, 2026",
    location:"Bapatla Engineering College",
    deadline:"March 7, 2026",
    prize:"Certificate",
    badge:"Private Event",
    desc:"Intensive 1-week hands-on workshop on Quantum Computing — covering qubits, quantum gates, Qiskit programming, and real quantum circuit design. Exclusively for BEC students. Limited seats, apply early.",
    spots:"BEC Students Only",
    color:"linear-gradient(135deg,#0d0a2a,#1a0d3c)",
    link:"https://kelvornex.in",
    isPrivate: true,
  },
  {
    id:"ideathon-bec-2026",
    title:"Ideathon — Bapatla Engineering College",
    type:"Ideathon",
    date:"March 16, 2026",
    location:"Bapatla Engineering College",
    deadline:"March 14, 2026",
    prize:"Trophies & Certificates",
    badge:"Private Event",
    desc:"Campus-level Ideathon exclusively for BEC students. Pitch your most innovative idea across AI, sustainability, smart infrastructure, and social impact. Individual or team of 2–4. Top ideas get Kelvornex incubation mentorship.",
    spots:"BEC Students Only",
    color:"linear-gradient(135deg,#0a1f2a,#0d2a3c)",
    link:"https://kelvornex.in",
    isPrivate: true,
  },
  {
    id:"hackathon-bec-2026",
    title:"Hackathon — Bapatla Engineering College",
    type:"Hackathon",
    date:"March 17, 2026",
    location:"Bapatla Engineering College",
    deadline:"March 15, 2026",
    prize:"Trophies & Certificates",
    badge:"Private Event",
    desc:"Full-day campus hackathon for BEC students — build fast, ship real. AI, IoT, web, and embedded tracks. Teams of 2–4. Kelvornex mentors on ground throughout the event. Winning projects get portfolio support.",
    spots:"BEC Students Only",
    color:"linear-gradient(135deg,#0a2a0d,#0d3012)",
    link:"https://kelvornex.in",
    isPrivate: true,
  },
  {
    id:"ms-fabric-2026",
    title:"Microsoft Fabric Workshop",
    type:"Workshop",
    date:"March 28–29, 2026",
    location:"Microsoft Campus, Hyderabad",
    deadline:"March 22, 2026",
    prize:"Microsoft Certificate",
    desc:"2-day deep-dive workshop on Microsoft Fabric — the unified analytics platform. Covering data engineering, data science, real-time analytics, and Power BI within a single SaaS ecosystem. Conducted at Microsoft's Hyderabad campus by Microsoft engineers.",
    spots:"Limited seats",
    color:"linear-gradient(135deg,#001a2e,#0078D410)",
    link:"https://kelvornex.in",
    isMicrosoft: true,
  },
  {
    id:"centralized-hack-2026",
    title:"Centralized 24-Hour Hackathon",
    type:"Hackathon",
    date:"April 13, 2026",
    location:"Hyderabad",
    deadline:"April 8, 2026",
    prize:"₹50,000 Prize Pool",
    desc:"Kelvornex's flagship 24-hour centralized hackathon — open to all college students across India. Entry fee ₹500 per team. Compete across AI, IoT, Full Stack, and Cybersecurity tracks. Win from a ₹50,000 prize pool. Real judges, real stakes, real impact.",
    spots:"Open Registration",
    entryFee:"₹500 / team",
    color:"linear-gradient(135deg,#1a0a00,#2a1200)",
    link:"https://kelvornex.in",
  },
  // ── FLAGSHIP 2025 EVENTS ──────────────────────────────────────────
  { id:"ideathon-2025", title:"National Ideathon 2025", type:"Ideathon", date:"May 15–16, 2025", location:"Hyderabad + Virtual", deadline:"May 8, 2025", prize:"₹5 Lakhs", desc:"Generate breakthrough ideas across AI, sustainability, and social impact. Open to all college students — individual or team of up to 4. Top 3 ideas get incubation support and patent assistance.", spots:"2,000 participants", color:"linear-gradient(135deg,#0d1f3c,#0d2a4a)", link:"https://kelvornex.in" },
  { id:"hackathon-2025", title:"KelvoHack 2025", type:"Hackathon", date:"June 20–22, 2025", location:"Bangalore + Live Stream", deadline:"June 10, 2025", prize:"₹15 Lakhs", desc:"72-hour build marathon — AI, IoT, EV Tech, and Full Stack tracks. Form teams of 2–5. Industry experts from Microsoft, Google, and Flipkart serve as mentors and judges throughout.", spots:"1,500 teams", color:"linear-gradient(135deg,#0d2a1a,#0d2818)", link:"https://kelvornex.in" },
  { id:"bootcamp-july", title:"Industry 4.0 Bootcamp", type:"Training", date:"July 7 – August 17, 2025", location:"Online — Live + Recorded", deadline:"June 30, 2025", prize:"₹3,000 Early Bird", desc:"6-week intensive bootcamp covering AI, Cloud, IoT, and Embedded Systems with hands-on project delivery, daily mentor sessions, and internship placement guarantee.", spots:"500 seats", color:"linear-gradient(135deg,#1f0d3c,#1a0d28)", link:"https://kelvornex.in" },
  { id:"patent-workshop", title:"Patent Filing Workshop", type:"Workshop", date:"August 3, 2025", location:"Chennai + Virtual", deadline:"July 28, 2025", prize:"Free Entry", desc:"Learn the complete patent documentation and filing process — from ideation to publication. Kelvornex has facilitated 30+ student patents. Join to protect your innovation.", spots:"Unlimited virtual", color:"linear-gradient(135deg,#2a0d1a,#1f0d14)", link:"https://kelvornex.in" },
  { id:"startup-summit", title:"Startup Pitch Summit", type:"Competition", date:"September 12, 2025", location:"Mumbai + Virtual", deadline:"Sept 1, 2025", prize:"Investor Access", desc:"Pitch your startup idea to a panel of VCs, angel investors, and corporate innovation leads. Top 5 startups receive seed funding consideration and Kelvornex incubation support.", spots:"100 teams", color:"linear-gradient(135deg,#0d1a2a,#0d1520)", link:"https://kelvornex.in" },
  { id:"placement-drive", title:"Industry Placement Drive", type:"Career", date:"October 4, 2025", location:"Hyderabad + Virtual", deadline:"Sept 20, 2025", prize:"Guaranteed Interviews", desc:"Live hiring event with 80+ MNC and startup recruiters. Students showcase portfolios, sit mock interviews, and receive real offer letters. Exclusive to Kelvornex certified graduates.", spots:"800 student passes", color:"linear-gradient(135deg,#1a150d,#1a1208)", link:"https://kelvornex.in" },
];

const GALLERY_ITEMS = [
  { id:1, title:"KelvoHack 2024 — 72hrs of Building", event:"KelvoHack 2024", month:"March 2024", span:"wide", color:"linear-gradient(135deg,#0d1f3c,#0a1428)" },
  { id:2, title:"Patent Celebration Night", event:"Patent Awards 2024", month:"June 2024", span:"tall", color:"linear-gradient(135deg,#0a2215,#081a0f)" },
  { id:3, title:"Graduation & Certification Day", event:"Cohort 7 Graduation", month:"August 2024", span:"normal", color:"linear-gradient(135deg,#1f0d3c,#180a28)" },
  { id:4, title:"Hands-On IoT Workshop", event:"IoT Bootcamp 2024", month:"April 2024", span:"normal", color:"linear-gradient(135deg,#0d2a0d,#082008)" },
  { id:5, title:"Industry Placement Drive 2024", event:"Placement Drive 2024", month:"October 2024", span:"wide", color:"linear-gradient(135deg,#1a0d2a,#140a20)" },
  { id:6, title:"Women in Innovation Summit", event:"WiI Summit 2024", month:"November 2024", span:"normal", color:"linear-gradient(135deg,#0d2a1a,#082015)" },
  { id:7, title:"National Ideathon Finals", event:"Ideathon 2024", month:"December 2024", span:"normal", color:"linear-gradient(135deg,#0d1a2a,#0a1520)" },
  { id:8, title:"Startup Demo Day", event:"Startup Summit 2024", month:"September 2024", span:"tall", color:"linear-gradient(135deg,#1a2a1f,#142018)" },
];

const TEAM = [
  { name:"Prem Sai Reddy Kolli", role:"Founder & CEO", bio:"Visionary behind Kelvornex's mission to bridge academia and industry. 12+ years building innovation ecosystems across top engineering colleges in India. Connects students with world-class MNC mentors and real problem statements.", expertise:["EdTech Innovation","Industry 4.0","Startup Incubation"], initials:"PK", linkedin:"https://www.linkedin.com/in/prem-sai-reddy-kolli" },
  { name:"Yogi Kota", role:"Head of Curriculum", bio:"Curriculum architect with deep expertise in Industry 4.0 technologies. Designed training modules adopted by 200+ institutions. Former consultant for Microsoft and Infosys innovation labs.", expertise:["Curriculum Design","AI/ML Programs","Corporate Training"], initials:"YK", linkedin:"https://www.linkedin.com/in/yogi-kota" },
  { name:"Nazeer Shaik", role:"Head of Partnerships", bio:"Manages Kelvornex's MNC relationships with Flipkart, Microsoft, IBM, Google, and 80+ companies. Negotiates internship pipelines, live project opportunities, and placement guarantees for students.", expertise:["MNC Partnerships","Placement Programs","Startup Connects"], initials:"NS", linkedin:"https://www.linkedin.com/in/nazeer-shaik" },
];

const EXPERTS = [
  { name:"Mounica Annapurna", company:"Microsoft", companyColor:"#0078D4", exp:"6y", role:"Data Expert — Microsoft Fabric", domain:"Data Science & Analytics", bio:"Microsoft Fabric specialist driving enterprise data transformation at scale. Mentors Kelvornex students on real-world data engineering, Power BI, and analytics pipelines.", linkedin:"https://www.linkedin.com/in/mounica-annapurna" },
  { name:"Abhigyan Mishra", company:"IBM", companyColor:"#006699", exp:"8y", role:"Quantum Computing Specialist", domain:"Quantum Computing", bio:"Quantum computing researcher at IBM, working on Qiskit and near-term quantum algorithms. Guides Kelvornex students through quantum circuit design and real IBM hardware execution.", linkedin:"https://www.linkedin.com/in/abhigyan-mishra" },
  { name:"Industry Expert", company:"Google", companyColor:"#4285F4", exp:"13y", role:"ML Engineering Lead", domain:"Artificial Intelligence", bio:"Led AI product teams at Google, shipping models to 1B+ users. Mentors Kelvornex students on real ML deployment pipelines.", linkedin:"https://linkedin.com" },
  { name:"Industry Expert", company:"Flipkart", companyColor:"#F7A800", exp:"9y", role:"Engineering Manager", domain:"Full Stack Development", bio:"Built Flipkart's high-scale backend handling 50M+ daily transactions. Hosts live project sessions for Kelvornex cohorts.", linkedin:"https://linkedin.com" },
  { name:"Industry Expert", company:"Rippling", companyColor:"#FF4B00", exp:"8y", role:"Staff Engineer", domain:"Enterprise SaaS", bio:"Built distributed payroll systems at Rippling serving 10K+ companies. Mentors Kelvornex students on system design fundamentals.", linkedin:"https://linkedin.com" },
  { name:"Industry Expert", company:"Hero MotoCorp", companyColor:"#c41c00", exp:"16y", role:"VP Engineering", domain:"EV Technology", bio:"Leads EV powertrain R&D at Hero. Brings real automotive engineering challenges to Kelvornex's EV Technology track.", linkedin:"https://linkedin.com" },
  { name:"Industry Expert", company:"Infosys", companyColor:"#007CC3", exp:"12y", role:"Innovation Consultant", domain:"Digital Transformation", bio:"Delivered 60+ digital transformation projects across Fortune 500 clients. Curates Kelvornex's automation curriculum.", linkedin:"https://linkedin.com" },
  { name:"Industry Expert", company:"TCS", companyColor:"#0a4b94", exp:"10y", role:"Data Science Lead", domain:"Data Analytics", bio:"Built TCS's global data analytics practice. Conducts live data challenges and hackathons exclusively for Kelvornex students.", linkedin:"https://linkedin.com" },
];

// Partners — Clearbit PNG logos (no SVG)
const PARTNERS = [
  { name:"Google",      tier:"Platinum", color:"#4285F4", logo:"https://logo.clearbit.com/google.com" },
  { name:"Microsoft",   tier:"Platinum", color:"#0078D4", logo:"https://logo.clearbit.com/microsoft.com" },
  { name:"IBM",         tier:"Gold",     color:"#006699", logo:"https://logo.clearbit.com/ibm.com" },
  { name:"Flipkart",    tier:"Gold",     color:"#F7A800", logo:"https://logo.clearbit.com/flipkart.com" },
  { name:"Rippling",    tier:"Gold",     color:"#FF4B00", logo:"https://logo.clearbit.com/rippling.com" },
  { name:"Hero MotoCorp",tier:"Silver",  color:"#c41c00", logo:"https://logo.clearbit.com/heromotocorp.com" },
  { name:"Infosys",     tier:"Silver",   color:"#007CC3", logo:"https://logo.clearbit.com/infosys.com" },
  { name:"TCS",         tier:"Silver",   color:"#0a4b94", logo:"https://logo.clearbit.com/tcs.com" },
  { name:"Wipro",       tier:"Community",color:"#341e52", logo:"https://logo.clearbit.com/wipro.com" },
  { name:"HDFC Bank",   tier:"Community",color:"#004C8F", logo:"https://logo.clearbit.com/hdfcbank.com" },
];

const TESTIMONIALS = [
  { name:"Ravi Shankar T.", role:"Placed at Google — SDE II", college:"NIT Warangal", avatar:"RS", stars:5, text:"Before Kelvornex I had zero confidence in my technical skills. The AI/ML program was brutally practical — we built and shipped real models. Google interview took 3 rounds. I cleared all three. Kelvornex is the difference between a theory student and an engineer.", outcome:"₹28 LPA package at Google", linkedin:"https://linkedin.com" },
  { name:"Priya Lakshmi M.", role:"IoT Engineer — Bosch", college:"BITS Hyderabad", avatar:"PL", stars:5, text:"The IoT bootcamp wasn't just workshops — we built a smart agriculture prototype from scratch. That project featured in my Bosch interview. The industry mentors are the real deal. They have actually shipped the things they teach you.", outcome:"Internship → Full-time offer", linkedin:"https://linkedin.com" },
  { name:"Aravind Nair", role:"Startup Founder — AgriSense AI", college:"IIT Madras", avatar:"AN", stars:5, text:"Kelvornex helped me file my first patent at age 21. The startup support — from legal to pitching — is unmatched. AgriSense AI is now seed-funded at ₹80L. Everything started at a Kelvornex ideathon where my idea placed first.", outcome:"₹80L seed funded startup", linkedin:"https://linkedin.com" },
  { name:"Deepthi Reddy", role:"Data Scientist — Amazon", college:"Osmania University", avatar:"DR", stars:5, text:"Coming from a Tier-2 college, I was unsure if I could compete with IITians. The Kelvornex Data Science track levelled the playing field entirely. Amazon's SDE assessment felt straightforward after the rigour of this curriculum.", outcome:"Amazon — ₹22 LPA", linkedin:"https://linkedin.com" },
];

const UNIVERSITY_BENEFITS = [
  { icon:"🏛", t:"Establish Innovation & R&D Culture", d:"Transform your campus into a hub of research, patents, and product development that attracts top students and faculty." },
  { icon:"📋", t:"Improve NAAC / NBA Scores", d:"Our programs directly improve accreditation indicators with documented outcomes, publications, and innovation metrics." },
  { icon:"💼", t:"Boost Placement Readiness", d:"Students graduate industry-ready, lifting placement rates and package averages across all engineering disciplines." },
  { icon:"🚀", t:"Enable Startup Incubation", d:"Launch an on-campus incubator backed by Kelvornex's mentor network, investor connects, and legal support framework." },
  { icon:"🤝", t:"Access to Industry Mentors", d:"Your students get 1-on-1 guidance from senior engineers at Google, Microsoft, Flipkart, IBM, and 80+ partner companies." },
  { icon:"📄", t:"Patent Portfolio for Institution", d:"We've published 30+ student patents. Your institution gets co-authorship credit, portfolio value, and research credibility." },
  { icon:"🌐", t:"Industry-Aligned Campus", d:"Position your college as the go-to campus for MNC recruitment, innovation partnerships, and national hackathon victories." },
];

// ═══════════════════════════════════════════
// QUANTUM CIRCUIT CURSOR — EdTech Advanced
// ═══════════════════════════════════════════
function QuantumCursor() {
  const coreRef = useRef(null);
  const ringRef = useRef(null);
  const trailRef = useRef(null);
  const canvasRef = useRef(null);
  const mouse = useRef({ x: -300, y: -300 });
  const ringPos = useRef({ x: -300, y: -300 });
  const trailPos = useRef({ x: -300, y: -300 });
  const particles = useRef([]);
  const nodes = useRef([]);
  const raf = useRef(null);
  const isHover = useRef(false);
  const angle = useRef(0);

  useEffect(() => {
    const core = coreRef.current;
    const ring = ringRef.current;
    const trail = trailRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const onMove = (e) => {
      const x = e.clientX, y = e.clientY;
      mouse.current = { x, y };
      core.style.transform = `translate3d(${x - 5}px,${y - 5}px,0)`;

      if (Math.random() > 0.5) {
        const colors = ["#1d6aff","#3b82f6","#60a5fa","#93c5fd","#ffffff","#a5f3fc","#6366f1"];
        particles.current.push({
          x, y,
          vx: (Math.random() - 0.5) * 2.5,
          vy: (Math.random() - 0.5) * 2.5 - 0.8,
          life: 1,
          decay: 0.035 + Math.random() * 0.03,
          size: 0.8 + Math.random() * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          shape: Math.random() > 0.7 ? "square" : "circle",
        });
      }
      if (Math.random() > 0.78) {
        nodes.current.push({ x, y, life: 1, decay: 0.01, r: 2 + Math.random() * 4 });
      }
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const onOver = (e) => {
      if (e.target.closest("a,button,[data-hover]")) {
        isHover.current = true;
        core.classList.add("qc-hover");
        ring.classList.add("qr-hover");
      }
    };
    const onOut = (e) => {
      if (!e.relatedTarget?.closest("a,button,[data-hover]")) {
        isHover.current = false;
        core.classList.remove("qc-hover");
        ring.classList.remove("qr-hover");
      }
    };
    document.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseout", onOut, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      angle.current += 0.06;

      // Lerp ring
      ringPos.current.x += (mouse.current.x - ringPos.current.x) * 0.12;
      ringPos.current.y += (mouse.current.y - ringPos.current.y) * 0.12;
      ring.style.transform = `translate3d(${ringPos.current.x - 20}px,${ringPos.current.y - 20}px,0) rotate(${angle.current * 2}deg)`;

      // Lerp trail (slower)
      trailPos.current.x += (mouse.current.x - trailPos.current.x) * 0.06;
      trailPos.current.y += (mouse.current.y - trailPos.current.y) * 0.06;
      trail.style.transform = `translate3d(${trailPos.current.x - 30}px,${trailPos.current.y - 30}px,0)`;

      // Draw circuit connections between nodes
      const ns = nodes.current;
      for (let i = 0; i < ns.length; i++) {
        for (let j = i + 1; j < ns.length; j++) {
          const dx = ns[j].x - ns[i].x, dy = ns[j].y - ns[i].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 100) {
            const alpha = (1 - dist / 100) * ns[i].life * ns[j].life * 0.4;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = "#1d6aff";
            ctx.lineWidth = 0.8;
            ctx.setLineDash([4, 5]);
            ctx.lineDashOffset = -angle.current * 3;
            ctx.beginPath();
            ctx.moveTo(ns[i].x, ns[i].y);
            // Right-angle circuit path
            const mx = (ns[i].x + ns[j].x) / 2;
            ctx.lineTo(mx, ns[i].y);
            ctx.lineTo(mx, ns[j].y);
            ctx.lineTo(ns[j].x, ns[j].y);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Draw circuit nodes
      nodes.current = nodes.current.filter(n => n.life > 0);
      for (const n of nodes.current) {
        n.life -= n.decay;
        ctx.save();
        ctx.globalAlpha = n.life * 0.8;
        // Square node
        ctx.fillStyle = "#1d6aff";
        ctx.shadowColor = "#3b82f6";
        ctx.shadowBlur = 12;
        ctx.fillRect(n.x - n.r/2, n.y - n.r/2, n.r, n.r);
        ctx.restore();
      }

      // Draw particles
      particles.current = particles.current.filter(p => p.life > 0);
      for (const p of particles.current) {
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.04; p.life -= p.decay;
        ctx.save();
        ctx.globalAlpha = p.life * 0.9;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        if (p.shape === "square") {
          ctx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
        } else {
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      raf.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="qc-canvas" />
      <div ref={coreRef} className="qc-core" />
      <div ref={ringRef} className="qc-ring" />
      <div ref={trailRef} className="qc-trail" />
    </>
  );
}

// ═══════════════════════════════════════════
// GOOGLE SIGN-IN MODAL — No backend needed
// ═══════════════════════════════════════════
function GoogleSignIn({ onClose }) {
  const { signIn } = useAuth();
  const { theme } = useTheme();

  const handleGoogleSignIn = useCallback(() => {
    const g = window.google;
    if (!g) {
      alert("Google Sign-In SDK not loaded. Ensure the Google script tag is in index.html and your CLIENT_ID is set in App.js.");
      return;
    }
    g.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "email profile openid",
      callback: (resp) => {
        if (resp.error) { console.error("Google OAuth error:", resp.error); return; }
        fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${resp.access_token}`)
          .then(r => r.json())
          .then(info => {
            signIn({ name: info.name, email: info.email, picture: info.picture, sub: info.sub });
            onClose();
          })
          .catch(console.error);
      },
    }).requestAccessToken();
  }, [signIn, onClose]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Sign In">
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="modal-logo">
          <img
            key={theme}
            src={theme === "dark" ? "/whitelogo.jpeg" : "/blacklogo.jpeg"}
            alt="Kelvornex"
            className="modal-brand-img"
            onError={e => { e.target.style.display="none"; }}
          />
          <span className="modal-brand-txt">Kelvornex</span>
        </div>
        <h2 className="modal-title">Welcome to Kelvornex</h2>
        <p className="modal-sub">Sign in to access courses, upcoming events, and your personal learning dashboard.</p>
        <button className="google-btn" onClick={handleGoogleSignIn}>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>
        <p className="modal-note">
          By signing in you agree to our{" "}
          <a href="/terms" onClick={e => e.preventDefault()}>Terms of Service</a> and{" "}
          <a href="/privacy" onClick={e => e.preventDefault()}>Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// SCROLL REVEAL HOOK
// ═══════════════════════════════════════════
function useReveal() {
  useEffect(() => {
    const tid = setTimeout(() => {
      const els = document.querySelectorAll(".sr:not(.sr-in)");
      const ob = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("sr-in"); ob.unobserve(e.target); }});
      }, { threshold: 0.06, rootMargin: "0px 0px -20px 0px" });
      els.forEach(el => ob.observe(el));
      return () => ob.disconnect();
    }, 60);
    return () => clearTimeout(tid);
  });
}

// Animated counter
function Counter({ target, suffix = "" }) {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  const done = useRef(false);
  useEffect(() => {
    const ob = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !done.current) {
        done.current = true;
        const t0 = Date.now();
        const tick = () => {
          const p = Math.min((Date.now() - t0) / 1800, 1);
          setN(Math.floor((1 - Math.pow(1-p, 3)) * target));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.5 });
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, [target]);
  return <span ref={ref}>{n.toLocaleString()}{suffix}</span>;
}

// SVG Icons
const Arr   = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8H13M8 3L13 8L8 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const ChevL = () => <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M13 4L7 10L13 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>;
const ChevR = () => <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>;
const CalIco = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M2 7H14M5 1V4M11 1V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
const PinIco = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2C5.8 2 4 3.8 4 6C4 9 8 14 8 14C8 14 12 9 12 6C12 3.8 10.2 2 8 2Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="8" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.2"/></svg>;
const UsrIco = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="6" r="3" stroke="currentColor" strokeWidth="1.5"/><path d="M3 14C3 11.2 5.2 9 8 9S13 11.2 13 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;

// ═══════════════════════════════════════════
// NAVBAR
// ═══════════════════════════════════════════
function Navbar({ onSignIn }) {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fn = () => setSolid(window.scrollY > 50);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  // Close mobile menu on resize
  useEffect(() => {
    const fn = () => { if (window.innerWidth > 768) setOpen(false); };
    window.addEventListener("resize", fn, { passive: true });
    return () => window.removeEventListener("resize", fn);
  }, []);

  const navLinks = [["Courses","/#courses"],["Programs","/#domains"],["Events","/#events"],["About","/#about"],["Partners","/#partners"]];

  return (
    <nav className={`nav${solid ? " nav-solid" : ""}`} role="navigation" aria-label="Main navigation">
      <div className="nav-inner">

        {/* Logo — whitelogo.jpeg for dark theme, blacklogo.jpeg for light theme */}
        <Link to="/" className="nav-logo" onClick={() => setOpen(false)} aria-label="Kelvornex Home">
          <div className="nav-logo-wrap">
            <img
              key={theme}
              src={theme === "dark" ? "/whitelogo.jpeg" : "/blacklogo.jpeg"}
              alt="Kelvornex"
              className="nav-logo-img"
              onError={e => {
                e.target.style.display = "none";
                const fb = e.target.nextSibling;
                if (fb) fb.style.display = "flex";
              }}
            />
            {/* Text fallback — shown only if logo files are missing */}
            <span className="nav-logo-text" style={{display:"none"}}>Kelvornex</span>
          </div>
        </Link>

        <ul className="nav-links">
          {navLinks.map(([label, href]) => (
            <li key={label}>
              <a href={href} className="nav-link" onClick={() => setOpen(false)}>{label}</a>
            </li>
          ))}
        </ul>

        <div className="nav-right">
          {/* Theme toggle */}
          <button
            className="theme-toggle"
            onClick={toggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>

          {user ? (
            <div className="user-menu">
              <img
                src={user.picture}
                alt={user.name}
                className="user-av"
                onError={e => { e.target.style.display = "none"; }}
              />
              <span className="user-name">{user.name.split(" ")[0]}</span>
              <button className="btn btn-ghost btn-sm" onClick={signOut}>Sign Out</button>
            </div>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={onSignIn}>Sign In</button>
              <button className="btn btn-primary btn-sm" onClick={onSignIn}>Enroll Now</button>
            </>
          )}
        </div>

        {/* Mobile burger */}
        <button
          className={`burger${open ? " burger-open" : ""}`}
          onClick={() => setOpen(v => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <span/><span/><span/>
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="nav-drawer" role="menu">
          {navLinks.map(([label, href]) => (
            <a key={label} href={href} className="drawer-link" onClick={() => setOpen(false)} role="menuitem">{label}</a>
          ))}
          <div className="drawer-actions">
            <button className="theme-toggle-drawer" onClick={toggle}>
              {theme === "dark" ? "☀ Switch to Light Mode" : "🌙 Switch to Dark Mode"}
            </button>
            {!user && (
              <button
                className="btn btn-primary"
                style={{ width:"100%", justifyContent:"center" }}
                onClick={() => { setOpen(false); onSignIn(); }}
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

// ═══════════════════════════════════════════
// HOME PAGE
// ═══════════════════════════════════════════
function HomePage({ onSignIn }) {
  useReveal();
  const [expertIdx, setExpertIdx] = useState(0);
  const [perView, setPerView] = useState(3);

  useEffect(() => {
    const fn = () => setPerView(window.innerWidth < 640 ? 1 : window.innerWidth < 1024 ? 2 : 3);
    fn();
    window.addEventListener("resize", fn, { passive: true });
    return () => window.removeEventListener("resize", fn);
  }, []);

  const maxIdx = Math.max(0, EXPERTS.length - perView);
  const cardW = `calc(${100 / perView}% - ${(perView - 1) * 20 / perView}px)`;

  return (
    <main>
      {/* ── HERO ── */}
      <section className="hero" aria-label="Hero">
        <div className="hero-bg" aria-hidden="true">
          <div className="orb o1"/>
          <div className="orb o2"/>
          <div className="orb o3"/>
          <div className="grid-pat"/>
        </div>
        <div className="wide hero-flex">
          <div className="hero-left">
            <div className="kicker sr" aria-label="Tagline">
              <span className="kicker-dot" aria-hidden="true"/>
              Learn · Execute · Succeed
            </div>
            <h1 className="hero-h1 sr">
              Bridge Academia<br/>& <em>Industry.</em>
            </h1>
            <p className="hero-p sr">
              Kelvornex is a next-generation Skill Acceleration &amp; Innovation Enablement Company —
              transforming students into industry-ready professionals, innovators, and startup founders
              backed by experts from <strong>Microsoft, Google, Flipkart, IBM</strong> and more.
            </p>
            <div className="hero-btns sr">
              <a href="#courses" className="btn btn-primary btn-lg">Explore Programs <Arr/></a>
              <a href="#events" className="btn btn-outline btn-lg">Upcoming Events</a>
            </div>
            <div className="hero-pills sr" aria-label="Key highlights">
              <span>✦ 30+ Patents Filed</span>
              <span>✦ 10,000+ Students</span>
              <span>✦ Microsoft · Google · Flipkart</span>
            </div>
          </div>
          <div className="hero-right sr" aria-hidden="true">
            <div className="journey-card">
              <div className="jc-label">Student Transformation Journey</div>
              {["Start","Learn","Build","Innovate","Publish","Earn","Lead"].map((step, i) => (
                <div key={step} className="jc-step">
                  <div className="jc-num">{String(i+1).padStart(2,"0")}</div>
                  <div className="jc-txt">{step}</div>
                  {i < 6 && <div className="jc-arrow">↓</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BELT ── */}
      <div className="stats-belt" role="region" aria-label="Key metrics">
        {[
          [10000,"+","Students Transformed"],
          [30,"+ Patents","Published Patents"],
          [23,"+ Institutions","Partner Institutions"],
          [11,"+ MNCs","MNC Partners"],
          [95,"%","call back"],
        ].map(([v,s,l],i) => (
          <div key={i} className="stat-cell">
            <div className="stat-n"><Counter target={v} suffix={s}/></div>
            <div className="stat-l">{l}</div>
          </div>
        ))}
      </div>

      {/* ── ABOUT ── */}
      <section id="about" className="sec" aria-labelledby="about-heading">
        <div className="wide">
          <div className="about-grid">
            <div className="about-left sr">
              <span className="sec-tag">About Kelvornex</span>
              <h2 id="about-heading">Bridging the Gap Between <em>Academia & Industry</em></h2>
              <p>
                Kelvornex is dedicated to transforming students into industry-ready professionals and future innovators.
                We bridge the gap between academia and industry by providing cutting-edge training, real-world problem-solving
                exposure, and startup ecosystem support — powered by experts from <strong>Microsoft, Amazon, Flipkart, Google</strong>, and other top MNCs.
              </p>
              <div className="why-list" role="list">
                {[
                  "Industry Experts from Top MNCs",
                  "Strong Innovation Track Record — 30+ Published Patents",
                  "Bridging College Education with Industry Standards",
                  "Empowering Students with Skills + Innovation + Opportunities",
                  "Focus on Real-World Problem Solving & Startup Mindset",
                  "Transforming Universities into Innovation-Driven Campuses",
                ].map((item, i) => (
                  <div key={i} className="why-item" role="listitem">
                    <span className="why-check" aria-hidden="true">✓</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="about-right sr">
              <div className="mission-card">
                <div className="mission-icon" aria-hidden="true">🎯</div>
                <h3>Our Mission</h3>
                <p>To empower students with the skills, mindset, and opportunities needed to excel in Industry 4.0, pursue innovation, and become job-ready or startup-ready with confidence.</p>
              </div>
              <div className="promise-card">
                <div className="promise-q" aria-hidden="true">"</div>
                <p>We transform students into creators, not just learners. Kelvornex empowers them to think, innovate, and build solutions that matter.</p>
                <div className="promise-attr">— Kelvornex Core Promise</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHAT WE OFFER ── */}
      <section id="courses" className="sec sec-alt" aria-labelledby="courses-heading">
        <div className="wide">
          <div className="sec-hd sr">
            <span className="sec-tag">What We Offer</span>
            <h2 id="courses-heading">Two Pillars of <em>Student Excellence</em></h2>
            <p>A complete ecosystem — from foundational skill training to innovation incubation and industry placement.</p>
          </div>
          <div className="offer-grid">
            <div className="offer-card sr">
              <div className="offer-num" aria-hidden="true">01</div>
              <h3>Innovation & Startup Ecosystem</h3>
              <p>A structured platform for students to ideate, innovate, and build real-world solutions that reach investors, patents, and markets.</p>
              <div className="offer-items">
                {[
                  ["💡","Ideathons & Hackathons","Nurturing creativity, collaboration, and rapid problem-solving with ₹crore prize pools."],
                  ["📄","Patent Documentation & Filing","30+ patents documented and published — accelerating student innovation and career credibility."],
                  ["🏢","Startup Registration Support","Turning ideas into companies with complete legal, technical, and financial guidance."],
                  ["💰","Funding & Investor Connects","Helping student projects find real growth capital through our investor network."],
                ].map(([ico,t,d]) => (
                  <div key={t} className="offer-item">
                    <span className="offer-ico" aria-hidden="true">{ico}</span>
                    <div>
                      <div className="offer-item-t">{t}</div>
                      <div className="offer-item-d">{d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="offer-card sr" style={{"--di":"0.12s"}}>
              <div className="offer-num" aria-hidden="true">02</div>
              <h3>Industry-Ready Training</h3>
              <p>Transforming students into skilled professionals for top global companies — from curriculum to placement.</p>
              <div className="offer-items">
                {[
                  ["⚡","Industry 4.0 Skill Training","AI, IoT, Cloud, Cybersecurity, Robotics, Data Science, Automation and more."],
                  ["🎓","Courses by MNC Experts","Delivered by senior professionals from Microsoft, Amazon, Flipkart, and IBM."],
                  ["🔬","Domain-Specific End-to-End Training","Full-stack, Cybersecurity, Embedded Systems, Cloud, and Product Engineering."],
                  ["🌐","Internships in Top MNCs","Real industry exposure, hands-on project experience, and placement guarantee."],
                ].map(([ico,t,d]) => (
                  <div key={t} className="offer-item">
                    <span className="offer-ico" aria-hidden="true">{ico}</span>
                    <div>
                      <div className="offer-item-t">{t}</div>
                      <div className="offer-item-d">{d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── DOMAINS ── */}
      <section id="domains" className="sec" aria-labelledby="domains-heading">
        <div className="wide">
          <div className="sec-hd sr">
            <span className="sec-tag">Industry 4.0 Domains</span>
            <h2 id="domains-heading">Domains We <em>Train In</em></h2>
            <p>11 future-focused domains spanning the full spectrum of Industry 4.0 technologies — each one taught by practitioners, not professors.</p>
          </div>
          <div className="domains-grid">
            {DOMAINS.map((d, i) => (
              <Link
                key={d.id}
                to={`/domain/${d.id}`}
                className="domain-card sr"
                style={{"--dc": d.color, "--di": `${i * 0.04}s`}}
                aria-label={`${d.title} domain`}
              >
                <div className="domain-beam" aria-hidden="true"/>
                <div className="domain-icon" style={{background: d.color + "22", border: `1px solid ${d.color}44`}} aria-hidden="true">
                  {DomainIcons[d.id] ? React.createElement(DomainIcons[d.id], { color: d.color }) : null}
                </div>
                <h3>{d.title}</h3>
                <p>{d.desc}</p>
                <div className="domain-cta" aria-hidden="true">Explore Track <Arr/></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── UPCOMING EVENTS ── */}
      <section id="events" className="sec sec-alt" aria-labelledby="events-heading">
        <div className="wide">
          <div className="sec-hd sr">
            <span className="sec-tag">What's Coming</span>
            <h2 id="events-heading">Upcoming <em>Events & Programs</em></h2>
            <p>Register before seats fill. Every event is a career-defining, resume-building opportunity backed by MNC mentors and real prize money.</p>
          </div>

          {/* ── 2026 EVENTS ── */}
          <div className="ev-section-label sr">
            <span>📅 2026 Events</span>
          </div>
          <div className="ev-grid ev-grid-2026">
            {EVENTS.filter(e => e.id.includes("2026")).map((e, i) => (
              <div
                key={e.id}
                className={`ev-card sr${e.isMicrosoft ? " ev-microsoft" : ""}${e.isPrivate ? " ev-private" : ""}`}
                style={{"--di":`${i * 0.05}s`}}
              >
                <div className="ev-bg" style={{background: e.color}} aria-hidden="true"/>
                <div className="ev-body">
                  <div className="ev-top">
                    <span className="ev-type">{e.type}</span>
                    {e.prize && <span className="ev-prize">{e.prize}</span>}
                    {e.isPrivate && (
                      <span className="ev-private-badge">🔒 Private</span>
                    )}
                    {e.isMicrosoft && (
                      <span className="ev-ms-badge">
                        <svg width="11" height="11" viewBox="0 0 21 21" fill="none" aria-hidden="true">
                          <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
                          <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
                          <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
                          <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
                        </svg>
                        Microsoft
                      </span>
                    )}
                  </div>
                  <h3 className="ev-title">{e.title}</h3>
                  <p className="ev-desc">{e.desc}</p>
                  <div className="ev-meta">
                    <div className="ev-row"><CalIco/>{e.date}</div>
                    <div className="ev-row"><PinIco/>{e.location}</div>
                    <div className="ev-row"><UsrIco/>{e.spots}</div>
                    {e.entryFee && (
                      <div className="ev-row ev-fee">
                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M8 4.5V11.5M6 6.5H9C9.83 6.5 10.5 7.17 10.5 8C10.5 8.83 9.83 9.5 9 9.5H6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                        </svg>
                        Entry Fee: <strong>{e.entryFee}</strong>
                      </div>
                    )}
                  </div>
                  <div className="ev-deadline">Registration closes: <strong>{e.deadline}</strong></div>
                  {e.isPrivate ? (
                    <div className="ev-cta ev-cta-private">Internal Event Only</div>
                  ) : (
                    <a href={e.link} target="_blank" rel="noopener noreferrer" className="ev-cta">
                      Register Now <Arr/>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>


        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="sec" aria-labelledby="testimonials-heading">
        <div className="wide">
          <div className="sec-hd sr">
            <span className="sec-tag">Student Stories</span>
            <h2 id="testimonials-heading">Real Results. <em>Verified Outcomes.</em></h2>
            <p>Every testimonial links to the student's LinkedIn. We let the outcomes speak for themselves — no fabrication, no fluff.</p>
          </div>
          <div className="tcard-grid">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className={`tcard sr${i === 0 ? " tcard-feat" : ""}`} style={{"--di":`${i * 0.07}s`}}>
                <div className="tcard-stars" aria-label={`${t.stars} stars`}>{"★".repeat(t.stars)}</div>
                <div className="tcard-college">{t.college}</div>
                <svg width="32" height="24" viewBox="0 0 36 28" fill="none" style={{marginBottom:12}} aria-hidden="true">
                  <path d="M0 18C0 10 3.5 3.5 10.5 0L12 3.5C9 5.5 7 9 7 13H12V28H0ZM20 18C20 10 23.5 3.5 30.5 0L32 3.5C29 5.5 27 9 27 13H32V28H20Z" fill="var(--accent)" opacity=".22"/>
                </svg>
                <p className="tcard-text">"{t.text}"</p>
                <div className="tcard-outcome">{t.outcome}</div>
                <div className="tcard-foot">
                  <div className="tcard-av" aria-hidden="true">{t.avatar}</div>
                  <div className="tcard-info">
                    <div className="tcard-name">{t.name}</div>
                    <div className="tcard-role">{t.role}</div>
                  </div>
                  <a href={t.linkedin} target="_blank" rel="noopener noreferrer" className="tcard-li" title={`View ${t.name} on LinkedIn`}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                    </svg>
                    LinkedIn
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── UNIVERSITY BENEFITS ── */}
      <section className="sec sec-alt" aria-labelledby="university-heading">
        <div className="wide">
          <div className="sec-hd sr">
            <span className="sec-tag">For Institutions</span>
            <h2 id="university-heading">Why Universities <em>Partner With Us</em></h2>
            <p>200+ institutions trust Kelvornex to build innovation culture and industry readiness on campus — backed by proven outcomes.</p>
          </div>
          <div className="bens-grid">
            {UNIVERSITY_BENEFITS.map((b, i) => (
              <div key={i} className="ben-card sr" style={{"--di":`${i * 0.07}s`}}>
                <div className="ben-ico" aria-hidden="true">{b.icon}</div>
                <h3>{b.t}</h3>
                <p>{b.d}</p>
              </div>
            ))}
          </div>
          <div className="tc sr" style={{marginTop:44}}>
            <a href="mailto:info@kelvornex.online" className="btn btn-primary btn-lg">Partner With Us <Arr/></a>
          </div>
        </div>
      </section>

      {/* ── TEAM ── */}
      <section className="sec" aria-labelledby="team-heading">
        <div className="wide">
          <div className="sec-hd sr">
            <span className="sec-tag">The People</span>
            <h2 id="team-heading">Our <em>Core Team</em></h2>
            <p>Educators, engineers, and industry connectors — obsessively focused on student outcomes and real-world impact.</p>
          </div>
          <div className="team-grid">
            {TEAM.map((m, i) => (
              <div key={i} className="tm-card sr" style={{"--di":`${i * 0.1}s`}}>
                <div className="tm-av" aria-hidden="true"><span>{m.initials}</span></div>
                <h3>{m.name}</h3>
                <div className="tm-role">{m.role}</div>
                <p>{m.bio}</p>
                <div className="tm-tags" role="list">
                  {m.expertise.map(e => <span key={e} role="listitem">{e}</span>)}
                </div>
                <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="tm-linkedin">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                  </svg>
                  View on LinkedIn
                </a>
              </div>
            ))}
          </div>

          {/* ── INDUSTRY EXPERTS ── */}
          <div className="sec-hd sr" style={{marginTop:100}}>
            <span className="sec-tag">Advisory Board</span>
            <h2>Industry <em>Experts</em></h2>
            <p>Practitioners from the world's most innovative companies who mentor, challenge, and guide Kelvornex students through real-world challenges.</p>
          </div>
          <div className="exp-shell sr">
            <button
              className="sl-btn"
              onClick={() => setExpertIdx(Math.max(0, expertIdx - 1))}
              disabled={expertIdx === 0}
              aria-label="Previous experts"
            >
              <ChevL/>
            </button>
            <div className="exp-vp" aria-live="polite">
              <div className="exp-tr" style={{transform: `translateX(calc(-${expertIdx} * (${cardW} + 20px)))`}}>
                {EXPERTS.map((e, i) => (
                  <div key={i} className="exp-card" style={{minWidth: cardW}}>
                    <div className="exp-badge">{e.exp}</div>
                    <div className="exp-co-pill" style={{background: e.companyColor + "1a", border: `1.5px solid ${e.companyColor}40`}}>
                      <span className="exp-co-dot" style={{background: e.companyColor}} aria-hidden="true"/>
                      <span style={{color: e.companyColor, fontWeight:800, fontSize:12}}>{e.company}</span>
                    </div>
                    <div className="exp-av" aria-hidden="true">{e.name !== "Industry Expert" ? e.name.split(" ").map(w=>w[0]).join("").slice(0,2) : e.company.charAt(0)}</div>
                    <div className="exp-name">{e.name}</div>
                    <div className="exp-role">{e.role}</div>
                    <span className="exp-domain">{e.domain}</span>
                    <p className="exp-bio">{e.bio}</p>
                    <a href={e.linkedin} target="_blank" rel="noopener noreferrer" className="exp-linkedin">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                      </svg>
                      LinkedIn Profile
                    </a>
                  </div>
                ))}
              </div>
            </div>
            <button
              className="sl-btn"
              onClick={() => setExpertIdx(Math.min(maxIdx, expertIdx + 1))}
              disabled={expertIdx >= maxIdx}
              aria-label="Next experts"
            >
              <ChevR/>
            </button>
          </div>
        </div>
      </section>

      {/* ── PARTNERS ── */}
      <section id="partners" className="sec sec-alt" aria-labelledby="partners-heading">
        <div className="wide">
          <div className="sec-hd sr">
            <span className="sec-tag">Industrial Exposure</span>
            <h2 id="partners-heading">Our Partners & <em>Industry Collaborations</em></h2>
            <p>Kelvornex students learn from and get placed at India's and the world's most innovative companies — our partnerships are real, not just logos.</p>
          </div>
          {["Platinum","Gold","Silver","Community"].map(tier => (
            <div key={tier} className="ptier sr">
              <div className="ptier-label">{tier} Partners</div>
              <div className="partner-row">
                {PARTNERS.filter(p => p.tier === tier).map((p, i) => (
                  <div key={i} className="pcard" style={{"--pc": p.color}} role="img" aria-label={p.name}>
                    <div className="pcard-logo" style={{background: p.color + "15", border: `1.5px solid ${p.color}35`}}>
                      {p.logo ? (
                        <img
                          src={p.logo}
                          alt={`${p.name} logo`}
                          className="pcard-logo-img"
                          onError={e => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "flex";
                          }}
                        />
                      ) : null}
                      <span
                        className="pcard-logo-fallback"
                        style={{
                          color: p.color,
                          fontWeight: 900,
                          fontSize: (p.letter || p.name).length > 4 ? 9 : 13,
                          display: p.logo ? "none" : "flex",
                        }}
                      >
                        {p.letter || p.name}
                      </span>
                    </div>
                    <div className="pcard-name">{p.name}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── GALLERY PREVIEW ── */}
      <section className="sec" aria-labelledby="gallery-heading">
        <div className="wide">
          <div className="sec-hd sr">
            <span className="sec-tag">Past Events</span>
            <h2 id="gallery-heading">Moments That <em>Defined Careers</em></h2>
            <p>Snapshots from events where students competed, built, pitched, and placed. Every image is a proof of growth.</p>
          </div>
          <div className="mosaic sr">
            {GALLERY_ITEMS.slice(0, 6).map(g => (
              <div key={g.id} className={`mos-cell mos-${g.span}`} style={{background: g.color}}>
                <div className="mos-pat" aria-hidden="true"/>
                <div className="mos-ov">
                  <span className="mos-ev">{g.event}</span>
                  <div className="mos-cap">{g.title}</div>
                  <div className="mos-mo">{g.month}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="tc sr" style={{marginTop: 36}}>
            <Link to="/gallery" className="btn btn-outline btn-lg">View Full Gallery <Arr/></Link>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="cta-sec sr" aria-labelledby="cta-heading">
        <div className="cta-glow" aria-hidden="true"/>
        <div className="wide cta-inner">
          <h2 id="cta-heading">Ready to Transform<br/><em>Your Career?</em></h2>
          <p>Join 10,000+ students who chose Kelvornex to bridge the gap between what colleges teach and what industry demands. Your transformation starts today.</p>
          <div className="cta-btns">
            <button onClick={onSignIn} className="btn btn-primary btn-lg">Start Your Journey <Arr/></button>
            <a href="mailto:info@kelvornex.online" className="btn btn-outline btn-lg">Contact Us</a>
          </div>
          <div className="cta-contact">
            <a href="tel:+919347405443">📞 +91 93474 05443</a>
            <a href="mailto:info@kelvornex.online">✉ info@kelvornex.online</a>
            <a href="https://kelvornex.in" target="_blank" rel="noopener noreferrer">🌐 kelvornex.in</a>
          </div>
        </div>
      </section>
    </main>
  );
}

// ═══════════════════════════════════════════
// DOMAIN DETAIL PAGE
// ═══════════════════════════════════════════
function DomainPage() {
  const { id } = useParams();
  const d = DOMAINS.find(x => x.id === id);
  useReveal();
  if (!d) return <NotFound/>;
  return (
    <main style={{paddingTop:96, paddingBottom:80}}>
      <div className="wide">
        <div className="det-hero sr" style={{"--dc": d.color}}>
          <div className="det-icon" aria-hidden="true">
            {DomainIcons[d.id] ? React.createElement(DomainIcons[d.id], { color: d.color }) : null}
          </div>
          <h1>{d.title}</h1>
          <p>{d.desc}</p>
          <div className="det-actions">
            <a href="https://kelvornex.in" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">
              Enroll Now <Arr/>
            </a>
            <a href="mailto:info@kelvornex.online" className="btn btn-outline btn-lg">Get Full Syllabus</a>
          </div>
        </div>
        <div className="tc sr" style={{marginTop:40}}>
          <Link to="/#domains" className="btn btn-outline">← All Domains</Link>
        </div>
      </div>
    </main>
  );
}

// ═══════════════════════════════════════════
// GALLERY PAGE
// ═══════════════════════════════════════════
function GalleryPage() {
  useReveal();
  return (
    <main style={{paddingTop:96, paddingBottom:80}}>
      <div className="wide">
        <div className="sec-hd sr">
          <span className="sec-tag">Past Events Gallery</span>
          <h1 style={{fontFamily:"var(--ff)", fontSize:"clamp(26px,4vw,50px)", color:"var(--fg)", letterSpacing:"-0.02em", marginBottom:12}}>
            Our <em>Moments & Milestones</em>
          </h1>
          <p style={{color:"var(--dim)"}}>Every image is a story of a student who grew, built, and shipped something real at a Kelvornex event.</p>
        </div>
        <div className="gallery-full sr">
          {GALLERY_ITEMS.map(g => (
            <div key={g.id} className={`g-cell g-${g.span}`} style={{background: g.color}}>
              <div className="g-pat" aria-hidden="true"/>
              <div className="g-ov">
                <span className="g-ev">{g.event}</span>
                <h3>{g.title}</h3>
                <span className="g-mo">{g.month}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="tc sr" style={{marginTop:48}}>
          <Link to="/" className="btn btn-outline">← Back to Home</Link>
        </div>
      </div>
    </main>
  );
}

// ═══════════════════════════════════════════
// 404 PAGE
// ═══════════════════════════════════════════
function NotFound() {
  return (
    <main style={{paddingTop:140, textAlign:"center", minHeight:"60vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center"}}>
      <h2 style={{fontSize:72, fontFamily:"var(--ff)", color:"var(--fg)"}}>404</h2>
      <p style={{color:"var(--dim)", marginBottom:32}}>Page not found. It may have moved or never existed.</p>
      <Link to="/" className="btn btn-primary">← Go Home</Link>
    </main>
  );
}

// ═══════════════════════════════════════════
// FOOTER
// ═══════════════════════════════════════════
function Footer() {
  const { theme } = useTheme();
  return (
    <footer className="footer" role="contentinfo">
      <div className="wide">
        <div className="foot-grid">
          <div className="foot-brand">
            <div className="foot-logo">
              <img
                key={theme}
                src={theme === "dark" ? "/whitelogo.jpeg" : "/blacklogo.jpeg"}
                alt="Kelvornex"
                style={{height:36, objectFit:"contain"}}
                onError={e => { e.target.style.display="none"; }}
              />
              <span className="foot-brand-name">Kelvornex</span>
            </div>
            <p>Learn. Execute. Succeed. — Bridging academia and industry through Innovation, Training, and Startup Ecosystem support. Backed by Google, Microsoft, Flipkart, IBM and more.</p>
            <div className="foot-contact">
              <a href="tel:+919347405443">📞 +91 93474 05443</a>
              <a href="mailto:info@kelvornex.online">✉ info@kelvornex.online</a>
              <a href="https://kelvornex.in" target="_blank" rel="noopener noreferrer">🌐 www.kelvornex.in</a>
            </div>
          </div>
          {[
            { h:"Programs", ls:[["All Domains","/#domains"],["AI & ML","/#domains"],["IoT Engineering","/#domains"],["Full Stack Dev","/#domains"],["Cybersecurity","/#domains"]] },
            { h:"Company",  ls:[["About Us","/#about"],["Events","/#events"],["Gallery","/gallery"],["Patent Support","/#courses"],["Partner With Us","mailto:info@kelvornex.online"]] },
            { h:"Connect",  ls:[["LinkedIn","https://linkedin.com"],["Instagram","https://instagram.com"],["YouTube","https://youtube.com"],["Twitter / X","https://x.com"],["WhatsApp","https://wa.me/919347405443"]] },
          ].map((col, i) => (
            <div key={i} className="foot-col">
              <h4>{col.h}</h4>
              <ul>
                {col.ls.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} target={href.startsWith("http") ? "_blank" : "_self"} rel="noopener noreferrer">{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="foot-bot">
          <span>© 2025 Kelvornex Technologies Pvt. Ltd. All rights reserved.</span>
          <div>
            <a href="#privacy" onClick={e => e.preventDefault()}>Privacy Policy</a>
            <a href="#terms" onClick={e => e.preventDefault()}>Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ═══════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════
export default function App() {
  const [showAuth, setShowAuth] = useState(false);
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <QuantumCursor/>
          <Navbar onSignIn={() => setShowAuth(true)}/>
          {showAuth && <GoogleSignIn onClose={() => setShowAuth(false)}/>}
          <Routes>
            <Route path="/" element={<HomePage onSignIn={() => setShowAuth(true)}/>}/>
            <Route path="/domain/:id" element={<DomainPage/>}/>
            <Route path="/gallery" element={<GalleryPage/>}/>
            <Route path="*" element={<NotFound/>}/>
          </Routes>
          <Footer/>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
