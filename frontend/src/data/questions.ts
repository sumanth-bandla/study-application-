import type { QuizQuestion, Difficulty } from '@/types'

// Tuple: [subjectId, topicTag, difficulty, question, options, answerIndex, explanation]
type RawQ = [string | undefined, string, Difficulty, string, string[], number, string]

const RAW: RawQ[] = [
  // ---------------- Computer Networks ----------------
  ['subj-cn', 'OSI Model', 'Easy', 'Which OSI layer provides reliable end-to-end delivery and flow control?', ['Network layer', 'Data link layer', 'Transport layer', 'Session layer'], 2, 'The Transport layer (TCP) provides end-to-end reliable delivery, segmentation and flow/congestion control.'],
  ['subj-cn', 'ARP', 'Medium', 'Which protocol maps an IPv4 address to a MAC address on a local network?', ['DNS', 'ARP', 'DHCP', 'ICMP'], 1, 'ARP (Address Resolution Protocol) resolves an IP address to the physical MAC address.'],
  ['subj-cn', 'TCP', 'Medium', 'What is the correct order of the TCP three-way handshake?', ['ACK → SYN → SYN-ACK', 'SYN → SYN-ACK → ACK', 'SYN → ACK → FIN', 'FIN → ACK → SYN'], 1, 'The client sends SYN, server replies SYN-ACK, and client confirms with ACK.'],
  ['subj-cn', 'IPv4', 'Easy', 'How many bits long is an IPv4 address?', ['16 bits', '32 bits', '64 bits', '128 bits'], 1, 'IPv4 addresses are 32 bits, usually written as four decimal octets; IPv6 uses 128 bits.'],
  ['subj-cn', 'HTTP', 'Easy', 'Which HTTP status code means “Not Found”?', ['200', '301', '404', '500'], 2, '404 indicates the requested resource does not exist on the server.'],
  ['subj-cn', 'Devices', 'Easy', 'Which device forwards frames within a LAN using a MAC address table?', ['Router', 'Switch', 'Modem', 'Repeater'], 1, 'A switch learns MAC addresses and forwards Ethernet frames only to the correct port.'],
  ['subj-cn', 'DNS', 'Easy', 'What is the main function of DNS?', ['Encrypt web traffic', 'Translate domain names to IP addresses', 'Assign IP addresses', 'Filter packets'], 1, 'DNS is the distributed naming system that resolves names like example.com to IP addresses.'],
  ['subj-cn', 'UDP', 'Easy', 'Which transport protocol is connectionless and has low overhead?', ['TCP', 'UDP', 'FTP', 'SMTP'], 1, 'UDP does not establish a connection and does not guarantee delivery, making it fast for DNS/video.'],
  ['subj-cn', 'Subnetting', 'Hard', 'How many usable host addresses are in the subnet 192.168.1.0/26?', ['30', '62', '126', '254'], 1, 'A /26 has 6 host bits → 2^6 − 2 = 62 usable hosts (network and broadcast excluded).'],
  ['subj-cn', 'Security', 'Medium', 'HTTPS encrypts HTTP traffic using which protocol?', ['TLS', 'FTP', 'SMTP', 'Telnet'], 0, 'HTTPS is HTTP over TLS (Transport Layer Security), providing encryption and authentication.'],

  // ---------------- Software Engineering ----------------
  ['subj-se', 'Agile', 'Easy', 'Which Agile framework uses fixed-length iterations called sprints?', ['Waterfall', 'Scrum', 'V-Model', 'Spiral'], 1, 'Scrum organises work into time-boxed sprints, typically 1–4 weeks, with ceremonies and roles.'],
  ['subj-se', 'Requirements', 'Easy', 'What does SRS stand for?', ['Software Requirement Specification', 'System Release Standard', 'Software Review Schedule', 'Structured Requirement Syntax'], 0, 'The SRS documents functional and non-functional requirements and is the basis for design and testing.'],
  ['subj-se', 'Testing', 'Easy', 'Which testing level verifies the smallest testable units (functions/classes) in isolation?', ['System testing', 'Acceptance testing', 'Unit testing', 'Regression testing'], 2, 'Unit testing checks individual functions or classes, usually with automated frameworks.'],
  ['subj-se', 'Design', 'Medium', 'Good modular design generally has:', ['High coupling and high cohesion', 'Low coupling and low cohesion', 'Low coupling and high cohesion', 'High coupling and low cohesion'], 2, 'Low coupling between modules and high cohesion within modules improves maintainability.'],
  ['subj-se', 'UML', 'Medium', 'Which UML diagram shows messages exchanged between objects ordered by time?', ['Class diagram', 'Sequence diagram', 'Use-case diagram', 'Deployment diagram'], 1, 'Sequence diagrams model interactions between lifelines over time.'],

  // ---------------- IoT ----------------
  ['subj-iot', 'MQTT', 'Medium', 'What messaging pattern does MQTT use?', ['Request-response only', 'Publish-subscribe', 'Peer-to-peer file transfer', 'Broadcast routing'], 1, 'Devices publish messages to topics on a broker; subscribers receive relevant messages.'],
  ['subj-iot', 'Hardware', 'Easy', 'Which board is most commonly associated with beginner IoT and uses the Arduino framework?', ['Arduino Uno', 'Cisco router', 'Raspberry Pi 5 only', 'GPU'], 0, 'Arduino Uno is a microcontroller board programmed with the Arduino C/C++ framework.'],
  ['subj-iot', 'MQTT', 'Hard', 'MQTT QoS level 1 guarantees:', ['At most once delivery', 'At least once delivery', 'Exactly once delivery', 'No delivery'], 1, 'QoS 1 ensures the message arrives at least once; duplicates are possible.'],
  ['subj-iot', 'Protocols', 'Medium', 'Which lightweight IoT protocol runs over UDP and follows a REST-like model?', ['CoAP', 'FTP', 'SMTP', 'RDP'], 0, 'CoAP (Constrained Application Protocol) is designed for constrained devices and uses UDP.'],
  ['subj-iot', 'Sensors', 'Easy', 'A DHT11 sensor measures:', ['Soil moisture', 'Temperature and humidity', 'Distance', 'Gas concentration'], 1, 'The DHT11 is a common digital temperature and humidity sensor.'],

  // ---------------- Machine Learning ----------------
  ['subj-ml', 'Types of ML', 'Easy', 'Which task is an example of supervised learning?', ['K-Means clustering', 'Classification using labelled data', 'PCA', 'Association rule mining'], 1, 'Supervised learning learns a mapping from inputs to known labels.'],
  ['subj-ml', 'Regression', 'Easy', 'Linear regression predicts which type of output?', ['A category', 'A continuous numeric value', 'A cluster label', 'An image class'], 1, 'Linear regression models continuous targets such as price or temperature.'],
  ['subj-ml', 'Classification', 'Easy', 'Logistic regression is mainly used for:', ['Regression of continuous values', 'Classification', 'Dimensionality reduction', 'Clustering'], 1, 'Logistic regression applies a sigmoid to produce probabilities for classification.'],
  ['subj-ml', 'KNN', 'Medium', 'Why is feature scaling especially important for KNN?', ['KNN uses distances between points', 'KNN only works with scaled integers', 'It removes missing values', 'It increases tree depth'], 0, 'KNN relies on distance metrics, so large-scale features dominate without scaling.'],
  ['subj-ml', 'Ensembles', 'Medium', 'A Random Forest is:', ['A single deep tree', 'An ensemble of decision trees', 'A linear model', 'A clustering algorithm'], 1, 'Random Forest averages many decorrelated decision trees trained on random samples/features.'],
  ['subj-ml', 'Overfitting', 'Medium', 'A model with very high training accuracy but low test accuracy is likely:', ['Underfitting', 'Overfitting', 'Perfectly generalising', 'Unsupervised'], 1, 'This gap indicates overfitting to training data.'],
  ['subj-ml', 'Metrics', 'Medium', 'In a confusion matrix, a false positive means:', ['Predicted negative, actually positive', 'Predicted positive, actually negative', 'Predicted positive, actually positive', 'Predicted negative, actually negative'], 1, 'False positive (Type I error): the model raised an alarm where the condition was absent.'],
  ['subj-ml', 'Clustering', 'Easy', 'K-Means is which type of algorithm?', ['Supervised classification', 'Unsupervised clustering', 'Reinforcement learning', 'Regression'], 1, 'K-Means groups unlabelled data into K clusters.'],
  ['subj-ml', 'PCA', 'Medium', 'PCA is primarily used for:', ['Classification', 'Dimensionality reduction', 'Data labelling', 'Data collection'], 1, 'Principal Component Analysis projects data onto fewer directions retaining maximum variance.'],
  ['subj-ml', 'Evaluation', 'Easy', 'The main purpose of a train/test split is to:', ['Train faster', 'Estimate performance on unseen data', 'Reduce dataset size', 'Clean data'], 1, 'Held-out test data estimates how the model generalises beyond training examples.'],
  ['subj-ml', 'Metrics', 'Hard', 'Precision is defined as:', ['TP / (TP + FN)', 'TP / (TP + FP)', '(TP + TN) / total', 'TN / (TN + FP)'], 1, 'Precision measures the fraction of positive predictions that were correct.'],
  ['subj-ml', 'Gradient Descent', 'Medium', 'If the learning rate is too large, gradient descent may:', ['Converge faster always', 'Overshoot and diverge', 'Become exact', 'Ignore the loss'], 1, 'Large steps can overshoot the minimum and the loss may increase or diverge.'],

  // ---------------- COA ----------------
  ['subj-coa', 'Number Systems', 'Easy', 'What is the decimal value of binary 1010?', ['8', '10', '12', '14'], 1, '1010₂ = 8 + 2 = 10.'],
  ['subj-coa', 'ALU', 'Easy', 'Which CPU component performs arithmetic and logical operations?', ['Control unit', 'ALU', 'MAR', 'Program counter'], 1, 'The Arithmetic Logic Unit performs additions, comparisons and logic operations.'],
  ['subj-coa', 'Memory', 'Medium', 'Cache memory mainly exploits:', ['Moore’s law', 'Locality of reference', 'Pipelining', 'Interrupts'], 1, 'Temporal and spatial locality allow frequently/recently used data to be served from fast cache.'],
  ['subj-coa', 'Architecture', 'Medium', 'Which is a typical RISC characteristic?', ['Many complex variable-length instructions', 'Fixed-length simple instructions', 'Only one register', 'No pipelining'], 1, 'RISC uses simple, fixed-length instructions that are easy to pipeline.'],
  ['subj-coa', 'Memory', 'Easy', 'What is the smallest unit of data a computer can address?', ['Bit', 'Byte', 'Word', 'Nibble'], 1, 'Memory is byte-addressable; a byte is 8 bits, though the smallest unit of information is a bit.'],
  ['subj-coa', 'Virtual Memory', 'Medium', 'Virtual memory is commonly implemented using:', ['Paging', 'Registers', 'Cache only', 'Magnetic tape'], 0, 'Paging maps virtual addresses to physical frames and can move pages to disk.'],

  // ---------------- DMGT ----------------
  ['subj-dmgt', 'Trees', 'Medium', 'A tree with n vertices has how many edges?', ['n', 'n − 1', 'n + 1', '2n'], 1, 'A connected acyclic graph (tree) always has exactly n−1 edges.'],
  ['subj-dmgt', 'Graph Algorithms', 'Medium', 'Dijkstra’s algorithm finds:', ['A minimum spanning tree only', 'Shortest paths from a source in non-negative weighted graphs', 'Euler circuits', 'Graph colouring'], 1, 'Dijkstra computes shortest-path distances from one source when edge weights are non-negative.'],
  ['subj-dmgt', 'Relations', 'Medium', 'An equivalence relation must be:', ['Reflexive and symmetric only', 'Symmetric and transitive only', 'Reflexive, symmetric and transitive', 'Irreflexive and antisymmetric'], 2, 'Equivalence relations partition a set and satisfy all three properties.'],
  ['subj-dmgt', 'Graph Theory', 'Easy', 'The handshaking lemma states that the sum of all vertex degrees equals:', ['The number of edges', 'Twice the number of edges', 'The number of vertices', 'Zero'], 1, 'Each edge contributes 2 to the degree sum, so sum(deg) = 2|E|.'],
  ['subj-dmgt', 'Traversals', 'Easy', 'Breadth-first search uses which data structure?', ['Stack', 'Queue', 'Heap', 'Tree set'], 1, 'BFS explores in FIFO order using a queue; DFS uses a stack/recursion.'],

  // ---------------- M4 / Statistics ----------------
  ['subj-m4', 'Bayes', 'Medium', 'Bayes’ theorem is used to compute:', ['Prior probability from posterior', 'Conditional probability from related probabilities', 'The mean of data', 'Graph cycles'], 1, 'Bayes theorem: P(A|B) = P(B|A)P(A)/P(B), updating probabilities with evidence.'],
  ['subj-m4', 'Distributions', 'Medium', 'The mean of a binomial distribution with parameters n and p is:', ['np', 'np(1−p)', 'n/p', 'p'], 0, 'E[X] = np; variance is np(1−p).'],
  ['subj-m4', 'Normal Distribution', 'Easy', 'A normal distribution is described by which parameters?', ['Mean and standard deviation', 'Min and max', 'Mode and median only', 'Skew and kurtosis only'], 0, 'Normal N(μ, σ²) is fully specified by mean μ and variance σ² (or std σ).'],
  ['subj-m4', 'Hypothesis Testing', 'Easy', 'A common significance threshold for the p-value is:', ['0.50', '0.05', '1.00', '0.001 always'], 1, 'p < 0.05 is the conventional threshold, though it is context-dependent.'],
  ['subj-m4', 'Correlation', 'Easy', 'The Pearson correlation coefficient ranges from:', ['0 to 1', '−1 to 1', '−∞ to ∞', '0 to 100'], 1, 'r ∈ [−1, 1]; −1 perfect negative, +1 perfect positive linear relation.'],
  ['subj-m4', 'CLT', 'Hard', 'The Central Limit Theorem says that for large samples the sample mean:', ['Equals the population mean exactly', 'Is approximately normally distributed', 'Becomes zero', 'Has zero variance'], 1, 'Regardless of the population distribution (with finite variance), the standardised sample mean tends to normal.'],

  // ---------------- ADS ----------------
  ['subj-ads', 'AVL', 'Medium', 'In an AVL tree, the balance factor of every node must be in:', ['{−1, 0, 1}', '{0, 1, 2}', '{−2, 2}', 'Any integer'], 0, 'AVL trees require height difference between subtrees to be at most 1.'],
  ['subj-ads', 'B-Trees', 'Medium', 'B+ trees are widely used in databases because they:', ['Store all data only in root', 'Keep data sorted and support efficient disk access/range queries', 'Use no keys', 'Are binary trees'], 1, 'B+ trees have high fan-out, shallow height and linked leaf nodes for range scans.'],
  ['subj-ads', 'DSU', 'Medium', 'Path compression in Disjoint Set Union improves:', ['Memory usage only', 'The amortised cost of find operations', 'Sorting speed', 'Hash collisions'], 1, 'Path compression flattens trees so later find operations are nearly constant time.'],
  ['subj-ads', 'DP', 'Medium', 'Dynamic programming applies when a problem has:', ['Only one subproblem', 'Overlapping subproblems and optimal substructure', 'No recursion', 'Random inputs'], 1, 'DP stores solutions to repeated subproblems that combine into an optimal whole.'],

  // ---------------- IDS ----------------
  ['subj-ids', 'Lifecycle', 'Easy', 'What is typically the first step in a data science project?', ['Train a neural network', 'Understand the problem and gather relevant data', 'Deploy to cloud', 'Build dashboards'], 1, 'Framing the question and understanding data context precedes modelling.'],
  ['subj-ids', 'Pandas', 'Easy', 'The primary tabular data structure in Pandas is the:', ['Array', 'DataFrame', 'List', 'Dictionary'], 1, 'DataFrame is a 2D labelled table; Series is 1D.'],
  ['subj-ids', 'EDA', 'Easy', 'The main goal of Exploratory Data Analysis is to:', ['Deploy models', 'Understand data patterns, anomalies and relationships', 'Encrypt data', 'Replace cleaning'], 1, 'EDA uses summaries and visualisations to understand data before modelling.'],
  ['subj-ids', 'Cleaning', 'Easy', 'Which issue is addressed during data cleaning?', ['Missing and inconsistent values', 'Choosing the company logo', 'Writing the README only', 'Selecting the cloud region'], 0, 'Cleaning handles missing values, duplicates, wrong types and inconsistent categories.'],

  // ---------------- DSA ----------------
  ['subj-dsa', 'Arrays', 'Easy', 'Accessing an array element by its index takes:', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Arrays support direct address calculation, so indexed access is constant time.'],
  ['subj-dsa', 'Stack', 'Easy', 'A stack follows which principle?', ['FIFO', 'LIFO', 'Random order', 'Priority order'], 1, 'Last-In-First-Out: the last pushed element is popped first.'],
  ['subj-dsa', 'Queue', 'Easy', 'A queue follows which principle?', ['LIFO', 'FIFO', 'No order', 'Sorted order'], 1, 'First-In-First-Out: the first enqueued element is dequeued first.'],
  ['subj-dsa', 'Binary Search', 'Easy', 'Binary search on a sorted array has time complexity:', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 1, 'The search interval halves each comparison.'],
  ['subj-dsa', 'Hashing', 'Easy', 'Average-case lookup in a hash table is:', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 0, 'With a good hash function and low load factor, lookup is constant time on average.'],
  ['subj-dsa', 'BFS', 'Medium', 'Which structure does BFS use to track the frontier?', ['Stack', 'Queue', 'Priority queue', 'Deque only'], 1, 'BFS processes nodes in discovery order using a queue.'],
  ['subj-dsa', 'BST', 'Medium', 'An inorder traversal of a binary search tree yields:', ['Nodes in insertion order', 'Values in sorted order', 'Reverse order', 'Random order'], 1, 'Left → root → right visits BST keys in ascending order.'],
  ['subj-dsa', 'Sorting', 'Hard', 'What is the worst-case time complexity of quicksort?', ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 2, 'Poor pivot choices (e.g. already sorted with first pivot) cause O(n²); randomisation helps.'],
  ['subj-dsa', 'Linked List', 'Easy', 'Inserting a node at the head of a singly linked list (head pointer available) is:', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Only pointer updates are needed; no shifting of elements.'],
  ['subj-dsa', 'Heap', 'Medium', 'In a max-heap, the largest element is found:', ['At a leaf', 'At the root', 'In the middle', 'At the last node'], 1, 'The heap property places the maximum at the root.'],

  // ---------------- Java ----------------
  ['subj-java', 'JVM', 'Easy', 'What does JVM stand for?', ['Java Variable Method', 'Java Virtual Machine', 'Java Verified Module', 'Joint Virtual Memory'], 1, 'The JVM executes Java bytecode and enables “write once, run anywhere”.'],
  ['subj-java', 'OOP', 'Easy', 'Wrapping data (fields) and methods that operate on it into a class is called:', ['Inheritance', 'Encapsulation', 'Polymorphism', 'Compilation'], 1, 'Encapsulation hides internal state and exposes controlled methods.'],
  ['subj-java', 'Inheritance', 'Easy', 'Which keyword establishes inheritance between classes in Java?', ['implements', 'extends', 'inherits', 'superclass'], 1, 'A class uses extends to inherit from one superclass; interfaces use implements.'],
  ['subj-java', 'Collections', 'Easy', 'Which collection stores key-value pairs?', ['ArrayList', 'HashSet', 'HashMap', 'LinkedList'], 2, 'HashMap implements a map of keys to values.'],
  ['subj-java', 'Exceptions', 'Medium', 'Which of these is a checked exception?', ['NullPointerException', 'ArrayIndexOutOfBoundsException', 'IOException', 'ArithmeticException'], 2, 'IOException is checked and must be handled or declared; the others are unchecked RuntimeExceptions.'],
  ['subj-java', 'Platform', 'Medium', 'Why is Java described as platform-independent?', ['It runs only on Windows', 'It compiles to bytecode run by the JVM on each platform', 'It uses no libraries', 'It is interpreted directly from source'], 1, 'Bytecode is platform-neutral; platform-specific JVMs execute it.'],
  ['subj-java', 'Interfaces', 'Medium', 'Before Java 8, all methods in an interface were implicitly:', ['private and static', 'public and abstract', 'final and concrete', 'protected and default'], 1, 'Interface methods were public abstract; Java 8 added default/static methods.'],

  // ---------------- Python ----------------
  ['subj-py', 'Data Types', 'Easy', 'What is the type of the literal [] in Python?', ['tuple', 'list', 'dict', 'set'], 1, 'Square brackets denote a list; () tuple, {} dict/set.'],
  ['subj-py', 'Built-ins', 'Easy', 'What does len([1, 2, 3]) return?', ['2', '3', '4', 'Error'], 1, 'The list has three elements.'],
  ['subj-py', 'Functions', 'Easy', 'Which keyword defines a function in Python?', ['function', 'def', 'func', 'define'], 1, 'Functions are defined with def name(parameters):.'],
  ['subj-py', 'Data Types', 'Easy', 'Which Python type is immutable?', ['list', 'dict', 'tuple', 'set'], 2, 'Tuples cannot be modified after creation.'],
  ['subj-py', 'Pandas', 'Easy', 'Which function reads a CSV file into a DataFrame?', ['pd.open_csv()', 'pd.read_csv()', 'pd.load()', 'pd.csv()'], 1, 'pandas.read_csv is the standard CSV loader.'],
  ['subj-py', 'NumPy', 'Medium', 'Which attribute gives the dimensions of a NumPy array?', ['.size', '.shape', '.dtype', '.ndim only'], 1, '.shape returns a tuple of dimensions; .ndim gives number of axes.'],
  ['subj-py', 'Operators', 'Easy', 'What is the result of 5 // 2 in Python 3?', ['2.5', '2', '3', '2.0'], 1, '// is floor division, so 5 // 2 = 2.'],
  ['subj-py', 'Dictionaries', 'Medium', 'Which dictionary method safely returns a value or a default if the key is missing?', ['get()', 'fetch()', 'retrieve()', 'key()'], 0, 'd.get(key, default) avoids KeyError.'],
  ['subj-py', 'Sets', 'Medium', 'What is len({1, 1, 2, 3, 3})?', ['5', '3', '4', '2'], 1, 'Sets remove duplicates, leaving {1, 2, 3}.'],
  ['subj-py', 'OOP', 'Easy', 'What does self represent in a Python instance method?', ['The class itself', 'The current object instance', 'A global variable', 'The parent class'], 1, 'self refers to the instance on which the method was called.'],

  // ---------------- DBMS / SQL ----------------
  ['subj-sql', 'SELECT', 'Easy', 'Which SQL statement retrieves data from tables?', ['GET', 'SELECT', 'FETCH', 'SHOW'], 1, 'SELECT ... FROM ... is the core query statement.'],
  ['subj-sql', 'DISTINCT', 'Easy', 'Which keyword removes duplicate rows from query results?', ['UNIQUE', 'DISTINCT', 'GROUP ONLY', 'DEDUP'], 1, 'SELECT DISTINCT returns unique combinations of selected columns.'],
  ['subj-sql', 'Aggregation', 'Medium', 'Which clause filters groups after aggregation?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'HAVING filters grouped rows and can use aggregates like COUNT(*)>5.'],
  ['subj-sql', 'Joins', 'Medium', 'Which join returns all rows from the left table and matching rows from the right?', ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN'], 1, 'LEFT (OUTER) JOIN keeps every left row, filling NULLs when no match exists.'],
  ['subj-dbms', 'Keys', 'Easy', 'A primary key must be:', ['Unique and not null', 'Nullable and duplicate allowed', 'A foreign key only', 'Always text'], 0, 'Primary keys uniquely identify rows and cannot contain NULL.'],
  ['subj-dbms', 'ACID', 'Medium', 'What does the “I” in ACID stand for?', ['Integrity', 'Isolation', 'Indexing', 'Iteration'], 1, 'Isolation ensures concurrent transactions do not interfere in visible ways.'],
  ['subj-dbms', 'Normalisation', 'Medium', 'Normalisation is primarily used to reduce:', ['Query speed', 'Data redundancy and anomalies', 'Number of tables', 'Storage indexes'], 1, 'It structures data to avoid duplicate storage and update/insert/delete anomalies.'],
  ['subj-dbms', 'Indexing', 'Medium', 'Indexes primarily improve:', ['Write speed', 'Read/search performance', 'Data redundancy', 'Password hashing'], 1, 'Indexes speed lookups but add write cost and storage.'],
  ['subj-sql', 'Aggregation', 'Easy', 'Which function counts rows in SQL?', ['SUM()', 'COUNT()', 'TOTAL()', 'NUMBER()'], 1, 'COUNT(*) counts rows; COUNT(column) counts non-null values.'],
  ['subj-dbms', 'Transactions', 'Easy', 'After a successful COMMIT, transaction changes are:', ['Rolled back', 'Made permanent', 'Deleted', 'Encrypted only'], 1, 'COMMIT persists the transaction’s changes; ROLLBACK undoes them.'],

  // ---------------- Generative AI ----------------
  ['subj-genai', 'RAG', 'Medium', 'What does RAG stand for?', ['Random Answer Generator', 'Retrieval-Augmented Generation', 'Relational Access Gateway', 'Rapid AI Gradient'], 1, 'RAG retrieves relevant documents and provides them as context to the LLM.'],
  ['subj-genai', 'Embeddings', 'Medium', 'In semantic search, embeddings are:', ['Encrypted passwords', 'Vector representations of meaning', 'Database indexes only', 'Image thumbnails'], 1, 'Embeddings map text to vectors where similar meanings are close in space.'],
  ['subj-genai', 'LLM Limits', 'Easy', 'An LLM confidently producing a false statement is called:', ['A hallucination', 'A gradient', 'A token', 'Fine-tuning'], 0, 'Hallucination is plausible-sounding but incorrect output; grounding and verification reduce it.'],
  ['subj-genai', 'Vector DB', 'Medium', 'Which is commonly used as a vector store for RAG prototypes?', ['Chroma or FAISS', 'Notepad', 'Paint', 'Excel macros'], 0, 'Chroma and FAISS are popular for storing and searching embeddings.'],
  ['subj-genai', 'Prompting', 'Medium', 'Providing a few input-output examples in a prompt is called:', ['Zero-shot', 'Few-shot prompting', 'Fine-tuning', 'Tokenisation'], 1, 'Few-shot examples guide the model’s format and reasoning without changing weights.'],
]

export const QUESTION_BANK: QuizQuestion[] = RAW.map((r, i) => ({
  id: `qbank-${i + 1}`,
  subjectId: r[0],
  topicTag: r[1],
  difficulty: r[2],
  question: r[3],
  options: r[4],
  answer: r[5],
  explanation: r[6],
  marks: r[2] === 'Easy' ? 1 : r[2] === 'Medium' ? 2 : 3,
}))

export function questionsForSubject(subjectId?: string): QuizQuestion[] {
  if (!subjectId) return QUESTION_BANK
  return QUESTION_BANK.filter((q) => q.subjectId === subjectId)
}

export function questionsForTags(tags: string[]): QuizQuestion[] {
  return QUESTION_BANK.filter((q) => tags.includes(q.topicTag))
}
