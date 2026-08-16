import { useState, useEffect } from "react";
import {
  Menu, X, Calendar, MapPin, FileText,
  ChevronDown, ChevronRight, Clock, CreditCard, Phone, Mail,
  ArrowRight, CheckCircle2, Bell, Globe, AlertCircle,
  Building2, Info, ExternalLink, Shield, Search,
} from "lucide-react";
import { Analytics } from "@vercel/analytics/react";

import dfaLogoColor from "../assets/dfa-logo-color.png";
import dfaLogoWhite from "../assets/dfa-logo-white.png";

// ─── DATA ─────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "How to Apply", href: "#how-it-works" },
  { label: "Requirements", href: "#requirements" },
  { label: "Offices", href: "#offices" },
  { label: "Announcements", href: "#announcements" },
  { label: "FAQ", href: "#faq" },
];

const STEPS = [
  {
    num: "01",
    title: "Book an Appointment",
    desc: "Schedule your slot online through the DFA Passport Appointment System. Choose a date, time, and DFA office convenient to you.",
    icon: Calendar,
  },
  {
    num: "02",
    title: "Prepare Your Documents",
    desc: "Gather all required documents based on your application type. Bring originals and clear photocopies of each.",
    icon: FileText,
  },
  {
    num: "03",
    title: "Pay the Processing Fee",
    desc: "Pay through accredited payment centers including GCash, Maya, LandBank, and partner banks. Keep your receipt.",
    icon: CreditCard,
  },
  {
    num: "04",
    title: "Visit the DFA Office",
    desc: "Arrive on your scheduled date with all documents and your printed appointment confirmation. Biometrics will be captured on-site.",
    icon: Building2,
  },
];

const REQUIREMENT_TABS = ["First-Time Applicant", "Renewal", "Minor (Below 18)"];

type ReqItem = { title: string; note: string; required: boolean };

const REQUIREMENTS: Record<number, ReqItem[]> = {
  0: [
    { title: "PSA Birth Certificate (Original + Photocopy)", note: "Must be authenticated by the Philippine Statistics Authority — not the Local Civil Registry.", required: true },
    { title: "One (1) Valid Government-Issued ID", note: "SSS, GSIS, UMID, PhilHealth, TIN, Voter's ID, Driver's License, or any government ID with photo and signature.", required: true },
    { title: "Accomplished Passport Application Form (EPAS)", note: "Available online. Print on A4 paper — do not fold, staple, or alter.", required: true },
    { title: "Proof of Payment", note: "Official receipt from an accredited payment center.", required: true },
    { title: "Printed Appointment Confirmation", note: "System-generated confirmation email or PDF. Must match scheduled applicant name.", required: true },
  ],
  1: [
    { title: "Current or Expired Passport (Original + Photocopy)", note: "Photocopy the data page and all used pages. Bring the physical passport.", required: true },
    { title: "Accomplished Passport Application Form (EPAS)", note: "Print on A4 paper. Do not fold, staple, or alter.", required: true },
    { title: "Proof of Payment + Printed Appointment Confirmation", note: "Official receipt and printed system-generated confirmation.", required: true },
    { title: "Supporting Documents (if name changed)", note: "Marriage certificate, court order, or other legal name-change document.", required: false },
    { title: "Affidavit for Damaged or Lost Passport", note: "Required only if previous passport was lost or damaged. Have it notarized.", required: false },
  ],
  2: [
    { title: "PSA Birth Certificate of Minor (Original + Photocopy)", note: "PSA-authenticated. Local Civil Registry copies not accepted.", required: true },
    { title: "PSA Marriage Certificate of Parents (Original + Photocopy)", note: "Required if parents are married to each other.", required: false },
    { title: "Valid ID of Accompanying Parent or Guardian (Original + Photocopy)", note: "Government-issued ID with photo and signature.", required: true },
    { title: "Affidavit of Support and Consent (if one parent absent)", note: "Notarized, plus ID of the consenting parent. DSWD clearance if child is with non-parent guardian.", required: false },
    { title: "Accomplished Passport Application Form (EPAS)", note: "Must be signed by parent or guardian.", required: true },
    { title: "Proof of Payment + Printed Appointment Confirmation", note: "Official receipt and printed confirmation matching minor's name.", required: true },
  ],
};

const OFFICES = [
  { name: "DFA Aseana (Main Office)", address: "ASEANA Business Park, Parañaque City", hours: "Mon – Fri  7:00 AM – 5:00 PM", phone: "(02) 8234-3488", slots: "available" as const },
  { name: "DFA NCR East – Robinsons Galleria", address: "Ortigas Ave., Quezon City", hours: "Mon – Sat  8:00 AM – 5:00 PM", phone: "", slots: "limited" as const },
  { name: "DFA NCR North – SM City Marilao", address: "Marilao, Bulacan", hours: "Mon – Sat  8:00 AM – 5:00 PM", phone: "", slots: "available" as const },
  { name: "DFA NCR South – SM BF Parañaque", address: "Dr. A. Santos Ave, Parañaque City", hours: "Mon – Sat  8:00 AM – 5:00 PM", phone: "", slots: "full" as const },
  { name: "DFA Davao", address: "J.P. Laurel Ave, Davao City", hours: "Mon – Fri  8:00 AM – 5:00 PM", phone: "(082) 221-2411", slots: "available" as const },
  { name: "DFA Cebu", address: "Mandaue City, Cebu", hours: "Mon – Fri  8:00 AM – 5:00 PM", phone: "(032) 345-7131", slots: "limited" as const },
];

const ANNOUNCEMENTS = [
  {
    date: "May 20, 2026",
    badge: "Advisory",
    urgent: true,
    title: "System Maintenance – May 25, 2026",
    body: "The online appointment system will be unavailable from 12:00 AM to 6:00 AM on May 25 for scheduled maintenance. Complete all bookings before this maintenance window.",
  },
  {
    date: "May 15, 2026",
    badge: "Notice",
    urgent: false,
    title: "Extended Office Hours for May 2026",
    body: "DFA Aseana will extend office hours until 7:00 PM on weekdays for the remainder of May 2026 to accommodate increased demand ahead of the summer travel season.",
  },
  {
    date: "May 10, 2026",
    badge: "Update",
    urgent: false,
    title: "New Accepted Payment Methods",
    body: "GCash, Maya, and LandBank over-the-counter payment have been added as accepted methods for passport processing fees. Visit the accredited payment centers page for the full list.",
  },
];

const FAQS = [
  {
    q: "How long does passport processing take?",
    a: "Regular processing takes 15 working days from the date of application. Rush (Expedited) processing takes 6 working days and costs an additional ₱250, for a total of ₱1,200.",
  },
  {
    q: "What is the passport processing fee?",
    a: "Regular processing costs ₱950. Rush processing costs ₱1,200. Additional service fees may apply at accredited payment centers. Fees are non-refundable once processed.",
  },
  {
    q: "Can I walk in without an appointment?",
    a: "Walk-in applications are generally not accepted. All applicants must secure a confirmed online appointment. Exceptions may apply for emergency travel — contact the DFA hotline at (02) 8234-3488 for assistance.",
  },
  {
    q: "How do I reschedule or cancel my appointment?",
    a: "Log in to the appointment system with your reference number and registered email. Select 'Manage Appointment' to reschedule or cancel. Note that cancellation fees may apply depending on timing.",
  },
  {
    q: "How do I track my passport status?",
    a: "You can track your passport online using your reference number on the DFA website. You will also receive SMS and email notifications when your passport is ready for pick-up or delivery.",
  },
  {
    q: "Can I authorize someone to pick up my passport?",
    a: "Yes. Your representative must bring a notarized Special Power of Attorney (SPA), your valid ID (original and photocopy), and their own valid ID. The representative must personally appear at the DFA office.",
  },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

type SlotStatus = "available" | "limited" | "full";

function slotStyle(s: SlotStatus) {
  if (s === "available") return "text-emerald-700 bg-emerald-50 border border-emerald-200";
  if (s === "limited") return "text-amber-700 bg-amber-50 border border-amber-200";
  return "text-red-700 bg-red-50 border border-red-200";
}

function slotLabel(s: SlotStatus) {
  if (s === "available") return "Slots Available";
  if (s === "limited") return "Limited Slots";
  return "Fully Booked";
}

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="font-mono text-xs tracking-[0.15em] uppercase text-muted-foreground mb-3">
      {children}
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [reqTab, setReqTab] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [officeSearch, setOfficeSearch] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 72);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredOffices = OFFICES.filter((o) =>
    o.name.toLowerCase().includes(officeSearch.toLowerCase()) ||
    o.address.toLowerCase().includes(officeSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-foreground font-sans antialiased">

      {/* ── Alert Bar ───────────────────────────────────────────── */}
      {!alertDismissed && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-amber-800 text-sm">
              <AlertCircle className="size-4 shrink-0" />
              <span>
                <strong className="font-semibold">Scheduled Maintenance:</strong>{" "}
                The appointment system will be offline May 25, 12:00–6:00 AM.
              </span>
            </div>
            <button
              onClick={() => setAlertDismissed(true)}
              className="text-amber-600 hover:text-amber-900 transition-colors shrink-0"
              aria-label="Dismiss"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Navbar ──────────────────────────────────────────────── */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-border"
            : "bg-[#1B3A6B]"
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Logo */}
          <a href="#" className="flex items-center shrink-0">
            {scrolled ? (
              <img
                src={dfaLogoColor}
                alt="Department of Foreign Affairs"
                className="h-14 w-auto object-contain"
              />
            ) : (
              <img
                src={dfaLogoWhite}
                alt="Department of Foreign Affairs"
                className="h-14 w-auto object-contain"
              />
            )}
          </a>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-md font-medium transition-colors ${ scrolled ? "text-foreground/65 hover:text-foreground hover:bg-muted" : "text-white/80 hover:text-white hover:bg-white/10" } text-[12px]`}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* CTA + mobile toggle */}
          <div className="flex items-center gap-3">
            <a
              href="https://www.passport.gov.ph"
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
                scrolled
                  ? "bg-primary text-white hover:bg-primary/90"
                  : "bg-white text-[#1B3A6B] hover:bg-white/90"
              }`}
            >
              <Calendar className="size-4" />
              Book Appointment
            </a>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`lg:hidden p-2 rounded-md transition-colors ${
                scrolled ? "text-foreground hover:bg-muted" : "text-white hover:bg-white/10"
              }`}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-border shadow-lg">
            <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 text-sm text-foreground hover:bg-muted rounded-md transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="https://www.passport.gov.ph"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 px-4 py-3 bg-primary text-white text-sm font-semibold rounded-md text-center"
                onClick={() => setMobileOpen(false)}
              >
                Book Appointment
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ────────────────────────────────────────────────── */}
      <section className="relative bg-[#1B3A6B] overflow-hidden">
        {/* Dot-grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle, white 1.5px, transparent 1.5px)", backgroundSize: "30px 30px" }}
        />
        {/* Red diagonal accent */}
        <div className="absolute bottom-0 right-0 w-[40%] h-full bg-[#CE1126] opacity-[0.08] [clip-path:polygon(15%_0%,100%_0%,100%_100%,0%_100%)]" />
        {/* Gold bottom line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#F5C518]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 grid lg:grid-cols-[3fr_2fr] gap-12 items-center">
          {/* Left: headline + CTAs */}
          <div className="text-white">
            <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-white/50 mb-6 border border-white/15 rounded-full px-3.5 py-1.5">
              <Globe className="size-3" />
              Department of Foreign Affairs — Office of Consular Affairs
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.1] mb-6">
              Your passport,
              <br />
              <span className="text-[#F5C518]">made simple.</span>
            </h1>
            <p className="text-white/70 text-lg leading-relaxed max-w-lg mb-10">
              Book appointments, review requirements, track your application, and find a DFA office near you — all in one place.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://www.passport.gov.ph"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-white text-[#1B3A6B] font-semibold rounded-md hover:bg-white/92 transition-colors text-sm"
              >
                <Calendar className="size-4" />
                Schedule Appointment
              </a>
              <a
                href="https://www.passport.gov.ph"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 border-2 border-white/30 text-white font-semibold rounded-md hover:border-white/60 hover:bg-white/8 transition-colors text-sm"
              >
                Manage Appointment
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>

          {/* Right: quick reference card */}
          <div className="bg-white/8 backdrop-blur-sm border border-white/15 rounded-2xl p-6 lg:p-8 text-white">
            <div className="flex items-center gap-2 mb-6">
              <Info className="size-4 text-[#F5C518]" />
              <h3 className="font-semibold text-sm uppercase tracking-wider">Quick Reference</h3>
            </div>
            <div className="space-y-5">
              {[
                { label: "Regular Processing", value: "15 working days", sub: "₱950 fee" },
                { label: "Rush Processing", value: "6 working days", sub: "₱1,200 fee" },
                { label: "Validity — Adults", value: "10 years", sub: "5 years if below 18" },
                { label: "Delivery Option", value: "Door-to-door available", sub: "Via accredited courier" },
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-4 pb-5 border-b border-white/10 last:border-0 last:pb-0">
                  <div>
                    <div className="text-white/50 text-xs mb-0.5 font-mono">{row.label}</div>
                    <div className="font-semibold text-sm">{row.value}</div>
                  </div>
                  <div className="text-white/45 text-xs font-mono mt-4 shrink-0">{row.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust / Stats Bar ───────────────────────────────────── */}
      <div className="bg-[#0B1E3D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid sm:grid-cols-3 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          {[
            { icon: Clock, stat: "15 working days", label: "Regular processing time" },
            { icon: Shield, stat: "10-year validity", label: "For adults 18 and above" },
            { icon: CreditCard, stat: "₱950 base fee", label: "No hidden charges" },
          ].map((item) => (
            <div key={item.stat} className="flex items-center gap-3.5 py-4 sm:py-0 sm:px-8 first:sm:pl-0 last:sm:pr-0">
              <item.icon className="size-5 text-[#F5C518] shrink-0" />
              <div>
                <div className="font-display font-semibold text-base">{item.stat}</div>
                <div className="text-white/45 text-xs font-mono">{item.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* ── How It Works ────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 md:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <SectionLabel>Process</SectionLabel>
            <h2 className="font-display text-3xl md:text-4xl font-semibold">
              How to apply for a Philippine passport
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((step, i) => (
              <div key={i} className="group relative bg-card border border-border rounded-xl p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200">
                <div className="flex items-start justify-between mb-5">
                  <span className="font-mono text-4xl font-bold text-muted-foreground/20 leading-none">
                    {step.num}
                  </span>
                  <div className="size-10 rounded-lg bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <step.icon className="size-5 text-primary group-hover:text-white transition-colors" />
                  </div>
                </div>
                <h3 className="font-semibold text-base mb-2 leading-snug">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-[14px] z-10">
                    <ChevronRight className="size-4 text-muted-foreground/40" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Schedule / Manage CTA ───────────────────────────────── */}
      <section id="schedule" className="py-6 bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Book */}
            <div className="bg-primary text-white rounded-xl p-8">
              <div className="size-12 rounded-lg bg-white/10 flex items-center justify-center mb-5">
                <Calendar className="size-6 text-[#F5C518]" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-2">Schedule an Appointment</h3>
              <p className="text-white/65 text-sm leading-relaxed mb-6">
                Book a new passport appointment at a DFA office near you. The process takes approximately 5 minutes.
              </p>
              <a
                href="https://www.passport.gov.ph"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-white text-primary font-semibold rounded-md hover:bg-white/92 text-sm transition-colors"
              >
                Book Now
                <ExternalLink className="size-4" />
              </a>
            </div>
            {/* Manage */}
            <div className="bg-card border border-border rounded-xl p-8">
              <div className="size-12 rounded-lg bg-secondary flex items-center justify-center mb-5">
                <FileText className="size-6 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-semibold mb-2">Manage Existing Appointment</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                Reschedule, cancel, or view the details of your existing passport appointment using your reference number.
              </p>
              <a
                href="https://www.passport.gov.ph"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-primary text-primary font-semibold rounded-md hover:bg-secondary text-sm transition-colors"
              >
                Manage Appointment
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Requirements ────────────────────────────────────────── */}
      <section id="requirements" className="py-20 md:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <SectionLabel>Documents</SectionLabel>
            <h2 className="font-display text-3xl md:text-4xl font-semibold mb-3">
              Required documents
            </h2>
            <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">
              Bring originals and clear photocopies of all required documents. Incomplete submissions will not be accepted. Items marked optional may be required in certain circumstances.
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-muted p-1 rounded-lg w-fit mb-8 flex-wrap">
            {REQUIREMENT_TABS.map((tab, i) => (
              <button
                key={i}
                onClick={() => setReqTab(i)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-150 ${
                  reqTab === i
                    ? "bg-white text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Document list */}
          <div className="grid gap-3 max-w-3xl">
            {REQUIREMENTS[reqTab].map((req, i) => (
              <div
                key={i}
                className={`flex items-start gap-4 p-5 rounded-xl border transition-colors ${
                  req.required
                    ? "bg-card border-border hover:border-primary/25"
                    : "bg-muted/40 border-dashed border-border"
                }`}
              >
                <CheckCircle2
                  className={`size-5 mt-0.5 shrink-0 ${
                    req.required ? "text-primary" : "text-muted-foreground"
                  }`}
                />
                <div>
                  <div className="font-medium text-sm flex items-center flex-wrap gap-2 mb-0.5">
                    {req.title}
                    {!req.required && (
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full font-normal">
                        If applicable
                      </span>
                    )}
                  </div>
                  {req.note && (
                    <p className="text-xs text-muted-foreground leading-relaxed">{req.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Tip */}
          <div className="mt-8 flex items-start gap-3 max-w-3xl p-4 bg-secondary rounded-xl border border-primary/10">
            <Info className="size-4 text-primary mt-0.5 shrink-0" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground font-medium">Pro tip:</strong> Download and fill out the EPAS form at home before your appointment to save time at the DFA office. Do not submit a blank form.
            </p>
          </div>
        </div>
      </section>

      {/* ── DFA Offices ─────────────────────────────────────────── */}
      <section id="offices" className="py-20 md:py-24 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <SectionLabel>Locations</SectionLabel>
              <h2 className="font-display text-3xl md:text-4xl font-semibold">
                DFA Passport Offices
              </h2>
            </div>
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search offices..."
                value={officeSearch}
                onChange={(e) => setOfficeSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-card border border-border rounded-md text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOffices.map((office, i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-xl p-5 hover:border-primary/25 hover:shadow-sm transition-all duration-200 flex flex-col"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <h3 className="font-semibold text-sm leading-snug">{office.name}</h3>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${slotStyle(office.slots)}`}>
                    {slotLabel(office.slots)}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground flex-1">
                  <div className="flex items-start gap-2">
                    <MapPin className="size-3.5 mt-0.5 shrink-0" />
                    <span>{office.address}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="size-3.5 mt-0.5 shrink-0" />
                    <span className="font-mono text-xs">{office.hours}</span>
                  </div>
                  {office.phone && (
                    <div className="flex items-start gap-2">
                      <Phone className="size-3.5 mt-0.5 shrink-0" />
                      <a href={`tel:${office.phone}`} className="hover:text-primary transition-colors">
                        {office.phone}
                      </a>
                    </div>
                  )}
                </div>
                <a
                  href="https://www.passport.gov.ph"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-5 py-2 border text-sm font-medium rounded-md text-center transition-colors ${
                    office.slots === "full"
                      ? "border-border text-muted-foreground cursor-not-allowed opacity-60"
                      : "border-primary/25 text-primary hover:bg-secondary"
                  }`}
                >
                  {office.slots === "full" ? "No Slots Available" : "Book This Office"}
                </a>
              </div>
            ))}
            {filteredOffices.length === 0 && (
              <div className="sm:col-span-2 lg:col-span-3 text-center py-16 text-muted-foreground text-sm">
                No offices found matching "{officeSearch}".
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <a
              href="https://www.dfa.gov.ph"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline"
            >
              View all DFA offices nationwide
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* ── Announcements ───────────────────────────────────────── */}
      <section id="announcements" className="py-20 md:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-[1fr_2fr] gap-16 items-start">
            <div className="lg:sticky lg:top-24">
              <SectionLabel>News & Updates</SectionLabel>
              <h2 className="font-display text-3xl md:text-4xl font-semibold mb-4">
                Announcements
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                Stay informed on DFA advisories, office closures, system maintenance, and policy updates.
              </p>
              <a
                href="https://www.dfa.gov.ph"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline"
              >
                View all announcements
                <ExternalLink className="size-3.5" />
              </a>
            </div>
            <div className="space-y-4">
              {ANNOUNCEMENTS.map((ann, i) => (
                <div
                  key={i}
                  className={`flex gap-5 p-6 rounded-xl border ${
                    ann.urgent
                      ? "bg-amber-50 border-amber-200"
                      : "bg-card border-border"
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {ann.urgent ? (
                      <AlertCircle className="size-5 text-amber-600" />
                    ) : (
                      <Bell className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`text-xs font-mono px-2 py-0.5 rounded font-medium ${
                          ann.urgent
                            ? "bg-amber-200 text-amber-800"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {ann.badge}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">{ann.date}</span>
                    </div>
                    <h3 className="font-semibold mb-1.5 text-sm">{ann.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{ann.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────── */}
      <section id="faq" className="py-20 md:py-24 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-[1fr_2fr] gap-16 items-start">
            <div className="lg:sticky lg:top-24">
              <SectionLabel>Help</SectionLabel>
              <h2 className="font-display text-3xl md:text-4xl font-semibold mb-4">
                Frequently asked questions
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                Can't find the answer here? Reach the DFA helpline or visit a passport office near you.
              </p>
              <div className="space-y-3">
                <a
                  href="tel:028234-3488"
                  className="flex items-center gap-2.5 text-sm text-primary font-medium hover:underline"
                >
                  <Phone className="size-4" />
                  (02) 8234-3488
                </a>
                <a
                  href="mailto:passport@dfa.gov.ph"
                  className="flex items-center gap-2.5 text-sm text-primary font-medium hover:underline"
                >
                  <Mail className="size-4" />
                  passport@dfa.gov.ph
                </a>
              </div>
            </div>
            <div className="space-y-2">
              {FAQS.map((faq, i) => (
                <div key={i} className="bg-card border border-border rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted/50 transition-colors"
                  >
                    <span className="font-medium text-sm leading-snug">{faq.q}</span>
                    <ChevronDown
                      className={`size-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                        openFaq === i ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border pt-4">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="bg-[#0B1E3D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="mb-5">
              <img
                src={dfaLogoWhite}
                alt="Department of Foreign Affairs – Republic of the Philippines"
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="text-white/40 text-xs leading-relaxed">
              The Department of Foreign Affairs provides consular and passport services to all Filipino citizens, at home and abroad.
            </p>
          </div>
          {/* Services */}
          <div>
            <h4 className="font-mono text-[10px] tracking-widest uppercase text-white/30 mb-4">
              Services
            </h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              {["Schedule Appointment", "Manage Appointment", "Track Passport Status", "Rush Processing", "Accredited Couriers"].map((s) => (
                <li key={s}>
                  <a href="https://www.passport.gov.ph" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {/* Info */}
          <div>
            <h4 className="font-mono text-[10px] tracking-widest uppercase text-white/30 mb-4">
              Information
            </h4>
            <ul className="space-y-2.5 text-sm text-white/60">
              {[
                { label: "Requirements", href: "#requirements" },
                { label: "How to Apply", href: "#how-it-works" },
                { label: "Office Locations", href: "#offices" },
                { label: "Announcements", href: "#announcements" },
                { label: "FAQ", href: "#faq" },
              ].map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {/* Contact */}
          <div>
            <h4 className="font-mono text-[10px] tracking-widest uppercase text-white/30 mb-4">
              Contact
            </h4>
            <ul className="space-y-3.5 text-sm text-white/60">
              <li>
                <a href="tel:028234-3488" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="size-3.5 shrink-0" />
                  (02) 8234-3488
                </a>
              </li>
              <li>
                <a href="mailto:passport@dfa.gov.ph" className="flex items-center gap-2 hover:text-white transition-colors">
                  <Mail className="size-3.5 shrink-0" />
                  passport@dfa.gov.ph
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="size-3.5 shrink-0 mt-0.5" />
                <span>ASEANA Business Park, Parañaque City, Metro Manila</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/8 px-4 sm:px-6 lg:px-8 py-5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between gap-3 text-xs text-white/30 font-mono">
            <span>© 2026 Department of Foreign Affairs — Republic of the Philippines</span>
            <div className="flex gap-5">
              <a href="#" className="hover:text-white/60 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white/60 transition-colors">Terms of Use</a>
              <a href="#" className="hover:text-white/60 transition-colors">Accessibility</a>
            </div>
          </div>
        </div>
      </footer>
      <Analytics />
    </div>
  );
}
