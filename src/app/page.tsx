"use client";

import { useState, useEffect, useRef } from "react";

interface QAPair {
  q: string;
  a: string;
  source: string;
  tag: string;
}

const SAMPLE_QA: QAPair[] = [
  {
    q: "Can my neighbor build a 6 floor building next to my house?",
    a: "In most residential zones under DCPR 2017, the permissible height depends on road width. For a 9m road, the maximum building height is typically 15m (~4 floors). A 6-floor structure would require a minimum 12m road width and prior PMC sanction.",
    source: "DCPR 2017 — Regulation 30(B), Table 3: Height Restrictions by Road Width",
    tag: "Building Rules",
  },
  {
    q: "What are my rights if my landlord cuts electricity without notice?",
    a: "Under Maharashtra Rent Control Act, a landlord cannot cut essential services like electricity or water without a court order. Doing so is an offence punishable under Section 25 of the Act. You can file a complaint at your local Rent Controller office.",
    source: "Maharashtra Rent Control Act 1999 — Section 25: Harassment by Landlord",
    tag: "Tenant Rights",
  },
  {
    q: "Is there a setback required from the road before constructing?",
    a: "Yes. Under UDCPR 2025, mandatory front setbacks range from 3m to 6m depending on plot size and road width. Violating setback norms can lead to demolition notice from PMC.",
    source: "UDCPR 2025 — Regulation 6.2: Setback Requirements",
    tag: "Building Rules",
  },
];

interface RightItem {
  icon: string;
  title: string;
  bullets: string[];
  source: string;
  askQuestion: string;
}

const RIGHTS: RightItem[] = [
  {
    icon: "🏗️",
    title: "FSI & Building Height",
    bullets: [
      "Basic FSI in Pune: 1.1 (residential), up to 4.0 in TOD zones",
      "Premium FSI available by paying extra charges to PMC",
      "Height limit based on road width — wider road = taller building"
    ],
    source: "UDCPR 2025, Regulation 6.1",
    askQuestion: "What is the FSI limit for my residential plot in Pune?"
  },
  {
    icon: "🏠",
    title: "Tenant Eviction Rights",
    bullets: [
      "Landlord CANNOT evict without court order",
      "Must give written notice — verbal notice is not valid",
      "Grounds for eviction: non-payment, subletting, misuse only"
    ],
    source: "Maharashtra Rent Control Act, Sec 43 & 48",
    askQuestion: "Can my landlord evict me without notice in Pune?"
  },
  {
    icon: "📋",
    title: "RTI Application",
    bullets: [
      "File online at rtionline.gov.in or physically at PMC office",
      "Fee: Rs.10 by cash, DD, or postal order",
      "Response mandatory within 30 days or first appeal applies"
    ],
    source: "RTI Act 2005, Section 6 & 7",
    askQuestion: "How do I file RTI application against PMC?"
  },
  {
    icon: "🚨",
    title: "Illegal Construction",
    bullets: [
      "File complaint at PMC Ward Office or online at pmccare.in",
      "Section 52 MMC Act: PMC can demolish unauthorized structures",
      "Keep photos, dates, and witnesses as evidence"
    ],
    source: "Maharashtra MMC Act, Section 52",
    askQuestion: "My neighbour built illegally — what can I do?"
  },
  {
    icon: "💰",
    title: "Property Tax Dispute",
    bullets: [
      "Objection must be filed within 30 days of receiving notice",
      "File at PMC tax department with supporting documents",
      "If rejected, appeal to Municipal Commissioner within 60 days"
    ],
    source: "Maharashtra MMC Act",
    askQuestion: "How do I dispute my property tax assessment in Pune?"
  },
  {
    icon: "📐",
    title: "Building Setback Rules",
    bullets: [
      "Front setback: minimum 3m for plots facing roads under 9m",
      "Side setback: minimum 1.5m for buildings above ground floor",
      "Violation can be reported to PMC building department"
    ],
    source: "DCPR 2017 / UDCPR 2025",
    askQuestion: "What are the setback rules for construction in Pune?"
  }
];

const NAV_TABS = ["Ask", "Rights", "Complaint Letter"];

interface SuggestionChipItem {
  short: string;
  full: string;
}

const CHIPS_EN: SuggestionChipItem[] = [
  { short: "Landlord cut electricity?", full: "Can my landlord cut electricity to force me out?" },
  { short: "Neighbour built illegally?", full: "My neighbour built illegally — what can I do?" },
  { short: "Floors on 500 sqm plot?", full: "How many floors can be built on a 500 sq meter plot?" },
  { short: "Police enter without warrant?", full: "Can police enter my house without a warrant?" },
  { short: "File RTI against PMC?", full: "How do I file RTI against PMC for road conditions?" },
  { short: "Society charging illegally?", full: "Can my society charge maintenance without receipts?" },
  { short: "Fine for illegal construction?", full: "What is the fine for illegal construction in Pune?" },
  { short: "Parking used illegally?", full: "Is my building's parking being used illegally?" },
];

const CHIPS_HI: SuggestionChipItem[] = [
  { short: "बिना नोटिस निकाला?", full: "मकान मालिक बिना नोटिस के निकाल सकता है?" },
  { short: "अवैध निर्माण शिकायत?", full: "अवैध निर्माण की शिकायत कैसे करें?" },
  { short: "500 वर्ग मीटर में मंजिल?", full: "500 वर्ग मीटर प्लॉट पर कितनी मंजिल बन सकती है?" },
  { short: "पुलिस वारंट के बिना?", full: "क्या पुलिस बिना वारंट घर में आ सकती है?" },
  { short: "PMC को RTI कैसे?", full: "PMC से जानकारी कैसे मांगें?" },
  { short: "सोसायटी मेंटेनेंस विवाद?", full: "सोसायटी मेंटेनेंस से इनकार कर सकते हैं?" },
  { short: "अवैध निर्माण जुर्माना?", full: "पुणे में अवैध निर्माण का जुर्माना क्या है?" },
  { short: "पार्किंग पर कब्जा?", full: "सोसायटी पार्किंग पर अवैध कब्जा — क्या करें?" },
];

const CHIPS_MR: SuggestionChipItem[] = [
  { short: "नोटिसशिवाय काढले?", full: "मालक नोटिसशिवाय काढू शकतो का?" },
  { short: "बेकायदा बांधकाम तक्रार?", full: "बेकायदा बांधकामाची तक्रार कशी करावी?" },
  { short: "500 चौ.मी. मजले?", full: "500 चौ.मी. प्लॉटवर किती मजले बांधता येतात?" },
  { short: "वॉरंटशिवाय पोलीस?", full: "पोलीस वॉरंटशिवाय घरात येऊ शकतात का?" },
  { short: "PMC ला RTI कसे?", full: "PMC कडून माहिती कशी मागावी?" },
  { short: "सोसायटी मेंटेनन्स वाद?", full: "सोसायटी मेंटेनन्स नाकारता येते का?" },
  { short: "बेकायदा बांधकाम दंड?", full: "पुण्यामध्ये बेकायदा बांधकामासाठी दंड किती आहे?" },
  { short: "पार्किंग ताबा?", full: "सोसायटी पार्किंगवर बेकायदा ताबा — काय करावे?" },
];

interface FormData {
  name: string;
  address: string;
  issue: string;
  date: string;
}

function getAqiColor(value: number): string {
  if (value <= 50) return "#4caf50";
  if (value <= 100) return "#ffc107";
  if (value <= 150) return "#ff9800";
  return "#f44336";
}

export default function LexLocal() {
  const [activeTab, setActiveTab] = useState<string>("Ask");
  const [query, setQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<QAPair | null>(null);
  const [typed, setTyped] = useState<string>("");
  const [formData, setFormData] = useState<FormData>({ name: "", address: "", issue: "", date: "" });
  const [letter, setLetter] = useState<string>("");
  const [letterLoading, setLetterLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);
  const [lang, setLang] = useState<'en'|'hi'|'mr'>('en');
  const [history, setHistory] = useState<string[]>([]);
  const [aqi, setAqi] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const chips = lang === 'hi' ? CHIPS_HI : lang === 'mr' ? CHIPS_MR : CHIPS_EN;

  useEffect(() => {
    async function fetchAqi() {
      try {
        const res = await fetch("https://api.waqi.info/feed/pune/?token=demo");
        const data = await res.json();
        if (data && data.status === "ok" && data.data && data.data !== "Unknown station" && typeof data.data.aqi === "number") {
          setAqi(data.data.aqi);
          return;
        }
      } catch (error) {
        console.error("Primary AQI fetch failed:", error);
      }

      try {
        const res = await fetch("https://api.waqi.info/feed/@7021/?token=demo");
        const data = await res.json();
        if (data && data.status === "ok" && data.data && data.data !== "Unknown station" && typeof data.data.aqi === "number") {
          setAqi(data.data.aqi);
          return;
        }
      } catch (error) {
        console.error("Fallback AQI fetch failed:", error);
      }

      setAqi(null);
    }
    fetchAqi();
  }, []);

  const placeholder = "Can my neighbor build a 6 floor building next to my house in Pune?";

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setTyped(placeholder.slice(0, i));
      i++;
      if (i > placeholder.length) clearInterval(interval);
    }, 38);
    return () => clearInterval(interval);
  }, []);

  async function handleAsk() {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query, lang }),
      });
      const data = await res.json();
      console.log("API response:", data);
      setResult({
        q: query,
        a: data.answer || "No answer found.",
        source: data.source || data.sources?.[0] || "Official PMC Documents",
        tag: "AI Answer",
      });
      setHistory(prev => [query, ...prev].slice(0, 5));
    } catch (error) {
      setResult({
        q: query,
        a: "Could not find an answer in our documents. Try rephrasing.",
        source: "Please verify with PMC directly",
        tag: "Guidance",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateLetter() {
    if (!formData.name || !formData.issue) return;
    setLetterLoading(true);
    setLetter("");
    try {
      const res = await fetch("/api/letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          address: formData.address,
          issue: formData.issue,
          date: formData.date,
          lang
        }),
      });
      const data = await res.json();
      setLetter(data.letter.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1'));
    } catch (error) {
      setLetter("Failed to generate letter. Please try again.");
    } finally {
      setLetterLoading(false);
    }
  }

  return (
    <div style={{ fontFamily: "'Georgia', serif", minHeight: "100vh", background: "#0f0e0c", color: "#e8e2d6" }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .letter-content, .letter-content * { visibility: visible; }
          .letter-content { position: absolute; left: 0; top: 0; }
        }
        .suggestions-chips-row {
          display: flex;
          flex-direction: row;
          overflow-x: auto;
          gap: 8px;
          padding: 8px 0;
          scrollbar-width: none;
        }
        .suggestions-chips-row::-webkit-scrollbar {
          display: none;
        }
        .suggestion-chip {
          background: #1c1a12;
          border: 1px solid #3a3420;
          border-radius: 20px;
          padding: 6px 14px;
          white-space: nowrap;
          font-size: 13px;
          color: #e8dfc0;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
        }
        .suggestion-chip:hover {
          border-color: #c07a3a;
          color: #c07a3a;
        }
        .rights-card-btn {
          background: transparent;
          border: 1px solid #c07a3a;
          color: #c07a3a;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s ease;
        }
        .rights-card-btn:hover {
          background: rgba(192, 122, 58, 0.1);
        }
      `}</style>
      {/* Grain overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")",
        opacity: 0.5,
      }} />

      {/* Hero Nav */}
      <header style={{ position: "relative", zIndex: 10, padding: "20px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "center", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontSize: "clamp(18px, 4vw, 22px)", fontWeight: 700, letterSpacing: "-0.5px", color: "#e8dfc0" }}>Lex</span>
          <span style={{ fontSize: "clamp(18px, 4vw, 22px)", fontWeight: 400, color: "#c07a3a", fontStyle: "italic" }}>Local</span>
          <span style={{ marginLeft: 8, fontSize: 11, background: "#1e3a2f", color: "#4caf82", padding: "2px 8px", borderRadius: 3, letterSpacing: 1, fontFamily: "monospace" }}>PUNE</span>
        </div>
        <nav style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {NAV_TABS.map((t) => (
            <button key={t} onClick={() => setActiveTab(t)} style={{
              padding: "7px 18px", fontSize: "clamp(11px, 2.5vw, 13px)", cursor: "pointer", borderRadius: 4,
              border: activeTab === t ? "1px solid #c07a3a" : "1px solid rgba(255,255,255,0.1)",
              background: activeTab === t ? "rgba(192,122,58,0.12)" : "transparent",
              color: activeTab === t ? "#e8dfc0" : "#8a8070", transition: "all 0.2s",
              fontFamily: "inherit",
            }}>{t}</button>
          ))}
          {aqi !== null && (
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              borderRadius: "20px",
              padding: "4px 12px",
              fontSize: "12px",
              background: "transparent",
              border: `1px solid ${getAqiColor(aqi)}`,
              color: "#e8e2d6"
            }}>
              <span style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: getAqiColor(aqi),
                display: "inline-block"
              }} />
              <span>AQI {aqi}</span>
            </div>
          )}
        </nav>
      </header>

      {/* Hero */}
      {activeTab === "Ask" && (
        <div style={{ position: "relative", zIndex: 5 }}>
          <div style={{ textAlign: "center", padding: "clamp(32px, 8vw, 64px) clamp(16px, 5vw, 40px) 40px" }}>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#4caf82", marginBottom: 20, textTransform: "uppercase" }}>
              Powered by UDCPR 2025 · DCPR 2017 · Maharashtra Rent Control Act
            </div>
            <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.6rem)", fontWeight: 700, lineHeight: 1.15, color: "#e8dfc0", maxWidth: 680, margin: "0 auto 16px", letterSpacing: "-1px" }}>
              Know your rights.<br />
              <span style={{ color: "#c07a3a", fontStyle: "italic" }}>No lawyer needed.</span>
            </h1>

            {/* Language Toggle */}
            <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 32 }}>
              {[
                { id: 'en' as const, label: 'EN' },
                { id: 'hi' as const, label: 'हिंदी' },
                { id: 'mr' as const, label: 'मराठी' }
              ].map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLang(l.id)}
                  style={{
                    padding: "6px 16px",
                    fontSize: 12,
                    fontWeight: 600,
                    borderRadius: 20,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 0.2s",
                    background: lang === l.id ? "#c07a3a" : "transparent",
                    color: lang === l.id ? "#0f0e0c" : "#8a8070",
                    border: lang === l.id ? "1px solid #c07a3a" : "1px solid rgba(255,255,255,0.12)",
                  }}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <p style={{ fontSize: 17, color: "#7a7265", maxWidth: 480, margin: "0 auto 48px", lineHeight: 1.6 }}>
              Ask anything about Pune's civic rules, building regulations, and tenant rights — in plain English.
            </p>

            {/* Search Bar */}
            <div style={{ maxWidth: "min(660px, 95vw)", margin: "0 auto", position: "relative" }}>
              <div style={{ position: "relative", borderRadius: 8, border: "1px solid rgba(192,122,58,0.3)", background: "rgba(255,255,255,0.03)", overflow: "hidden" }}>
                <textarea
                  ref={textareaRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAsk(); } }}
                  placeholder={typed + (typed.length < placeholder.length ? "|" : "")}
                  rows={3}
                  style={{
                    width: "100%", padding: "20px 24px", fontSize: 16, background: "transparent",
                    color: "#e8e2d6", border: "none", outline: "none", resize: "none",
                    fontFamily: "inherit", lineHeight: 1.5, boxSizing: "border-box",
                  }}
                />
                <div style={{ padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255,255,255,0.05)", flexWrap: "wrap", gap: 8 }}>
                  <span style={{ fontSize: 12, color: "#4a4540" }}>Press Enter to ask · Shift+Enter for new line</span>
                  <button onClick={handleAsk} style={{
                    padding: "10px 28px", background: "#c07a3a", color: "#0f0e0c", border: "none",
                    borderRadius: 5, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                    transition: "opacity 0.2s",
                  }}>
                    {loading ? "Searching..." : "Ask →"}
                  </button>
                </div>
              </div>
            </div>

            {/* Quick suggestions */}
            <div className="suggestions-chips-container" style={{ maxWidth: "min(660px, 95vw)", margin: "8px auto 0" }}>
              <div className="suggestions-chips-row">
                {chips.map((chip) => (
                  <button
                    key={chip.short}
                    onClick={() => {
                      setQuery(chip.full);
                      textareaRef.current?.focus();
                    }}
                    className="suggestion-chip"
                  >
                    {chip.short}
                  </button>
                ))}
              </div>
            </div>

            {history.length > 0 && (
              <div style={{ marginTop: 12, textAlign: "left", padding: "0 clamp(12px, 4vw, 16px)" }}>
                <div style={{ fontSize: 11, letterSpacing: 1, color: "#e8dfc0", fontVariant: "small-caps", textTransform: "uppercase", marginBottom: 10 }}>RECENT</div>
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-start", flexWrap: "nowrap", overflowX: "auto", paddingBottom: 8, scrollbarWidth: "none" as "none" }}>
                  {history.map((h, i) => (
                    <button key={i} onClick={() => setQuery(h)} style={{
                      padding: "6px 14px", fontSize: 12, background: "rgba(255,255,255,0.04)", color: "#7a7265",
                      border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
                      transition: "all 0.2s", whiteSpace: "nowrap"
                    }}>🕐 {h}</button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div style={{ textAlign: "center", padding: "40px", color: "#4caf82", fontSize: 14 }}>
              <div style={{ marginBottom: 12, fontSize: 24 }}>⚖️</div>
              Searching official PMC documents...
            </div>
          )}

          {/* Result */}
          {result && !loading && (
            <div style={{ maxWidth: 720, margin: "0 auto 60px", padding: "0 clamp(12px, 4vw, 40px)" }}>
              <div style={{ borderRadius: 10, border: "1px solid rgba(192,122,58,0.25)", background: "rgba(192,122,58,0.05)", overflow: "hidden" }}>
                <div style={{ padding: "14px 24px", background: "rgba(192,122,58,0.08)", borderBottom: "1px solid rgba(192,122,58,0.15)", display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 11, color: "#c07a3a", letterSpacing: 1, textTransform: "uppercase", fontFamily: "monospace" }}>{result.tag}</span>
                </div>
                <div style={{ padding: "28px 28px 20px" }}>
                  <p style={{ fontSize: 13, color: "#6a6055", marginBottom: 16, fontStyle: "italic" }}>"{result.q}"</p>
                  <p style={{ fontSize: 17, color: "#e8dfc0", lineHeight: 1.7, marginBottom: 28 }}>{result.a}</p>
                  <div style={{ padding: "14px 18px", background: "rgba(76,175,130,0.06)", borderRadius: 6, border: "1px solid rgba(76,175,130,0.15)", display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span style={{ fontSize: 16 }}>📄</span>
                    <div>
                      <div style={{ fontSize: 11, color: "#4caf82", letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>Official Source</div>
                      <div style={{ fontSize: 13, color: "#8a9e8a" }}>{result.source}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}


        </div>
      )}

      {/* Rights Dashboard */}
      {activeTab === "Rights" && (
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px clamp(16px, 5vw, 40px)", position: "relative", zIndex: 5 }}>
          <div style={{ textAlign: "center", marginBottom: 50 }}>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#4caf82", marginBottom: 14, textTransform: "uppercase" }}>Know Your Rights</div>
            <h2 style={{ fontSize: "2.4rem", fontWeight: 700, color: "#e8dfc0", letterSpacing: "-0.5px" }}>
              Every citizen's cheat sheet
            </h2>
            <p style={{ color: "#6a6055", marginTop: 12 }}>Pre-answered, verified against official PMC documents</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            {RIGHTS.map((r) => (
              <div key={r.title} style={{
                padding: "28px 24px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.07)",
                background: "rgba(255,255,255,0.02)", transition: "border-color 0.2s",
                display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16
              }}>
                <div>
                  <div style={{ fontSize: 28, marginBottom: 16 }}>{r.icon}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#e8dfc0", marginBottom: 12 }}>{r.title}</div>
                  <ul style={{ padding: 0, margin: "0 0 16px 0", listStyle: "none" }}>
                    {r.bullets.map((b, idx) => (
                      <li key={idx} style={{ fontSize: 13, color: "#b8af9a", lineHeight: 1.8, marginBottom: 8, display: "flex", alignItems: "flex-start", gap: 6 }}>
                        <span>•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "#c07a3a", marginBottom: 16 }}>{r.source}</div>
                  <button
                    onClick={() => {
                      setActiveTab("Ask");
                      setQuery(r.askQuestion);
                      setTimeout(() => {
                        textareaRef.current?.focus();
                      }, 50);
                    }}
                    className="rights-card-btn"
                  >
                    Ask LexLocal →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complaint Letter */}
      {activeTab === "Complaint Letter" && (
        <div style={{ maxWidth: 740, margin: "0 auto", padding: "40px clamp(16px, 5vw, 40px)", position: "relative", zIndex: 5 }}>
          <div style={{ textAlign: "center", marginBottom: 50 }}>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#4caf82", marginBottom: 14, textTransform: "uppercase" }}>Complaint Generator</div>
            <h2 style={{ fontSize: "2.4rem", fontWeight: 700, color: "#e8dfc0", letterSpacing: "-0.5px" }}>
              Write to the PMC Commissioner
            </h2>
            <p style={{ color: "#6a6055", marginTop: 12 }}>Fill the form · Get a formal letter in seconds</p>
          </div>

          <div style={{ display: "grid", gap: 18, marginBottom: 28 }}>
            {(["name", "address", "issue", "date"] as const).map((key) => {
              const labels: Record<string, string> = {
                name: "Your Full Name",
                address: "Your Address",
                issue: "Describe the Issue",
                date: "Date (optional)"
              };
              const placeholders: Record<string, string> = {
                name: "e.g. Ramesh Patil",
                address: "e.g. Flat 3, Shivaji Nagar, Pune - 411005",
                issue: "e.g. My neighbor has constructed an illegal structure that violates the 3m setback rule without PMC approval...",
                date: new Date().toLocaleDateString("en-IN")
              };

              return (
                <div key={key}>
                  <label style={{ display: "block", fontSize: 12, color: "#7a7265", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>{labels[key]}</label>
                  {key === "issue" ? (
                    <textarea rows={4} value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      placeholder={placeholders[key]} style={{
                        width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#e8e2d6",
                        fontSize: 14, fontFamily: "inherit", resize: "vertical", outline: "none", boxSizing: "border-box",
                      }} />
                  ) : (
                    <input type="text" value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      placeholder={placeholders[key]} style={{
                        width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#e8e2d6",
                        fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box",
                      }} />
                  )}
                </div>
              );
            })}
          </div>

          <button onClick={handleGenerateLetter} style={{
            width: "100%", padding: "16px", background: "#c07a3a", color: "#0f0e0c",
            border: "none", borderRadius: 6, fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
          }}>
            {letterLoading ? "Drafting your letter..." : "Generate Complaint Letter →"}
          </button>

          {letter && (
            <div style={{ marginTop: 36 }}>
              <div style={{ fontSize: 11, color: "#4caf82", letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>Your Letter</div>
              <div className="letter-content" style={{
                padding: "28px", borderRadius: 8, background: "rgba(232,223,192,0.04)",
                border: "1px solid rgba(232,223,192,0.12)", whiteSpace: "pre-wrap",
                fontSize: 14, color: "#c8c0b0", lineHeight: 1.8, fontFamily: "Georgia, serif",
              }}>{letter}</div>
              <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(letter);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }} 
                  style={{
                    padding: "10px 24px", 
                    background: copied ? "rgba(76,175,130,0.15)" : "transparent", 
                    color: copied ? "#4caf82" : "#4caf82",
                    border: copied ? "1px solid rgba(76,175,130,0.6)" : "1px solid rgba(76,175,130,0.3)", 
                    borderRadius: 5, 
                    fontSize: 13, 
                    cursor: "pointer", 
                    fontFamily: "inherit",
                    transition: "all 0.3s",
                  }}
                >
                  {copied ? "✓ Copied!" : "Copy Letter"}
                </button>
                <button
                  onClick={() => window.print()}
                  style={{
                    padding: "10px 28px",
                    background: "#c07a3a",
                    color: "#e8dfc0",
                    border: "none",
                    borderRadius: 5,
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "opacity 0.2s",
                  }}
                >
                  ⬇ Download as PDF
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer style={{ position: "relative", zIndex: 5, textAlign: "center", padding: "40px", borderTop: "1px solid rgba(255,255,255,0.05)", color: "#3a3530", fontSize: 12 }}>
        LexLocal · Built for Pune citizens · Powered by official PMC documents · Not a substitute for legal advice
      </footer>
    </div>
  );
}
