"""Idempotent seed: demo account + representative curriculum/bank data."""
from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import (
    User, UserProfile, Subject, SyllabusUnit, Topic, Skill, CodingChallenge,
    QuizQuestion, Project, StudySession, Examination, RevisionTask, Notification,
)
from app.security import hash_password

DEMO_EMAIL = "demo@studyos.app"
DEMO_PASSWORD = "Demo@1234"

SUBJECTS = [
    ("CN", "Computer Networks", "regular", "network", "cyan",
     [("Unit 1 · Foundations", ["Networks & protocols", "OSI & TCP/IP models", "Switching & media"]),
      ("Unit 2 · Data Link", ["Framing & CRC", "MAC & Ethernet", "Switches & VLANs"]),
      ("Unit 3 · Network Layer", ["IPv4 & subnetting", "ARP/ICMP/DHCP", "Routing algorithms"]),
      ("Unit 4 · Transport", ["UDP & TCP", "Handshake", "Flow & congestion control"]),
      ("Unit 5 · Application", ["HTTP/HTTPS", "DNS & email", "Network security"])]),
    ("ML", "Machine Learning", "regular", "brain-circuit", "fuchsia",
     [("Unit 1 · Foundations", ["What is ML", "Types of learning", "ML lifecycle", "Preprocessing"]),
      ("Unit 2 · Regression", ["Linear regression", "Gradient descent", "Regularisation", "Logistic regression"]),
      ("Unit 3 · Classification", ["KNN", "Decision trees", "Naive Bayes & SVM", "Metrics"]),
      ("Unit 4 · Ensembles & Clustering", ["Random forest", "Boosting", "K-Means", "PCA"]),
      ("Unit 5 · Deployment", ["Tuning", "Feature engineering", "FastAPI deployment", "Ethics"])]),
    ("PY", "Python Programming", "programming", "terminal", "amber",
     [("Unit 1 · Basics", ["Variables & types", "Control flow", "Functions"]),
      ("Unit 2 · Structures", ["Lists & tuples", "Dicts & sets", "Comprehensions"]),
      ("Unit 3 · OOP & Files", ["Classes", "Modules & venv", "Files & exceptions"]),
      ("Unit 4 · Data stack", ["NumPy", "Pandas", "Matplotlib"])]),
    ("SQL", "SQL Practice Lab", "programming", "table-2", "blue",
     [("Level 1 · Basics", ["SELECT", "WHERE", "ORDER BY"]),
      ("Level 2 · Joins & aggregation", ["JOINs", "GROUP BY", "Subqueries & CTEs"]),
      ("Level 3 · Analytics", ["Window functions", "Date functions", "Optimisation"])]),
    ("DSA", "Data Structures & Algorithms", "programming", "binary", "indigo",
     [("Unit 1 · Complexity", ["Big-O", "Maths for DSA"]),
      ("Unit 2 · Linear structures", ["Arrays & strings", "Linked lists", "Stacks", "Queues"]),
      ("Unit 3 · Trees & hashing", ["Hashing", "Binary trees & BST", "Heaps"]),
      ("Unit 4 · Graphs", ["BFS/DFS", "Shortest paths", "Topological sort"]),
      ("Unit 5 · Patterns", ["Sorting & search", "Backtracking", "Dynamic programming"])]),
]

SKILLS = [
    ("python", "Python Programming", "Programming", "beginner", "terminal", "amber"),
    ("pandas", "Pandas", "Data Science", "beginner", "table", "indigo"),
    ("numpy", "NumPy", "Data Science", "beginner", "grid-3x3", "blue"),
    ("ml", "Machine Learning", "Machine Learning", "intermediate", "brain-circuit", "fuchsia"),
    ("sklearn", "Scikit-learn", "Machine Learning", "intermediate", "package", "orange"),
    ("sqlskill", "SQL", "Database & Backend", "beginner", "table-2", "blue"),
    ("fastapi", "FastAPI", "Database & Backend", "intermediate", "rocket", "teal"),
    ("git", "Git", "Developer Tools", "beginner", "git-commit", "orange"),
    ("github", "GitHub Portfolio", "Developer Tools", "beginner", "github", "slate"),
    ("genai", "Generative AI", "Deep Learning & AI", "intermediate", "sparkles", "fuchsia"),
    ("rag", "RAG Applications", "Deep Learning & AI", "advanced", "book-open-text", "cyan"),
    ("docker", "Docker", "Developer Tools", "intermediate", "container", "sky"),
]

QUESTIONS = [
    ("CN", "OSI Model", "Which OSI layer provides reliable end-to-end delivery?", ["Network", "Data Link", "Transport", "Session"], 2, "Transport layer (TCP)."),
    ("CN", "IPv4", "How many bits is an IPv4 address?", ["16", "32", "64", "128"], 1, "IPv4 uses 32 bits."),
    ("ML", "Overfitting", "High train accuracy but low test accuracy indicates:", ["Underfitting", "Overfitting", "Good fit", "No learning"], 1, "Overfitting."),
    ("ML", "K-Means", "K-Means is which type of learning?", ["Supervised", "Unsupervised", "Reinforcement", "Semi-supervised"], 1, "Clustering is unsupervised."),
    ("PY", "Types", "Which Python type is immutable?", ["list", "dict", "tuple", "set"], 2, "Tuples are immutable."),
    ("SQL", "Aggregation", "Which clause filters groups after GROUP BY?", ["WHERE", "HAVING", "ORDER BY", "LIMIT"], 1, "HAVING filters groups."),
    ("DSA", "Complexity", "Binary search complexity is:", ["O(n)", "O(log n)", "O(1)", "O(n^2)"], 1, "The interval halves each step."),
    ("DSA", "Stack", "A stack follows:", ["FIFO", "LIFO", "Random", "Priority"], 1, "Last In First Out."),
]

CHALLENGES = [
    ("py-even", "Check Even Number", "python", "Easy", "Python Basics",
     "def is_even(n):\n    pass\n", "def is_even(n):\n    return n % 2 == 0\n",
     [{"call": "is_even(2)", "expected": True}, {"call": "is_even(7)", "expected": False}]),
    ("py-vowels", "Count Vowels", "python", "Easy", "Strings",
     "def count_vowels(s):\n    pass\n", "def count_vowels(s):\n    return sum(1 for c in s.lower() if c in 'aeiou')\n",
     [{"call": "count_vowels('hello')", "expected": 2}]),
    ("js-reverse", "Reverse a String", "javascript", "Easy", "Strings",
     "function reverseString(str) {\n}\n", "function reverseString(str){return str.split('').reverse().join('')}\n",
     [{"call": "reverseString('hello')", "expected": "olleh"}]),
]

PROJECTS = [
    ("proj-calculator", "Smart Calculator", "Beginner", "Python / Web", "calculator", "indigo"),
    ("proj-studentms", "Student Management System", "Beginner", "Python + SQL", "graduation-cap", "blue"),
    ("proj-mlapp", "ML Prediction Web Application", "Intermediate", "Full-Stack ML", "brain-circuit", "fuchsia"),
    ("proj-ragqa", "RAG Document Q&A", "Advanced", "Generative AI", "book-open-text", "cyan"),
    ("proj-lms", "Intelligent Learning Management System", "Advanced", "Full-Stack", "graduation-cap", "indigo"),
]


def run_seed(db: Session) -> None:
    if db.scalar(select(User).where(User.email == DEMO_EMAIL)):
        return

    pw_hash, salt = hash_password(DEMO_PASSWORD)
    demo = User(name="Demo Learner", email=DEMO_EMAIL, password_hash=pw_hash, salt=salt)
    demo.profile = UserProfile(college="RK College of Engineering", branch="B.Tech Data Science", year="3rd Year")
    db.add(demo)
    db.flush()

    subject_map: dict[str, Subject] = {}
    for code, name, cat, icon, color, units in SUBJECTS:
        s = Subject(code=code, name=name, category=cat, icon=icon, color=color, priority=1 if code in ("CN", "ML") else 2)
        for ui, (title, topics) in enumerate(units):
            u = SyllabusUnit(title=title, order_index=ui)
            for ti, tname in enumerate(topics):
                u.topics.append(Topic(title=tname, summary=f"{tname} — core topic in {name}.",
                                      points=[f"Key idea 1 about {tname}.", f"Key idea 2 about {tname}.", "Practice with questions."],
                                      order_index=ti))
            s.units.append(u)
        db.add(s)
        subject_map[code] = s
    db.flush()

    for key, name, cat, level, icon, color in SKILLS:
        db.add(Skill(key=key, name=name, category=cat, level=level, icon=icon, color=color,
                     tagline=f"{name} skill", what=f"What {name} is.", why=f"Why {name} matters.",
                     first_steps=["Learn basics", "Practice", "Build a mini project"]))

    for code, tag, q, opts, ans, expl in QUESTIONS:
        db.add(QuizQuestion(subject_id=subject_map[code].id, topic_tag=tag, question=q,
                            options=opts, answer=ans, explanation=expl, marks=1, difficulty="Easy"))

    for key, title, lang, diff, cat, starter, sol, cases in CHALLENGES:
        db.add(CodingChallenge(key=key, title=title, language=lang, difficulty=diff, category=cat,
                               starter_code=starter, solution=sol, cases=cases, hints=["Read the docs", "Test edge cases"]))

    for key, title, level, cat, icon, color in PROJECTS:
        db.add(Project(key=key, title=title, level=level, category=cat, icon=icon, color=color,
                      tagline=title, problem=f"Build {title} to practice real skills.",
                      objectives=["Learn by building", "Write tests", "Deploy"],
                      technologies=["Python", "FastAPI", "React"], languages=["Python", "TypeScript"],
                      architecture="Modular monolith with API + SPA + database.",
                      modules=[{"name": "Core", "desc": "Main domain logic."}],
                      stages=[{"title": "Setup", "weeks": "Week 1", "tasks": ["Init project", "Design schema"]},
                              {"title": "Build", "weeks": "Weeks 2-4", "tasks": ["Implement features", "Test"]}],
                      testing=["Unit tests", "Integration tests"], deployment=["Docker", "Cloud host"],
                      github_guide=["Write README", "Add demo screenshot"], outcomes=["Portfolio project"]))

    today = date.today()
    for back in range(20, -1, -1):
        day = today - timedelta(days=back)
        if back % 7 in (5, 6) and back % 3 == 0:
            continue
        start = datetime.combine(day, datetime.min.time()).replace(hour=19)
        db.add(StudySession(user_id=demo.id, date=day, started_at=start, ended_at=start + timedelta(minutes=55),
                            duration_sec=55 * 60, productive=True, kind="focus",
                            subject_id=subject_map["ML" if back % 2 else "CN"].id))

    db.add(Examination(user_id=demo.id, subject_id=subject_map["ML"].id, title="ML Unit Test",
                       date=today + timedelta(days=5), time="10:00", type="unit", total_marks=25, syllabus="Units 2-3"))
    db.add(RevisionTask(user_id=demo.id, subject_id=subject_map["CN"].id, title="Revision 1 · OSI Model",
                        kind="topic", stage=1, due=today, interval_days=1, status="pending"))
    db.add(Notification(user_id=demo.id, type="system", title="Welcome to StudyOS API",
                        body="The FastAPI backend is connected and seeded.", read=False))
    db.commit()
