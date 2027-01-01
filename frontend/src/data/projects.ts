import type { Project, ProjectModule, ProjectStage, ColorKey } from '@/types'

interface PRaw {
  id: string
  title: string
  level: Project['level']
  category: string
  icon: string
  color: ColorKey
  tag: string
  problem: string
  objectives: string[]
  tech: string[]
  languages: string[]
  architecture: string
  modules: Array<[string, string]>
  stages: Array<[string, string, string[]]>
  outcomes: string[]
  testing?: string[]
  deployment?: string[]
  github?: string[]
}

const DEFAULT_TESTING = [
  'Write unit tests for core logic (pytest / JUnit / Vitest).',
  'Test edge cases: empty input, invalid values, boundary limits.',
  'Perform manual test cases for every user flow.',
  'Add at least one integration test for the main workflow.',
]

const DEFAULT_DEPLOY = [
  'Push code to GitHub with a clear README and MIT license.',
  'Deploy the backend/API to Render, Railway or a VPS.',
  'Deploy the frontend to Vercel/Netlify or Streamlit Community Cloud.',
  'Add environment variables via the host dashboard — never commit secrets.',
]

const DEFAULT_GITHUB = [
  'README with: title, demo GIF/screenshot, problem, features, tech stack, architecture diagram, setup steps, usage, future improvements.',
  'Add a LICENSE and .gitignore before the first commit.',
  'Use meaningful commits (feat:, fix:, docs:) and a dev branch.',
  'Add topics/tags and a live demo link to the repository About section.',
]

function buildProject(r: PRaw): Project {
  const modules: ProjectModule[] = r.modules.map(([name, desc]) => ({ name, desc }))
  const stages: ProjectStage[] = r.stages.map(([title, weeks, tasks]) => ({ title, weeks, tasks }))
  return {
    id: r.id,
    title: r.title,
    level: r.level,
    category: r.category,
    icon: r.icon,
    color: r.color,
    tagline: r.tag,
    problem: r.problem,
    objectives: r.objectives,
    technologies: r.tech,
    languages: r.languages,
    architecture: r.architecture,
    modules,
    stages,
    testing: r.testing ?? DEFAULT_TESTING,
    deployment: r.deployment ?? DEFAULT_DEPLOY,
    githubGuide: r.github ?? DEFAULT_GITHUB,
    outcomes: r.outcomes,
  }
}

const raw: PRaw[] = [
  // ============================ BEGINNER ============================
  {
    id: 'proj-calculator', title: 'Smart Calculator', level: 'Beginner', category: 'Python / Web', icon: 'calculator', color: 'indigo',
    tag: 'A calculator with history, keyboard support and tests.',
    problem: 'Basic calculators reset history and do not teach clean logic separation. Build one that keeps history and handles errors gracefully.',
    objectives: ['Implement arithmetic safely', 'Maintain calculation history', 'Support keyboard input', 'Separate logic from UI for testing'],
    tech: ['Python', 'Tkinter or HTML/CSS/JS', 'pytest'], languages: ['Python or JavaScript'],
    architecture: 'A pure calculation engine (functions) + a thin UI layer. History stored as JSON. This separation makes the engine unit-testable.',
    modules: [['Calculator Engine', 'Pure functions for add/subtract/multiply/divide with validation.'], ['History Store', 'Saves past expressions and results to JSON.'], ['User Interface', 'Buttons, display, keyboard events and error messages.'], ['Tests', 'Unit tests for operations and divide-by-zero.']],
    stages: [
      ['Foundation', 'Week 1', ['Set up project and Git', 'Implement engine functions', 'Write pytest cases']],
      ['Interface', 'Week 2', ['Build display and buttons', 'Wire events', 'Add keyboard support']],
      ['Polish', 'Week 3', ['History panel', 'Error handling', 'README + demo GIF']],
    ],
    outcomes: ['Functions and testing', 'Event-driven UI basics', 'Git workflow'],
  },
  {
    id: 'proj-studentms', title: 'Student Management System', level: 'Beginner', category: 'Python + SQL', icon: 'graduation-cap', color: 'blue',
    tag: 'CRUD system for students, marks and attendance.',
    problem: 'Colleges and coaching centres maintain student records in spreadsheets that are error-prone. Build a database-backed manager.',
    objectives: ['Add/edit/delete/search students', 'Store marks and attendance', 'Generate simple reports', 'Use a real database with constraints'],
    tech: ['Python', 'SQLite/MySQL', 'Tkinter or CLI', 'SQL'], languages: ['Python', 'SQL'],
    architecture: 'Layered: UI/CLI → service functions → data access layer (parameterised SQL) → SQLite/MySQL. Never concatenate user input into SQL.',
    modules: [['Student Module', 'CRUD for student profiles.'], ['Marks Module', 'Subject-wise marks and grade calculation.'], ['Attendance Module', 'Daily attendance and percentage.'], ['Reports', 'Toppers, defaulters and class average queries.']],
    stages: [
      ['Database', 'Week 1', ['Design tables', 'Write schema.sql', 'Seed sample data']],
      ['Backend logic', 'Weeks 2-3', ['CRUD functions', 'Validation', 'Report queries']],
      ['UI & docs', 'Week 4', ['CLI/Tkinter screens', 'Tests', 'README with ER diagram']],
    ],
    outcomes: ['SQL joins and constraints', 'Layered architecture', 'CRUD confidence'],
  },
  {
    id: 'proj-todo', title: 'To-Do Application', level: 'Beginner', category: 'JavaScript', icon: 'check-square', color: 'emerald',
    tag: 'Tasks with priorities, due dates and local persistence.',
    problem: 'People need a fast task list that works offline and shows what matters today.',
    objectives: ['Create/edit/complete/delete tasks', 'Filter by status and priority', 'Persist in localStorage', 'Responsive mobile UI'],
    tech: ['HTML', 'CSS', 'JavaScript', 'localStorage'], languages: ['JavaScript'],
    architecture: 'Vanilla JS with a small state object, render functions and event delegation. Data persists in localStorage; no framework needed to master fundamentals.',
    modules: [['State Store', 'Single source of truth for tasks.'], ['Render Engine', 'Efficient list rendering from state.'], ['Filters', 'Status, priority and search.'], ['Persistence', 'Load/save with versioned key.']],
    stages: [
      ['Core', 'Week 1', ['Markup and styles', 'Add/complete/delete', 'localStorage']],
      ['Features', 'Week 2', ['Priorities and due dates', 'Filters/search', 'Edit mode']],
      ['Polish', 'Week 3', ['Animations and empty states', 'Accessibility', 'Deploy to GitHub Pages']],
    ],
    outcomes: ['DOM and events', 'State-driven UI', 'Persistence'],
  },
  {
    id: 'proj-basicanalysis', title: 'Basic Data Analysis', level: 'Beginner', category: 'Data Analytics', icon: 'bar-chart-3', color: 'teal',
    tag: 'EDA notebook on a real dataset with insights.',
    problem: 'Beginners need a complete analytics artifact showing they can clean data and communicate insights.',
    objectives: ['Load and clean a public dataset', 'Answer 8-10 business questions', 'Create 10+ charts', 'Publish a readable notebook/report'],
    tech: ['Python', 'Pandas', 'Matplotlib', 'Seaborn', 'Jupyter'], languages: ['Python'],
    architecture: 'Notebook structured as: Problem → Data → Cleaning → EDA → Insights → Recommendations. Optionally export to HTML and build a small Streamlit explorer.',
    modules: [['Data Loading', 'Import and profile dataset.'], ['Cleaning', 'Missing values, types, duplicates.'], ['Analysis', 'GroupBy, trends, correlations.'], ['Storytelling', 'Charts and written insights.']],
    stages: [
      ['Dataset & questions', 'Week 1', ['Pick Kaggle dataset', 'Define questions', 'Profile data']],
      ['Cleaning & EDA', 'Weeks 2-3', ['Clean data', 'Answer questions', 'Build charts']],
      ['Report', 'Week 4', ['Write insights', 'Polish notebook', 'Publish to GitHub/Kaggle']],
    ],
    outcomes: ['Pandas fluency', 'EDA workflow', 'Data storytelling'],
  },

  // ========================== INTERMEDIATE ==========================
  {
    id: 'proj-studentperf', title: 'Student Performance Prediction', level: 'Intermediate', category: 'Machine Learning', icon: 'graduation-cap', color: 'violet',
    tag: 'Predict pass/fail and explain key factors.',
    problem: 'Colleges want early warning systems to identify students at risk of failing using attendance, marks and background data.',
    objectives: ['Build an end-to-end ML pipeline', 'Compare classification models', 'Explain predictions', 'Deploy a simple prediction UI'],
    tech: ['Python', 'Pandas', 'scikit-learn', 'FastAPI', 'Streamlit'], languages: ['Python'],
    architecture: 'Data → cleaning → feature engineering → sklearn Pipeline → model comparison → saved model → FastAPI endpoint → Streamlit form. Include evaluation report and fairness check.',
    modules: [['Data Pipeline', 'Cleaning and feature engineering.'], ['Modeling', 'Logistic Regression, Trees, Random Forest comparison.'], ['Explainability', 'Feature importance and SHAP-style analysis.'], ['Serving', 'FastAPI + Streamlit prediction app.']],
    stages: [
      ['Data & EDA', 'Weeks 1-2', ['Obtain dataset', 'EDA report', 'Clean and encode']],
      ['Modeling', 'Weeks 3-4', ['Baselines', 'CV and tuning', 'Evaluation report']],
      ['Deployment', 'Weeks 5-6', ['FastAPI model endpoint', 'Streamlit UI', 'Docker + README']],
    ],
    outcomes: ['End-to-end ML', 'Model evaluation', 'ML deployment'],
  },
  {
    id: 'proj-vizdashboard', title: 'Data Visualization Dashboard', level: 'Intermediate', category: 'Analytics', icon: 'layout-dashboard', color: 'cyan',
    tag: 'Interactive dashboard with filters and KPIs.',
    problem: 'Raw data is hard for stakeholders to explore; build a dashboard that answers questions in seconds.',
    objectives: ['Design KPI row and filters', 'Build linked charts', 'Use SQL + Pandas', 'Deploy online'],
    tech: ['Streamlit or Power BI', 'Plotly', 'Pandas', 'SQL'], languages: ['Python', 'SQL', 'DAX (optional)'],
    architecture: 'Data layer (SQL/CSV) → transformation module → cached metrics → dashboard pages (Overview, Trends, Segments). Keep data processing out of UI code.',
    modules: [['Data Layer', 'SQL extraction and cleaning.'], ['Metrics', 'KPI calculations and aggregations.'], ['Charts', 'Interactive Plotly visuals.'], ['Filters', 'Date, category and region controls.']],
    stages: [
      ['Data model', 'Week 1', ['Choose dataset', 'SQL views', 'Validate metrics']],
      ['Build', 'Weeks 2-3', ['KPI cards', 'Charts and filters', 'Layout polish']],
      ['Deploy', 'Week 4', ['Streamlit Cloud/PBI publish', 'README with screenshots']],
    ],
    outcomes: ['Dashboard design', 'Interactive viz', 'Stakeholder thinking'],
  },
  {
    id: 'proj-mlapp', title: 'ML Prediction Web Application', level: 'Intermediate', category: 'Full-Stack ML', icon: 'brain-circuit', color: 'fuchsia',
    tag: 'Train, serve and consume a model in a real app.',
    problem: 'Notebooks do not help end users. Build a complete app where users input data and receive predictions with confidence.',
    objectives: ['Train and version a model', 'Build a REST API', 'Build a responsive frontend', 'Add validation and error states'],
    tech: ['FastAPI', 'React or Streamlit', 'scikit-learn', 'Docker'], languages: ['Python', 'TypeScript (optional)'],
    architecture: 'React form → FastAPI /predict (Pydantic validation) → model registry file → JSON response. Model trained in a separate notebook/script with metrics saved.',
    modules: [['Training', 'Reproducible train script and metrics.'], ['API', 'Prediction endpoints with validation.'], ['Frontend', 'Form, result and history.'], ['DevOps', 'Docker Compose for API + UI.']],
    stages: [
      ['Model', 'Week 1', ['Train and save model', 'Metrics file']],
      ['API', 'Week 2', ['FastAPI endpoints', 'Tests with pytest']],
      ['UI & deploy', 'Weeks 3-4', ['React/Streamlit UI', 'Docker', 'Cloud deployment']],
    ],
    outcomes: ['ML engineering', 'API design', 'Full-stack integration'],
  },
  {
    id: 'proj-restapi', title: 'REST API Application', level: 'Intermediate', category: 'Backend', icon: 'plug', color: 'teal',
    tag: 'Production-style API with auth, DB and tests.',
    problem: 'Frontend and mobile apps need secure, documented backend services. Build one properly.',
    objectives: ['Design normalized schema', 'JWT authentication', 'Role-based access', 'Automated tests and OpenAPI docs'],
    tech: ['FastAPI', 'PostgreSQL', 'SQLAlchemy', 'Pytest', 'Docker'], languages: ['Python', 'SQL'],
    architecture: 'Router → service → repository → models. Pydantic schemas validate I/O. JWT dependency protects routes. Alembic manages migrations.',
    modules: [['Auth', 'Register, login, JWT, password hashing.'], ['Resources', 'Full CRUD for domain entities.'], ['Database', 'Models, migrations, indexes.'], ['Tests & Docs', 'Pytest suite and OpenAPI.']],
    stages: [
      ['Design', 'Week 1', ['ER diagram', 'API contract', 'Project scaffold']],
      ['Build', 'Weeks 2-4', ['Auth + CRUD', 'Validation/errors', 'Migrations']],
      ['Quality', 'Week 5', ['Tests', 'Docker', 'Deploy + docs']],
    ],
    outcomes: ['Backend architecture', 'Auth security', 'Testing'],
  },

  // ============================ ADVANCED ============================
  {
    id: 'proj-aistudy', title: 'AI Study Assistant', level: 'Advanced', category: 'Generative AI', icon: 'bot', color: 'violet',
    tag: 'Personal AI tutor with lessons, quizzes and memory.',
    problem: 'Students need 24/7 explanations adapted to their level and syllabus, not generic chatbots.',
    objectives: ['Teach topics step-by-step', 'Generate and grade quizzes', 'Remember weak topics', 'Work with an offline fallback engine'],
    tech: ['React', 'FastAPI', 'LLM API (Gemini/OpenAI)', 'SQLite/Postgres', 'RAG optional'], languages: ['TypeScript', 'Python'],
    architecture: 'React chat UI → FastAPI AI router → provider abstraction (Gemini/OpenAI/offline) → prompt templates + user context (progress, weak tags). Conversations and quiz results persisted.',
    modules: [['Tutor Engine', 'Lesson plans and Socratic prompts.'], ['Quiz Generator', 'Question generation and grading.'], ['Memory', 'Progress and weak-topic context.'], ['Provider Layer', 'Switch LLM providers via env vars.']],
    stages: [
      ['Core chat', 'Weeks 1-2', ['Chat UI', 'Streaming responses', 'Prompt templates']],
      ['Pedagogy', 'Weeks 3-4', ['Lesson mode', 'Quiz grading', 'Memory context']],
      ['Polish', 'Weeks 5-6', ['RAG over notes', 'Tests', 'Deploy']],
    ],
    outcomes: ['LLM integration', 'Prompt engineering', 'Product thinking'],
  },
  {
    id: 'proj-lms', title: 'Intelligent Learning Management System', level: 'Advanced', category: 'Full-Stack', icon: 'graduation-cap', color: 'indigo',
    tag: 'Multi-subject LMS with planner, timer and analytics.',
    problem: 'Existing LMS platforms manage content but not daily study behaviour, spaced revision and coding practice.',
    objectives: ['Subjects/syllabus/progress', 'Timer and sessions', 'Revision scheduling', 'Analytics and recommendations'],
    tech: ['React + TypeScript', 'FastAPI', 'PostgreSQL', 'Recharts', 'Docker'], languages: ['TypeScript', 'Python', 'SQL'],
    architecture: 'Modular monolith: React SPA + FastAPI modular routers + PostgreSQL. Background jobs for reminders/revision. Local-first mode with optional API sync.',
    modules: [['Curriculum', 'Subjects, units, topics, resources.'], ['Study Engine', 'Planner, timer, sessions.'], ['Analytics', 'Streaks, hours, subject progress.'], ['Revision', 'Spaced repetition tasks.']],
    stages: [
      ['Foundation', 'Weeks 1-3', ['Schema and auth', 'Subject CRUD', 'Planner']],
      ['Core features', 'Weeks 4-8', ['Timer', 'Progress', 'Revision', 'Charts']],
      ['Advanced', 'Weeks 9-12', ['AI teacher', 'Coding lab', 'Docker/deploy', 'Tests']],
    ],
    outcomes: ['System design', 'Full-stack delivery', 'Data modelling'],
  },
  {
    id: 'proj-ragqa', title: 'RAG Document Question Answering', level: 'Advanced', category: 'Generative AI', icon: 'book-open-text', color: 'cyan',
    tag: 'Chat accurately over PDFs, notes and papers with citations.',
    problem: 'Generic LLMs hallucinate and do not know your documents. Build a grounded Q&A system with sources.',
    objectives: ['Ingest PDF/DOCX/TXT', 'Chunk and embed', 'Retrieve with metadata filters', 'Answer with citations and evaluation'],
    tech: ['Python', 'FastAPI', 'LangChain/LlamaIndex', 'Chroma/FAISS', 'React/Streamlit'], languages: ['Python'],
    architecture: 'Ingestion pipeline (parse → clean → chunk → embed → vector DB) + query pipeline (embed question → retrieve top-k → rerank → prompt with context → cited answer).',
    modules: [['Ingestion', 'Multi-format parsing and chunking.'], ['Retrieval', 'Vector + keyword hybrid search.'], ['Generation', 'Grounded prompts with citations.'], ['Evaluation', 'Faithfulness and retrieval metrics.']],
    stages: [
      ['Ingestion', 'Week 1', ['PDF/DOCX parsing', 'Chunking strategy', 'Embeddings']],
      ['RAG core', 'Weeks 2-3', ['Vector search', 'Answer chain', 'Citations']],
      ['Product', 'Weeks 4-5', ['Chat UI', 'Evaluation set', 'Deploy']],
    ],
    outcomes: ['RAG architecture', 'Vector databases', 'LLM evaluation'],
  },
  {
    id: 'proj-aidataplatform', title: 'AI-Powered Data Analysis Platform', level: 'Advanced', category: 'AI + Analytics', icon: 'line-chart', color: 'emerald',
    tag: 'Upload a dataset, ask questions in English, get charts and insights.',
    problem: 'Non-technical users cannot query data; build an AI analyst that translates questions into safe analysis.',
    objectives: ['Upload CSV/Excel', 'Natural-language to Pandas/SQL', 'Auto charts and summaries', 'Sandboxed code execution'],
    tech: ['FastAPI', 'Pandas', 'LLM', 'React', 'Docker', 'Pyodide/sandbox'], languages: ['Python', 'TypeScript'],
    architecture: 'Upload → profiling → schema-aware prompt → LLM generates restricted analysis code → sandboxed execution (no network, timeout) → structured result + chart spec → UI renders.',
    modules: [['Dataset Manager', 'Upload, profile and cache datasets.'], ['NL Engine', 'Question → safe code/query.'], ['Sandbox Runner', 'Isolated execution with limits.'], ['Visualization', 'Chart spec → Recharts.']],
    stages: [
      ['Data profiling', 'Weeks 1-2', ['Upload and schema inference', 'Summary stats']],
      ['AI engine', 'Weeks 3-5', ['Code generation', 'Sandbox', 'Self-correction']],
      ['UI/deploy', 'Weeks 6-8', ['Chat + charts', 'History', 'Docker deploy']],
    ],
    outcomes: ['LLM code generation', 'Safe execution design', 'Product engineering'],
  },
  {
    id: 'proj-fullstackml', title: 'Full-Stack Machine Learning Application', level: 'Advanced', category: 'MLOps', icon: 'rocket', color: 'orange',
    tag: 'Production ML app with CI/CD, monitoring and model versioning.',
    problem: 'Most ML projects stop at a notebook. Build and operate a complete ML product.',
    objectives: ['Version data and models', 'CI tests and container build', 'Deploy API + frontend + DB', 'Monitor drift and logs'],
    tech: ['FastAPI', 'React', 'PostgreSQL', 'Docker Compose', 'GitHub Actions', 'MLflow optional'], languages: ['Python', 'TypeScript'],
    architecture: 'Monorepo with /frontend /backend /ml. GitHub Actions runs tests and builds images. Compose orchestrates services. Structured logs and a /metrics endpoint; model artifacts versioned.',
    modules: [['ML Pipeline', 'Train/evaluate/version model.'], ['API', 'Predictions, feedback capture.'], ['Frontend', 'User workflow and dashboards.'], ['MLOps', 'CI/CD, containers, monitoring.']],
    stages: [
      ['ML core', 'Weeks 1-3', ['Dataset and model', 'Metrics and artifacts']],
      ['App', 'Weeks 4-7', ['API + UI + DB', 'Auth']],
      ['Operations', 'Weeks 8-10', ['CI/CD', 'Docker', 'Monitoring and docs']],
    ],
    outcomes: ['MLOps', 'CI/CD', 'Production deployment'],
  },
]

export const PROJECTS: Project[] = raw.map(buildProject)

const projectMap = new Map(PROJECTS.map((p) => [p.id, p]))
export function getProject(id?: string | null): Project | undefined {
  return id ? projectMap.get(id) : undefined
}
