const projects = [
  {
    name: "VIMP",
    category: "Enterprise",
    summary: "Vendor invoice management and review.",
    stack: "React · TypeScript · Keycloak · SAP",
    type: "Professional",
    detail:
      "A vendor invoice portal that takes an invoice from upload through OCR, review and approval. I built the screens for matching invoices to purchase orders and correcting misread values, so reviewers can check every line and see how the total adds up. Larger exports run in the background and arrive by email.",
    features: [
      "Upload invoices against a site and purchase order",
      "Edit OCR results line by line beside the PDF",
      "See which extracted fields need review",
      "Check that line items add up to the invoice total",
      "Filter by status and drill into charts",
      "Adjust themes, density and table layout",
    ],
    image: "art/cover0.png",
  },
  {
    name: "Tectraxis",
    category: "AI & tools",
    summary: "An offline AI engineering workspace.",
    stack: "Python · Git",
    type: "Personal · In development",
    detail:
      "A platform for running specialized coding agents entirely on a local machine. A planner splits a goal into tasks, then implementer and reviewer agents build, check and commit the work. Typed permissions define what each agent can do and where a person must approve an action. Development is ongoing, and the modules are at different stages.",
    features: [
      "Separate planner, implementer and reviewer agents",
      "An isolated Git worktree for every change",
      "Typed tools instead of open shell access",
      "Human approval for sensitive actions",
      "Repository indexing that supplies relevant code",
      "A tamper-evident event history",
    ],
    image: "art/cover1.png",
  },
  {
    name: "ApplyPilot",
    category: "AI & tools",
    summary: "A local-first workspace for job applications.",
    stack: "Angular · FastAPI · Playwright",
    type: "Personal",
    detail:
      "A local workspace that supports a job search from résumé to follow-up. It finds openings, prepares applications in an isolated browser and shows the applicant what was filled in. Credentials are encrypted, and review before submission is the default.",
    features: [
      "Upload, proofread and version résumés",
      "Search public feeds and company job boards",
      "Prepare forms in an isolated browser",
      "Review screenshots and fields before approving",
      "Set matching rules and a daily application limit",
      "Track interviews, notes and follow-ups",
    ],
    image: "art/cover2.png",
  },
  {
    name: "CodeWarden AI",
    category: "AI & tools",
    summary: "Local AI code review inside VS Code.",
    stack: "TypeScript · VS Code API · Ollama",
    type: "Personal",
    detail:
      "A VS Code extension that maps a codebase and looks for defects using a model on the developer's own machine. Each finding includes the exact source quote and the assumptions behind it. Suggested fixes are staged for review and can be undone.",
    features: [
      "Runs on local Ollama models with no telemetry",
      "Maps relationships across many programming languages",
      "Reviews a full workspace or only current changes",
      "Backs findings with source quotes and file hashes",
      "Pauses and resumes long investigations",
      "Answers codebase questions with citations",
    ],
    image: "art/logos/codewarden.png",
  },
  {
    name: "PortalLens QA",
    category: "AI & tools",
    summary: "Quality audits for signed-in web portals.",
    stack: "React · TypeScript · axe-core",
    type: "Personal",
    detail:
      "A Chrome extension for auditing web portals that sit behind a login. It works in the user's existing session, moves through eligible pages and collects accessibility, layout and network findings. Results stay in the browser until the user exports them.",
    features: [
      "Scan one page or up to 1,000 screens",
      "Test six viewport sizes",
      "Run axe accessibility rules",
      "Flag clipped text and small click targets",
      "Record sanitized API activity when enabled",
      "Export HTML, JSON or a printable report",
    ],
    image: "art/logos/portallens.png",
  },
  {
    name: "TraceKit Logger",
    category: "AI & tools",
    summary: "A browser extension for debugging locally.",
    stack: "JavaScript · Chrome extension",
    type: "Personal",
    detail:
      "A Chrome extension that records what happened on a page without keeping DevTools open. It brings console messages, exceptions, API requests and screenshots into one place for a bug report. Common credentials are redacted before storage, and captures stay on the user's machine.",
    features: [
      "Capture console errors and stack traces",
      "Filter API calls by status, method or endpoint",
      "Highlight requests slower than one second",
      "Copy a sanitized cURL command",
      "Save captures by website and page",
      "Export HAR, Word and PDF reports",
    ],
    image: "art/logos/tracekit.png",
  },
  {
    name: "Forma",
    category: "AI & tools",
    summary: "A visual studio that exports application code.",
    stack: "React · Node.js · SQLite",
    type: "In development",
    detail:
      "A local studio for designing application screens and exporting them as working projects. Components are arranged on a canvas, connected to data and checked across screen sizes. This is an early slice of a larger application engineering platform.",
    features: [
      "Drag, nest and style components on a canvas",
      "Preview desktop, tablet and mobile layouts",
      "Import supported OpenAPI 3 contracts",
      "Bind forms and tables to API data",
      "Restore earlier project revisions",
      "Export Angular, React or Vue code",
    ],
    image: "art/logos/forma.png",
  },
  {
    name: "AI Design Studio",
    category: "AI & tools",
    summary: "From uploaded documents to editable designs.",
    stack: "React · TypeScript · FastAPI",
    type: "Pilot",
    detail:
      "A pilot that turns product briefs and other documents into editable interface designs. The user can adjust the proposed screen plan before generation, then work on the results in a layered canvas. AI can refine a whole design or a single screen.",
    features: [
      "Read PDF, Word, Markdown, CSV and JSON files",
      "Generate a shared design system and screens",
      "Edit layers, frames, text and styles",
      "Compare three AI-generated variations",
      "Check contrast, tap targets and overlapping text",
      "Build prototypes and export SVG, PNG, HTML or React",
    ],
    image: "art/logos/designstudio.png",
  },
  {
    name: "DocQA",
    category: "AI & tools",
    summary: "Ask questions about PDFs and spreadsheets.",
    stack: "JavaScript · FastAPI · Ollama",
    type: "Prototype",
    detail:
      "A local web app for asking plain-language questions across several documents. Answers cite their source and appear as text, a table or a chart, depending on the question. The user can choose a hosted model or one running on their own computer.",
    features: [
      "Upload multiple PDF, Excel and CSV files",
      "Limit a question to selected documents",
      "See which document and page an answer used",
      "Switch answers between tables and charts",
      "Choose Hugging Face or a local Ollama model",
      "Fall back to another available model",
    ],
    image: "art/logos/docqa.png",
  },
  {
    name: "ArchiveLens",
    category: "AI & tools",
    summary: "A local archive for web research.",
    stack: "Python · Playwright · SQLite",
    type: "Personal",
    detail:
      "A local research tool for saving web pages as readable, searchable articles. A background queue captures each page and keeps going if one fails. Text recognition helps with content that normal extraction misses.",
    features: [
      "Collect links from PDF, Word and text files",
      "Review links before they enter the queue",
      "Capture pages and screenshots with Playwright",
      "Run OCR and remove duplicate text",
      "Organize articles with tags, notes and filters",
      "Export text or Word files and back up the archive",
    ],
    image: "art/logos/archivelens.png",
  },
  {
    name: "Chatbot UI",
    category: "AI & tools",
    summary: "An interface for asynchronous AI requests.",
    stack: "TypeScript · REST APIs",
    type: "Personal · Prototype",
    detail:
      "A chat frontend designed to work with different AI services through a common adapter. It supports immediate replies as well as longer workflows, where the interface submits a request and polls for progress. The prototype includes a demo provider that needs no setup.",
    features: [
      "Connect hosted, local or custom AI backends",
      "Stream replies and stop them mid-request",
      "Track long-running workflows on one page",
      "Render Markdown, tables, charts and citations",
      "Dictate messages or have replies read aloud",
      "Edit, retry and branch conversations",
    ],
    image: "art/logos/chatbot.png",
  },
  {
    name: "Operations AI Chat",
    category: "Enterprise",
    summary: "Plain-language answers about solar operations.",
    stack: "Next.js · TypeScript · Keycloak",
    type: "Professional",
    detail:
      "The frontend for an assistant that answers operational questions about solar sites. Users can ask about generation, inverter performance, alarms, work orders and weather. Replies combine written answers with charts and the data behind them.",
    features: [
      "Ask operational questions in plain language",
      "View responsive tables and charts in replies",
      "Open the supporting data under an answer",
      "Dictate questions in supported browsers",
      "Sign in through Keycloak",
      "Show separate administrator and user views",
    ],
    image: "art/logos/opschat.png",
  },
  {
    name: "DocuFlow",
    category: "Enterprise",
    summary: "Document workflows connected to email.",
    stack: "React · TypeScript · Keycloak",
    type: "Professional",
    detail:
      "A document control portal that brings project records, correspondence and email workflows together. I contributed to the workspace interface, Keycloak sign-in and the screens that connect records to email templates.",
    features: [
      "Browse projects, records and folders",
      "Send a record using a prefilled email template",
      "Create templates with a live preview",
      "Filter record tables by column",
      "View document history and downloads",
      "Configure fields, sections and columns",
    ],
    image: "art/logos/docuflow.png",
  },
  {
    name: "HSE Portal",
    category: "Enterprise",
    summary: "Permits, incidents and safety audits.",
    stack: "Angular · NgRx · Keycloak",
    type: "Professional",
    detail:
      "A health and safety portal covering permits, incidents, inspections, audits and violations. I worked with a team on its forms, dashboards and approval flows, including signatures drawn from user profiles and responsive layouts.",
    features: [
      "Manage permits through approval and closure",
      "Record incidents, evidence and lessons learned",
      "Assign inspectors and verifiers",
      "Apply saved signatures to forms",
      "Track violations and safety KPIs",
      "Schedule portal maintenance windows",
    ],
    image: "art/logos/hse.png",
  },
  {
    name: "Quality Portal",
    category: "Enterprise",
    summary: "Site quality records and approvals.",
    stack: "Angular · NgRx · Keycloak",
    type: "Professional",
    detail:
      "A quality management portal for solar projects. I developed interfaces for supplier audits, inspections, site quality, punch points and training. Dashboards help teams move from a summary to the underlying records.",
    features: [
      "Record inspections and supplier audits",
      "Track non-conformance and observation closure",
      "Follow client approval progress",
      "Drill into charts and export their data",
      "Resubmit records with revision tracking",
      "Enforce module roles and read-only access",
    ],
    image: "art/logos/quality.png",
  },
  {
    name: "Daily Progress Portal",
    category: "Enterprise",
    summary: "Construction progress, from site to dashboard.",
    stack: "Angular · PrimeNG · OpenLayers",
    type: "Professional",
    detail:
      "A portal for recording and reviewing daily construction progress on solar sites. I developed schema-driven forms that connect activity plans, site blocks and daily entries. Dashboards and drone maps present the results.",
    features: [
      "Maintain activity plans by site and block",
      "Record daily progress through configurable forms",
      "Review entries in a progress ledger",
      "Import data in bulk",
      "View drone images and maps",
      "Track progress on site dashboards",
    ],
    image: "art/logos/dpr.png",
  },
  {
    name: "ESG Reporting",
    category: "Enterprise",
    summary: "Sustainability data collection and reporting.",
    stack: "Angular · NgRx · REST APIs",
    type: "Professional",
    detail:
      "A platform for collecting environmental, social and governance data. I contributed dynamic forms, calculated metrics and reporting screens. Shared form and table components support many kinds of disclosures.",
    features: [
      "Generate forms from configurable schemas",
      "Calculate values across form sections",
      "Import and export Excel data",
      "Create, preview and approve reports",
      "Review environmental and social KPIs",
      "Customize themes and colors",
    ],
    image: "art/logos/esg.png",
  },
  {
    name: "Rental Portal",
    category: "Enterprise",
    summary: "Equipment rental, billing and receivables.",
    stack: "React · Three.js · PWA",
    type: "Professional",
    detail:
      "An equipment rental portal covering customers, equipment, transactions and reports. I redesigned the frontend, reorganized its architecture and added a full invoicing module. The new interface also supports offline fallback and personal display settings.",
    features: [
      "Manage equipment, customers and employees",
      "Follow purchase orders through billing",
      "Track invoices, balances and receivables",
      "Switch between table and card views",
      "Use installable PWA and offline support",
      "Choose themes and animated backgrounds",
    ],
    image: "art/logos/rental.png",
  },
  {
    name: "Hydrogen Plant Monitor",
    category: "Enterprise",
    summary: "A control-room view of green hydrogen production.",
    stack: "Angular · WebSockets · PostgreSQL",
    type: "Professional",
    detail:
      "A monitoring dashboard for a green hydrogen plant. It combines live telemetry with views of the production process, equipment and energy use. A mock server and sample database make the interface usable without plant access.",
    features: [
      "Receive live readings over WebSockets",
      "Compare electrolyser performance",
      "Follow the production process visually",
      "Review alarms and equipment availability",
      "Analyze energy use and losses",
      "View forecasts and daily MIS reports",
    ],
    image: "art/logos/hydrogen.png",
  },
  {
    name: "SolarSight",
    category: "Enterprise",
    summary: "Solar fleet monitoring and maintenance.",
    stack: "Angular · NgRx Signals · Three.js",
    type: "Professional · In development",
    detail:
      "A team portal for monitoring solar sites, managing maintenance and controlling access across tenants. Operators can move from the full fleet to one inverter. The current version runs on sample data while its production backend is being connected.",
    features: [
      "Monitor fleets, sites and inverters",
      "Compare actual and target performance",
      "Acknowledge alarms and analyze losses",
      "Manage work orders on a drag-and-drop board",
      "Rearrange dashboard panels and KPI cards",
      "Export generation and maintenance reports",
    ],
    image: "art/logos/solarsight.png",
  },
  {
    name: "O&M Financial Portal",
    category: "Enterprise",
    summary: "Budgets and spending for energy sites.",
    stack: "Next.js · React · TypeScript",
    type: "Prototype",
    detail:
      "A finance portal for the operation and maintenance of solar and wind sites. It links annual operating plans to actual revenue and expenses, so teams can see where a site is over or under budget. The prototype uses sample data.",
    features: [
      "Upload and compare annual operating plans",
      "Enter revenue and expenses by site",
      "Review monthly variance",
      "Drill into site financial dashboards",
      "View profit and loss reports",
      "Compare costs and over-budget areas",
    ],
    image: "art/logos/omfinance.png",
  },
  {
    name: "Solar Inventory",
    category: "Enterprise",
    summary: "Stock control across solar sites.",
    stack: "Angular · TypeScript · Chart.js",
    type: "Prototype",
    detail:
      "A frontend prototype for tracking materials across solar sites, warehouses and head office. It demonstrates how teams would monitor stock and record movements. The data is fixed for demonstration, and submissions are not saved.",
    features: [
      "Browse site and head office stock",
      "Demonstrate transfers, dispatches and consumption",
      "Maintain item and warehouse screens",
      "Switch between table, chart and analysis views",
      "Highlight low stock",
      "Adjust navigation for five user roles",
    ],
    image: "art/logos/inventory.png",
  },
  {
    name: "SolarTwin",
    category: "Enterprise",
    summary: "A 3D view of solar construction progress.",
    stack: "React · Three.js · FastAPI",
    type: "Prototype",
    detail:
      "A digital twin that shows construction progress across a schematic solar site. Selecting a block reveals its activities and calculated completion. The same information is available in 3D, 2D and an accessible list.",
    features: [
      "Explore 28 solar blocks and a pooling substation",
      "Switch between 3D, 2D and list views",
      "Inspect drilling, mounting and module progress",
      "Import and export JSON snapshots",
      "Flag conflicting or invalid progress data",
      "Keep the last valid snapshot if an import fails",
    ],
    image: "art/logos/solartwin.png",
  },
  {
    name: "Fan4Ever",
    category: "Enterprise",
    summary: "A real-time badminton platform.",
    stack: "Vue.js · WebSockets",
    type: "Professional",
    detail:
      "A badminton platform that combines regular API data with live updates. I contributed responsive Vue components and connected them to REST endpoints and WebSocket events.",
    features: [
      "Real-time updates over WebSockets",
      "Reusable Vue components",
      "REST API integration",
      "Responsive layouts",
    ],
    image: "art/logos/fan4ever.png",
  },
  {
    name: "OpsForge",
    category: "Apps",
    summary: "Configurable operations for multiple organizations.",
    stack: "Angular · .NET · PostgreSQL",
    type: "Personal · In development",
    detail:
      "An operations platform where each organization configures its own forms, workflows and permissions. Submitting a form can start an approval, create follow-up work and notify the right person. The main modules are built, with integration testing and some advanced features still in progress.",
    features: [
      "Separate data and roles by organization",
      "Build forms with conditional fields",
      "Run versioned approval workflows",
      "Manage work on a Kanban board",
      "Ask cited questions across permitted documents",
      "Review analytics and audit history",
    ],
    image: "art/logos/opsforge.png",
  },
  {
    name: "SprintForge",
    category: "Apps",
    summary: "Project planning with confirmed AI actions.",
    stack: "Angular · .NET · PostgreSQL",
    type: "Personal · MVP",
    detail:
      "A project management MVP for planning and running software sprints. AI can turn a request into proposed issues, but it waits for confirmation before making changes. Synthetic data keeps the demo usable when the API is offline.",
    features: [
      "Search the backlog and move issues on a board",
      "Warn when work exceeds column limits",
      "Review burndown, capacity and velocity",
      "Plan releases on an interactive roadmap",
      "Confirm AI actions before they run",
      "Record organization-level audit entries",
    ],
    image: "art/logos/sprintforge.png",
  },
  {
    name: "Folio",
    category: "Apps",
    summary: "Booking and invoicing for small businesses.",
    stack: "React · Node.js · SQLite",
    type: "Personal",
    detail:
      "A booking and business workspace for customers, staff and owners. Customers can discover a business, book a service and keep their invoices. Owners manage locations, services and permissions, while a local payment simulation makes checkout easy to test.",
    features: [
      "Publish business and service pages",
      "Manage bookings, shifts and reservations",
      "Track inventory and point-of-sale activity",
      "Create invoices and test Razorpay checkout",
      "Assign staff permissions by business",
      "Use English, Hindi or Tamil in an installable app",
    ],
    image: "art/logos/folio.png",
  },
  {
    name: "BookFlow",
    category: "Apps",
    summary: "Appointment scheduling for service teams.",
    stack: "React · TypeScript · Three.js",
    type: "Personal · Frontend",
    detail:
      "A complete frontend for multi-service appointment booking. Customers move from choosing a service and staff member to confirming a time. The business dashboard covers daily operations, using a mock API that can be replaced by a backend.",
    features: [
      "Book a service, staff member and time slot",
      "View today's schedule and calendar",
      "Manage services, staff and working hours",
      "Block unavailable times",
      "Review customer records and booking status",
      "Configure notifications and view delivery logs",
    ],
    image: "art/logos/bookflow.png",
  },
  {
    name: "CurioSprint",
    category: "Apps",
    summary: "Learn something, then teach it back.",
    stack: "Angular · FastAPI · PostgreSQL",
    type: "Personal · In development",
    detail:
      "A learning app built around curiosity and explanation. A learner chooses interests, researches an AI-generated question and explains the answer in their own words. Feedback and progress rewards support the learning habit.",
    features: [
      "Choose from 500 interests in 33 categories",
      "Receive a research question based on an interest",
      "Explain learning by text or local voice recording",
      "Get AI feedback on an explanation",
      "Earn XP, streaks and badges",
      "Manage users and content through admin tools",
    ],
    image: "art/logos/curiosprint.png",
  },
  {
    name: "Saha",
    category: "Apps",
    summary: "A private desktop CRM for counselors.",
    stack: "C# · .NET · WebView2",
    type: "Personal",
    detail:
      "A Windows app for running a one-person counseling practice. It keeps client history, appointments, session notes and payments in one place. Records stay on the owner's computer, and reminders never send messages automatically.",
    features: [
      "Schedule recurring sessions and find open times",
      "Search a complete client timeline",
      "Record notes, goals and progress reviews",
      "Track installments, refunds and receipts",
      "Import Google Forms questions and responses",
      "Protect access with a password and backups",
    ],
    image: "art/logos/saha.png",
  },
  {
    name: "Fishing Life",
    category: "Games",
    summary: "A story-led fishing and sailing game.",
    stack: "Unity · C# · Blender",
    type: "Collaboration · In development",
    detail:
      "A portrait fishing and sailing game set in the 18th-century Archipelago Sea. Players wash ashore, learn to fish, build a boat and follow a mystery through the islands. Working from an earlier prototype, I expanded the world, story and sailing systems.",
    features: [
      "Cast, hook and fight 17 fish species",
      "Sail between 16 islands",
      "Follow a seven-chapter story",
      "Build boats and hire a crew",
      "Trade catches and take on quests",
      "Experience changing weather and seasons",
    ],
    image: "art/logos/fishing.png",
  },
  {
    name: "Qi Eternal",
    category: "Games",
    summary: "An offline cultivation RPG.",
    stack: "Unity · C#",
    type: "Personal · In development",
    detail:
      "An offline idle RPG about rising from mortal to immortal. Players meditate, fight, study techniques and earn progress while away. Breakthroughs use a matching mini-game, and each new life begins with a customizable character.",
    features: [
      "Advance through 11 realms and three worlds",
      "Fight automatic battles and stage bosses",
      "Study 14 Daos and join 13 sects",
      "Tame and evolve 12 species of spirit beasts",
      "Run businesses and collect offline rewards",
      "Create characters with seven backgrounds",
    ],
    image: "art/logos/qieternal.png",
  },
  {
    name: "Cybertron: A Life in the War",
    category: "Games",
    summary: "A text RPG that accepts any action.",
    stack: "Django · PostgreSQL · Three.js",
    type: "Personal · Fan project",
    detail:
      "A private, non-commercial Transformers fan RPG that responds to anything the player types. A deterministic engine decides the result, while an optional local language model can reword it. The model cannot change the game state.",
    features: [
      "Type free-form actions with typo correction",
      "Explore 33 connected locations",
      "Meet 39 characters who remember events",
      "Build a robot from sizes, frames and weapons",
      "Read news slanted by each faction",
      "Add new places and characters in World Builder",
    ],
    image: "art/logos/cybertron.png",
  },
  {
    name: "A Life Under the High Table",
    category: "Games",
    summary: "A text life simulator in the John Wick world.",
    stack: "Django · React · PostgreSQL",
    type: "Personal · Fan project",
    detail:
      "A private, non-commercial fan game about building a life in the John Wick underworld. Starting status, skills and past choices shape what the player can do. The world keeps track of injuries, evidence, favors and enemies.",
    features: [
      "Create a character from 18 backgrounds and roles",
      "Type actions in natural language",
      "Take contracts and negotiate with contacts",
      "Improve skills by using them",
      "Travel between New York and Rome",
      "Face lasting injuries, pursuit and excommunication",
    ],
    image: "art/logos/hightable.png",
  },
];

// The picture for a project. art.js swaps in a version drawn for the current style.
let artFor = (project) => project.image;
const grid = document.querySelector("#projects");
const dialog = document.querySelector("dialog");

function showProject(project) {
  dialog.querySelector("small").textContent = project.type;
  dialog.querySelector("h3").textContent = project.name;
  dialog.querySelector("p").textContent = project.detail;
  dialog.querySelector("strong").textContent = project.stack;
  const image = dialog.querySelector("img");
  image.src = artFor(project);
  image.dataset.art = projects.indexOf(project);
  image.alt = `${project.name} logo`;
  awaitImage(image);
  dialog.querySelector("ul").replaceChildren(
    ...project.features.map((feature) => {
      const item = document.createElement("li");
      item.textContent = feature;
      return item;
    }),
  );
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.dispatchEvent(new CustomEvent("project", { detail: project }));
}
dialog.querySelector("button").onclick = () => dialog.close();
dialog.addEventListener("click", (event) => {
  if (event.target === dialog && !dialog.matches(":hover")) dialog.close();
});

// Until a picture has arrived its place shimmers, with a small loader in the middle.
function awaitImage(image) {
  if (image.complete && image.naturalWidth) return;
  const place = image.closest(".art, .look, .shot, .frame");
  image.classList.add("waiting");
  if (place && !place.querySelector(":scope > .loader")) {
    const loader = document.createElement("span");
    loader.className = "loader";
    loader.setAttribute("aria-hidden", "true");
    loader.innerHTML = "<i></i><i></i><i></i>";
    place.append(loader);
  }
  const done = () => {
    image.removeEventListener("load", done);
    image.removeEventListener("error", done);
    image.classList.remove("waiting");
    place?.querySelector(":scope > .loader")?.remove();
  };
  image.addEventListener("load", done);
  image.addEventListener("error", done);
}
let shown = projects;
function renderProjects(list) {
  shown = list;
  grid.replaceChildren(
    ...list.map((project) => {
      const card = document.createElement("button");
      card.className = "card";
      card.setAttribute("aria-haspopup", "dialog");
      card.innerHTML = `<span class="art"><img src="${artFor(project)}" data-art="${projects.indexOf(project)}" alt="" loading="lazy" decoding="async"></span>
      <span class="info"><b>${project.name}<svg><use href="#arrow"/></svg></b>
      <span class="summary">${project.summary}</span>
      <span class="more">${project.detail}</span><small>${project.stack}</small></span>`;
      card.onclick = () => showProject(project);
      awaitImage(card.querySelector("img"));
      return card;
    }),
  );
}
const featured = projects.slice(0, 3);
const filters = document.querySelector("#filters");
const finder = document.querySelector("#finder");
const finderInput = finder.querySelector("input");
const finderCount = finder.querySelector("output");
let pool = projects;
// Show a set of projects that the search box can then narrow down.
function browse(list) {
  pool = list;
  finderInput.value = "";
  narrow();
}
function narrow() {
  const words = finderInput.value.toLowerCase().split(/\s+/).filter(Boolean);
  const list = pool.filter((p) => {
    const text = [p.name, p.summary, p.stack, p.detail, ...p.features]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
  renderProjects(list);
  finderCount.textContent = `${list.length} ${list.length === 1 ? "project" : "projects"}`;
  if (list.length) return;
  const empty = document.createElement("div");
  empty.className = "empty";
  empty.innerHTML =
    '<img src="alien.svg" alt="" width="65" height="55"><p>Nothing out here. Try another word.</p><button class="btn">Clear search</button>';
  empty.querySelector("button").onclick = () => {
    browse(pool);
    finderInput.focus();
  };
  grid.append(empty);
}
finderInput.oninput = narrow;
const categories = ["All", ...new Set(projects.map((p) => p.category))];
function filterProjects(category) {
  document.querySelector("#tool")?.remove();
  for (const button of filters.children)
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.category === category),
    );
  browse(projects.filter((p) => category === "All" || p.category === category));
}
filters.append(
  ...categories.map((category) => {
    const button = document.createElement("button");
    const count = projects.filter((p) => p.category === category).length;
    button.dataset.category = category;
    button.textContent = `${category} ${count || projects.length}`;
    button.onclick = () => filterProjects(category);
    return button;
  }),
);
renderProjects(featured);
const expand = document.querySelector("#expand");
expand.onclick = () => {
  const all = expand.getAttribute("aria-expanded") === "false";
  expand.setAttribute("aria-expanded", String(all));
  expand.firstChild.textContent = all ? "Show less " : "View all projects ";
  filters.hidden = finder.hidden = !all;
  if (all) filterProjects("All");
  else renderProjects(featured);
};

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
});
function updateClock() {
  document.querySelector(".location time").textContent =
    clock.format(new Date()) + " IST";
}
updateClock();
setInterval(updateClock, 10000);

// Generate a quiet, looping ambient arpeggio only after a user gesture.
const sound = document.querySelector("#audio");
let context,
  timer,
  step = 0;
function playNote() {
  const notes = [146.83, 220, 293.66, 329.63, 440, 369.99, 220, 293.66];
  const wave = context.createOscillator();
  const volume = context.createGain();
  const now = context.currentTime;
  wave.frequency.value = notes[step++ % notes.length];
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.055, now + 0.15);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 3);
  wave.connect(volume).connect(context.destination);
  wave.start();
  wave.stop(now + 3);
}
sound.onclick = () => {
  if (context) {
    clearInterval(timer);
    context.close();
    context = null;
  } else {
    context = new AudioContext();
    playNote();
    timer = setInterval(playNote, 650);
  }
  sound.setAttribute("aria-pressed", String(Boolean(context)));
  sound.querySelector("span").textContent = context ? "Sound on" : "Sound off";
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && context) sound.click();
});

document.querySelector("#total").textContent = projects.length;
