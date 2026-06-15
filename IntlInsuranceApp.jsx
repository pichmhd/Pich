import { useState, useRef } from "react";

// ── Insurance data derived from uploaded files ──────────────────────────────
const INSURANCES = [
  // GREEN LIST — Direct Bill / Guaranteed (high reliability)
  { id: 1, name: "Cigna Health Benefits (Vanbreda)", code: "101-IC-0005", list: "green", type: "Direct Bill", contact: { email: "auth.thailand@cigna.com", phone: "+66 2 305 1155" }, docs: ["Insurance card", "Passport copy", "Medical report (EN)", "Claim form (Cigna)"], conditions: "GOP required before treatment. UN-Staff sub-codes: within-coverage & excess. Health check sub-code available. All docs in English.", notes: "Check sub-code: UN-Staff vs AFICS vs Health Check. Excess portion charged to patient directly.", remark: "" },
  { id: 2, name: "GMC Services International", code: "101-IC-0006", list: "green", type: "Direct Bill", contact: { email: "claimsth@gmc-services.com", phone: "+66 2 627 3100" }, docs: ["Insurance card", "Passport copy", "Medical report (EN)", "Pre-auth form"], conditions: "GOP mandatory. UN-Staff & AFICS sub-codes. Within-coverage vs excess billing split. All docs English.", notes: "Coordinate with UR team every 48hrs for medical sync. Discharge GOP < 3 hrs.", remark: "" },
  { id: 3, name: "International SOS (Thailand)", code: "101-IC-0013", list: "green", type: "Direct Bill", contact: { email: "ops.bangkok@internationalsos.com", phone: "+66 2 205 7900" }, docs: ["ISOS membership card", "Passport copy", "Medical records (EN)"], conditions: "Direct bill available. Evacuation cases need special handling. 24/7 alarm centre.", notes: "ISOS often contacts hospital directly. Have alarm centre number ready for staff.", remark: "" },
  { id: 4, name: "BUPA Insurance Ltd (Inter & UK)", code: "101-IC-0009 / 0010", list: "green", type: "Direct Bill", contact: { email: "asiapacific@bupa.com", phone: "+44 1273 323563" }, docs: ["BUPA membership card", "Passport copy", "Pre-auth letter", "Itemized bill"], conditions: "Pre-auth required for IPD. OPD sometimes direct bill depending on policy tier.", notes: "UK BUPA response may be slower (time zone). Send pre-auth 24hrs before elective.", remark: "" },
  { id: 5, name: "AXA Assistance (Bangkok & Europ)", code: "101-IC-0039 / 0042", list: "green", type: "Direct Bill", contact: { email: "medical@axa-assistance.co.th", phone: "+66 2 670 2400" }, docs: ["AXA insurance card", "Passport copy", "Medical report (EN)", "Claim form"], conditions: "GOP required. AXA Bangkok handles local coordination. Inter Partner Assistance (Belgium) for EU policies.", notes: "Confirm which AXA entity issued the policy — Bangkok vs Belgium entity have different claim procedures.", remark: "" },
  { id: 6, name: "Allianz Worldwide Care (Belgium/Ireland)", code: "101-IC-0058", list: "green", type: "Direct Bill", contact: { email: "authorisations@allianzworldwidecare.com", phone: "+353 1 630 1301" }, docs: ["Allianz member card", "Passport copy", "Pre-auth request", "Medical report (EN)"], conditions: "Ireland office handles authorisations. Belgium for billing. Send all medical docs in English.", notes: "Large volume insurer — follow up within 4 hrs if no GOP response.", remark: "" },
  { id: 7, name: "Aetna International", code: "101-IC-0067", list: "green", type: "Direct Bill", contact: { email: "intlclaims@aetna.com", phone: "+65 6333 0133" }, docs: ["Aetna member card", "Passport copy", "Medical records (EN)", "Pre-auth form"], conditions: "Singapore & HK sub-codes. Direct bill for IPD with pre-auth. OPD claim by patient.", notes: "Aetna SG vs HK sub-codes affect billing address. Confirm at registration.", remark: "" },
  { id: 8, name: "NOW Health International (AXA)", code: "101-IC-0040", list: "green", type: "Direct Bill", contact: { email: "providers@nowhealth.com", phone: "+852 3958 6888" }, docs: ["NOW Health card", "Passport copy", "Pre-auth form", "Medical report"], conditions: "HK-based. Pre-auth required IPD. Online portal for claim tracking.", notes: "Staff can check pre-auth status via NOW Health provider portal.", remark: "" },
  { id: 9, name: "Generali Global Health Services (GGHS)", code: "101-IC-0099", list: "green", type: "Direct Bill", contact: { email: "providers.gghs@generali.com", phone: "+352 26 386 1" }, docs: ["GGHS member card", "Passport copy", "Pre-auth form", "Clinical summary"], conditions: "Luxembourg-based. Direct bill with GOP. All documents English.", notes: "Generali response usually within 2 hrs business hours (Luxembourg time = UTC+1).", remark: "" },
  { id: 10, name: "Henner / Henner-GMC", code: "101-IC-0078 / 0097", list: "green", type: "Direct Bill", contact: { email: "preauths@henner.com", phone: "+33 1 41 85 85 85" }, docs: ["Henner card", "Passport copy", "Medical report (EN)", "Pre-auth form"], conditions: "French insurer. GOP required. Henner-GMC is a combined entity for UN staff.", notes: "France time zone (UTC+1/+2). Pre-auth should be sent by 09:00 local time for same-day response.", remark: "" },
  { id: 11, name: "Luma Care (fmr. MSH International Thailand)", code: "101-IC-0036", list: "green", type: "Direct Bill", contact: { email: "operations@lumahealth.co.th", phone: "+66 2 305 4888" }, docs: ["Luma/MSH card", "Passport copy", "Medical report (EN)"], conditions: "Bangkok office. Direct bill IPD with pre-auth. Formerly MSH International.", notes: "Name changed — some older cards may show MSH. Both are valid.", remark: "" },

  // YELLOW LIST — Requires deposit or case-by-case
  { id: 12, name: "Europ Assistance (IHS/Belgium/Hungary/CEI/Spain)", code: "101-IC-0008/0030/0073/0082/0091/0092", list: "yellow", type: "Case-by-Case", contact: { email: "medical@europ-assistance.co.th", phone: "+66 2 645 0990" }, docs: ["Insurance card", "Passport copy", "Medical report (EN)", "Claim form"], conditions: "Multiple Europ Assistance entities — confirm which entity. IHS Thailand handles locally. Belgium/Hungary need fax pre-auth.", notes: "Confirm entity at check-in. IHS Thailand is fastest. Belgium/Spain may require deposit while awaiting GOP.", remark: "" },
  { id: 13, name: "AWP Services (Thailand)", code: "101-IC-0020", list: "yellow", type: "Case-by-Case", contact: { email: "claims@awp.com", phone: "+66 2 648 5700" }, docs: ["Insurance card", "Passport", "Medical report (EN)", "Pre-auth form"], conditions: "AXA-affiliated assistance company. GOP required. Sometimes slow turnaround.", notes: "Request deposit if GOP not confirmed within 2 hrs.", remark: "" },
  { id: 14, name: "William Russell Ltd", code: "101-IC-0074", list: "yellow", type: "Case-by-Case", contact: { email: "memberservices@william-russell.com", phone: "+44 1483 457000" }, docs: ["WR member card", "Passport copy", "Medical report (EN)", "Pre-auth form"], conditions: "UK-based insurer. Pre-auth required. Direct bill available for hospitals in their network.", notes: "Response may take 24 hrs (UK time zone). Collect deposit if after-hours IPD admission.", remark: "" },
  { id: 15, name: "AIG Travel Asia Pacific", code: "101-IC-0054", list: "yellow", type: "Case-by-Case", contact: { email: "apac.claims@aig.com", phone: "+65 6419 3000" }, docs: ["AIG policy doc", "Passport copy", "Medical report (EN)", "Claim form AIG"], conditions: "Travel insurance — limited coverage. Confirm IPD vs OPD coverage before treatment.", notes: "Travel policies often have sub-limits. Always verify coverage limit before proceeding.", remark: "" },
  { id: 16, name: "APRIL Assistance (Thailand)", code: "101-IC-0022", list: "yellow", type: "Case-by-Case", contact: { email: "assistance@april-international.com", phone: "+66 2 636 2444" }, docs: ["APRIL card", "Passport copy", "Medical report (EN)", "Pre-auth form"], conditions: "Direct bill possible with GOP. Otherwise cash/deposit required.", notes: "APRIL often responds same day if sent before noon Bangkok time.", remark: "" },
  { id: 17, name: "Covermore Travel Insurance (Australia)", code: "101-IC-0051", list: "yellow", type: "Case-by-Case", contact: { email: "emergencyassistance@covermore.com.au", phone: "+61 2 8907 5987" }, docs: ["Policy doc", "Passport copy", "Medical report (EN)", "Claim form"], conditions: "Australian travel insurer. Time difference (UTC+10/11). Deposit likely needed for IPD.", notes: "24-hr emergency line available. Fax claim docs when possible. Reimbursement typical.", remark: "" },
  { id: 18, name: "SOS International (Denmark/Amsterdam)", code: "101-IC-0033 / 0066", list: "yellow", type: "Case-by-Case", contact: { email: "alarm@sos.dk", phone: "+45 70 10 50 50" }, docs: ["SOS card", "Passport copy", "Medical records (EN)", "Claim form"], conditions: "Danish/Netherlands SOS — separate from International SOS. Time zone difference. Deposit recommended.", notes: "Do not confuse with International SOS (Green list). Different entity entirely.", remark: "" },
  { id: 19, name: "Falck Global Assistance", code: "101-IC-0080", list: "yellow", type: "Case-by-Case", contact: { email: "claims@falck.com", phone: "+45 7010 2030" }, docs: ["Falck card", "Passport copy", "Medical report (EN)"], conditions: "Danish company. GOP required. Response typically next business day (Denmark time).", notes: "Collect deposit for all IPD admissions while awaiting GOP.", remark: "" },
  { id: 20, name: "Cigna Life Insurance Europe (S.A-N.V.)", code: "101-IC-0050", list: "yellow", type: "Case-by-Case", contact: { email: "international.claims@cigna.com", phone: "+32 3 217 6111" }, docs: ["Cigna EU card", "Passport copy", "Medical report (EN)", "Claim form"], conditions: "Belgium entity — different from Cigna Thailand. Pre-auth via Belgium office.", notes: "Response time 24-48 hrs. Collect deposit. Reimburse when GOP received.", remark: "" },
  { id: 21, name: "Ping An Health Insurance (China)", code: "101-IC-0098", list: "yellow", type: "Case-by-Case", contact: { email: "globalhealth@pingan.com.cn", phone: "+86 400 880 5588" }, docs: ["Ping An card", "Passport copy", "Medical report (EN+CN)", "Claim form"], conditions: "Chinese insurer. Claim forms may require Chinese translation. Deposit always required.", notes: "Prepare English and Chinese versions of medical report if possible. Reimbursement only.", remark: "" },
  { id: 22, name: "Inter Mutuelles Assistance (G.I.E.)", code: "101-IC-0053", list: "yellow", type: "Case-by-Case", contact: { email: "assistance@inter-mutuelles.fr", phone: "+33 2 32 18 85 00" }, docs: ["IMA card", "Passport copy", "Medical report (EN)", "Pre-auth form"], conditions: "French mutual insurer. Pre-auth via French office. GOP may take 24-48 hrs.", notes: "French office — send pre-auth in morning Bangkok time for same-day Europe response.", remark: "" },

  // RED LIST — Cash/reimbursement / high risk
  { id: 23, name: "Royal Insurance Corp of Bhutan", code: "101-IC-0014", list: "red", type: "Reimbursement", contact: { email: "claims@ricb.bt", phone: "+975 2 322 683" }, docs: ["RICB insurance policy", "Passport copy", "All original receipts", "Medical report (EN)", "Claim form RICB"], conditions: "Bhutan-based insurer. NO direct bill. Patient pays upfront. Reimbursement by patient.", notes: "Coordinate with Bhutanese Embassy Bangkok if needed. Keep all original receipts for patient.", remark: "" },
  { id: 24, name: "Royal Bhutanese Embassy Bangkok", code: "101-IC-0075", list: "red", type: "Reimbursement / Embassy", contact: { email: "consul.bkk@mfa.gov.bt", phone: "+66 2 274 4240" }, docs: ["Embassy letter", "Passport copy", "Medical report (EN)", "All receipts"], conditions: "Embassy pays — not insurance. Requires prior written authorization from Embassy.", notes: "Must obtain Embassy authorization letter BEFORE treatment. Call Embassy directly for emergency cases.", remark: "" },
  { id: 25, name: "Embassy of Switzerland", code: "101-IC-0041", list: "red", type: "Embassy / Case-by-Case", contact: { email: "bkk.admin@eda.admin.ch", phone: "+66 2 674 6900" }, docs: ["Embassy authorization", "Passport copy", "Itemized bill (EN)", "Medical report"], conditions: "Embassy pays for staff. Prior authorization required. Not standard insurance.", notes: "Verify patient is Embassy staff/family. Get written approval before admission.", remark: "" },
  { id: 26, name: "UAE Embassy (Military Health Office)", code: "101-IC-0093", list: "red", type: "Embassy / Reimbursement", contact: { email: "health.bkk@uaeembassy.com", phone: "+66 2 670 0600" }, docs: ["MHO authorization letter", "Passport copy", "Medical report (EN+AR)", "Itemized bill"], conditions: "UAE Military Health Office authorization required. Billing to embassy. Arabic-English docs preferred.", notes: "Request Arabic translation of medical summary when possible. MHO must pre-approve all treatments.", remark: "" },
  { id: 27, name: "Royal Embassy of Cambodia", code: "101-IC-0095", list: "red", type: "Embassy / Reimbursement", contact: { email: "cambodia.bkk@mfa.gov.kh", phone: "+66 2 254 6630" }, docs: ["Embassy letter", "Passport copy", "Medical report (EN)", "Receipts"], conditions: "Embassy staff coverage. Written authorization before treatment mandatory.", notes: "Not a standard insurer. Treat like private pay and bill Embassy post-treatment.", remark: "" },
  { id: 28, name: "Travel Guard", code: "101-IC-0029", list: "red", type: "Reimbursement", contact: { email: "travelguard.claims@aig.com", phone: "+1 715 345 0505" }, docs: ["Travel Guard policy", "Passport copy", "Medical report (EN)", "All original receipts", "Claim form"], conditions: "US-based travel insurance. NO direct bill. Patient pays upfront and claims reimbursement.", notes: "US time zone. Advise patient to keep all receipts. Provide itemized invoice in English.", remark: "" },
  { id: 29, name: "QBE Assist", code: "101-IC-0065", list: "red", type: "Reimbursement", contact: { email: "claims.asia@qbe.com", phone: "+65 6224 6633" }, docs: ["QBE policy doc", "Passport copy", "Medical report (EN)", "Claim form QBE", "All receipts"], conditions: "Travel/general insurer. Reimbursement only. Patient pays at hospital.", notes: "Provide detailed English invoice. Advise patient to file within 30 days of treatment.", remark: "" },
  { id: 30, name: "ADAC Schutzbrief (Germany)", code: "101-IC-0079", list: "red", type: "Reimbursement", contact: { email: "schutzbrief@adac.de", phone: "+49 89 76 76 76" }, docs: ["ADAC card", "Passport copy", "Medical report (EN/DE)", "Itemized bill", "Receipts"], conditions: "German automobile club travel insurance. Reimbursement only. German/English docs.", notes: "German patients — provide medical report in English. ADAC handles reimbursement directly.", remark: "" },
  { id: 31, name: "ANWB Alarmcentrale (Netherlands)", code: "101-IC-0070", list: "red", type: "Case-by-Case", contact: { email: "alarm@anwb.nl", phone: "+31 70 314 1414" }, docs: ["ANWB card", "Passport copy", "Medical report (EN/NL)", "Claim form"], conditions: "Dutch auto/travel insurer. Direct bill possible on case-by-case. Otherwise reimbursement.", notes: "Contact 24-hr alarm centre. Netherlands time zone (UTC+1/2). Deposit recommended.", remark: "" },
  { id: 32, name: "Phnom Penh Medical Services", code: "101-IC-0096", list: "red", type: "Reimbursement", contact: { email: "info@ppms.com.kh", phone: "+855 23 216 911" }, docs: ["PPMS card/letter", "Passport copy", "Medical report (EN)", "Itemized bill"], conditions: "Cambodia-based. Reimbursement only. Limited direct bill history.", notes: "Typically cash-pay. Request formal English invoice for patient claim.", remark: "" },
  // Airlines & Corporate
  { id: 33, name: "Etihad Airways", code: "101-IC-0103", list: "yellow", type: "Corporate / Case-by-Case", contact: { email: "medical@etihad.ae", phone: "+971 2 599 0000" }, docs: ["Employee ID", "Passport copy", "Medical report (EN)", "Supervisor authorization"], conditions: "Staff and crew coverage. Requires Etihad HR/medical dept authorization. Not standard insurance.", notes: "Verify employee status. Request authorization from Etihad Medical Department before admission.", remark: "" },
  { id: 34, name: "Ethiopian Airlines", code: "101-IC-0031 / 0104", list: "yellow", type: "Corporate / Case-by-Case", contact: { email: "medical.claims@ethiopianairlines.com", phone: "+251 116 179 900" }, docs: ["Staff ID", "Passport copy", "Medical report (EN)", "HR authorization letter"], conditions: "Staff coverage. Ethiopian Airlines HQ authorization required. Addis Ababa time zone (UTC+3).", notes: "Get HR letter before treating as corporate bill. Otherwise collect deposit.", remark: "" },
  { id: 35, name: "Cathay Pacific Airways", code: "101-IC-0105", list: "yellow", type: "Corporate / Case-by-Case", contact: { email: "medical@cathaypacific.com", phone: "+852 2747 1888" }, docs: ["Staff ID", "Passport copy", "Medical report (EN)", "Crew authorization"], conditions: "Crew and staff coverage. HK office authorization. HKT time zone.", notes: "Crew in transit — contact Cathay Pacific Bangkok station manager for fast authorization.", remark: "" },
  { id: 36, name: "Kenya Airways", code: "101-IC-0001 / 0002", list: "red", type: "Corporate / Reimbursement", contact: { email: "medical@kenya-airways.com", phone: "+254 20 642 2000" }, docs: ["Staff ID/Passenger ID", "Passport copy", "Medical report (EN)", "Claim form"], conditions: "Staff & family OR passengers with travel insurance claim. Reimbursement only.", notes: "Nairobi time zone (UTC+3). Low direct-bill history — treat as cash pay unless prior GOP received.", remark: "" },
];

const LIST_CONFIG = {
  green: { label: "Green List", color: "#22c55e", bg: "#dcfce7", desc: "Direct Bill — GOP guaranteed before treatment" },
  yellow: { label: "Yellow List", color: "#f59e0b", bg: "#fef9c3", desc: "Case-by-Case — Deposit may be required" },
  red: { label: "Red List", color: "#ef4444", bg: "#fee2e2", desc: "Reimbursement / High Risk — Collect payment upfront" },
};

const DOCUMENT_GUIDES = [
  {
    title: "Direct Bill (GOP / Letter of Guarantee)",
    icon: "🏥",
    steps: [
      "Verify patient's insurance card and passport at registration",
      "Identify insurance company and code in Skycare system",
      "Upload insurance policy / card to patient file",
      "Send Pre-Authorization (Pre-Auth) request to insurer with: patient details, diagnosis, estimated treatment plan, and cost estimate",
      "Cost estimate must be completed within 60 minutes of admission",
      "Wait for GOP (Guarantee of Payment) from insurer — attach to patient file",
      "UR team to sync medical report every 48 hours with insurer",
      "At discharge: prepare final bill, send to insurer within 3 hours for discharge GOP",
      "Collect any patient co-pay or excess amount directly from patient",
      "File complete documentation in system: GOP + medical report + itemized bill",
    ],
    docs: ["Passport copy", "Insurance card copy", "Pre-authorization form (in English)", "Cost estimate (EN)", "Medical report / Clinical summary (EN)", "GOP / Letter of Guarantee", "Final itemized invoice (EN)", "Discharge summary (EN)"],
  },
  {
    title: "Reimbursement / Claim (No Direct Bill)",
    icon: "💰",
    steps: [
      "Collect deposit from patient at admission (full estimated amount or minimum 50,000 THB)",
      "Clearly inform patient: 'Your insurance is reimbursement only — you pay now and claim back from your insurer'",
      "Prepare all medical documents in English throughout treatment",
      "At discharge: issue a detailed itemized English invoice with all ICD codes",
      "Prepare complete document package for patient to take for claim",
      "If insurer has a specific claim form — provide to patient and assist completing hospital sections",
      "Keep copies of all documents in patient file",
      "Advise patient to file claim within 30-60 days of treatment",
    ],
    docs: ["Passport copy", "Insurance policy document", "Completed claim form (insurer's form)", "Itemized invoice in English (with ICD-10 codes)", "Medical report / Discharge summary (EN)", "Doctor's certificate / Statement of diagnosis (EN)", "All original receipts", "Lab/radiology reports (EN)"],
  },
];

const PROCESS_STEPS = [
  { step: "1", dept: "Registration / Medical Records", icon: "📋", actions: ["Enter patient data from Passport (English only) in Skycare", "Verify Passport + Insurance Card + Policy", "Scan all documents into system"] },
  { step: "2", dept: "Insurance / Rights Dept + IT", icon: "💻", actions: ["Enter correct International Insurance code", "Upload insurance policy / card", "If pre-received GOP: open case", "IT creates Company Code + billing address"] },
  { step: "3", dept: "UR (Utilization Review)", icon: "🩺", actions: ["Collect and review medical documents", "Prepare Medical Report / Clinical Summary in English", "Sync with insurer every 48 hours"] },
  { step: "4", dept: "Nursing", icon: "👩‍⚕️", actions: ["Prepare treatment documents in English", "Provide complete data to UR team"] },
  { step: "5", dept: "Physician", icon: "👨‍⚕️", actions: ["Write all Orders and Progress Notes in English"] },
  { step: "6", dept: "GOP Coordination", icon: "📨", actions: ["Send pre-auth to insurer", "Follow up for GOP approval", "Update patient file with GOP"] },
  { step: "7", dept: "Finance (OPD/IPD)", icon: "💵", actions: ["Verify charges and discounts", "Summarize charges in English → send to UR/Insurer", "Collect payment per GOP terms", "If NO GOP: collect deposit", "When GOP received: refund deposit if applicable"] },
];

const CRITICAL_RULES = [
  { rule: "English Only", detail: "All documents and information must be in English", icon: "🇬🇧" },
  { rule: "No GOP = Deposit", detail: "If GOP not received, collect deposit from patient", icon: "💰" },
  { rule: "Cost Estimate < 60 min", detail: "Cost estimate must be ready within 60 minutes", icon: "⏱️" },
  { rule: "GOP Turnaround < 3 hrs", detail: "GOP at discharge must be processed within 3 hours", icon: "🔄" },
  { rule: "Medical Sync 48 hrs", detail: "Medical report must be synced with insurer every 48 hours", icon: "🔁" },
];

export default function App() {
  const [tab, setTab] = useState("home");
  const [selectedList, setSelectedList] = useState("green");
  const [selectedInsurance, setSelectedInsurance] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [remarks, setRemarks] = useState(() => {
    const r = {};
    INSURANCES.forEach(i => { r[i.id] = i.remark || ""; });
    return r;
  });
  const [editingRemark, setEditingRemark] = useState(null);
  const [remarkDraft, setRemarkDraft] = useState("");
  const [selectedProcess, setSelectedProcess] = useState(null);

  const filtered = INSURANCES.filter(i =>
    i.list === selectedList &&
    (i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.code.toLowerCase().includes(search.toLowerCase()))
  );

  const allFiltered = search
    ? INSURANCES.filter(i =>
        i.name.toLowerCase().includes(search.toLowerCase()) ||
        i.code.toLowerCase().includes(search.toLowerCase())
      )
    : null;

  const saveRemark = (id) => {
    setRemarks(r => ({ ...r, [id]: remarkDraft }));
    setEditingRemark(null);
  };

  // ── SCREENS ──────────────────────────────────────────────────────────────
  const renderHome = () => (
    <div style={{ padding: "0 0 100px" }}>
      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f6cbd 100%)", padding: "32px 20px 28px", color: "#fff" }}>
        <div style={{ fontSize: 12, opacity: 0.7, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>Internal Staff App</div>
        <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.2, marginBottom: 6 }}>International Insurance<br />Management</div>
        <div style={{ fontSize: 13, opacity: 0.8 }}>Workflow · Contact · Documents · Notes</div>
      </div>
      {/* Critical Rules */}
      <div style={{ padding: "18px 16px 4px" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>⚠️ Critical Rules</div>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8 }}>
          {CRITICAL_RULES.map(r => (
            <div key={r.rule} style={{ background: "#fff1f2", border: "1.5px solid #fca5a5", borderRadius: 14, padding: "12px 14px", minWidth: 140, flexShrink: 0 }}>
              <div style={{ fontSize: 22, marginBottom: 4 }}>{r.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#be123c" }}>{r.rule}</div>
              <div style={{ fontSize: 11, color: "#666", marginTop: 2, lineHeight: 1.4 }}>{r.detail}</div>
            </div>
          ))}
        </div>
      </div>
      {/* List Summary */}
      <div style={{ padding: "16px 16px 0" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Insurance Lists</div>
        {Object.entries(LIST_CONFIG).map(([key, cfg]) => {
          const count = INSURANCES.filter(i => i.list === key).length;
          return (
            <div key={key} onClick={() => { setSelectedList(key); setTab("list"); }} style={{ background: "#fff", border: `1.5px solid ${cfg.color}30`, borderLeft: `4px solid ${cfg.color}`, borderRadius: 14, padding: "14px 16px", marginBottom: 10, display: "flex", alignItems: "center", gap: 14, cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ background: cfg.bg, borderRadius: 10, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                {key === "green" ? "🟢" : key === "yellow" ? "🟡" : "🔴"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#1e3a5f" }}>{cfg.label}</div>
                <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{cfg.desc}</div>
              </div>
              <div style={{ background: cfg.color, color: "#fff", borderRadius: 20, padding: "3px 10px", fontSize: 13, fontWeight: 700 }}>{count}</div>
            </div>
          );
        })}
      </div>
      {/* Quick actions */}
      <div style={{ padding: "16px 16px 0" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Quick Actions</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[
            { label: "Document Guides", icon: "📄", action: () => setTab("docs") },
            { label: "Workflow Steps", icon: "📊", action: () => setTab("process") },
            { label: "Search All Insurers", icon: "🔍", action: () => setTab("list") },
            { label: "Add Remark/Note", icon: "✏️", action: () => setTab("list") },
          ].map(a => (
            <div key={a.label} onClick={a.action} style={{ background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 14, padding: "16px 14px", cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{a.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1e3a5f" }}>{a.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderList = () => (
    <div style={{ padding: "0 0 100px" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f6cbd 100%)", padding: "20px 16px 16px", color: "#fff" }}>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Insurance Directory</div>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search insurer name or code..."
          style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: "none", fontSize: 14, boxSizing: "border-box", outline: "none" }}
        />
      </div>
      {/* List tabs */}
      {!search && (
        <div style={{ display: "flex", background: "#f3f4f6", padding: "6px", margin: "12px 16px 0", borderRadius: 14, gap: 4 }}>
          {Object.entries(LIST_CONFIG).map(([key, cfg]) => (
            <button key={key} onClick={() => setSelectedList(key)} style={{ flex: 1, padding: "8px 4px", borderRadius: 10, border: "none", background: selectedList === key ? cfg.color : "transparent", color: selectedList === key ? "#fff" : "#444", fontWeight: selectedList === key ? 700 : 500, fontSize: 12, cursor: "pointer", transition: "all 0.2s" }}>
              {key === "green" ? "🟢" : key === "yellow" ? "🟡" : "🔴"} {cfg.label.split(" ")[0]}
            </button>
          ))}
        </div>
      )}
      {search && (
        <div style={{ padding: "12px 16px 0", fontSize: 12, color: "#666" }}>
          Showing all results for "<b>{search}</b>" — {(allFiltered || []).length} found
        </div>
      )}
      {/* Insurance cards */}
      <div style={{ padding: "12px 16px 0" }}>
        {(search ? allFiltered : filtered).map(ins => {
          const cfg = LIST_CONFIG[ins.list];
          return (
            <div key={ins.id} onClick={() => setSelectedInsurance(ins)} style={{ background: "#fff", border: `1.5px solid ${cfg.color}40`, borderLeft: `4px solid ${cfg.color}`, borderRadius: 14, padding: "14px 16px", marginBottom: 10, cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#1e3a5f", lineHeight: 1.3 }}>{ins.name}</div>
                  <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>Code: {ins.code}</div>
                  <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ background: cfg.bg, color: cfg.color, borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{cfg.label}</span>
                    <span style={{ background: "#f1f5f9", color: "#475569", borderRadius: 20, padding: "2px 8px", fontSize: 11 }}>{ins.type}</span>
                  </div>
                  {remarks[ins.id] && (
                    <div style={{ marginTop: 6, background: "#fffbeb", border: "1px solid #fcd34d", borderRadius: 8, padding: "5px 8px", fontSize: 11, color: "#92400e" }}>
                      📝 {remarks[ins.id]}
                    </div>
                  )}
                </div>
                <div style={{ color: "#9ca3af", fontSize: 18 }}>›</div>
              </div>
            </div>
          );
        })}
        {(search ? allFiltered : filtered).length === 0 && (
          <div style={{ textAlign: "center", color: "#9ca3af", padding: "40px 0", fontSize: 14 }}>No results found</div>
        )}
      </div>
    </div>
  );

  const renderInsuranceDetail = (ins) => {
    const cfg = LIST_CONFIG[ins.list];
    return (
      <div style={{ padding: "0 0 100px" }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f6cbd 100%)", padding: "16px 16px 20px", color: "#fff" }}>
          <button onClick={() => setSelectedInsurance(null)} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", borderRadius: 10, padding: "6px 12px", fontSize: 13, cursor: "pointer", marginBottom: 12 }}>← Back</button>
          <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.3 }}>{ins.name}</div>
          <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>AR Code: {ins.code}</div>
          <div style={{ marginTop: 8 }}>
            <span style={{ background: cfg.color, color: "#fff", borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 700 }}>{cfg.label} · {ins.type}</span>
          </div>
        </div>
        <div style={{ padding: "16px 16px 0" }}>
          {/* Contact */}
          <div style={{ background: "#fff", borderRadius: 16, padding: "16px", marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>📞 Contact</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, padding: "10px", background: "#f0fdf4", borderRadius: 12 }}>
              <span style={{ fontSize: 20 }}>📧</span>
              <div>
                <div style={{ fontSize: 11, color: "#666" }}>Email</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0f6cbd", wordBreak: "break-all" }}>{ins.contact.email}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px", background: "#f0f9ff", borderRadius: 12 }}>
              <span style={{ fontSize: 20 }}>📱</span>
              <div>
                <div style={{ fontSize: 11, color: "#666" }}>Phone</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0f6cbd" }}>{ins.contact.phone}</div>
              </div>
            </div>
          </div>
          {/* Conditions */}
          <div style={{ background: "#fff", borderRadius: 16, padding: "16px", marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>📋 Conditions & Policy</div>
            <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.6, background: `${cfg.bg}`, borderRadius: 10, padding: "12px" }}>{ins.conditions}</div>
          </div>
          {/* Required Docs */}
          <div style={{ background: "#fff", borderRadius: 16, padding: "16px", marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>📁 Required Documents</div>
            {ins.docs.map((d, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: i < ins.docs.length - 1 ? "1px solid #f3f4f6" : "none" }}>
                <span style={{ color: "#22c55e", fontWeight: 700, fontSize: 16 }}>✓</span>
                <span style={{ fontSize: 13, color: "#374151" }}>{d}</span>
              </div>
            ))}
          </div>
          {/* Internal Notes */}
          <div style={{ background: "#fff", borderRadius: 16, padding: "16px", marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>💡 Internal Notes</div>
            <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.6, background: "#fefce8", borderRadius: 10, padding: "12px", border: "1px solid #fde68a" }}>{ins.notes}</div>
          </div>
          {/* Remark / Add Info */}
          <div style={{ background: "#fff", borderRadius: 16, padding: "16px", marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", textTransform: "uppercase", letterSpacing: 1 }}>✏️ Remarks / Additional Notes</div>
              <button onClick={() => { setEditingRemark(ins.id); setRemarkDraft(remarks[ins.id] || ""); }} style={{ background: "#0f6cbd", color: "#fff", border: "none", borderRadius: 8, padding: "5px 12px", fontSize: 12, cursor: "pointer" }}>
                {remarks[ins.id] ? "Edit" : "+ Add"}
              </button>
            </div>
            {editingRemark === ins.id ? (
              <div>
                <textarea
                  value={remarkDraft}
                  onChange={e => setRemarkDraft(e.target.value)}
                  placeholder="Add internal remarks, special instructions, or updates here..."
                  rows={4}
                  style={{ width: "100%", borderRadius: 10, border: "1.5px solid #0f6cbd", padding: "10px", fontSize: 13, resize: "vertical", boxSizing: "border-box", outline: "none" }}
                />
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button onClick={() => saveRemark(ins.id)} style={{ flex: 1, background: "#22c55e", color: "#fff", border: "none", borderRadius: 10, padding: "10px", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>Save</button>
                  <button onClick={() => setEditingRemark(null)} style={{ flex: 1, background: "#f3f4f6", color: "#444", border: "none", borderRadius: 10, padding: "10px", cursor: "pointer", fontSize: 13 }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 13, color: remarks[ins.id] ? "#374151" : "#9ca3af", background: "#f9fafb", borderRadius: 10, padding: "12px", lineHeight: 1.6, fontStyle: remarks[ins.id] ? "normal" : "italic" }}>
                {remarks[ins.id] || "No remarks added yet. Tap + Add to record special instructions, updates, or notes for this insurer."}
              </div>
            )}
          </div>
          {/* Patient Advice */}
          <div style={{ background: "#eff6ff", borderRadius: 16, padding: "16px", marginBottom: 12, border: "1.5px solid #bfdbfe" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1e40af", marginBottom: 8 }}>🗣️ Patient Advice</div>
            {ins.list === "green" && <div style={{ fontSize: 13, color: "#1e40af", lineHeight: 1.6 }}>Your insurance is on our approved direct-bill list. Please present your insurance card and passport. We will contact your insurer for pre-authorization. You do not need to pay upfront if approved.</div>}
            {ins.list === "yellow" && <div style={{ fontSize: 13, color: "#92400e", lineHeight: 1.6 }}>Your insurer is processed on a case-by-case basis. We will contact them for approval. A deposit may be required while we await confirmation. If approved, your deposit will be refunded or adjusted.</div>}
            {ins.list === "red" && <div style={{ fontSize: 13, color: "#991b1b", lineHeight: 1.6 }}>Your insurance requires you to pay upfront and claim reimbursement from your insurer. Please keep all original receipts and medical documents. We will prepare a detailed English invoice and medical report for your claim.</div>}
          </div>
        </div>
      </div>
    );
  };

  const renderDocs = () => (
    <div style={{ padding: "0 0 100px" }}>
      <div style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f6cbd 100%)", padding: "20px 16px 20px", color: "#fff" }}>
        <div style={{ fontSize: 20, fontWeight: 700 }}>Document Guides</div>
        <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>Preparation checklists for billing & claims</div>
      </div>
      {selectedGuide !== null ? (
        <div style={{ padding: "16px 16px 0" }}>
          <button onClick={() => setSelectedGuide(null)} style={{ background: "#f3f4f6", border: "none", borderRadius: 10, padding: "8px 14px", fontSize: 13, cursor: "pointer", marginBottom: 14 }}>← Back</button>
          <div style={{ background: "#fff", borderRadius: 16, padding: "16px", marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#1e3a5f", marginBottom: 4 }}>{DOCUMENT_GUIDES[selectedGuide].icon} {DOCUMENT_GUIDES[selectedGuide].title}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0f6cbd", marginBottom: 10, marginTop: 14, textTransform: "uppercase", letterSpacing: 1 }}>Step-by-Step Process</div>
            {DOCUMENT_GUIDES[selectedGuide].steps.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
                <div style={{ background: "#0f6cbd", color: "#fff", borderRadius: 20, minWidth: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{s}</div>
              </div>
            ))}
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0f6cbd", marginBottom: 10, marginTop: 14, textTransform: "uppercase", letterSpacing: 1 }}>Required Documents Checklist</div>
            {DOCUMENT_GUIDES[selectedGuide].docs.map((d, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: i < DOCUMENT_GUIDES[selectedGuide].docs.length - 1 ? "1px solid #f3f4f6" : "none" }}>
                <span style={{ color: "#22c55e", fontWeight: 700, fontSize: 16 }}>☐</span>
                <span style={{ fontSize: 13, color: "#374151" }}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ padding: "16px 16px 0" }}>
          {DOCUMENT_GUIDES.map((g, i) => (
            <div key={i} onClick={() => setSelectedGuide(i)} style={{ background: "#fff", borderRadius: 16, padding: "18px 16px", marginBottom: 12, cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1.5px solid #e5e7eb" }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{g.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#1e3a5f" }}>{g.title}</div>
              <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{g.docs.length} required documents · {g.steps.length} steps</div>
              <div style={{ marginTop: 10, color: "#0f6cbd", fontSize: 13, fontWeight: 600 }}>View Checklist →</div>
            </div>
          ))}
          {/* AR Code reference */}
          <div style={{ background: "#f0f9ff", borderRadius: 16, padding: "16px", marginBottom: 12, border: "1.5px solid #bae6fd" }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#0c4a6e", marginBottom: 8 }}>📊 AR Code Reference</div>
            <div style={{ fontSize: 13, color: "#0c4a6e", lineHeight: 1.6 }}>All international insurance AR codes follow the format: <b>101-IC-XXXX-XXX</b>. The full AR code list (98+ entries) is available in the Skycare system and the attached Update AR Code 2026 file. Codes marked "(ยกเลิก)" are cancelled — do not use.</div>
          </div>
        </div>
      )}
    </div>
  );

  const renderProcess = () => (
    <div style={{ padding: "0 0 100px" }}>
      <div style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f6cbd 100%)", padding: "20px 16px 20px", color: "#fff" }}>
        <div style={{ fontSize: 20, fontWeight: 700 }}>Workflow Process</div>
        <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>Department-by-department steps</div>
      </div>
      <div style={{ padding: "16px 16px 0" }}>
        {/* Workflow summary */}
        <div style={{ background: "#f0f9ff", borderRadius: 14, padding: "14px 16px", marginBottom: 16, border: "1.5px solid #bae6fd" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#0c4a6e", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Workflow Summary</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
            {["Registration", "Verify Docs", "Insurance Code", "Clinical Docs", "UR Review", "GOP Request", "Finance"].map((s, i, arr) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ background: "#0f6cbd", color: "#fff", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>{s}</span>
                {i < arr.length - 1 && <span style={{ color: "#0f6cbd", fontSize: 14 }}>→</span>}
              </div>
            ))}
          </div>
        </div>
        {PROCESS_STEPS.map((ps, i) => (
          <div key={i} onClick={() => setSelectedProcess(selectedProcess === i ? null : i)} style={{ background: "#fff", borderRadius: 16, padding: "14px 16px", marginBottom: 10, cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: "1.5px solid #e5e7eb" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ background: "#1e3a5f", color: "#fff", borderRadius: 20, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{ps.step}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#1e3a5f" }}>{ps.icon} {ps.dept}</div>
                {selectedProcess !== i && <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{ps.actions.length} actions · tap to expand</div>}
              </div>
              <div style={{ color: "#9ca3af", fontSize: 18, transform: selectedProcess === i ? "rotate(90deg)" : "none", transition: "transform 0.2s" }}>›</div>
            </div>
            {selectedProcess === i && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #f3f4f6" }}>
                {ps.actions.map((a, j) => (
                  <div key={j} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                    <div style={{ background: "#0f6cbd20", color: "#0f6cbd", borderRadius: 20, minWidth: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{j + 1}</div>
                    <div style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{a}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {/* GOP vs No GOP */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "16px", marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1e3a5f", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>GOP vs No GOP Decision</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ background: "#dcfce7", borderRadius: 12, padding: "12px" }}>
              <div style={{ fontWeight: 700, color: "#15803d", fontSize: 13, marginBottom: 8 }}>✅ GOP Received</div>
              <div style={{ fontSize: 12, color: "#166534", lineHeight: 1.5 }}>• Bill according to guarantee letter<br />• Refund deposit if collected<br />• Discharge within 3 hrs turnaround</div>
            </div>
            <div style={{ background: "#fee2e2", borderRadius: 12, padding: "12px" }}>
              <div style={{ fontWeight: 700, color: "#dc2626", fontSize: 13, marginBottom: 8 }}>⚠️ No GOP</div>
              <div style={{ fontSize: 12, color: "#991b1b", lineHeight: 1.5 }}>• Collect deposit immediately<br />• Send Fax Claim to insurer<br />• Refund when GOP approved</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ── MAIN RENDER ──────────────────────────────────────────────────────────
  const mainContent = () => {
    if (selectedInsurance) return renderInsuranceDetail(selectedInsurance);
    switch (tab) {
      case "home": return renderHome();
      case "list": return renderList();
      case "docs": return renderDocs();
      case "process": return renderProcess();
      default: return renderHome();
    }
  };

  const TABS = [
    { id: "home", icon: "🏠", label: "Home" },
    { id: "list", icon: "📋", label: "Insurers" },
    { id: "docs", icon: "📄", label: "Documents" },
    { id: "process", icon: "📊", label: "Workflow" },
  ];

  return (
    <div style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: "#f3f4f6", fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif", position: "relative" }}>
      <div style={{ overflowY: "auto", height: "calc(100vh - 64px)", WebkitOverflowScrolling: "touch" }}>
        {mainContent()}
      </div>
      {/* Tab Bar */}
      {!selectedInsurance && (
        <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(20px)", borderTop: "1px solid #e5e7eb", display: "flex", zIndex: 100 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setSelectedInsurance(null); }} style={{ flex: 1, padding: "10px 0 8px", border: "none", background: "transparent", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <span style={{ fontSize: 22 }}>{t.icon}</span>
              <span style={{ fontSize: 10, fontWeight: tab === t.id ? 700 : 400, color: tab === t.id ? "#0f6cbd" : "#9ca3af", letterSpacing: 0.3 }}>{t.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
