const pptxgen = require("pptxgenjs");
const path = require("path");

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "SeekYourNeed";
pptx.subject = "SeekYourNeed Project Synopsis Presentation";
pptx.title = "SeekYourNeed — Project Synopsis";
pptx.company = "SeekYourNeed";
pptx.lang = "en-IN";
pptx.theme = {
  headFontFace: "Aptos Display",
  bodyFontFace: "Aptos",
  lang: "en-IN",
};
pptx.defineSlideMaster({
  title: "MASTER",
  background: { color: "F7F9FC" },
  objects: [
    { rect: { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: "14B8A6" }, line: { color: "14B8A6" } } },
    { text: { text: "SeekYourNeed", options: { x: 0.65, y: 7.12, w: 2.4, h: 0.22, fontFace: "Aptos", fontSize: 9, color: "64748B", margin: 0 } } },
  ],
  slideNumber: { x: 12.55, y: 7.08, w: 0.35, h: 0.22, fontFace: "Aptos", fontSize: 9, color: "64748B", align: "right" },
});

const C = {
  navy: "0B1F33",
  navy2: "12324A",
  teal: "14B8A6",
  blue: "2563EB",
  sky: "DBEAFE",
  mint: "CCFBF1",
  white: "FFFFFF",
  ink: "172033",
  slate: "64748B",
  light: "F7F9FC",
  border: "DDE5EF",
  amber: "F59E0B",
};

function titleBlock(slide, title, kicker) {
  slide.addText(kicker.toUpperCase(), { x: 0.65, y: 0.42, w: 3.8, h: 0.22, fontSize: 10, bold: true, color: C.teal, charSpacing: 1.6, margin: 0 });
  slide.addText(title, { x: 0.65, y: 0.72, w: 11.9, h: 0.48, fontSize: 28, bold: true, color: C.navy, margin: 0, breakLine: false });
  slide.addShape(pptx.ShapeType.line, { x: 0.65, y: 1.28, w: 12.02, h: 0, line: { color: C.border, width: 1 } });
}

function addCard(slide, x, y, w, h, heading, body, accent = C.teal) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.08, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  slide.addShape(pptx.ShapeType.rect, { x, y, w: 0.08, h, fill: { color: accent }, line: { color: accent } });
  slide.addText(heading, { x: x + 0.28, y: y + 0.22, w: w - 0.55, h: 0.3, fontSize: 16, bold: true, color: C.navy, margin: 0 });
  slide.addText(body, { x: x + 0.28, y: y + 0.64, w: w - 0.55, h: h - 0.78, fontSize: 12.5, color: C.slate, margin: 0, breakLine: false, valign: "top", paraSpaceAfterPt: 8 });
}

function addBullets(slide, x, y, w, h, items, color = C.slate) {
  const runs = items.map((t, i) => ({ text: t, options: { bullet: { indent: 18 }, breakLine: i < items.length - 1 } }));
  slide.addText(runs, { x, y, w, h, fontSize: 13, color, margin: 0, breakLine: false, paraSpaceAfterPt: 10, valign: "mid" });
}

function pill(slide, text, x, y, w, fill = C.mint, color = C.navy) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h: 0.38, rectRadius: 0.18, fill: { color: fill }, line: { color: fill } });
  slide.addText(text, { x, y: y + 0.09, w, h: 0.18, fontSize: 10, bold: true, align: "center", color, margin: 0 });
}

// 1 Title
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.12, fill: { color: C.teal }, line: { color: C.teal } });
  s.addText("PROJECT SYNOPSIS", { x: 0.8, y: 0.75, w: 3.5, h: 0.28, fontSize: 12, bold: true, color: "7DD3FC", charSpacing: 2, margin: 0 });
  s.addText("SeekYourNeed", { x: 0.8, y: 1.38, w: 7.4, h: 0.8, fontSize: 42, bold: true, color: C.white, margin: 0 });
  s.addText("A Digital Platform for Local Skilled Services", { x: 0.8, y: 2.25, w: 7.3, h: 0.48, fontSize: 20, color: "DCE7F1", margin: 0 });
  s.addShape(pptx.ShapeType.line, { x: 0.8, y: 3.02, w: 1.15, h: 0, line: { color: C.teal, width: 4 } });
  s.addText("Role-based web platform connecting customers, approved workers and administrators.", { x: 0.8, y: 3.35, w: 6.45, h: 0.75, fontSize: 16, color: "B9C8D8", breakLine: false, margin: 0 });
  s.addText("React  •  Vite  •  Supabase  •  PostgreSQL", { x: 0.8, y: 5.92, w: 7.1, h: 0.32, fontSize: 13, bold: true, color: C.teal, margin: 0 });
  s.addText("10-minute project synopsis", { x: 0.8, y: 6.52, w: 3.4, h: 0.25, fontSize: 11, color: "91A5BA", margin: 0 });
  try { s.addImage({ path: path.join(__dirname, "src", "assets", "hero.png"), x: 8.35, y: 1.05, w: 4.05, h: 4.05, transparency: 5 }); } catch (_) {}
  s.addShape(pptx.ShapeType.arc, { x: 9.55, y: 5.25, w: 2.5, h: 1.1, adjustPoint: 0.3, rotate: 0, fill: { color: C.navy }, line: { color: C.teal, width: 2 } });
  pill(s, "CUSTOMER", 8.55, 5.4, 1.35, C.white, C.navy);
  pill(s, "WORKER", 10.02, 5.4, 1.28, C.mint, C.navy);
  pill(s, "ADMIN", 11.38, 5.4, 1.12, "DBEAFE", C.navy);
}

// 2 Introduction
{
  const s = pptx.addSlide("MASTER");
  titleBlock(s, "Introduction", "01 · Overview");
  addCard(s, 0.65, 1.65, 3.75, 4.85, "The gap", "Local service discovery still relies on personal contacts, calls, notice boards and informal messaging.\n\nCustomers struggle to compare workers and track requests.", C.amber);
  addCard(s, 4.79, 1.65, 3.75, 4.85, "The platform", "A centralized service marketplace with three role-specific experiences:\n\n• Customers discover and book\n• Workers manage profiles and jobs\n• Administrators verify and oversee", C.teal);
  addCard(s, 8.93, 1.65, 3.75, 4.85, "The outcome", "Structured discovery, approval, booking, status updates, reviews and offline payment tracking—supported by secure, database-backed workflows.", C.blue);
  s.addText("One integrated workflow: discover  →  request  →  schedule  →  complete  →  review", { x: 1.25, y: 6.65, w: 10.85, h: 0.3, fontSize: 13, bold: true, align: "center", color: C.navy, margin: 0 });
}

// 3 Literature Survey
{
  const s = pptx.addSlide("MASTER");
  titleBlock(s, "Literature Survey", "02 · Related concepts");
  addCard(s, 0.65, 1.62, 3.75, 2.05, "Digital marketplaces", "Centralized discovery, booking records and feedback improve transaction efficiency.", C.blue);
  addCard(s, 4.79, 1.62, 3.75, 2.05, "Trust mechanisms", "Profiles, verification, ratings and review history establish confidence.", C.teal);
  addCard(s, 8.93, 1.62, 3.75, 2.05, "Location-based search", "Category and service-location filters improve worker relevance.", C.amber);
  addCard(s, 0.65, 3.92, 5.8, 2.02, "Backend-as-a-service", "Managed authentication, PostgreSQL, storage and authorization reduce backend development effort.", C.teal);
  addCard(s, 6.88, 3.92, 5.8, 2.02, "Key lesson", "Local-service platforms require identity, discovery, verification, booking control, privacy and feedback in one integrated design.", C.blue);
  s.addText("SeekYourNeed applied these concepts through React, Supabase Auth, PostgreSQL and Row-Level Security.", { x: 1.0, y: 6.45, w: 11.3, h: 0.45, fontSize: 14, bold: true, color: C.navy, align: "center", margin: 0 });
}

// 4 Problem Statement
{
  const s = pptx.addSlide("MASTER");
  titleBlock(s, "Problem Statement", "03 · Challenge");
  s.addText("How can a web platform organize trustworthy local services—from search to completed booking?", { x: 1.15, y: 1.55, w: 11.05, h: 0.75, fontSize: 22, bold: true, color: C.navy, align: "center", margin: 0 });
  addCard(s, 0.65, 2.75, 2.86, 3.15, "Discovery", "Customers need a reliable way to find nearby workers and compare skills, locations and availability.", C.blue);
  addCard(s, 3.73, 2.75, 2.86, 3.15, "Trust", "Informal channels lack profile verification, standard reviews and useful service history.", C.teal);
  addCard(s, 6.81, 2.75, 2.86, 3.15, "Booking", "Phone-based requests are hard to schedule, monitor, update and cancel.", C.amber);
  addCard(s, 9.89, 2.75, 2.79, 3.15, "Operations", "Workers need job visibility; administrators need controlled verification tools.", C.blue);
  pill(s, "DISCOVERY", 1.08, 6.35, 1.45);
  pill(s, "REQUEST", 3.77, 6.35, 1.45, C.sky);
  pill(s, "TRACK", 6.46, 6.35, 1.45);
  pill(s, "COMPLETE", 9.15, 6.35, 1.45, C.sky);
  pill(s, "REVIEW", 11.84, 6.35, 0.92);
}

// 5 Objectives
{
  const s = pptx.addSlide("MASTER");
  titleBlock(s, "Objectives", "04 · Goals & scope");
  const items = [
    ["01", "Role-based access", "Customer, worker and administrator registration and login."],
    ["02", "Approved discovery", "Show only verified workers with category and location filters."],
    ["03", "Complete booking flow", "Submit, track, update, cancel and complete service requests."],
    ["04", "Secure data", "Protect records with authentication and PostgreSQL Row-Level Security."],
    ["05", "Verified feedback", "Allow one rating and comment only for a completed own booking."],
    ["06", "Responsive operations", "Provide usable workflows across desktop and mobile screens."],
  ];
  items.forEach((it, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.65 + col * 6.02, y = 1.55 + row * 1.55;
    s.addShape(pptx.ShapeType.roundRect, { x, y, w: 5.7, h: 1.22, rectRadius: 0.06, fill: { color: C.white }, line: { color: C.border } });
    s.addText(it[0], { x: x + 0.2, y: y + 0.23, w: 0.55, h: 0.42, fontSize: 22, bold: true, color: C.teal, margin: 0 });
    s.addText(it[1], { x: x + 0.86, y: y + 0.18, w: 4.55, h: 0.28, fontSize: 15, bold: true, color: C.navy, margin: 0 });
    s.addText(it[2], { x: x + 0.86, y: y + 0.56, w: 4.55, h: 0.48, fontSize: 11.5, color: C.slate, margin: 0 });
  });
  s.addText("Current scope: local discovery • bookings • worker jobs • reviews • verification • offline payment tracking", { x: 0.65, y: 6.65, w: 12.02, h: 0.28, fontSize: 12, bold: true, align: "center", color: C.navy, margin: 0 });
}

// 6 System Overview
{
  const s = pptx.addSlide("MASTER");
  titleBlock(s, "System Overview", "05 · Architecture");
  addCard(s, 0.65, 1.62, 2.25, 3.55, "Customer portal", "Browse approved workers\nSubmit service requests\nTrack and cancel bookings\nSubmit one completed-service review", C.blue);
  addCard(s, 3.13, 1.62, 2.25, 3.55, "Worker portal", "Manage profile and photos\nSet schedule and availability\nView assigned job records\nUpdate booking progress", C.teal);
  addCard(s, 5.61, 1.62, 2.25, 3.55, "Admin portal", "Review users and customers\nVerify worker profiles\nMonitor bookings\nRecord offline payment status", C.amber);
  addCard(s, 8.09, 1.62, 4.59, 1.62, "Presentation layer", "React • React Router • Vite • Responsive UI", C.blue);
  addCard(s, 8.09, 3.47, 4.59, 1.62, "Supabase backend", "Auth • PostgreSQL • Storage • Row-Level Security", C.teal);
  s.addShape(pptx.ShapeType.chevron, { x: 7.86, y: 4.1, w: 0.36, h: 0.52, fill: { color: C.teal }, line: { color: C.teal } });
  s.addText("Core data model", { x: 0.65, y: 5.48, w: 2.0, h: 0.3, fontSize: 14, bold: true, color: C.navy, margin: 0 });
  pill(s, "profiles", 2.15, 5.42, 1.45, C.sky, C.navy);
  s.addShape(pptx.ShapeType.line, { x: 3.65, y: 5.61, w: 0.62, h: 0, line: { color: C.slate, width: 1.5, beginArrowType: "none", endArrowType: "triangle" } });
  pill(s, "service_requests", 4.35, 5.42, 1.9, C.mint, C.navy);
  s.addShape(pptx.ShapeType.line, { x: 6.3, y: 5.61, w: 0.62, h: 0, line: { color: C.slate, width: 1.5, beginArrowType: "none", endArrowType: "triangle" } });
  pill(s, "worker_reviews", 7.02, 5.42, 1.75, C.sky, C.navy);
  s.addText("Public approved-worker view  •  secure role policies  •  authenticated photo storage", { x: 0.65, y: 6.22, w: 12.02, h: 0.42, fontSize: 13, bold: true, align: "center", color: C.navy, margin: 0 });
}

// 7 Methodology
{
  const s = pptx.addSlide("MASTER");
  titleBlock(s, "Methodology", "06 · Development approach");
  s.addText("Iterative component-based development", { x: 0.65, y: 1.48, w: 8.0, h: 0.38, fontSize: 20, bold: true, color: C.navy, margin: 0 });
  const steps = [
    ["01", "Requirements", "Customer, worker\nand admin journeys"],
    ["02", "UI components", "Responsive React\nscreens and forms"],
    ["03", "Backend integration", "Auth, tables,\nqueries and storage"],
    ["04", "Security", "RLS policies and\nrole/ownership checks"],
    ["05", "Validation", "Build, browser\nflows and refinement"],
  ];
  steps.forEach((st, i) => {
    const x = 0.65 + i * 2.48;
    s.addShape(pptx.ShapeType.roundRect, { x, y: 2.12, w: 2.18, h: 3.05, rectRadius: 0.06, fill: { color: C.white }, line: { color: C.border } });
    s.addText(st[0], { x: x + 0.18, y: 2.38, w: 0.5, h: 0.3, fontSize: 13, bold: true, color: C.teal, margin: 0 });
    s.addText(st[1], { x: x + 0.18, y: 2.86, w: 1.82, h: 0.58, fontSize: 15, bold: true, color: C.navy, margin: 0 });
    s.addText(st[2], { x: x + 0.18, y: 3.72, w: 1.82, h: 0.72, fontSize: 12, color: C.slate, margin: 0 });
  });
  s.addShape(pptx.ShapeType.roundRect, { x: 0.65, y: 5.55, w: 12.02, h: 0.9, rectRadius: 0.06, fill: { color: C.mint }, line: { color: C.mint } });
  s.addText("Why iterative?", { x: 0.95, y: 5.78, w: 1.55, h: 0.25, fontSize: 14, bold: true, color: C.navy, margin: 0 });
  s.addText("Supports rapid UI change, continuous database integration and role-specific testing while keeping the project modular.", { x: 2.52, y: 5.76, w: 9.7, h: 0.38, fontSize: 13, color: C.navy, margin: 0 });
}

// 8 Conclusion
{
  const s = pptx.addSlide("MASTER");
  titleBlock(s, "Conclusion", "07 · Results & value");
  s.addShape(pptx.ShapeType.roundRect, { x: 0.65, y: 1.62, w: 7.25, h: 4.55, rectRadius: 0.08, fill: { color: C.navy }, line: { color: C.navy } });
  s.addText("SeekYourNeed delivers a structured local-service marketplace that separates customer, worker and administrator responsibilities.", { x: 1.05, y: 2.08, w: 6.45, h: 1.25, fontSize: 21, bold: true, color: C.white, margin: 0 });
  s.addText("The implementation combines React workflows with Supabase authentication, PostgreSQL storage, secure policies, profile photos, booking status and controlled reviews.", { x: 1.05, y: 3.65, w: 6.45, h: 1.45, fontSize: 15, color: "C9D6E2", margin: 0 });
  pill(s, "CONVENIENCE", 1.05, 5.42, 1.55, C.teal, C.white);
  pill(s, "TRUST", 2.78, 5.42, 1.08, C.white, C.navy);
  pill(s, "CONTROL", 4.04, 5.42, 1.25, C.white, C.navy);
  pill(s, "SCALABILITY", 5.47, 5.42, 1.55, "DBEAFE", C.navy);
  addCard(s, 8.18, 1.62, 4.49, 1.0, "Transparency", "Track status and offline payment records.", C.teal);
  addCard(s, 8.18, 2.87, 4.49, 1.0, "Verification", "Public discovery includes approved workers only.", C.blue);
  addCard(s, 8.18, 4.12, 4.49, 1.0, "Quality", "Completed booking reviews provide one structured rating.", C.amber);
  addCard(s, 8.18, 5.37, 4.49, 1.0, "Security", "Identity and role policies protect records.", C.teal);
  s.addText("Next: notifications, chat, online payments, analytics and mobile experience.", { x: 0.65, y: 6.55, w: 12.02, h: 0.3, fontSize: 12.5, bold: true, align: "center", color: C.navy, margin: 0 });
}

// 9 References
{
  const s = pptx.addSlide("MASTER");
  titleBlock(s, "References", "08 · Sources");
  const refs = [
    ["1", "React Documentation", "https://react.dev"],
    ["2", "Vite Documentation", "https://vite.dev"],
    ["3", "Supabase Documentation", "https://supabase.com/docs"],
    ["4", "PostgreSQL Documentation", "https://www.postgresql.org/docs"],
    ["5", "Supabase Authentication", "https://supabase.com/docs/guides/auth"],
    ["6", "Supabase Row-Level Security", "https://supabase.com/docs/guides/database/postgres/row-level-security"],
  ];
  refs.forEach((r, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.65 + col * 6.02, y = 1.58 + row * 1.55;
    s.addShape(pptx.ShapeType.roundRect, { x, y, w: 5.7, h: 1.22, rectRadius: 0.06, fill: { color: C.white }, line: { color: C.border } });
    s.addText(r[0], { x: x + 0.18, y: y + 0.23, w: 0.42, h: 0.35, fontSize: 18, bold: true, color: C.teal, margin: 0 });
    s.addText(r[1], { x: x + 0.72, y: y + 0.18, w: 4.7, h: 0.28, fontSize: 14, bold: true, color: C.navy, margin: 0 });
    s.addText(r[2], { x: x + 0.72, y: y + 0.59, w: 4.75, h: 0.35, fontSize: 10.5, color: C.blue, margin: 0, breakLine: false });
  });
  s.addText("Project sources: existing synopsis, presentation, README and implementation files.", { x: 0.65, y: 6.52, w: 12.02, h: 0.3, fontSize: 11, italic: true, align: "center", color: C.slate, margin: 0 });
}

// 10 Q&A
{
  const s = pptx.addSlide();
  s.background = { color: C.navy };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.12, fill: { color: C.teal }, line: { color: C.teal } });
  s.addText("QUESTIONS & DISCUSSION", { x: 0.8, y: 0.8, w: 4.5, h: 0.28, fontSize: 11, bold: true, color: "7DD3FC", charSpacing: 2, margin: 0 });
  s.addText("Thank you", { x: 0.8, y: 2.05, w: 8.5, h: 0.75, fontSize: 42, bold: true, color: C.white, margin: 0 });
  s.addText("Questions are welcome.", { x: 0.8, y: 3.0, w: 5.7, h: 0.45, fontSize: 22, color: "DCE7F1", margin: 0 });
  s.addShape(pptx.ShapeType.line, { x: 0.8, y: 3.75, w: 1.15, h: 0, line: { color: C.teal, width: 4 } });
  s.addText("SeekYourNeed\nA Digital Platform for Local Skilled Services", { x: 0.8, y: 4.25, w: 5.8, h: 0.82, fontSize: 15, bold: true, color: "B9C8D8", margin: 0 });
  try { s.addImage({ path: path.join(__dirname, "src", "assets", "hero.png"), x: 8.55, y: 1.25, w: 4.05, h: 4.05, transparency: 10 }); } catch (_) {}
  pill(s, "DISCOVER", 8.35, 5.7, 1.32, C.white, C.navy);
  pill(s, "BOOK", 9.83, 5.7, 1.0, C.mint, C.navy);
  pill(s, "TRACK", 11.0, 5.7, 1.12, "DBEAFE", C.navy);
}

const output = path.join(__dirname, "SeekYourNeed_Synopsis_Presentation.pptx");
pptx.writeFile({ fileName: output });
