import type { CareerItem } from '@/types'

export const CAREER_ITEMS: CareerItem[] = [
  // Resume
  { id: 'car-resume-1', category: 'Resume', title: 'Create a one-page ATS-friendly resume', detail: 'Use a clean template, consistent dates, and action verbs. Save as PDF with a selectable-text format.', action: 'Draft resume in the Resume tab and export PDF.' },
  { id: 'car-resume-2', category: 'Resume', title: 'Add 3+ project entries with metrics', detail: 'Each project needs problem, your role, tech stack, and measurable result (accuracy, users, time saved).', action: 'Complete projects in Project Lab and copy their summaries.' },
  { id: 'car-resume-3', category: 'Resume', title: 'Tailor resume to each job description', detail: 'Match keywords from the JD honestly — skills section, projects and summary.', action: 'Maintain a master resume and a tailored copy per application.' },
  { id: 'car-resume-4', category: 'Resume', title: 'Get resume reviewed', detail: 'Use college placement cell, seniors, or mentors; check spelling and dates twice.', action: 'Book a review after your draft is complete.' },

  // Portfolio / GitHub
  { id: 'car-gh-1', category: 'Portfolio', title: 'Clean up GitHub profile', detail: 'Professional username, profile photo, bio with target role, and pinned repositories.', action: 'Update GitHub profile and pin 4-6 best projects.' },
  { id: 'car-gh-2', category: 'Portfolio', title: 'Write strong READMEs', detail: 'Each project README has demo GIF/screenshot, features, architecture, setup and your learnings.', action: 'Use the GitHub guide inside each Project Lab project.' },
  { id: 'car-gh-3', category: 'Portfolio', title: 'Maintain a green contribution graph', detail: 'Commit consistently — even small improvements count. Quality matters more than streaks.', action: 'Commit daily practice work to a learning repository.' },
  { id: 'car-gh-4', category: 'Portfolio', title: 'Build a personal portfolio website', detail: 'Showcase projects, resume, blog/notes and contact links. Deploy free on GitHub Pages/Vercel.', action: 'Use the React portfolio project template.' },

  // LinkedIn
  { id: 'car-li-1', category: 'LinkedIn', title: 'Complete LinkedIn profile 100%', detail: 'Headline with target role (e.g. “Aspiring Data Scientist | Python · ML · SQL”), about section, skills.', action: 'Update headline, about and experience.' },
  { id: 'car-li-2', category: 'LinkedIn', title: 'Post learning work weekly', detail: 'Share a project, certificate or concept with a short explanation. Consistency builds visibility.', action: 'Create one post from this week’s best session.' },
  { id: 'car-li-3', category: 'LinkedIn', title: 'Network with intent', detail: 'Connect with alumni and recruiters with a short personalised note; ask for advice, not jobs.', action: 'Send 5 personalised connection requests.' },

  // DSA
  { id: 'car-dsa-1', category: 'DSA', title: 'Master core patterns', detail: 'Arrays/hashing, two pointers, sliding window, stacks, binary search, linked lists, trees, graphs, DP.', action: 'Solve 2 problems per pattern in Coding Lab.' },
  { id: 'car-dsa-2', category: 'DSA', title: 'Reach 100 quality problems', detail: '50 easy + 40 medium + 10 hard, with notes and repeated revision of mistakes.', action: 'Track solved count in Coding Practice.' },
  { id: 'car-dsa-3', category: 'DSA', title: 'Practice timed mock interviews', detail: 'Explain approach aloud, code, test and analyse complexity within 35-45 minutes.', action: 'Take a weekly timed challenge.' },

  // Python
  { id: 'car-py-1', category: 'Python', title: 'Python interview fundamentals', detail: 'Data types, mutability, comprehensions, generators, decorators, OOP, GIL basics.', action: 'Revise Python Q&A bank and take the quiz.' },
  { id: 'car-py-2', category: 'Python', title: 'Build automation/scripting evidence', detail: 'Small scripts that solve real tasks show practical coding beyond tutorials.', action: 'Add 2 automation scripts to GitHub.' },

  // SQL
  { id: 'car-sql-1', category: 'SQL', title: 'Solve 50 SQL queries', detail: 'Joins, GROUP BY, subqueries, window functions and date analysis.', action: 'Complete all SQL challenges in Coding Lab.' },
  { id: 'car-sql-2', category: 'SQL', title: 'Explain indexes and query plans', detail: 'Common interview question: why is a query slow and how do indexes help?', action: 'Revise DBMS Unit 4 and write a demo.' },

  // ML
  { id: 'car-ml-1', category: 'ML', title: 'Explain ML projects deeply', detail: 'Problem framing, data, features, model choice, metrics, limitations and improvements.', action: 'Prepare a 3-minute story for each ML project.' },
  { id: 'car-ml-2', category: 'ML', title: 'Revise ML theory questions', detail: 'Bias-variance, regularization, metrics, cross-validation, tree/ensemble intuition.', action: 'Complete ML quiz bank with 80%+.' },
  { id: 'car-ml-3', category: 'ML', title: 'Complete one Kaggle competition', detail: 'Even a beginner competition teaches the full workflow and gives profile evidence.', action: 'Join a Kaggle playground competition.' },

  // Aptitude / communication
  { id: 'car-apt-1', category: 'Aptitude', title: 'Daily aptitude practice', detail: 'Quantitative, logical reasoning and verbal ability are elimination rounds in many companies.', action: 'Solve 10 aptitude questions daily for 4 weeks.' },
  { id: 'car-com-1', category: 'Communication', title: 'Technical English practice', detail: 'Explain concepts in simple English; record 2-minute answers and review them.', action: 'Use AI Teacher mock interview weekly.' },
  { id: 'car-com-2', category: 'Communication', title: 'Group discussion practice', detail: 'Structure points: opening, examples, data, conclusion; listen and build on others.', action: 'Join or form a weekly GD group.' },

  // Interview
  { id: 'car-int-1', category: 'Interview', title: 'Prepare HR answers', detail: 'Tell me about yourself, strengths/weaknesses, why this role, failure story, questions to ask.', action: 'Write and rehearse answers out loud.' },
  { id: 'car-int-2', category: 'Interview', title: 'Take 3 mock interviews', detail: 'Mock interviews expose gaps in explanation and speed. Track scores in Career tab.', action: 'Schedule mocks with AI Teacher or peers.' },
  { id: 'car-int-3', category: 'Interview', title: 'Maintain an application tracker', detail: 'Company, role, date, status, referrals and follow-ups.', action: 'Log applications in the Career tracker.' },
]

export interface InterviewQA {
  category: string
  q: string
  a: string
  tip?: string
}

export const INTERVIEW_BANK: InterviewQA[] = [
  { category: 'Python', q: 'What is the difference between a list and a tuple?', a: 'Lists are mutable, ordered collections defined with []. Tuples are immutable ordered collections defined with (). Tuples are slightly faster, can be used as dictionary keys when they contain only hashable items, and signal fixed data.', tip: 'Mention mutability and use-cases, not just syntax.' },
  { category: 'Python', q: 'What are Python decorators?', a: 'A decorator is a function that wraps another function to add behaviour without changing its code, e.g. logging, timing or authentication. It uses the @decorator syntax and relies on functions being first-class objects.' },
  { category: 'Python', q: 'Explain list comprehension with an example.', a: 'A concise way to create lists: [x*x for x in range(10) if x % 2 == 0] gives squares of even numbers. It is usually faster and more readable than an equivalent loop with append.' },
  { category: 'Python', q: 'What is the GIL?', a: 'The Global Interpreter Lock is a mutex in CPython that allows only one thread to execute Python bytecode at a time. CPU-bound Python code therefore does not get true parallelism from threads; multiprocessing or native libraries like NumPy are used instead.' },
  { category: 'Python', q: 'Difference between == and is?', a: '== compares values, while is compares object identity (memory location). Use is only for singletons like None; use == for value equality.' },
  { category: 'Python', q: 'What is a generator?', a: 'A generator yields values one at a time using yield, pausing and resuming execution. It is memory efficient for large sequences because it does not store all values in memory.' },
  { category: 'SQL', q: 'Difference between WHERE and HAVING?', a: 'WHERE filters rows before grouping; HAVING filters groups after GROUP BY. Aggregate functions can be used in HAVING but not in WHERE.' },
  { category: 'SQL', q: 'What is a JOIN? Explain types.', a: 'A join combines rows from tables using a related column. INNER returns matching rows; LEFT returns all left rows plus matches; RIGHT mirrors that; FULL returns all rows from both; self-join joins a table to itself.' },
  { category: 'SQL', q: 'What is a window function?', a: 'A window function performs a calculation across rows related to the current row without collapsing them, e.g. ROW_NUMBER(), RANK(), LAG(), SUM() OVER (PARTITION BY ...). Useful for rankings and running totals.' },
  { category: 'SQL', q: 'What is an index and why does it speed queries?', a: 'An index is a data structure (usually B+ tree) that lets the database find rows without scanning the whole table. It speeds reads but slows writes and uses storage, so index columns used in WHERE/JOIN/ORDER BY selectively.' },
  { category: 'SQL', q: 'What is normalisation?', a: 'Normalisation organises tables to reduce redundancy and update anomalies. 1NF removes repeating groups, 2NF removes partial dependencies on composite keys, 3NF removes transitive dependencies. Over-normalisation can hurt query performance.' },
  { category: 'SQL', q: 'DELETE vs TRUNCATE vs DROP?', a: 'DELETE removes rows with optional WHERE and can be rolled back; TRUNCATE removes all rows quickly and resets identity; DROP removes the table structure itself.' },
  { category: 'ML', q: 'What is the difference between supervised and unsupervised learning?', a: 'Supervised learning uses labelled data to predict outcomes (regression/classification). Unsupervised learning finds structure in unlabelled data (clustering, dimensionality reduction).' },
  { category: 'ML', q: 'What is overfitting and how do you reduce it?', a: 'Overfitting is when a model learns noise and performs well on training data but poorly on new data. Reduce it with more data, simpler models, regularisation (L1/L2), cross-validation, dropout (neural nets), early stopping and feature selection.' },
  { category: 'ML', q: 'Explain bias-variance trade-off.', a: 'Bias is error from oversimplified assumptions (underfitting); variance is sensitivity to training data fluctuations (overfitting). Total error balances both; regularisation and model complexity control the trade-off.' },
  { category: 'ML', q: 'Precision vs recall?', a: 'Precision = TP/(TP+FP): of predicted positives, how many are truly positive. Recall = TP/(TP+FN): of actual positives, how many were found. Use precision when false positives are costly (spam), recall when false negatives are costly (disease detection). F1 is their harmonic mean.' },
  { category: 'ML', q: 'What is cross-validation?', a: 'Cross-validation splits data into folds, trains on all but one fold and validates on the held-out fold, rotating until every fold is used. It gives a more reliable estimate of generalisation and reduces dependence on one split.' },
  { category: 'ML', q: 'Why do we scale features?', a: 'Distance-based models (KNN, SVM, K-Means) and gradient descent are sensitive to feature magnitude. Standardisation (mean 0, std 1) or min-max scaling puts features on comparable scales. Tree models usually do not need scaling.' },
  { category: 'ML', q: 'What is the difference between classification and regression?', a: 'Classification predicts discrete categories; regression predicts continuous numeric values. Metrics differ: accuracy/F1/AUC vs MAE/RMSE/R².' },
  { category: 'ML', q: 'What is gradient descent?', a: 'An iterative optimisation algorithm that updates parameters in the direction opposite the gradient of the loss, scaled by the learning rate, until convergence. Variants include batch, stochastic and mini-batch gradient descent.' },
  { category: 'ML', q: 'What is the curse of dimensionality?', a: 'As features increase, data becomes sparse in high-dimensional space, distances lose meaning and models overfit. Feature selection, PCA and more data help.' },
  { category: 'DSA', q: 'Explain time complexity of binary search.', a: 'O(log n) because the search space halves each step. It requires a sorted array and random access.' },
  { category: 'DSA', q: 'When would you use a hash map?', a: 'When you need average O(1) lookup/insert/delete by key — frequency counting, caching, grouping, detecting duplicates. Worst case is O(n) with many collisions.' },
  { category: 'DSA', q: 'Stack vs queue use cases?', a: 'Stack (LIFO) is used for function calls, undo, parentheses matching and DFS. Queue (FIFO) is used for scheduling, BFS and buffering.' },
  { category: 'DSA', q: 'What is a balanced tree and why does it matter?', a: 'A balanced tree keeps height O(log n), ensuring O(log n) operations. AVL and Red-Black trees rebalance automatically; an unbalanced BST can degrade to O(n).' },
  { category: 'DSA', q: 'Explain dynamic programming in one sentence.', a: 'DP solves problems by storing solutions to overlapping subproblems and reusing them, typically with memoisation (top-down) or tabulation (bottom-up).' },
  { category: 'DSA', q: 'BFS vs DFS?', a: 'BFS explores level by level using a queue and finds shortest paths in unweighted graphs; DFS explores as deep as possible using recursion/stack and is useful for cycle detection, topological sorting and path exploration.' },
  { category: 'CS', q: 'What happens when you type a URL in a browser?', a: 'DNS resolves the domain to an IP; a TCP connection is established (with TLS for HTTPS); an HTTP request is sent; the server responds; the browser parses HTML, fetches resources, renders the page and executes JavaScript.' },
  { category: 'CS', q: 'TCP vs UDP?', a: 'TCP is connection-oriented, reliable and ordered (web, email, file transfer). UDP is connectionless, faster and does not guarantee delivery (video calls, DNS, streaming).' },
  { category: 'CS', q: 'What is an API?', a: 'An API is a contract that lets software components communicate. A REST API exposes resources over HTTP with methods like GET/POST/PUT/DELETE and usually returns JSON.' },
  { category: 'HR', q: 'Tell me about yourself.', a: 'Use Present-Past-Future: current year/branch and focus (Data Science), key skills and one or two projects with results, and why this role/company fits your goal. Keep it under 90 seconds.', tip: 'Prepare and rehearse, but sound natural.' },
  { category: 'HR', q: 'What is your biggest weakness?', a: 'Choose a real but non-fatal weakness and show the system you use to improve it, e.g. “I sometimes spend too long perfecting details, so I now time-box tasks and prioritise by impact.”' },
  { category: 'HR', q: 'Why should we hire you?', a: 'Connect three things: role requirements, evidence from projects/skills, and your ability to learn quickly. Use specific examples rather than adjectives.' },
]
