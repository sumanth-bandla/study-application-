import type { RawSubject } from './build'

// ============================================================================
// UNIVERSITY SUBJECTS — 4 regular + 5 supply.
// Topic lists are standard, university-aligned mappings. Always cross-check
// against your official syllabus PDF and use Settings > Import Syllabus.
// ============================================================================

export const subjectsA: RawSubject[] = [
  // ---------------------------------------------------------------- CN ------
  {
    code: 'CN',
    name: 'Computer Networks',
    category: 'regular',
    icon: 'network',
    color: 'cyan',
    priority: 1,
    credits: 4,
    description:
      'Study of how computers and devices communicate: layered models, addressing, routing, reliable transport, application protocols and network security.',
    why: 'Networks power the internet, cloud, APIs and distributed ML systems. Every software/data role expects strong networking fundamentals, and CN is a core placement subject.',
    outcomes: [
      'Explain OSI and TCP/IP layers and what each layer does',
      'Subnet IPv4 networks and read packet flows',
      'Compare TCP/UDP and explain congestion control',
      'Describe HTTP, DNS, DHCP and network security basics',
    ],
    resources: [
      { title: 'Kurose & Ross — Computer Networking (top-down)', type: 'book', url: 'https://gaia.cs.umass.edu/kurose_ross/' },
      { title: 'Cisco Networking Academy', type: 'course', url: 'https://www.netacad.com/' },
      { title: 'NPTEL Computer Networks', type: 'course', url: 'https://nptel.ac.in/courses/106105183' },
    ],
    units: [
      {
        u: 'Unit 1 · Introduction & Physical Layer',
        topics: [
          ['Networks, Internet & Protocols', 'A network is a group of devices sharing links; the internet is a network of networks governed by protocols.', ['Edge vs core', 'Clients, servers and peers', 'Protocol = syntax + semantics + timing', 'Network types: PAN/LAN/MAN/WAN']],
          ['OSI & TCP/IP Models', 'Layered models divide communication into seven or four manageable functions.', ['OSI: Physical, Data Link, Network, Transport, Session, Presentation, Application', 'TCP/IP: Link, Internet, Transport, Application', 'Encapsulation and PDUs at each layer']],
          ['Switching & Transmission Media', 'Data moves through circuit-switched or packet-switched networks over guided or unguided media.', ['Circuit switching reserves a path; packet switching shares it', 'Twisted pair, coaxial, fiber optics', 'Radio, microwave, satellite']],
          ['Encoding, Multiplexing & Performance', 'Signals are encoded onto media and many streams share capacity.', ['NRZ, Manchester encoding', 'FDM, TDM, WDM, CDM', 'Bandwidth, throughput, latency, RTT']],
        ],
      },
      {
        u: 'Unit 2 · Data Link Layer',
        topics: [
          ['Framing & Error Control', 'The data link layer packages bits into frames and detects or corrects errors.', ['Framing with flags and bit stuffing', 'Parity, checksum, CRC', 'Hamming code for correction']],
          ['Flow & Access Control', 'Mechanisms prevent a fast sender from overwhelming a receiver and regulate shared media.', ['Stop-and-wait ARQ', 'Go-Back-N and Selective Repeat', 'ALOHA, CSMA/CD, CSMA/CA']],
          ['Ethernet, MAC & Switches', 'Ethernet is the dominant wired LAN technology; switches forward frames using MAC tables.', ['MAC addresses and frame format', 'Learning and forwarding in switches', 'VLANs and spanning tree basics']],
          ['Wireless LAN & Connecting Devices', 'Wi-Fi uses CSMA/CA; devices such as repeaters, hubs, bridges and routers operate at different layers.', ['802.11 architecture: BSS, AP, SSID', 'Hidden node problem', 'Repeater/hub/bridge/switch/router comparison']],
        ],
      },
      {
        u: 'Unit 3 · Network Layer',
        topics: [
          ['IPv4 Addressing & Subnetting', 'IPv4 addresses identify interfaces and are divided into network and host parts.', ['Classes A/B/C and CIDR notation', 'Subnet masks and subnet calculation', 'Private ranges and NAT']],
          ['IPv6, ARP, ICMP & DHCP', 'Supporting protocols map addresses, report errors and assign configuration.', ['IPv6 format and address types', 'ARP maps IP to MAC', 'ICMP powers ping/traceroute; DHCP assigns IPs']],
          ['Routing Algorithms', 'Routers build forwarding tables using intra- and inter-domain routing algorithms.', ['Distance vector (RIP) vs link state (OSPF)', 'Count-to-infinity problem', 'BGP and autonomous systems']],
          ['Routers, Congestion in Network Layer', 'Routers forward datagrams; too many packets cause congestion and drops.', ['Router architecture: input ports, fabric, output ports', 'Queuing and tail drop', 'ICMP source quench concepts']],
        ],
      },
      {
        u: 'Unit 4 · Transport Layer',
        topics: [
          ['UDP & TCP Services', 'The transport layer provides process-to-process communication via ports.', ['UDP: connectionless, fast, unreliable', 'TCP: connection-oriented, reliable byte stream', 'Port numbers and multiplexing']],
          ['TCP Connection Management', 'TCP establishes and tears down connections with handshakes.', ['Three-way handshake', 'Four-way termination', 'Sequence and acknowledgement numbers']],
          ['Flow & Congestion Control', 'TCP matches sender rate to receiver and network capacity.', ['Sliding window and advertised window', 'Slow start, congestion avoidance, fast recovery', 'Retransmission timeout and RTT estimation']],
          ['Sockets Programming', 'Sockets expose transport services to applications.', ['TCP socket flow: socket-bind-listen-accept', 'UDP sendto/recvfrom', 'Client-server echo example']],
        ],
      },
      {
        u: 'Unit 5 · Application Layer & Security',
        topics: [
          ['HTTP/HTTPS & the Web', 'HTTP is the request-response protocol of the web; HTTPS adds TLS encryption.', ['Methods, status codes, headers', 'Cookies, sessions, caching', 'TLS handshake overview']],
          ['DNS, DHCP & Email', 'Application protocols resolve names, configure hosts and transfer mail.', ['DNS hierarchy and record types', 'SMTP sends; POP3/IMAP retrieve', 'FTP and SFTP']],
          ['CDN, Proxy & Modern Protocols', 'Content delivery networks and proxies improve performance and control.', ['CDN caching at edge locations', 'Forward vs reverse proxy', 'HTTP/2 and HTTP/3 overview']],
          ['Network Security Basics', 'Security services protect data in transit and verify identities.', ['Confidentiality, integrity, availability', 'Symmetric vs asymmetric encryption', 'Firewalls, IDS, VPN, common attacks']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- SE ------
  {
    code: 'SE',
    name: 'Software Engineering',
    category: 'regular',
    icon: 'git-branch',
    color: 'violet',
    priority: 1,
    credits: 3,
    description:
      'Engineering discipline for building reliable software on time: process models, requirements, design, testing, estimation, quality and DevOps.',
    why: 'SE subjects teach you how real teams build software — directly useful for projects, internships and technical HR/managerial interview rounds.',
    outcomes: [
      'Choose a suitable SDLC model for a project',
      'Write SRS, user stories and test cases',
      'Read and create UML diagrams',
      'Estimate effort and manage risk, quality and releases',
    ],
    resources: [
      { title: 'IEEE Software Engineering Body of Knowledge (SWEBOK)', type: 'docs', url: 'https://www.computer.org/education/bodies-of-knowledge/software-engineering' },
      { title: 'Atlassian Agile & Scrum Guide', type: 'docs', url: 'https://www.atlassian.com/agile' },
      { title: 'NPTEL Software Engineering', type: 'course', url: 'https://nptel.ac.in/courses/106101061' },
    ],
    units: [
      {
        u: 'Unit 1 · Software Process & Life Cycle Models',
        topics: [
          ['Introduction to Software Engineering', 'Software is both product and vehicle; engineering applies systematic, disciplined, quantifiable methods.', ['Software vs hardware characteristics', 'Umbrella activities', 'Myths and reality']],
          ['Waterfall, Incremental & Spiral Models', 'Process models organise development activities.', ['Waterfall: simple but rigid', 'Incremental delivers pieces early', 'Spiral emphasises risk analysis']],
          ['Agile Methods, Scrum & XP', 'Agile values individuals, working software, collaboration and responding to change.', ['Scrum roles, events and artifacts', 'Sprint planning, review, retrospective', 'Extreme Programming practices: TDD, pair programming, CI']],
          ['DevOps & Modern Delivery', 'DevOps bridges development and operations with automation.', ['CI/CD pipelines', 'Infrastructure as code', 'Monitoring and feedback loops']],
        ],
      },
      {
        u: 'Unit 2 · Requirements Engineering',
        topics: [
          ['Requirements Elicitation', 'Requirements describe what the system must do and the constraints under which it must operate.', ['Functional vs non-functional requirements', 'Stakeholder interviews, surveys, observation', 'Problems in elicitation']],
          ['SRS & Requirements Specification', 'The Software Requirements Specification is the contract between stakeholders and developers.', ['SRS structure (IEEE 830 style)', 'Verifiable requirements', 'Avoiding ambiguity']],
          ['Use Cases & User Stories', 'Use cases and user stories capture interactions from the user perspective.', ['Actors, use-case diagrams, includes/extends', 'User story format and acceptance criteria', 'Story mapping']],
          ['Requirements Validation & Management', 'Requirements must be reviewed, baselined and traced through changes.', ['Reviews and prototypes', 'Traceability matrix', 'Change control and versioning']],
        ],
      },
      {
        u: 'Unit 3 · Software Design',
        topics: [
          ['Design Concepts & Principles', 'Good design is modular, cohesive, loosely coupled and traceable to requirements.', ['Abstraction and refinement', 'Cohesion types and coupling types', 'SOLID principles overview']],
          ['Architectural Styles', 'Architecture defines the high-level structure of a system.', ['Layered, client-server, MVC', 'Microservices vs monolith', 'Repository and pipe-filter patterns']],
          ['UML Diagrams', 'UML visually models structure and behaviour.', ['Class, object and component diagrams', 'Sequence, activity and state diagrams', 'Use-case and deployment diagrams']],
          ['Design Patterns & UI Design', 'Patterns are reusable solutions; UI design focuses on usability.', ['Singleton, Factory, Observer, MVC', 'User-centred design process', 'Heuristics: consistency, feedback, error prevention']],
        ],
      },
      {
        u: 'Unit 4 · Construction, Testing & Maintenance',
        topics: [
          ['Coding Practices & Code Review', 'Readable, tested code reduces defects and maintenance cost.', ['Naming, functions, comments', 'Static analysis and linting', 'Code review checklist']],
          ['Testing Levels & Techniques', 'Testing finds defects and builds confidence.', ['Unit, integration, system, acceptance testing', 'Black-box: equivalence partitioning, boundary value', 'White-box: statement/branch/path coverage']],
          ['Test Case Design & Defect Management', 'Tests should be repeatable and traceable to requirements.', ['Test case template', 'Bug life cycle and severity/priority', 'Regression testing']],
          ['Maintenance & Refactoring', 'Most software cost is post-release maintenance.', ['Corrective, adaptive, perfective, preventive', 'Refactoring smells and techniques', 'Legacy system evolution']],
        ],
      },
      {
        u: 'Unit 5 · Project Management & Quality',
        topics: [
          ['Effort Estimation & Scheduling', 'Estimation predicts effort, time and cost using models and experience.', ['LOC and function points', 'COCOMO model', 'Gantt charts and work breakdown structure']],
          ['Risk Management', 'Risks are potential problems; teams identify, analyse and mitigate them.', ['Risk identification checklist', 'Probability × impact matrix', 'Risk monitoring']],
          ['Quality Assurance & Standards', 'Quality means conformance to requirements and fitness for use.', ['QA vs QC', 'Reviews, audits, standards (ISO 9001, CMMI)', 'Metrics: defect density, MTBF']],
          ['Configuration & Team Management', 'Version control and coordination keep team work consistent.', ['Baselines and branching strategies', 'Git flow / trunk-based development', 'Team structures and communication']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- IoT -----
  {
    code: 'IOT',
    name: 'Internet of Things',
    category: 'regular',
    icon: 'cpu',
    color: 'emerald',
    priority: 2,
    credits: 3,
    description:
      'IoT connects sensors, actuators and everyday objects to the internet, enabling sensing, automation and data-driven decisions.',
    why: 'IoT + Data Science is a high-demand combination (Industrial IoT, smart cities, agriculture). It also pairs naturally with the Industry 4.0 subject.',
    outcomes: [
      'Design a basic IoT node with sensors and actuators',
      'Choose communication protocols (MQTT, HTTP, LoRa)',
      'Explain edge/fog/cloud data flow',
      'Analyse IoT security and build a mini IoT project',
    ],
    resources: [
      { title: 'Arduino Documentation', type: 'docs', url: 'https://docs.arduino.cc/' },
      { title: 'ESP32 Documentation', type: 'docs', url: 'https://docs.espressif.com/projects/esp-idf/en/latest/' },
      { title: 'MQTT Essentials (HiveMQ)', type: 'course', url: 'https://hivemq.com/mqtt-essentials/' },
    ],
    units: [
      {
        u: 'Unit 1 · IoT Fundamentals',
        topics: [
          ['What is IoT?', 'The Internet of Things is a network of physical objects embedded with sensors, software and connectivity.', ['Things + sensors + connectivity + cloud', 'IoT vs M2M', 'Characteristics: connectivity, sensing, intelligence, scale']],
          ['IoT Architecture & Ecosystem', 'IoT systems follow layered architectures from perception to application.', ['3-layer: perception, network, application', '5-layer architecture', 'IoT ecosystem: devices, gateways, cloud, apps']],
          ['IoT Applications', 'IoT creates value across consumer, commercial and industrial domains.', ['Smart home and wearables', 'Smart city, energy and transport', 'Connected healthcare and agriculture']],
          ['IoT & Industry 4.0', 'IoT is a foundational technology of the fourth industrial revolution.', ['Cyber-physical systems', 'Digital twins', 'Industrial IoT (IIoT) vs consumer IoT']],
        ],
      },
      {
        u: 'Unit 2 · Sensors, Actuators & Hardware',
        topics: [
          ['Sensors & Transducers', 'Sensors convert physical quantities into electrical signals.', ['Temperature (DHT11/DS18B20), humidity, LDR', 'Ultrasonic, PIR, gas (MQ series)', 'Analog vs digital output, calibration']],
          ['Actuators', 'Actuators convert commands into physical action.', ['LEDs, relays, motors, servos', 'Solenoids and buzzers', 'PWM control']],
          ['Arduino Programming', 'Arduino boards use a simple C/C++ framework for hardware projects.', ['setup() and loop()', 'digitalRead/Write, analogRead, PWM', 'Serial monitor debugging']],
          ['ESP32 & Raspberry Pi', 'ESP32 adds Wi-Fi/Bluetooth to microcontrollers; Raspberry Pi runs full Linux.', ['GPIO, ADC, Wi-Fi on ESP32', 'Raspberry Pi OS and Python GPIO', 'Choosing board by power/performance']],
        ],
      },
      {
        u: 'Unit 3 · Communication & Protocols',
        topics: [
          ['Short-range Wireless', 'Devices communicate over several wireless technologies by range and power.', ['Wi-Fi high bandwidth, higher power', 'Bluetooth/BLE for phones and beacons', 'Zigbee for mesh home automation']],
          ['Low-power Wide-area & Cellular', 'LPWAN connects distant battery devices; cellular IoT uses mobile networks.', ['LoRa and LoRaWAN', 'NB-IoT and LTE-M', 'RFID/NFC basics']],
          ['Application Protocols: MQTT & CoAP', 'Lightweight protocols suit constrained devices and unreliable networks.', ['MQTT publish/subscribe, broker, topics', 'QoS levels 0/1/2 and retained messages', 'CoAP request/response over UDP']],
          ['HTTP, WebSockets & Serial', 'Common ways devices talk to web services and each other.', ['REST from a device', 'WebSockets for real-time', 'UART/I2C/SPI for on-board chips']],
        ],
      },
      {
        u: 'Unit 4 · Data, Cloud & Analytics',
        topics: [
          ['IoT Data Pipeline', 'IoT data flows from devices through gateways to storage and analytics.', ['Telemetry, time-series data', 'Edge preprocessing and filtering', 'Fog vs edge vs cloud computing']],
          ['IoT Cloud Platforms', 'Cloud platforms provide device management, storage and dashboards.', ['AWS IoT Core, Azure IoT Hub, Google Cloud IoT', 'Device twins and shadows', 'Rule engines and dashboards']],
          ['Data Storage & Analytics', 'IoT data is time-stamped, high-volume and often noisy.', ['Time-series databases', 'Stream processing basics', 'Predictive maintenance example']],
          ['Visualisation & Mobile Apps', 'Users monitor and control devices through dashboards and apps.', ['Grafana / ThingsBoard dashboards', 'Real-time charts and alerts', 'Mobile app patterns']],
        ],
      },
      {
        u: 'Unit 5 · Security, Standards & Case Studies',
        topics: [
          ['IoT Security Challenges', 'IoT devices are numerous, constrained and often poorly updated.', ['Weak passwords and insecure defaults', 'Firmware updates and secure boot', 'Data privacy']],
          ['Securing IoT Systems', 'Defence in depth protects device, network and cloud.', ['Device authentication and certificates', 'Encryption in transit and at rest', 'MQTT over TLS, network segmentation']],
          ['IoT Standards & Governance', 'Standards enable interoperability and trust.', ['IEEE, IETF, ITU-T efforts', 'OneM2M and Matter', 'Data protection regulations']],
          ['Case Studies & Project Design', 'Real deployments show architecture trade-offs.', ['Smart agriculture monitoring', 'Smart energy meter', 'Fleet tracking and predictive maintenance']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- ML ------
  {
    code: 'ML',
    name: 'Machine Learning',
    category: 'regular',
    icon: 'brain-circuit',
    color: 'fuchsia',
    priority: 1,
    credits: 4,
    description:
      'Algorithms that learn patterns from data: regression, classification, clustering, ensembles, model evaluation and deployment basics.',
    why: 'ML is the core of your Data Science career goal and a high-weight university subject. Strong ML + projects makes you placement-ready.',
    outcomes: [
      'Frame a problem as supervised/unsupervised learning',
      'Build, train and evaluate common models in scikit-learn',
      'Explain bias-variance, regularisation and metrics',
      'Complete an end-to-end ML project',
    ],
    resources: [
      { title: 'Andrew Ng — Machine Learning Specialization', type: 'course', url: 'https://www.coursera.org/specializations/machine-learning-introduction' },
      { title: 'Scikit-learn User Guide', type: 'docs', url: 'https://scikit-learn.org/stable/user_guide.html' },
      { title: 'Hands-On ML (Géron)', type: 'book', url: 'https://www.oreilly.com/library/view/hands-on-machine-learning/9781098125967/' },
    ],
    units: [
      {
        u: 'Unit 1 · Introduction to Machine Learning',
        topics: [
          {
            t: 'What is Machine Learning?',
            s: 'ML lets computers learn patterns from data instead of following only hand-written rules.',
            p: ['Traditional programming vs ML', 'Features, labels, models, loss', 'When ML is and is not appropriate'],
            d: { kind: 'flow', caption: 'The ML workflow', nodes: ['Data', 'Preprocess', 'Train model', 'Evaluate', 'Deploy'] },
          },
          ['Types of Learning', 'The learning signal defines the category of ML problem.', ['Supervised: labelled data (regression/classification)', 'Unsupervised: structure in unlabelled data', 'Reinforcement: learn by reward and penalty']],
          ['The ML Project Lifecycle', 'Successful ML projects follow a repeatable pipeline.', ['Problem framing and metrics', 'Data collection and EDA', 'Modelling, evaluation, deployment, monitoring']],
          ['Data Preprocessing', 'Clean, scaled and encoded data is essential for good models.', ['Handling missing values and outliers', 'Encoding categorical variables', 'Feature scaling: standardisation vs normalisation']],
        ],
      },
      {
        u: 'Unit 2 · Regression',
        topics: [
          ['Linear Regression', 'Linear regression models a continuous target as a weighted sum of features.', ['Hypothesis y = wx + b', 'Cost function: mean squared error', 'Closed-form normal equation']],
          ['Gradient Descent', 'Gradient descent iteratively minimises the cost function.', ['Learning rate and convergence', 'Batch vs stochastic vs mini-batch', 'Feature scaling helps convergence']],
          ['Multivariate Regression & Regularisation', 'Multiple features improve fit; regularisation prevents overfitting.', ['Multiple linear regression', 'Ridge (L2) and Lasso (L1)', 'Elastic Net']],
          ['Logistic Regression', 'Despite its name, logistic regression performs binary classification.', ['Sigmoid function and probability', 'Cross-entropy loss', 'Decision boundary and multiclass extension']],
        ],
      },
      {
        u: 'Unit 3 · Classification Algorithms',
        topics: [
          ['K-Nearest Neighbours', 'KNN classifies a point by the majority of its nearest neighbours.', ['Distance metrics', 'Choosing K and the bias-variance trade-off', 'Feature scaling is critical']],
          ['Decision Trees', 'Trees split data using feature thresholds to create interpretable rules.', ['Entropy and information gain / Gini', 'Overfitting and tree depth', 'Pruning']],
          ['Naive Bayes & SVM', 'Probabilistic and margin-based classifiers for different data shapes.', ['Bayes theorem and conditional independence', 'SVM maximum margin hyperplane', 'Kernels: linear, RBF, polynomial']],
          ['Model Evaluation Metrics', 'Metrics quantify performance and guide model selection.', ['Confusion matrix: accuracy, precision, recall, F1', 'ROC-AUC and PR curves', 'Cross-validation']],
        ],
      },
      {
        u: 'Unit 4 · Ensembles, Clustering & Dimensionality',
        topics: [
          ['Ensemble Learning: Bagging & Random Forest', 'Combining many models reduces variance and improves accuracy.', ['Bias-variance trade-off', 'Bootstrap sampling and feature randomness', 'Feature importance']],
          ['Boosting: AdaBoost & Gradient Boosting', 'Boosting builds models sequentially to correct previous errors.', ['AdaBoost weights', 'Gradient boosting and XGBoost intuition', 'Overfitting control']],
          ['K-Means & Hierarchical Clustering', 'Clustering discovers natural groups without labels.', ['K-Means algorithm and choosing K (elbow, silhouette)', 'Agglomerative hierarchical clustering', 'DBSCAN for arbitrary shapes']],
          ['Dimensionality Reduction (PCA)', 'PCA projects data onto directions of maximum variance.', ['Curse of dimensionality', 'Principal components and explained variance', 'PCA for visualisation and speed']],
        ],
      },
      {
        u: 'Unit 5 · Tuning, Deployment & Ethics',
        topics: [
          ['Hyperparameter Tuning', 'Tuning selects model settings that are not learned during training.', ['Grid search and random search', 'Cross-validated search', 'Learning curves']],
          ['Feature Engineering & Selection', 'Better features often beat better algorithms.', ['Creating features from dates/text', 'Correlation and mutual information', 'Recursive feature elimination']],
          ['Model Deployment Basics', 'A model creates value only when used by an application.', ['Saving models with joblib/pickle', 'Serving with FastAPI', 'Monitoring data drift and model decay']],
          ['ML Ethics, Bias & Explainability', 'Responsible ML considers fairness, privacy and transparency.', ['Bias in data and predictions', 'SHAP/LIME intuition', 'Privacy and responsible use']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- COA -----
  {
    code: 'COA',
    name: 'Computer Organization & Architecture',
    category: 'supply',
    icon: 'cpu',
    color: 'blue',
    priority: 2,
    credits: 3,
    description:
      'How computer hardware works: number systems, digital logic, processor design, memory hierarchy, I/O and instruction sets.',
    why: 'COA is a supply subject that also builds the CS fundamentals needed for coding interviews and systems understanding.',
    outcomes: [
      'Convert between number systems and simplify Boolean expressions',
      'Explain instruction execution and pipelining',
      'Analyse cache performance and memory mapping',
      'Compare RISC/CISC and I/O methods',
    ],
    resources: [
      { title: 'Computer Organization and Design — Patterson & Hennessy', type: 'book', url: 'https://www.elsevier.com/books/computer-organization-and-design-mips-edition/patterson/978-0-12-820109-1' },
      { title: 'NPTEL Computer Organization', type: 'course', url: 'https://nptel.ac.in/courses/106105163' },
    ],
    units: [
      {
        u: 'Unit 1 · Number Systems & Digital Logic',
        topics: [
          ['Number Systems & Conversion', 'Computers represent data using binary; conversion connects binary, octal, decimal and hexadecimal.', ['Positional notation', 'Base conversions', 'Binary arithmetic']],
          ['Boolean Algebra & Logic Gates', 'Boolean algebra describes digital circuits mathematically.', ['AND/OR/NOT/NAND/NOR/XOR', 'Laws and De Morgan’s theorem', 'SOP/POS forms']],
          ['Combinational Circuits', 'Combinational outputs depend only on current inputs.', ['Adders and subtractors', 'Multiplexers, decoders, encoders', 'Comparators']],
          ['Sequential Circuits', 'Sequential circuits include memory elements.', ['SR, JK, D, T flip-flops', 'Registers and counters', 'Clock and timing']],
        ],
      },
      {
        u: 'Unit 2 · Data Representation & Arithmetic',
        topics: [
          ['Data Types & Codes', 'Characters and numbers are encoded as bit patterns.', ['ASCII, Unicode, EBCDIC', 'BCD and Gray code', 'Error-detecting codes']],
          ['Signed Number Representation', 'Negative integers use sign-magnitude, 1’s or 2’s complement.', ['2’s complement arithmetic', 'Overflow detection', 'Sign extension']],
          ['Floating Point Representation', 'Real numbers follow IEEE 754 style encoding.', ['Sign, exponent, mantissa', 'Normalisation and bias', 'Precision and rounding']],
          ['ALU & Arithmetic Algorithms', 'The arithmetic logic unit performs integer and logic operations.', ['Ripple-carry vs carry-lookahead adders', 'Booth multiplication basics', 'Restoring/non-restoring division']],
        ],
      },
      {
        u: 'Unit 3 · Processor Organization',
        topics: [
          ['CPU Structure & Registers', 'The CPU contains the datapath and control unit.', ['General and special registers', 'PC, IR, MAR, MDR', 'Internal bus organisation']],
          ['Instruction Formats & Addressing Modes', 'Instructions specify operation and operands.', ['Zero/one/two/three-address formats', 'Immediate, direct, indirect, register, indexed', 'Instruction set design trade-offs']],
          ['Instruction Cycle & Control Unit', 'Each instruction follows fetch-decode-execute steps.', ['Fetch, decode, execute, interrupt cycles', 'Hardwired vs microprogrammed control', 'Micro-operations']],
          ['Pipelining', 'Pipelining overlaps instruction execution to improve throughput.', ['Classic 5-stage pipeline', 'Structural, data and control hazards', 'Speedup and CPI']],
        ],
      },
      {
        u: 'Unit 4 · Memory Hierarchy',
        topics: [
          ['Memory Types & Hierarchy', 'Memory balances speed, cost and capacity across a hierarchy.', ['Registers → cache → RAM → disk', 'SRAM vs DRAM', 'Access time and cost']],
          ['Cache Memory & Mapping', 'Cache exploits locality to reduce average access time.', ['Temporal and spatial locality', 'Direct, fully associative, set-associative mapping', 'Hit/miss ratio and AMAT']],
          ['Cache Replacement & Write Policies', 'Policies decide which block to evict and how writes propagate.', ['LRU, FIFO, random replacement', 'Write-through vs write-back', 'Cache coherence basics']],
          ['Virtual Memory', 'Virtual memory gives each process a large private address space.', ['Paging and page tables', 'TLB', 'Page faults and replacement']],
        ],
      },
      {
        u: 'Unit 5 · I/O Organization & Architecture',
        topics: [
          ['I/O Devices & Interfaces', 'I/O modules connect peripherals to the system bus.', ['I/O ports and controllers', 'Memory-mapped I/O vs port I/O', 'Buses: data, address, control']],
          ['Interrupts & DMA', 'Interrupts and direct memory access reduce CPU involvement.', ['Interrupt handling and priority', 'DMA cycle stealing', 'I/O channels']],
          ['RISC vs CISC', 'Two philosophies shape instruction sets.', ['CISC: many complex instructions (x86)', 'RISC: simple fixed instructions (ARM/RISC-V)', 'Pipelining friendliness']],
          ['Parallel & Multicore Systems', 'Modern performance comes from parallelism.', ['Pipelining, superscalar, multicore', 'SIMD and GPUs', 'Amdahl’s law']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- DMGT ----
  {
    code: 'DMGT',
    name: 'Discrete Mathematics & Graph Theory',
    category: 'supply',
    icon: 'shapes',
    color: 'amber',
    priority: 2,
    credits: 4,
    description:
      'Mathematics of discrete structures: logic, sets, relations, functions, combinatorics, graphs, trees and recurrence relations.',
    why: 'DMGT builds the logical reasoning used in DSA, algorithms, SQL joins, ML math and aptitude rounds. It is also a supply requirement.',
    outcomes: [
      'Solve problems on sets, relations and functions',
      'Apply logic and mathematical induction',
      'Use graph algorithms and tree properties',
      'Solve counting and recurrence problems',
    ],
    resources: [
      { title: 'Rosen — Discrete Mathematics and Its Applications', type: 'book', url: 'https://www.mheducation.com/highered/product/discrete-mathematics-applications-rosen/M9781260091991.html' },
      { title: 'NPTEL Discrete Mathematics', type: 'course', url: 'https://nptel.ac.in/courses/111106086' },
    ],
    units: [
      {
        u: 'Unit 1 · Sets, Relations & Functions',
        topics: [
          ['Set Theory', 'Sets are collections of distinct objects; set algebra models relationships.', ['Union, intersection, complement, difference', 'Power set and Cartesian product', 'Venn diagrams and identities']],
          ['Relations', 'Relations describe associations between elements of sets.', ['Matrix and digraph representation', 'Reflexive, symmetric, transitive properties', 'Equivalence relations and partitions']],
          ['Functions', 'Functions map each input to exactly one output.', ['Injective, surjective, bijective', 'Composition and inverse', 'Floor, ceiling and characteristic functions']],
          ['Partial Order & Lattices', 'Some relations order elements without comparing every pair.', ['Posets and Hasse diagrams', 'Maximal/minimal, upper/lower bounds', 'Lattices and Boolean algebra link']],
        ],
      },
      {
        u: 'Unit 2 · Logic, Proofs & Number Theory',
        topics: [
          ['Propositional Logic', 'Propositions are true/false statements combined with connectives.', ['Truth tables', 'Tautology, contradiction, equivalence', 'DNF/CNF']],
          ['Predicate Logic', 'Predicates and quantifiers express statements over domains.', ['Universal and existential quantifiers', 'Negating quantified statements', 'Rules of inference']],
          ['Proof Methods', 'Mathematical claims are established through rigorous proofs.', ['Direct proof and contrapositive', 'Contradiction and counterexamples', 'Mathematical induction']],
          ['Number Theory Basics', 'Integer properties support cryptography and hashing.', ['Divisibility, gcd, Euclidean algorithm', 'Modular arithmetic', 'Primes and basic cryptography']],
        ],
      },
      {
        u: 'Unit 3 · Graph Theory',
        topics: [
          ['Graph Fundamentals', 'Graphs model pairwise relationships between objects.', ['Vertices, edges, degree, handshaking lemma', 'Directed/undirected, weighted, multigraphs', 'Subgraphs and isomorphism']],
          ['Paths, Circuits & Connectivity', 'Paths and cycles describe movement through graphs.', ['Walk, trail, path, circuit', 'Connected components and bridges', 'Euler paths/circuits']],
          ['Hamiltonian & Planar Graphs', 'Special cycles and drawability have famous theorems.', ['Hamiltonian cycles and NP-hardness', 'Planar graphs and Euler formula n-e+f=2', 'Graph colouring and chromatic number']],
          ['Graph Representations', 'Computers store graphs as matrices or lists.', ['Adjacency matrix', 'Adjacency list', 'Trade-offs in space and lookup']],
        ],
      },
      {
        u: 'Unit 4 · Trees & Graph Algorithms',
        topics: [
          ['Tree Properties', 'Trees are connected acyclic graphs with n−1 edges.', ['Rooted trees, depth, height', 'Binary trees and traversals', 'Expression trees']],
          ['Spanning Trees & MST', 'A spanning tree connects all vertices minimally in edges.', ['DFS/BFS spanning trees', 'Kruskal’s algorithm', 'Prim’s algorithm']],
          ['Shortest Path Algorithms', 'Find minimum-cost routes in weighted graphs.', ['Dijkstra’s algorithm', 'Bellman-Ford basics', 'Floyd-Warshall intuition']],
          ['Tree Applications', 'Trees underpin search, coding and parsing.', ['Binary search trees', 'Prefix codes and Huffman coding', 'Game trees']],
        ],
      },
      {
        u: 'Unit 5 · Combinatorics, Recurrences & Algebra',
        topics: [
          ['Counting Principles', 'Combinatorics counts arrangements and selections.', ['Addition and multiplication rules', 'Permutations and combinations', 'Pigeonhole principle']],
          ['Binomial Theorem & Inclusion-Exclusion', 'Advanced counting handles overlaps and repetitions.', ['Binomial coefficients', 'Stars and bars', 'Inclusion-exclusion']],
          ['Recurrence Relations', 'Recurrences define sequences from earlier terms.', ['Forming recurrences', 'Solving linear homogeneous recurrences', 'Master theorem intuition for algorithms']],
          ['Algebraic Structures', 'Groups, rings and fields formalise operations.', ['Groups and subgroups', 'Cyclic groups and permutations', 'Applications in cryptography']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- M4 ------
  {
    code: 'M4',
    name: 'Mathematics IV · Probability, Statistics & Numerical Methods',
    category: 'supply',
    icon: 'sigma',
    color: 'sky',
    priority: 2,
    credits: 4,
    description:
      'Core mathematics for Data Science: probability, random variables, distributions, statistical inference, correlation/regression and numerical methods.',
    why: 'Probability and statistics are the language of ML and data analytics. This supply subject overlaps directly with your Data Science career skills.',
    outcomes: [
      'Compute probabilities using Bayes and distributions',
      'Perform estimation and hypothesis tests',
      'Fit correlation and regression lines',
      'Apply numerical methods for roots, interpolation and integration',
    ],
    resources: [
      { title: 'NPTEL Probability and Statistics', type: 'course', url: 'https://nptel.ac.in/courses/111102024' },
      { title: 'Statistics How To', type: 'docs', url: 'https://www.statisticshowto.com/' },
    ],
    units: [
      {
        u: 'Unit 1 · Probability',
        topics: [
          ['Probability Fundamentals', 'Probability quantifies uncertainty over random experiments.', ['Sample space and events', 'Axioms and addition rule', 'Equally likely outcomes']],
          ['Conditional Probability & Bayes', 'Conditional probability updates beliefs with evidence.', ['P(A|B) definition', 'Multiplication rule and independence', 'Bayes’ theorem and total probability']],
          ['Random Variables', 'Random variables map outcomes to numbers.', ['Discrete vs continuous', 'PMF/PDF and CDF', 'Expectation and variance']],
          ['Joint Distributions', 'Many variables are studied together.', ['Joint PMF/PDF', 'Marginal and conditional distributions', 'Covariance and independence']],
        ],
      },
      {
        u: 'Unit 2 · Probability Distributions',
        topics: [
          ['Discrete Distributions', 'Standard models describe counts and binary outcomes.', ['Bernoulli and binomial', 'Poisson process', 'Geometric and discrete uniform']],
          ['Continuous Distributions', 'Continuous models describe measurements and waiting times.', ['Uniform and exponential', 'Normal/Gaussian distribution', 'Standard normal and z-scores']],
          ['Functions of Random Variables', 'Transformations change distributions.', ['Linear transformations', 'Sums of independent variables', 'Central limit theorem']],
          ['Sampling Distributions', 'Statistics computed from samples have their own distributions.', ['Sample mean distribution', 'Standard error', 't, chi-square and F distributions']],
        ],
      },
      {
        u: 'Unit 3 · Statistics & Inference',
        topics: [
          ['Descriptive Statistics', 'Summarise data with measures of central tendency and spread.', ['Mean, median, mode', 'Variance, standard deviation, quartiles', 'Skewness and kurtosis']],
          ['Estimation', 'Inference estimates population parameters from samples.', ['Point vs interval estimates', 'Confidence intervals for mean/proportion', 'Sample size determination']],
          ['Hypothesis Testing', 'Tests decide whether evidence supports a claim.', ['Null and alternative hypotheses', 'Type I/II errors, p-values', 'z-test, t-test, chi-square test']],
          ['Correlation & Regression', 'Measure and model relationships between variables.', ['Karl Pearson correlation', 'Rank correlation', 'Linear regression y = a + bx']],
        ],
      },
      {
        u: 'Unit 4 · Numerical Methods',
        topics: [
          ['Roots of Equations', 'Numerical methods approximate roots when closed forms fail.', ['Bisection method', 'Newton-Raphson method', 'Regula falsi and convergence']],
          ['Interpolation', 'Interpolation estimates values between known points.', ['Lagrange interpolation', 'Newton divided differences', 'Finite differences']],
          ['Numerical Integration', 'Approximate definite integrals from values.', ['Trapezoidal rule', 'Simpson’s 1/3 and 3/8 rules', 'Error comparison']],
          ['Numerical ODE Solutions', 'Approximate solutions of differential equations.', ['Euler’s method', 'Runge-Kutta (RK4) basics', 'Step size and accuracy']],
        ],
      },
      {
        u: 'Unit 5 · Stochastic Processes & Applications',
        topics: [
          ['Markov Chains', 'Markov models describe systems that move between states.', ['Transition probability matrix', 'State diagrams', 'Steady-state distribution']],
          ['Stochastic Processes', 'Processes describe randomness over time.', ['Independent and stationary increments', 'Poisson process', 'Birth-death intuition']],
          ['Statistical Quality Control', 'Statistics monitor industrial processes.', ['Control charts', 'Process capability', 'Acceptance sampling']],
          ['Data Science Applications', 'These math tools power real analytics.', ['A/B testing', 'Regression in ML', 'Probability in Naive Bayes']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- ADS -----
  {
    code: 'ADS',
    name: 'Advanced Data Structures',
    category: 'supply',
    icon: 'layers',
    color: 'rose',
    priority: 2,
    credits: 3,
    description:
      'Advanced structures and algorithm design: balanced trees, hashing, heaps, graphs, tries, segment trees, dynamic programming and NP-completeness.',
    why: 'ADS deepens DSA for placements and covers topics frequently asked in advanced coding rounds and interviews.',
    outcomes: [
      'Implement balanced trees and hashing',
      'Apply graph and tree algorithms',
      'Choose structures like tries/Fenwick/segment trees',
      'Design greedy and DP solutions and reason about complexity',
    ],
    resources: [
      { title: 'CLRS — Introduction to Algorithms', type: 'book', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
      { title: 'VisuAlgo', type: 'docs', url: 'https://visualgo.net/' },
    ],
    units: [
      {
        u: 'Unit 1 · Balanced Trees',
        topics: [
          ['AVL Trees', 'AVL trees self-balance using height differences.', ['Balance factor', 'LL/RR/LR/RL rotations', 'Insertion and deletion']],
          ['Red-Black Trees', 'Red-black trees balance with colour rules and fewer rotations.', ['Properties and recolouring', 'Rotations', 'Comparison with AVL']],
          ['B-Trees & B+ Trees', 'B-trees are balanced multiway trees used in databases and file systems.', ['Order and node occupancy', 'Insertion and split', 'Why B+ trees suit disk storage']],
          ['Splay Trees', 'Splay trees move accessed nodes toward the root.', ['Zig, zig-zig, zig-zag', 'Amortised analysis intuition', 'Caching behaviour']],
        ],
      },
      {
        u: 'Unit 2 · Hashing, Heaps & Priority Queues',
        topics: [
          ['Hash Tables', 'Hashing maps keys to buckets for average O(1) access.', ['Hash functions', 'Chaining vs open addressing', 'Load factor and rehashing']],
          ['Binary Heaps', 'Heaps maintain the min/max element at the root.', ['Heap order property', 'Heapify, insert, extract-min', 'Heap sort']],
          ['Priority Queues', 'Priority queues serve elements by priority.', ['Heap-based implementation', 'Decrease-key', 'Applications: scheduling, Dijkstra']],
          ['Disjoint Set Union', 'DSU tracks partitions and supports union/find efficiently.', ['Union by rank/size', 'Path compression', 'Kruskal application']],
        ],
      },
      {
        u: 'Unit 3 · Graph Algorithms',
        topics: [
          ['Graph Traversals', 'BFS and DFS explore graphs systematically.', ['BFS shortest path unweighted', 'DFS recursion and stack', 'Connected components']],
          ['Shortest Paths', 'Algorithms find minimum distances in weighted graphs.', ['Dijkstra with priority queue', 'Bellman-Ford and negative edges', 'All-pairs Floyd-Warshall']],
          ['Minimum Spanning Trees', 'MST algorithms connect vertices cheaply.', ['Prim’s algorithm', 'Kruskal with DSU', 'Cut property']],
          ['Directed Graph Algorithms', 'DAGs and strongly connected components enable ordering.', ['Topological sort', 'Kosaraju/Tarjan SCC', 'Cycle detection']],
        ],
      },
      {
        u: 'Unit 4 · Specialised Structures',
        topics: [
          ['Tries', 'Tries store strings by prefix for fast lookup.', ['Insert/search complexity', 'Prefix matching and autocomplete', 'Compressed tries']],
          ['Segment Trees', 'Segment trees answer range queries and updates in O(log n).', ['Tree construction', 'Range sum/min query', 'Lazy propagation intuition']],
          ['Fenwick Trees', 'Binary indexed trees support prefix sums and point updates compactly.', ['LSB indexing', 'Update/query', 'Comparison with segment tree']],
          ['Skip Lists & Bloom Filters', 'Probabilistic structures trade a little accuracy for speed/simplicity.', ['Skip list levels', 'Bloom filter membership', 'False positives']],
        ],
      },
      {
        u: 'Unit 5 · Algorithm Design & Complexity',
        topics: [
          ['Complexity Analysis', 'Big-O describes growth of time and space.', ['Best/average/worst case', 'Amortised analysis', 'Recurrence solving']],
          ['Divide & Conquer and Greedy', 'Classic design strategies solve families of problems.', ['Merge sort, quick sort', 'Greedy choice property', 'Activity selection, Huffman']],
          ['Dynamic Programming', 'DP solves overlapping subproblems with memoisation/tabulation.', ['State definition and transition', 'Knapsack, LCS, LIS', 'Space optimisation']],
          ['NP-Completeness', 'Some problems have no known polynomial exact algorithm.', ['P, NP, NP-hard, NP-complete', 'Reductions', 'Approximation and heuristics']],
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- IDS -----
  {
    code: 'IDS',
    name: 'Introduction to Data Science',
    category: 'supply',
    icon: 'line-chart',
    color: 'teal',
    priority: 1,
    credits: 3,
    description:
      'End-to-end overview of Data Science: lifecycle, data wrangling, exploratory analysis, statistics, machine learning, visualisation and communication.',
    why: 'IDS is both a supply subject and the exact career foundation you want. Mastering it creates the roadmap for all later skills.',
    outcomes: [
      'Explain the Data Science lifecycle and roles',
      'Clean and explore a dataset with Python',
      'Apply basic statistics and ML models',
      'Build a dashboard and tell a data story',
    ],
    resources: [
      { title: 'IBM Data Science Professional Certificate', type: 'course', url: 'https://www.coursera.org/professional-certificates/ibm-data-science' },
      { title: 'OpenIntro Statistics', type: 'book', url: 'https://www.openintro.org/book/os/' },
    ],
    units: [
      {
        u: 'Unit 1 · Data Science Foundations',
        topics: [
          ['What is Data Science?', 'Data Science combines statistics, programming and domain knowledge to extract value from data.', ['Data science vs analytics vs ML', 'Data scientist roles', 'The data science lifecycle']],
          ['Big Data & Data Ecosystem', 'Data varies in volume, velocity and variety.', ['Structured/semi/unstructured data', 'Data lakes vs warehouses', 'Hadoop/Spark overview']],
          ['Data Collection', 'Data comes from files, databases, APIs and scraping.', ['CSV/Excel/JSON', 'REST APIs', 'Ethical web scraping']],
          ['Data Ethics & Privacy', 'Data work must be legal, fair and transparent.', ['Consent and anonymisation', 'Bias and fairness', 'GDPR/IT Act basics']],
        ],
      },
      {
        u: 'Unit 2 · Data Wrangling with Python',
        topics: [
          ['Python for Data Science Setup', 'Anaconda, Jupyter and libraries form the standard toolkit.', ['Jupyter notebooks', 'NumPy arrays', 'Environment management']],
          ['Pandas DataFrames', 'Pandas provides tabular data structures and operations.', ['Series and DataFrame', 'Indexing, filtering, grouping', 'Merging and joining']],
          ['Data Cleaning', 'Real data is messy; cleaning often takes most project time.', ['Missing values strategies', 'Duplicates and data types', 'Outlier detection']],
          ['Exploratory Data Analysis', 'EDA uses summaries and plots to understand data.', ['Univariate/bivariate analysis', 'Group-by insights', 'Correlation analysis']],
        ],
      },
      {
        u: 'Unit 3 · Statistics & Probability for DS',
        topics: [
          ['Descriptive & Inferential Statistics', 'Statistics describe data and support decisions.', ['Central tendency and dispersion', 'Distributions', 'Sampling and confidence intervals']],
          ['Hypothesis Testing in Practice', 'Tests validate claims about data.', ['t-test and chi-square', 'p-value interpretation', 'A/B testing workflow']],
          ['Correlation vs Causation', 'Relationships do not automatically imply cause.', ['Correlation coefficients', 'Confounding variables', 'Experimental design']],
          ['Feature Engineering Basics', 'Features determine model quality.', ['Encoding and scaling', 'Date/time features', 'Binning and transformations']],
        ],
      },
      {
        u: 'Unit 4 · Machine Learning for Data Science',
        topics: [
          ['ML Problem Framing', 'Translate business questions into ML tasks.', ['Regression vs classification vs clustering', 'Metrics aligned to goals', 'Train/validation/test split']],
          ['Regression & Classification in Practice', 'Train models with scikit-learn.', ['Linear/logistic regression', 'Decision trees and KNN', 'Pipelines']],
          ['Clustering & Pattern Discovery', 'Unsupervised methods find segments and anomalies.', ['K-Means customer segmentation', 'PCA visualisation', 'Anomaly detection intuition']],
          ['Model Evaluation & Tuning', 'Evaluate honestly and improve systematically.', ['Cross-validation', 'Confusion matrix and ROC', 'Grid search']],
        ],
      },
      {
        u: 'Unit 5 · Visualisation, Communication & Career',
        topics: [
          ['Data Visualisation Principles', 'Good charts reveal insights honestly.', ['Choosing chart types', 'Matplotlib and Seaborn', 'Colour, labels and storytelling']],
          ['Dashboards', 'Dashboards make insights interactive for stakeholders.', ['Power BI / Tableau / Streamlit', 'KPIs and filters', 'Dashboard layout']],
          ['Data Storytelling', 'Analysts must communicate insights and recommendations.', ['Narrative structure', 'Slides and reports', 'Explaining technical results simply']],
          ['Data Science Career Path', 'Plan skills, projects and applications.', ['Portfolio and GitHub', 'Kaggle and competitions', 'Internships and interviews']],
        ],
      },
    ],
  },
]
