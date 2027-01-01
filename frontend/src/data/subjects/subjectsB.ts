import type { RawSubject } from './build'

// ============================================================================
// PROGRAMMING & CORE CS SUBJECTS — DSA, Java, Python, DBMS, SQL, CS Fundamentals
// ============================================================================

export const subjectsB: RawSubject[] = [
  // ---------------------------------------------------------------- DSA -----
  {
    code: 'DSA',
    name: 'Data Structures & Algorithms',
    category: 'programming',
    icon: 'binary',
    color: 'indigo',
    priority: 1,
    credits: 4,
    description:
      'The foundation of coding interviews and efficient software: arrays, linked lists, stacks, queues, trees, heaps, graphs, hashing, sorting, searching, greedy and dynamic programming.',
    why: 'DSA is the highest-leverage skill for internships and product-based company interviews. It also improves problem decomposition for every other subject.',
    outcomes: [
      'Analyse time and space complexity with Big-O',
      'Implement core structures in Python and Java',
      'Solve pattern-based problems (two pointers, sliding window, BFS/DFS, DP)',
      'Approach coding interviews with a repeatable framework',
    ],
    resources: [
      { title: 'Big-O Cheat Sheet', type: 'docs', url: 'https://www.bigocheatsheet.com/' },
      { title: 'VisuAlgo', type: 'docs', url: 'https://visualgo.net/' },
      { title: 'NeetCode Roadmap', type: 'course', url: 'https://neetcode.io/roadmap' },
    ],
    units: [
      {
        u: 'Unit 1 · Foundations & Complexity',
        topics: [
          {
            t: 'What are Data Structures & Algorithms?',
            s: 'A data structure stores and organises data; an algorithm is a step-by-step procedure to solve a problem on it.',
            p: ['Data structure = how data is stored', 'Algorithm = how operations are performed', 'Right structure makes an algorithm fast'],
            d: { kind: 'flow', caption: 'Problem solving loop', nodes: ['Understand', 'Brute force', 'Optimise', 'Code', 'Test'] },
          },
          ['Time Complexity & Big-O', 'Big-O describes how runtime grows with input size.', ['O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ)', 'Best/average/worst case', 'Drop constants and lower-order terms']],
          ['Space Complexity', 'Space complexity measures extra memory used.', ['In-place vs extra space', 'Recursion call stack counts', 'Trade time for space']],
          ['Maths for DSA', 'A few math patterns appear repeatedly.', ['GCD/LCM, primes, modular arithmetic', 'Digit manipulation', 'Combinatorics basics']],
        ],
      },
      {
        u: 'Unit 2 · Linear Data Structures',
        topics: [
          ['Arrays & Strings', 'Arrays store contiguous elements; strings are character arrays.', ['Indexing and traversal', 'Prefix sums and difference arrays', 'Two-pointer technique']],
          ['Linked Lists', 'Nodes link sequentially, allowing O(1) insertion when position known.', ['Singly vs doubly linked', 'Reverse, detect cycle (Floyd)', 'Dummy node technique']],
          ['Stacks', 'Stacks follow LIFO order.', ['Push/pop/peek', 'Valid parentheses, next greater element', 'Expression evaluation']],
          ['Queues & Deques', 'Queues follow FIFO; deques allow both ends.', ['Circular queue', 'Monotonic deque', 'BFS uses queues']],
        ],
      },
      {
        u: 'Unit 3 · Hashing, Trees & Heaps',
        topics: [
          ['Hashing', 'Hash maps give average O(1) lookup.', ['Keys, hash functions, collisions', 'Frequency maps and sets', 'When hashing fails (worst case)']],
          ['Binary Trees & BST', 'Trees represent hierarchical data; BSTs keep ordered values.', ['Traversals: inorder/preorder/postorder/level', 'Height, diameter, LCA', 'BST search/insert/delete']],
          ['Heaps & Priority Queue', 'Heaps give O(log n) insertion and O(1) min/max.', ['Heapify up/down', 'Top-K problems', 'Heap sort']],
          ['Tries', 'Tries efficiently store and search strings by prefix.', ['Insert/search/startsWith', 'Autocomplete', 'Word search problems']],
        ],
      },
      {
        u: 'Unit 4 · Graphs',
        topics: [
          ['Graph Representation', 'Graphs model nodes connected by edges.', ['Adjacency list vs matrix', 'Directed/undirected, weighted', 'Edge list']],
          ['BFS & DFS', 'Traversals explore graphs level-wise or depth-wise.', ['BFS shortest path in unweighted graphs', 'DFS recursion/stack', 'Visited sets and cycle detection']],
          ['Shortest Paths & MST', 'Weighted graph algorithms solve routing and connection problems.', ['Dijkstra', 'Bellman-Ford', 'Kruskal/Prim']],
          ['Topological Sort & Union-Find', 'Order DAG tasks and merge components efficiently.', ['Kahn’s algorithm', 'DSU union by rank + path compression', 'Cycle detection in directed graphs']],
        ],
      },
      {
        u: 'Unit 5 · Algorithm Patterns',
        topics: [
          ['Sorting & Searching', 'Core algorithms every programmer must know.', ['Merge sort, quick sort, heap sort', 'Binary search and answer-space binary search', 'Custom comparators']],
          ['Recursion & Backtracking', 'Recursion solves problems by smaller copies; backtracking explores choices.', ['Base case and recurrence', 'Subsets, permutations, combinations', 'N-Queens pattern']],
          ['Greedy Algorithms', 'Greedy makes the locally optimal choice.', ['Proof intuition', 'Interval scheduling', 'Huffman coding']],
          ['Dynamic Programming', 'DP solves overlapping subproblems optimally.', ['Memoisation vs tabulation', 'Knapsack, LCS, LIS, coin change', 'State compression']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- JAVA ----
  {
    code: 'JAVA',
    name: 'Java Programming',
    category: 'programming',
    icon: 'coffee',
    color: 'orange',
    priority: 2,
    credits: 3,
    description:
      'Object-oriented programming in Java from syntax to collections, exceptions, multithreading, JDBC and Spring Boot basics.',
    why: 'Java is the language of many college labs, backend jobs and product companies. It also strengthens OOP thinking for DSA.',
    outcomes: [
      'Write, compile and run Java programs confidently',
      'Apply OOP pillars with interfaces and abstract classes',
      'Use collections, generics, exceptions and streams',
      'Build a small JDBC/Spring Boot CRUD application',
    ],
    resources: [
      { title: 'Official Java Tutorials (Oracle)', type: 'docs', url: 'https://docs.oracle.com/javase/tutorial/' },
      { title: 'Java 21 Documentation', type: 'docs', url: 'https://docs.oracle.com/en/java/javase/21/' },
      { title: 'Spring Boot Guides', type: 'docs', url: 'https://spring.io/guides' },
    ],
    units: [
      {
        u: 'Unit 1 · Java Fundamentals',
        topics: [
          ['JDK, JRE, JVM & First Program', 'Java is compiled to bytecode and run on the JVM, giving platform independence.', ['javac and java commands', 'public static void main', 'System.out.println']],
          ['Variables, Types & Operators', 'Java is statically and strongly typed.', ['Primitive vs reference types', 'Type casting', 'Operators and precedence']],
          ['Control Flow', 'Programs branch and loop with standard constructs.', ['if/else, switch (modern arrow syntax)', 'for, while, do-while, enhanced for', 'break/continue']],
          ['Arrays & Strings', 'Arrays are fixed-size objects; Strings are immutable.', ['Array declaration and traversal', 'String methods and StringBuilder', 'Wrapper classes and autoboxing']],
        ],
      },
      {
        u: 'Unit 2 · Object-Oriented Programming',
        topics: [
          ['Classes & Objects', 'A class is a blueprint; an object is an instance.', ['Fields, constructors, methods', 'this keyword', 'Encapsulation with private fields']],
          ['Inheritance & Polymorphism', 'Inheritance reuses code; polymorphism changes behaviour by type.', ['extends and super', 'Method overriding vs overloading', 'Dynamic method dispatch']],
          ['Abstraction: Interfaces & Abstract Classes', 'Abstraction defines contracts without full implementation.', ['interface and default methods', 'abstract class', 'When to choose each']],
          ['Packages, Access Modifiers & Records', 'Organise code and control visibility.', ['public/protected/private/package-private', 'static and final', 'Records for immutable data']],
        ],
      },
      {
        u: 'Unit 3 · Collections, Exceptions & Generics',
        topics: [
          ['Collections Framework', 'Java provides ready-made data structures.', ['List: ArrayList, LinkedList', 'Set: HashSet, TreeSet', 'Map: HashMap, TreeMap']],
          ['Generics', 'Generics add type safety to reusable code.', ['Generic classes and methods', 'Wildcards ? extends / ? super', 'Type erasure basics']],
          ['Exception Handling', 'Exceptions separate error handling from normal logic.', ['try-catch-finally, try-with-resources', 'Checked vs unchecked', 'Custom exceptions and throw/throws']],
          ['Java Streams & Lambda', 'Streams process collections declaratively.', ['Lambda syntax', 'map/filter/reduce/collect', 'Optional']],
        ],
      },
      {
        u: 'Unit 4 · Advanced Java',
        topics: [
          ['Multithreading', 'Threads run tasks concurrently within one process.', ['Thread vs Runnable', 'synchronized and locks', 'ExecutorService and Callable']],
          ['File I/O', 'Read and write files with NIO.', ['Path and Files', 'BufferedReader/Writer', 'Serialisation basics']],
          ['JDBC & MySQL', 'JDBC connects Java to relational databases.', ['Connection, Statement, PreparedStatement', 'ResultSet mapping', 'CRUD with try-with-resources']],
          ['Networking Basics', 'Java can communicate over sockets and HTTP.', ['Socket/ServerSocket', 'HTTP client', 'JSON parsing']],
        ],
      },
      {
        u: 'Unit 5 · Frameworks & Projects',
        topics: [
          ['Maven/Gradle & Project Structure', 'Build tools manage dependencies and lifecycle.', ['pom.xml and dependencies', 'Standard src/main/java layout', 'Running tests with JUnit 5']],
          ['Spring Boot Basics', 'Spring Boot simplifies production-grade Java backends.', ['Starters and auto-configuration', 'REST controllers', 'Dependency injection']],
          ['REST CRUD with Spring Data JPA', 'Build a complete backend quickly.', ['Entity, Repository, Service, Controller', 'Validation', 'H2/MySQL configuration']],
          ['Testing & Deployment', 'Ship reliable Java applications.', ['JUnit and Mockito', 'Build jar and run', 'Dockerising a Spring Boot app']],
        ],
      },
    ],
  },

  // -------------------------------------------------------------- PYTHON ----
  {
    code: 'PY',
    name: 'Python Programming',
    category: 'programming',
    icon: 'terminal',
    color: 'amber',
    priority: 1,
    credits: 3,
    description:
      'Python from zero to data-ready: syntax, data structures, functions, OOP, modules, virtual environments, NumPy, Pandas and automation.',
    why: 'Python is the primary language of Data Science, ML, AI, automation and FastAPI backends — the centre of your career goal.',
    outcomes: [
      'Write clean Python programs and scripts',
      'Use core data structures and comprehensions fluently',
      'Apply OOP, modules and error handling',
      'Use NumPy/Pandas for data analysis and build small projects',
    ],
    resources: [
      { title: 'Official Python Tutorial', type: 'docs', url: 'https://docs.python.org/3/tutorial/' },
      { title: 'Python for Everybody (free)', type: 'course', url: 'https://www.py4e.com/' },
      { title: 'Kaggle Python Course', type: 'course', url: 'https://www.kaggle.com/learn/python' },
    ],
    units: [
      {
        u: 'Unit 1 · Python Basics',
        topics: [
          ['Getting Started', 'Python is an interpreted, readable, dynamically typed language.', ['Install Python and VS Code extension', 'REPL vs script files', 'Running python script.py']],
          ['Variables & Data Types', 'Values have types; variables are references.', ['int, float, str, bool', 'Type conversion and f-strings', 'None and dynamic typing']],
          ['Operators & Input/Output', 'Compute and interact with users.', ['Arithmetic, comparison, logical operators', 'input() and print()', 'Formatted strings']],
          ['Control Flow', 'Branch and loop with Python syntax.', ['if-elif-else', 'for and range, while', 'break, continue, pass']],
        ],
      },
      {
        u: 'Unit 2 · Data Structures & Functions',
        topics: [
          ['Lists & Tuples', 'Lists are mutable sequences; tuples immutable.', ['Indexing, slicing', 'append/pop/sort', 'Tuple unpacking']],
          ['Dictionaries & Sets', 'Key-value and unique collections.', ['dict get/keys/items', 'set operations', 'Nested structures']],
          ['Comprehensions & Iteration', 'Pythonic one-liners for transformations.', ['List/dict/set comprehensions', 'enumerate and zip', 'Iterators and generators']],
          ['Functions', 'Functions package reusable logic.', ['Parameters, defaults, *args/**kwargs', 'Return values and scope', 'lambda and higher-order functions']],
        ],
      },
      {
        u: 'Unit 3 · OOP, Modules & Files',
        topics: [
          ['Object-Oriented Python', 'Classes bundle data and behaviour.', ['__init__ and self', 'Instance vs class variables', 'Inheritance and dunder methods']],
          ['Modules & Packages', 'Organise and reuse code across files.', ['import and from...import', 'Virtual environments (venv)', 'pip and requirements.txt']],
          ['File Handling', 'Read and write text/CSV/JSON files.', ['with open(...)', 'csv and json modules', 'Pathlib paths']],
          ['Errors & Exceptions', 'Handle failures gracefully.', ['try/except/else/finally', 'Raising exceptions', 'Custom exceptions']],
        ],
      },
      {
        u: 'Unit 4 · Data Science Libraries',
        topics: [
          ['NumPy Arrays', 'NumPy provides fast numerical arrays.', ['ndarray and dtypes', 'Indexing and boolean masks', 'Vectorised operations and axis']],
          ['Pandas Series & DataFrame', 'Pandas handles tabular data.', ['Read CSV/Excel', 'Selection with loc/iloc', 'GroupBy and merges']],
          ['Data Cleaning in Pandas', 'Prepare real datasets.', ['Missing values and duplicates', 'String and datetime accessors', 'Apply and map']],
          ['Matplotlib & Seaborn', 'Visualise data for insight.', ['Line, bar, histogram, scatter', 'Labels, legends, subplots', 'Statistical plots with Seaborn']],
        ],
      },
      {
        u: 'Unit 5 · Practical Python & Projects',
        topics: [
          ['Automation Scripts', 'Automate repetitive file and data tasks.', ['os/shutil/pathlib', 'Working with PDFs/Excel', 'Scheduling scripts']],
          ['APIs with Python', 'Consume and provide data services.', ['requests library', 'JSON APIs', 'FastAPI intro']],
          ['Testing & Debugging', 'Verify code and find bugs.', ['assert and pytest', 'VS Code debugger', 'Logging instead of print']],
          ['Project Workflow', 'Structure projects like a professional.', ['src layout, README, .gitignore', 'Git commits', 'Packaging basics']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- DBMS ----
  {
    code: 'DBMS',
    name: 'Database Management Systems',
    category: 'programming',
    icon: 'database',
    color: 'sky',
    priority: 1,
    credits: 4,
    description:
      'Database design and theory: ER modelling, relational model, normalisation, SQL, transactions, concurrency, recovery, indexing and NoSQL.',
    why: 'Every data and backend role requires databases. DBMS theory plus strong SQL is a common interview combination.',
    outcomes: [
      'Design ER diagrams and normalise schemas',
      'Write complex SQL queries confidently',
      'Explain transactions, ACID and isolation levels',
      'Understand indexing, query plans and NoSQL trade-offs',
    ],
    resources: [
      { title: 'PostgreSQL Tutorial', type: 'docs', url: 'https://www.postgresqltutorial.com/' },
      { title: 'Use The Index, Luke', type: 'docs', url: 'https://use-the-index-luke.com/' },
      { title: 'NPTEL DBMS', type: 'course', url: 'https://nptel.ac.in/courses/106105220' },
    ],
    units: [
      {
        u: 'Unit 1 · Introduction & ER Model',
        topics: [
          ['Database Systems Overview', 'A DBMS stores and manages data with controlled access.', ['File systems vs DBMS', 'Schema vs instance', 'Three-level architecture']],
          ['ER Diagrams', 'Entity-relationship modelling captures data design visually.', ['Entities, attributes, keys', 'Relationships and cardinality', 'Weak entities']],
          ['Extended ER & Design', 'Refine models for real requirements.', ['Specialisation/generalisation', 'Participation constraints', 'Converting ER to tables']],
          ['Relational Model', 'Data is represented as relations (tables).', ['Tuples, attributes, domains', 'Primary/foreign keys', 'Relational algebra basics']],
        ],
      },
      {
        u: 'Unit 2 · SQL & Normalisation',
        topics: [
          ['SQL Fundamentals', 'SQL defines, queries and controls relational data.', ['DDL/DML/DCL/TCL', 'SELECT-FROM-WHERE', 'ORDER BY and LIMIT']],
          ['Joins & Aggregation', 'Combine and summarise data.', ['INNER/LEFT/RIGHT/FULL joins', 'GROUP BY and HAVING', 'Subqueries and CTEs']],
          ['Normalisation', 'Normalisation removes redundancy and update anomalies.', ['1NF, 2NF, 3NF', 'BCNF', 'Denormalisation trade-offs']],
          ['Advanced SQL', 'Powerful query features for analysis.', ['Window functions', 'Views and indexes', 'Stored procedures/triggers basics']],
        ],
      },
      {
        u: 'Unit 3 · Transactions & Concurrency',
        topics: [
          ['Transactions & ACID', 'Transactions group operations into reliable units.', ['Atomicity, Consistency, Isolation, Durability', 'COMMIT/ROLLBACK', 'Transaction states']],
          ['Concurrency Control', 'Multiple transactions must not corrupt data.', ['Lost update and dirty read', 'Locks: shared/exclusive, 2PL', 'Deadlock handling']],
          ['Isolation Levels', 'Levels trade consistency for performance.', ['Read uncommitted → serializable', 'Non-repeatable reads, phantom reads', 'MVCC intuition']],
          ['Recovery System', 'Databases recover from crashes.', ['Write-ahead logging', 'Checkpoints', 'ARIES overview']],
        ],
      },
      {
        u: 'Unit 4 · Storage, Indexing & Optimisation',
        topics: [
          ['Storage & File Organisation', 'Data is stored in pages and files.', ['Heap vs sorted files', 'Record formats', 'Buffer management']],
          ['Indexing', 'Indexes speed reads at the cost of writes/storage.', ['B+ tree indexes', 'Hash indexes', 'Composite and covering indexes']],
          ['Query Processing & Optimisation', 'The engine chooses an execution plan.', ['Parsing and algebra', 'Join algorithms: nested loop, hash, merge', 'EXPLAIN plans']],
          ['Database Security', 'Protect data from unauthorised access.', ['Users, roles, GRANT/REVOKE', 'SQL injection prevention', 'Backup and restore']],
        ],
      },
      {
        u: 'Unit 5 · NoSQL & Modern Data',
        topics: [
          ['NoSQL Databases', 'NoSQL systems handle scale and flexible schemas.', ['Key-value, document, column, graph', 'CAP theorem', 'When to choose NoSQL']],
          ['MongoDB', 'A popular document database.', ['Documents and collections', 'Queries and aggregation pipeline', 'Embedding vs referencing']],
          ['Data Warehousing', 'Analytical systems differ from transactional systems.', ['OLTP vs OLAP', 'Star/snowflake schemas', 'ETL/ELT']],
          ['NewSQL & Cloud Databases', 'Modern managed databases.', ['PostgreSQL/MySQL managed services', 'Supabase/Firebase', 'Distributed databases basics']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- SQL -----
  {
    code: 'SQL',
    name: 'SQL Practice Lab',
    category: 'programming',
    icon: 'table-2',
    color: 'blue',
    priority: 1,
    credits: 2,
    description:
      'Hands-on SQL from SELECT basics to joins, aggregation, subqueries, window functions, DDL and query optimisation — with an in-app practice engine.',
    why: 'SQL is the most tested skill in Data Analyst and Data Science interviews. Daily query practice gives fast, visible improvement.',
    outcomes: [
      'Write correct queries on multi-table schemas',
      'Use joins, GROUP BY, subqueries and window functions',
      'Design tables with constraints and indexes',
      'Read execution plans and optimise slow queries',
    ],
    resources: [
      { title: 'SQLBolt (interactive)', type: 'course', url: 'https://sqlbolt.com/' },
      { title: 'Mode SQL Tutorial', type: 'course', url: 'https://mode.com/sql-tutorial/' },
      { title: 'PostgreSQL Exercises', type: 'practice', url: 'https://pgexercises.com/' },
    ],
    units: [
      {
        u: 'Level 1 · Query Basics',
        topics: [
          ['SELECT & FROM', 'Retrieve columns from a table.', ['SELECT * vs columns', 'Aliases AS', 'DISTINCT']],
          ['Filtering with WHERE', 'Filter rows using conditions.', ['Comparison operators', 'AND/OR/NOT, IN, BETWEEN', 'LIKE and NULL checks']],
          ['Sorting & Limiting', 'Control result order and size.', ['ORDER BY ASC/DESC', 'LIMIT/OFFSET', 'Top-N per group intuition']],
          ['Calculated Columns', 'Transform values in queries.', ['Arithmetic expressions', 'String functions', 'CASE WHEN']],
        ],
      },
      {
        u: 'Level 2 · Joins & Aggregation',
        topics: [
          ['Inner & Outer Joins', 'Combine rows from multiple tables.', ['INNER JOIN', 'LEFT JOIN and NULLs', 'RIGHT/FULL and self joins']],
          ['GROUP BY & Aggregates', 'Summarise groups of rows.', ['COUNT/SUM/AVG/MIN/MAX', 'GROUP BY rules', 'HAVING vs WHERE']],
          ['Set Operations', 'Combine query result sets.', ['UNION / UNION ALL', 'INTERSECT / EXCEPT', 'Matching column types']],
          ['Subqueries & CTEs', 'Nest queries for readable logic.', ['Scalar/row/table subqueries', 'IN/EXISTS', 'WITH CTEs']],
        ],
      },
      {
        u: 'Level 3 · Advanced Analytics SQL',
        topics: [
          ['Window Functions', 'Compute rankings and running calculations without collapsing rows.', ['ROW_NUMBER/RANK/DENSE_RANK', 'PARTITION BY', 'LAG/LEAD and moving averages']],
          ['Date & Time Functions', 'Analyse time-based data.', ['DATE_TRUNC, EXTRACT', 'Intervals', 'Cohort retention basics']],
          ['Advanced Joins', 'Solve tricky matching problems.', ['Non-equi joins', 'Anti-joins', 'Sequential/event joins']],
          ['Pivoting & Reporting', 'Reshape data for reports.', ['Conditional aggregation', 'ROLLUP/CUBE', 'String aggregation']],
        ],
      },
      {
        u: 'Level 4 · DDL & Database Design',
        topics: [
          ['Creating Tables', 'Define schema with DDL.', ['CREATE TABLE types', 'PRIMARY KEY, NOT NULL, UNIQUE', 'DEFAULT and CHECK']],
          ['Foreign Keys & Altering', 'Enforce relationships and evolve schema.', ['REFERENCES and ON DELETE', 'ALTER TABLE', 'Indexes CREATE INDEX']],
          ['Views', 'Save queries as virtual tables.', ['CREATE VIEW', 'Updatable views limits', 'Materialised views']],
          ['Data Modification', 'Insert, update and delete safely.', ['INSERT ... VALUES/SELECT', 'UPDATE with JOIN', 'DELETE and TRUNCATE']],
        ],
      },
      {
        u: 'Level 5 · Performance & Real Work',
        topics: [
          ['Indexes & Plans', 'Understand why queries are slow.', ['Clustered vs non-clustered', 'EXPLAIN ANALYZE', 'SARGable predicates']],
          ['Query Optimisation Patterns', 'Rewrite queries for speed.', ['Avoid SELECT *', 'EXISTS vs IN', 'Pagination keyset vs offset']],
          ['Transactions in Practice', 'Use transactions correctly.', ['BEGIN/COMMIT', 'Isolation anomalies', 'Idempotent scripts']],
          ['Case Study: Analytics Schema', 'Apply SQL to a real dataset.', ['Design orders/customers schema', 'Revenue and retention queries', 'Build a summary table']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- CSF -----
  {
    code: 'CSF',
    name: 'Computer Science Fundamentals',
    category: 'foundation',
    icon: 'laptop',
    color: 'slate',
    priority: 3,
    credits: 2,
    description:
      'Practical CS literacy: how computers execute programs, operating systems, the internet, command line, Git and computational thinking.',
    why: 'These fundamentals remove fear of tools and make every other subject easier — especially for beginners returning after a gap.',
    outcomes: [
      'Navigate Windows, VS Code and the terminal confidently',
      'Explain processes, memory, filesystems and networks at a practical level',
      'Use Git/GitHub for version control',
      'Break problems into steps and debug systematically',
    ],
    resources: [
      { title: 'CS50x (Harvard, free)', type: 'course', url: 'https://cs50.harvard.edu/x/' },
      { title: 'The Missing Semester (MIT)', type: 'course', url: 'https://missing.csail.mit.edu/' },
      { title: 'Git Book (Pro Git)', type: 'book', url: 'https://git-scm.com/book/en/v2' },
    ],
    units: [
      {
        u: 'Unit 1 · How Computers Work',
        topics: [
          ['Hardware Basics', 'Computers execute instructions using CPU, memory and I/O.', ['CPU cores and clock', 'RAM vs storage', 'Input/output devices']],
          ['Binary & Data Representation', 'Everything is stored as bits.', ['Binary and hex', 'How text/images are encoded', 'Units: KB/MB/GB']],
          ['Programs, Compilers & Interpreters', 'Source code becomes running programs in different ways.', ['Compiled vs interpreted', 'Bytecode and VMs', 'Errors: syntax/runtime/logic']],
          ['Computational Thinking', 'Solve problems like a programmer.', ['Decomposition', 'Pattern recognition', 'Abstraction and algorithms']],
        ],
      },
      {
        u: 'Unit 2 · Operating Systems',
        topics: [
          ['OS Role & User Interface', 'The OS manages hardware and runs programs.', ['Windows vs Linux vs macOS', 'GUI vs CLI', 'Users and permissions']],
          ['Processes & Memory', 'Running programs are processes with resources.', ['Process vs thread', 'CPU scheduling basics', 'RAM, paging, virtual memory']],
          ['File Systems', 'Files are organised in directories.', ['Paths: absolute/relative', 'Extensions and formats', 'Backups and cloud sync']],
          ['Command Line Basics', 'The terminal is a powerful developer tool.', ['cd, dir/ls, mkdir, copy/mv', 'Running programs and scripts', 'Environment variables']],
        ],
      },
      {
        u: 'Unit 3 · Internet & Web Fundamentals',
        topics: [
          ['How the Internet Works', 'Data travels across networks using protocols.', ['IP addresses and routers', 'DNS', 'Packets']],
          ['Web Basics', 'Web pages are delivered by HTTP and rendered by browsers.', ['Client-server model', 'HTML/CSS/JS roles', 'Frontend vs backend']],
          ['APIs & JSON', 'Applications talk through APIs.', ['HTTP methods and status codes', 'JSON structure', 'Using Postman/curl']],
          ['Cloud Basics', 'Cloud provides on-demand computing.', ['IaaS/PaaS/SaaS', 'Servers, databases, storage', 'Why deployment matters']],
        ],
      },
      {
        u: 'Unit 4 · Developer Tools',
        topics: [
          ['VS Code Mastery', 'The editor is your main workspace.', ['Extensions and settings', 'Integrated terminal', 'Debugging and shortcuts']],
          ['Git & GitHub', 'Version control tracks changes and enables collaboration.', ['init/add/commit/status/log', 'Branches and merge', 'Push/pull and pull requests']],
          ['Package Managers & Environments', 'Manage libraries safely.', ['npm and pip', 'Virtual environments', 'package.json / requirements.txt']],
          ['Markdown & Documentation', 'Good docs multiply project value.', ['Headings, lists, code blocks', 'README structure', 'Mermaid diagrams']],
        ],
      },
      {
        u: 'Unit 5 · Security, AI Literacy & Learning How to Learn',
        topics: [
          ['Security Hygiene', 'Basic habits protect your work and identity.', ['Password managers and 2FA', 'Phishing recognition', 'Updates and backups (3-2-1)']],
          ['AI Literacy', 'Use AI tools wisely and critically.', ['What generative AI can/cannot do', 'Prompting basics', 'Verifying AI output']],
          ['Debugging Method', 'Debugging is systematic, not random.', ['Reproduce, isolate, hypothesise', 'Read error messages', 'Rubber duck and binary search']],
          ['Learning How to Learn', 'Study skills that make the whole system work.', ['Active recall and spaced repetition', 'Pomodoro and deep work', 'Deliberate practice and reflection']],
        ],
      },
    ],
  },
]
