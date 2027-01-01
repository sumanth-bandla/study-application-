import type { Resource, ResourceType } from '@/types'

interface R {
  title: string
  type: ResourceType
  subjectId?: string
  url: string
  tags: string[]
  description: string
  rating?: number
}

const RES: R[] = [
  // ---- General / platforms ----
  { title: 'NPTEL — Free University Courses', type: 'course', url: 'https://nptel.ac.in/', tags: ['university', 'free', 'certification'], description: 'Official Indian institute courses for CN, ML, DBMS, Maths and more.', rating: 5 },
  { title: 'SWAYAM', type: 'course', url: 'https://swayam.gov.in/', tags: ['government', 'free', 'university'], description: 'Government of India learning platform aligned to university courses.', rating: 4 },
  { title: 'Microsoft Learn', type: 'course', url: 'https://learn.microsoft.com/', tags: ['free', 'career', 'cloud', 'powerbi'], description: 'Free learning paths for Python, Azure, Power BI, AI and career skills.', rating: 5 },
  { title: 'Google Skills / Grow with Google', type: 'course', url: 'https://grow.google/', tags: ['career', 'certification', 'analytics'], description: 'Google certificates in Data Analytics, IT Support and more.', rating: 4 },
  { title: 'Kaggle Learn', type: 'course', url: 'https://www.kaggle.com/learn', tags: ['data-science', 'python', 'ml', 'practice'], description: 'Free micro-courses with hands-on notebooks and datasets.', rating: 5 },
  { title: 'freeCodeCamp', type: 'course', url: 'https://www.freecodecamp.org/', tags: ['programming', 'web', 'free', 'projects'], description: 'Free coding curriculum with certifications and projects.', rating: 5 },
  { title: 'CS50x — Harvard', type: 'course', url: 'https://cs50.harvard.edu/x/', tags: ['cs-fundamentals', 'programming', 'free'], description: 'World-famous introduction to computer science.', rating: 5 },
  { title: 'MIT Missing Semester', type: 'course', url: 'https://missing.csail.mit.edu/', tags: ['tools', 'linux', 'git'], description: 'Shell, Git, debugging and other tools rarely taught in class.', rating: 5 },
  { title: 'GeeksforGeeks', type: 'link', url: 'https://www.geeksforgeeks.org/', tags: ['dsa', 'subjects', 'interview'], description: 'Articles and practice for subjects, DSA and interview prep.', rating: 4 },
  { title: 'W3Schools', type: 'link', url: 'https://www.w3schools.com/', tags: ['web', 'sql', 'python', 'beginner'], description: 'Simple tutorials and runnable examples for beginners.', rating: 4 },

  // ---- Python / DSA ----
  { title: 'Official Python Tutorial', type: 'docs', subjectId: 'subj-py', url: 'https://docs.python.org/3/tutorial/', tags: ['python', 'docs'], description: 'The authoritative Python tutorial.', rating: 5 },
  { title: 'Python for Everybody', type: 'course', subjectId: 'subj-py', url: 'https://www.py4e.com/', tags: ['python', 'beginner', 'free'], description: 'Excellent beginner course with book and exercises.', rating: 5 },
  { title: 'NeetCode Roadmap', type: 'link', subjectId: 'subj-dsa', url: 'https://neetcode.io/roadmap', tags: ['dsa', 'interview', 'roadmap'], description: 'Structured DSA patterns roadmap with video solutions.', rating: 5 },
  { title: 'VisuAlgo', type: 'link', subjectId: 'subj-dsa', url: 'https://visualgo.net/', tags: ['dsa', 'visualization', 'algorithms'], description: 'Animated visualisations of data structures and algorithms.', rating: 5 },
  { title: 'Big-O Cheat Sheet', type: 'link', subjectId: 'subj-dsa', url: 'https://www.bigocheatsheet.com/', tags: ['complexity', 'reference'], description: 'Complexity of common data structures and sorting algorithms.', rating: 4 },
  { title: 'LeetCode', type: 'link', subjectId: 'subj-dsa', url: 'https://leetcode.com/', tags: ['dsa', 'practice', 'interview'], description: 'Industry-standard coding interview practice.', rating: 5 },
  { title: 'Codeforces', type: 'link', subjectId: 'subj-dsa', url: 'https://codeforces.com/', tags: ['competitive', 'practice'], description: 'Competitive programming contests and problems.', rating: 4 },

  // ---- Java ----
  { title: 'Oracle Java Tutorials', type: 'docs', subjectId: 'subj-java', url: 'https://docs.oracle.com/javase/tutorial/', tags: ['java', 'docs'], description: 'Official Java tutorials from Oracle.', rating: 5 },
  { title: 'Spring Boot Guides', type: 'docs', subjectId: 'subj-java', url: 'https://spring.io/guides', tags: ['java', 'spring', 'backend'], description: 'Hands-on guides for building Spring Boot apps.', rating: 4 },

  // ---- Web ----
  { title: 'MDN Web Docs', type: 'docs', subjectId: 'subj-csf', url: 'https://developer.mozilla.org/', tags: ['html', 'css', 'javascript', 'docs'], description: 'The definitive reference for web technologies.', rating: 5 },
  { title: 'JavaScript.info', type: 'course', url: 'https://javascript.info/', tags: ['javascript', 'free', 'deep'], description: 'Modern JavaScript tutorial from basics to advanced.', rating: 5 },
  { title: 'Tailwind CSS Docs', type: 'docs', url: 'https://tailwindcss.com/docs', tags: ['css', 'tailwind', 'docs'], description: 'Utility-first CSS framework documentation.', rating: 5 },
  { title: 'React Docs', type: 'docs', url: 'https://react.dev/learn', tags: ['react', 'frontend', 'docs'], description: 'Official modern React tutorial.', rating: 5 },

  // ---- Data / ML ----
  { title: 'Scikit-learn User Guide', type: 'docs', subjectId: 'subj-ml', url: 'https://scikit-learn.org/stable/user_guide.html', tags: ['ml', 'sklearn', 'docs'], description: 'Practical ML algorithms with examples.', rating: 5 },
  { title: 'Kaggle Datasets', type: 'link', subjectId: 'subj-da', url: 'https://www.kaggle.com/datasets', tags: ['datasets', 'projects'], description: 'Thousands of real datasets for projects.', rating: 5 },
  { title: 'Pandas Documentation', type: 'docs', subjectId: 'subj-py', url: 'https://pandas.pydata.org/docs/', tags: ['pandas', 'docs'], description: 'Official Pandas docs and cookbook.', rating: 5 },
  { title: 'StatQuest (YouTube)', type: 'video', subjectId: 'subj-stats', url: 'https://www.youtube.com/@statquest', tags: ['statistics', 'ml', 'video'], description: 'Clear visual explanations of stats and ML.', rating: 5 },
  { title: 'OpenIntro Statistics (free book)', type: 'book', subjectId: 'subj-stats', url: 'https://www.openintro.org/book/os/', tags: ['statistics', 'free-book'], description: 'Free, beginner-friendly statistics textbook.', rating: 5 },
  { title: 'Hands-On Machine Learning (Géron)', type: 'book', subjectId: 'subj-ml', url: 'https://www.oreilly.com/library/view/hands-on-machine-learning/9781098125967/', tags: ['ml', 'book', 'python'], description: 'Best-selling practical ML book with scikit-learn and TensorFlow.', rating: 5 },
  { title: 'DeepLearning.AI Short Courses', type: 'course', subjectId: 'subj-genai', url: 'https://www.deeplearning.ai/short-courses/', tags: ['genai', 'llm', 'rag', 'agents'], description: 'Short practical courses on GenAI, RAG and agents.', rating: 5 },
  { title: 'Hugging Face Learn', type: 'course', subjectId: 'subj-dl', url: 'https://huggingface.co/learn', tags: ['nlp', 'transformers', 'genai'], description: 'Free courses on transformers, NLP and agents.', rating: 5 },
  { title: 'PyTorch Tutorials', type: 'docs', subjectId: 'subj-dl', url: 'https://pytorch.org/tutorials/', tags: ['deep-learning', 'pytorch'], description: 'Official PyTorch tutorials.', rating: 4 },
  { title: '3Blue1Brown', type: 'video', subjectId: 'subj-mathds', url: 'https://www.3blue1brown.com/', tags: ['maths', 'linear-algebra', 'calculus', 'video'], description: 'Beautiful visual maths explanations.', rating: 5 },
  { title: 'Mathematics for Machine Learning (free book)', type: 'book', subjectId: 'subj-mathds', url: 'https://mml-book.github.io/', tags: ['maths', 'ml', 'free-book'], description: 'Linear algebra, calculus and probability for ML.', rating: 5 },

  // ---- SQL / DB ----
  { title: 'SQLBolt', type: 'course', subjectId: 'subj-sql', url: 'https://sqlbolt.com/', tags: ['sql', 'interactive', 'beginner'], description: 'Learn SQL interactively in the browser.', rating: 5 },
  { title: 'PostgreSQL Exercises', type: 'practice', subjectId: 'subj-sql', url: 'https://pgexercises.com/', tags: ['sql', 'practice'], description: 'Exercises from simple selects to advanced queries.', rating: 5 },
  { title: 'Mode SQL Tutorial', type: 'course', subjectId: 'subj-sql', url: 'https://mode.com/sql-tutorial/', tags: ['sql', 'analytics'], description: 'Analytics-oriented SQL tutorial.', rating: 4 },
  { title: 'Use The Index, Luke', type: 'docs', subjectId: 'subj-dbms', url: 'https://use-the-index-luke.com/', tags: ['database', 'indexing', 'performance'], description: 'Practical guide to SQL indexing and tuning.', rating: 5 },

  // ---- CN / SE / IoT / COA / DMGT ----
  { title: 'Kurose & Ross Companion Site', type: 'book', subjectId: 'subj-cn', url: 'https://gaia.cs.umass.edu/kurose_ross/', tags: ['networking', 'book'], description: 'Resources for the top-down networking textbook.', rating: 4 },
  { title: 'Cisco Networking Academy', type: 'course', subjectId: 'subj-cn', url: 'https://www.netacad.com/', tags: ['networking', 'certification'], description: 'Networking courses and certifications.', rating: 4 },
  { title: 'Atlassian Agile Coach', type: 'docs', subjectId: 'subj-se', url: 'https://www.atlassian.com/agile', tags: ['software-engineering', 'agile', 'scrum'], description: 'Agile, Scrum and DevOps guides for teams.', rating: 4 },
  { title: 'Arduino Docs', type: 'docs', subjectId: 'subj-iot', url: 'https://docs.arduino.cc/', tags: ['iot', 'arduino', 'hardware'], description: 'Official Arduino reference and tutorials.', rating: 5 },
  { title: 'MQTT Essentials', type: 'course', subjectId: 'subj-iot', url: 'https://hivemq.com/mqtt-essentials/', tags: ['iot', 'mqtt', 'protocols'], description: 'Clear MQTT protocol series.', rating: 4 },
  { title: 'VisuAlgo (Graphs & Trees)', type: 'link', subjectId: 'subj-dmgt', url: 'https://visualgo.net/', tags: ['graph-theory', 'trees', 'visualization'], description: 'Visual graph and tree algorithms for DMGT.', rating: 5 },

  // ---- Career ----
  { title: 'InterviewBit / Scaler Topics', type: 'link', url: 'https://www.scaler.com/topics/', tags: ['interview', 'dsa', 'subjects'], description: 'Interview preparation articles and guided paths.', rating: 4 },
  { title: 'Google Tech Dev Guide', type: 'course', url: 'https://techdevguide.withgoogle.com/', tags: ['career', 'dsa', 'interview'], description: 'Google-curated resources for aspiring engineers.', rating: 5 },
  { title: 'LinkedIn Learning (via college/library)', type: 'course', url: 'https://www.linkedin.com/learning/', tags: ['career', 'courses'], description: 'Professional courses; check free access through your college.', rating: 4 },
  { title: 'GitHub Docs', type: 'docs', url: 'https://docs.github.com/', tags: ['git', 'github', 'docs'], description: 'Everything about repositories, Actions and Pages.', rating: 5 },
  { title: 'Docker Get Started', type: 'course', url: 'https://docs.docker.com/get-started/', tags: ['docker', 'devops'], description: 'Official containerisation tutorial.', rating: 4 },
  { title: 'FastAPI Documentation', type: 'docs', url: 'https://fastapi.tiangolo.com/', tags: ['backend', 'python', 'api'], description: 'Excellent FastAPI tutorial and reference.', rating: 5 },
  { title: 'Streamlit Docs', type: 'docs', url: 'https://docs.streamlit.io/', tags: ['streamlit', 'dashboard', 'python'], description: 'Build data apps in pure Python.', rating: 5 },
  { title: 'Power BI Learning (Microsoft)', type: 'course', subjectId: 'subj-dataviz', url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi', tags: ['powerbi', 'dashboard', 'career'], description: 'Free official Power BI learning path.', rating: 5 },
]

export const DEFAULT_RESOURCES: Resource[] = RES.map((r, i) => ({
  id: `res-${i + 1}`,
  title: r.title,
  type: r.type,
  subjectId: r.subjectId,
  url: r.url,
  tags: r.tags,
  description: r.description,
  rating: r.rating ?? 4,
  bookmarked: false,
  completed: false,
  addedAt: '2026-12-15T09:00:00.000Z',
  builtin: true,
}))
