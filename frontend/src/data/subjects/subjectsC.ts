import type { RawSubject } from './build'

// ============================================================================
// DATA SCIENCE · AI · ANALYTICS · INDUSTRY 4.0 SUBJECTS
// ============================================================================

export const subjectsC: RawSubject[] = [
  // --------------------------------------------------- STATISTICS & PROB ----
  {
    code: 'STATS',
    name: 'Statistics & Probability',
    category: 'foundation',
    icon: 'bar-chart-3',
    color: 'emerald',
    priority: 1,
    credits: 3,
    description:
      'The mathematical foundation of Data Science: descriptive statistics, probability, distributions, inference, hypothesis testing and regression.',
    why: 'Statistics separates people who can run models from people who understand results. It is heavily tested in Data Analyst and Data Science interviews.',
    outcomes: [
      'Summarise datasets numerically and visually',
      'Reason with probability and common distributions',
      'Design and interpret hypothesis tests',
      'Understand regression, confidence intervals and p-values correctly',
    ],
    resources: [
      { title: 'OpenIntro Statistics (free PDF)', type: 'book', url: 'https://www.openintro.org/book/os/' },
      { title: 'StatQuest (YouTube)', type: 'video', url: 'https://www.youtube.com/@statquest' },
    ],
    units: [
      {
        u: 'Unit 1 · Descriptive Statistics',
        topics: [
          ['Types of Data', 'Data is categorical or numerical, with subtypes that determine valid analysis.', ['Nominal/ordinal', 'Discrete/continuous', 'Structured vs unstructured']],
          ['Central Tendency', 'Mean, median and mode describe a typical value.', ['Mean and its sensitivity to outliers', 'Median for skewed data', 'Mode for categories']],
          ['Dispersion', 'Spread measures how values vary.', ['Range and IQR', 'Variance and standard deviation', 'Coefficient of variation']],
          ['Visual Summaries', 'Plots reveal distribution shape.', ['Histogram and density', 'Box plot and outliers', 'QQ plot intuition']],
        ],
      },
      {
        u: 'Unit 2 · Probability & Distributions',
        topics: [
          ['Probability Rules', 'Probability quantifies uncertainty.', ['Addition and multiplication rules', 'Conditional probability', 'Bayes theorem']],
          ['Discrete Distributions', 'Models for counts and events.', ['Binomial', 'Poisson', 'Geometric']],
          ['Continuous Distributions', 'Models for measurements.', ['Normal distribution and empirical rule', 'Uniform and exponential', 't-distribution']],
          ['Expectation & Variance', 'Summaries of random variables.', ['E[X] and Var(X)', 'Linearity of expectation', 'Covariance and correlation']],
        ],
      },
      {
        u: 'Unit 3 · Inferential Statistics',
        topics: [
          ['Sampling & CLT', 'Samples let us infer populations.', ['Random and stratified sampling', 'Central limit theorem', 'Standard error']],
          ['Confidence Intervals', 'Intervals quantify estimation uncertainty.', ['CI for mean and proportion', 'Interpretation of 95%', 'Margin of error']],
          ['Hypothesis Testing', 'A framework for decisions under uncertainty.', ['Null/alternative, one/two-tailed', 'p-value and significance', 'Type I and II errors']],
          ['Common Tests', 'Choose tests by data type and question.', ['z-test and t-test', 'Chi-square test', 'ANOVA basics']],
        ],
      },
      {
        u: 'Unit 4 · Relationships & Regression',
        topics: [
          ['Correlation', 'Correlation measures linear association.', ['Pearson r', 'Spearman rank', 'Correlation ≠ causation']],
          ['Linear Regression', 'Regression models a numeric outcome.', ['Slope, intercept, residuals', 'R² interpretation', 'Assumptions']],
          ['Multiple Regression', 'Several predictors model an outcome.', ['Coefficients and dummy variables', 'Multicollinearity', 'Adjusted R²']],
          ['A/B Testing', 'Controlled experiments drive product decisions.', ['Hypothesis and metrics', 'Sample size and power', 'Common pitfalls']],
        ],
      },
      {
        u: 'Unit 5 · Applied Statistics in Python',
        topics: [
          ['Stats with Pandas', 'Compute statistics on real data.', ['describe, value_counts, corr', 'Group-wise statistics', 'Pivot tables']],
          ['SciPy Stats', 'Run tests programmatically.', ['ttest_ind, chi2_contingency', 'norm and binom distributions', 'Confidence intervals']],
          ['Effect Size & Power', 'Statistical significance is not practical importance.', ['Cohen’s d', 'Power analysis', 'Confidence intervals over p-values']],
          ['Statistics for ML', 'Stats concepts used in ML.', ['Normalisation', 'Probabilistic models', 'Bias/variance']],
        ],
      },
    ],
  },

  // ------------------------------------------------------------- MATH DS ----
  {
    code: 'MATHDS',
    name: 'Mathematics for Data Science',
    category: 'foundation',
    icon: 'calculator',
    color: 'blue',
    priority: 2,
    credits: 3,
    description:
      'Linear algebra, calculus and optimisation needed to understand how ML algorithms actually work — taught with Python examples.',
    why: 'You do not need a maths PhD, but vectors, matrices, derivatives and gradients unlock ML papers, interviews and debugging.',
    outcomes: [
      'Perform vector and matrix operations',
      'Understand eigenvalues, projections and decompositions',
      'Compute derivatives and gradients',
      'Explain gradient descent and optimisation intuitively',
    ],
    resources: [
      { title: '3Blue1Brown — Linear Algebra / Calculus', type: 'video', url: 'https://www.3blue1brown.com/' },
      { title: 'Mathematics for ML (Deisenroth et al., free)', type: 'book', url: 'https://mml-book.github.io/' },
    ],
    units: [
      {
        u: 'Unit 1 · Linear Algebra',
        topics: [
          ['Vectors', 'Vectors represent points and directions in space.', ['Addition and scalar multiplication', 'Dot product', 'Norm and distance']],
          ['Matrices', 'Matrices represent transformations and datasets.', ['Matrix multiplication', 'Transpose and identity', 'Inverse and determinant']],
          ['Linear Systems', 'Many ML problems reduce to Ax = b.', ['Gaussian elimination intuition', 'Rank', 'No/unique/infinite solutions']],
          ['Eigenvalues & SVD', 'Decompositions reveal structure.', ['Eigenvectors/eigenvalues', 'SVD and PCA link', 'Applications']],
        ],
      },
      {
        u: 'Unit 2 · Calculus',
        topics: [
          ['Derivatives', 'Derivatives measure rate of change.', ['Slope intuition', 'Rules: power, product, chain', 'Partial derivatives']],
          ['Gradients', 'The gradient points toward steepest increase.', ['Gradient vector', 'Gradient of common losses', 'Direction of descent']],
          ['Integrals Basics', 'Integrals accumulate quantities.', ['Area under curve', 'Expected value link', 'Fundamental theorem']],
          ['Multivariable Calculus', 'Functions in ML have many parameters.', ['Jacobian intuition', 'Chain rule for backprop', 'Taylor approximation']],
        ],
      },
      {
        u: 'Unit 3 · Optimisation',
        topics: [
          ['Optimisation Basics', 'ML training minimises a loss function.', ['Objective, parameters, constraints', 'Local vs global minima', 'Convexity intuition']],
          ['Gradient Descent Variants', 'Different ways to use gradients.', ['Batch/SGD/mini-batch', 'Learning rate schedules', 'Momentum intuition']],
          ['Regularisation Maths', 'Penalties constrain weights.', ['L1 and L2 norms', 'Why L1 creates sparsity', 'Constrained optimisation view']],
          ['Probability & Information Theory', 'Maths behind losses like cross-entropy.', ['Entropy', 'KL divergence', 'Maximum likelihood']],
        ],
      },
      {
        u: 'Unit 4 · Python Maths Lab',
        topics: [
          ['NumPy Linear Algebra', 'Compute matrix operations in code.', ['dot, matmul, inv', 'eig, svd', 'Solving linear systems']],
          ['Symbolic Maths with SymPy', 'Verify derivatives analytically.', ['symbols and diff', 'solve and simplify', 'Plotting']],
          ['Visualising Gradient Descent', 'See optimisation move on contours.', ['Contour plots', 'Learning rate experiments', 'Path visualisation']],
          ['Maths for Neural Networks', 'Connect maths to deep learning.', ['Affine transformations', 'Activation derivatives', 'Backprop chain rule']],
        ],
      },
      {
        u: 'Unit 5 · Discrete Maths for Algorithms',
        topics: [
          ['Set & Logic Review', 'Foundations for queries and algorithms.', ['Set operations', 'Boolean logic', 'Proof basics']],
          ['Combinatorics', 'Count possibilities.', ['Permutations/combinations', 'Binomial coefficients', 'Pigeonhole']],
          ['Graph Maths', 'Networks and relationships.', ['Adjacency matrices', 'Paths and connectivity', 'PageRank intuition']],
          ['Complexity Maths', 'Reason about algorithm cost.', ['Big-O limits', 'Logarithms in complexity', 'Amortisation']],
        ],
      },
    ],
  },

  // ------------------------------------------------------------------- AI ----
  {
    code: 'AI',
    name: 'Artificial Intelligence',
    category: 'foundation',
    icon: 'bot',
    color: 'violet',
    priority: 2,
    credits: 3,
    description:
      'Classical and modern AI: intelligent agents, search, knowledge representation, reasoning, planning, uncertainty and an overview of ML/DL.',
    why: 'AI literacy helps you understand the broader field beyond ML and gives context for Generative AI and agent frameworks.',
    outcomes: [
      'Describe what AI agents are and how they decide',
      'Apply search algorithms to simple problems',
      'Understand knowledge representation and uncertainty',
      'Connect classical AI to modern LLM systems',
    ],
    resources: [
      { title: 'Russell & Norvig — AI: A Modern Approach', type: 'book', url: 'https://aima.cs.berkeley.edu/' },
      { title: 'CS50 AI (free)', type: 'course', url: 'https://cs50.harvard.edu/ai/' },
    ],
    units: [
      {
        u: 'Unit 1 · AI Foundations',
        topics: [
          ['What is AI?', 'AI builds systems that perform tasks normally requiring human intelligence.', ['Acting/thinking humanly vs rationally', 'Narrow vs general AI', 'AI history and AI winters']],
          ['Intelligent Agents', 'An agent perceives and acts in an environment.', ['PEAS description', 'Agent architectures', 'Rationality']],
          ['Problem Solving', 'Many AI tasks are search problems.', ['States, actions, goal test, path cost', 'Tree vs graph search', 'Uninformed search']],
          ['Informed Search', 'Heuristics guide search efficiently.', ['Greedy best-first', 'A* algorithm', 'Admissible heuristics']],
        ],
      },
      {
        u: 'Unit 2 · Knowledge & Reasoning',
        topics: [
          ['Knowledge Representation', 'Represent facts so systems can reason.', ['Propositional logic', 'First-order logic', 'Ontologies and graphs']],
          ['Inference', 'Derive new facts from known facts.', ['Forward/backward chaining', 'Resolution', 'Rule-based expert systems']],
          ['Planning', 'Agents construct sequences of actions.', ['State-space planning', 'STRIPS intuition', 'Hierarchical planning']],
          ['Constraint Satisfaction', 'Solve problems with variables and constraints.', ['CSP formulation', 'Backtracking search', 'Arc consistency']],
        ],
      },
      {
        u: 'Unit 3 · Uncertainty & Learning',
        topics: [
          ['Reasoning under Uncertainty', 'Probability handles incomplete information.', ['Bayesian networks', 'Conditional independence', 'Inference intuition']],
          ['Decision Making', 'Agents choose actions under risk.', ['Utility theory', 'Markov decision processes', 'Reinforcement learning intro']],
          ['Machine Learning Link', 'ML is a subfield of AI.', ['Supervised/unsupervised/reinforcement', 'When to use ML vs rules', 'AI pipeline']],
          ['Computer Vision & NLP Overview', 'Perception capabilities of AI.', ['Image classification/object detection', 'Text understanding', 'Modern foundation models']],
        ],
      },
      {
        u: 'Unit 4 · Modern AI Systems',
        topics: [
          ['From ML to Deep Learning', 'Neural networks scale learning.', ['Perceptron to deep nets', 'Representation learning', 'GPU role']],
          ['Generative AI & LLMs', 'Models now generate text, images and code.', ['Transformers intuition', 'Tokens and context', 'Capabilities/limits']],
          ['AI Agents & Tools', 'LLMs can plan and use tools.', ['ReAct pattern', 'Function calling', 'Multi-agent systems']],
          ['AI Ethics & Safety', 'Powerful systems need responsible design.', ['Bias, hallucination, privacy', 'Alignment', 'Regulations']],
        ],
      },
      {
        u: 'Unit 5 · AI Projects & Practice',
        topics: [
          ['Build a Rule-Based Expert', 'Encode domain knowledge.', ['Knowledge base', 'Inference rules', 'Simple UI']],
          ['Search Visualiser', 'Visualise BFS/DFS/A*.', ['Grid environment', 'Frontier rendering', 'Cost comparison']],
          ['LLM-Powered Assistant', 'Build an assistant with an API.', ['Prompt design', 'Conversation memory', 'Tool use']],
          ['AI Career Map', 'Roles in the AI industry.', ['ML engineer, data scientist, AI engineer', 'Skills and portfolio', 'Staying current']],
        ],
      },
    ],
  },

  // --------------------------------------------------------------- GENAI ----
  {
    code: 'GENAI',
    name: 'Generative AI, LLMs & Agents',
    category: 'foundation',
    icon: 'sparkles',
    color: 'fuchsia',
    priority: 1,
    credits: 2,
    description:
      'Practical Generative AI: how LLMs work, prompt engineering, embeddings, RAG, fine-tuning awareness, AI agents and responsible deployment.',
    why: 'Generative AI is the most in-demand skill multiplier. Building RAG and agent projects makes your portfolio stand out.',
    outcomes: [
      'Explain transformers and LLM behaviour at a practical level',
      'Write reliable prompts and structured outputs',
      'Build a RAG application over your own documents',
      'Build tool-using AI agents with guardrails',
    ],
    resources: [
      { title: 'DeepLearning.AI Short Courses', type: 'course', url: 'https://www.deeplearning.ai/short-courses/' },
      { title: 'OpenAI Prompt Engineering Guide', type: 'docs', url: 'https://platform.openai.com/docs/guides/prompt-engineering' },
      { title: 'LangChain Documentation', type: 'docs', url: 'https://python.langchain.com/' },
    ],
    units: [
      {
        u: 'Unit 1 · Generative AI Foundations',
        topics: [
          ['What is Generative AI?', 'Generative models create new content rather than only classify.', ['Discriminative vs generative', 'Text/image/code/audio models', 'Use cases and limits']],
          ['How LLMs Work (Practical)', 'LLMs predict the next token at massive scale.', ['Tokens and tokenisation', 'Training: pretrain + instruction tune + RLHF', 'Parameters and context window']],
          ['Transformers Intuition', 'Attention lets models weigh relevant context.', ['Self-attention idea', 'Embeddings', 'Why scale helps']],
          ['Model Landscape', 'Choose models by capability, cost and privacy.', ['Closed vs open models', 'Gemini/GPT/Claude/Llama', 'Local models with Ollama']],
        ],
      },
      {
        u: 'Unit 2 · Prompt Engineering',
        topics: [
          ['Prompt Principles', 'Clear instructions and context improve outputs.', ['Role, task, context, format', 'Be specific and iterative', 'Delimiters']],
          ['Advanced Patterns', 'Structure prompts for reliability.', ['Few-shot examples', 'Chain-of-thought', 'Self-consistency']],
          ['Structured Outputs', 'Get machine-usable responses.', ['JSON mode / schemas', 'Function calling', 'Validation and retries']],
          ['Evaluation of Prompts', 'Measure prompt quality systematically.', ['Test sets', 'LLM-as-judge', 'Regression testing prompts']],
        ],
      },
      {
        u: 'Unit 3 · Embeddings & RAG',
        topics: [
          ['Embeddings', 'Embeddings turn text into semantic vectors.', ['Cosine similarity', 'Vector databases', 'Chunking strategies']],
          ['Retrieval-Augmented Generation', 'RAG grounds answers in your documents.', ['Indexing pipeline', 'Retrieval and prompt assembly', 'Citations']],
          ['Vector Stores', 'Store and search embeddings.', ['FAISS/Chroma', 'Metadata filtering', 'Hybrid search']],
          ['RAG Evaluation', 'Check retrieval and answer quality.', ['Context precision/recall', 'Faithfulness', 'Common failure modes']],
        ],
      },
      {
        u: 'Unit 4 · AI Agents & Frameworks',
        topics: [
          ['Agent Patterns', 'Agents loop: think, act, observe.', ['ReAct', 'Tool/function calling', 'Memory types']],
          ['Frameworks', 'Use frameworks without hiding fundamentals.', ['LangChain/LlamaIndex', 'OpenAI/Gemini SDKs', 'Streamlit UI']],
          ['Multi-Agent Systems', 'Specialised agents collaborate.', ['Orchestrator-worker', 'Shared state', 'When multi-agent is overkill']],
          ['Guardrails & Safety', 'Keep agents useful and safe.', ['Input/output validation', 'Prompt injection defence', 'Human approval for risky actions']],
        ],
      },
      {
        u: 'Unit 5 · Building & Deploying GenAI Products',
        topics: [
          ['GenAI Project Ideas', 'Portfolio projects that demonstrate skill.', ['RAG document Q&A', 'Study assistant', 'AI data analyst']],
          ['Cost, Latency & Caching', 'Production concerns.', ['Token accounting', 'Streaming responses', 'Caching and model routing']],
          ['Deployment', 'Ship AI apps.', ['FastAPI backend', 'Streamlit/React frontend', 'Environment secrets']],
          ['Responsible AI', 'Use GenAI ethically.', ['Hallucinations and verification', 'Copyright and privacy', 'Disclosure and transparency']],
        ],
      },
    ],
  },

  // ------------------------------------------------------------------- DL ----
  {
    code: 'DL',
    name: 'Deep Learning',
    category: 'foundation',
    icon: 'network',
    color: 'rose',
    priority: 3,
    credits: 3,
    description:
      'Neural networks from perceptrons to CNNs, RNNs and Transformers, with TensorFlow/PyTorch practice and an intuition for modern AI.',
    why: 'Deep Learning is required for advanced AI/ML roles and makes Generative AI concepts much clearer. Learn it after core ML.',
    outcomes: [
      'Explain neural network training with backpropagation',
      'Build and train networks in PyTorch or TensorFlow',
      'Understand CNNs for vision and sequence models for text',
      'Know when deep learning is and is not the right tool',
    ],
    resources: [
      { title: 'Deep Learning Specialization (Andrew Ng)', type: 'course', url: 'https://www.deeplearning.ai/courses/natural-language-processing-specialization/' },
      { title: 'PyTorch Tutorials', type: 'docs', url: 'https://pytorch.org/tutorials/' },
      { title: 'Dive into Deep Learning (free book)', type: 'book', url: 'https://d2l.ai/' },
    ],
    units: [
      {
        u: 'Unit 1 · Neural Network Foundations',
        topics: [
          ['From Perceptron to Neurons', 'Neural networks compose simple units to learn functions.', ['Perceptron', 'Activation functions: ReLU, sigmoid, tanh', 'Why non-linearity matters']],
          ['Multilayer Networks', 'Hidden layers learn representations.', ['Architecture: layers, units', 'Weights and biases', 'Forward propagation']],
          ['Loss Functions', 'Loss measures prediction error.', ['MSE for regression', 'Cross-entropy for classification', 'Choosing loss']],
          ['Backpropagation', 'Gradients flow backwards to update weights.', ['Chain rule', 'Computation graph', 'Gradient descent update']],
        ],
      },
      {
        u: 'Unit 2 · Training Deep Networks',
        topics: [
          ['Optimizers', 'Optimizers improve training speed and stability.', ['SGD with momentum', 'RMSProp and Adam', 'Learning rate tuning']],
          ['Regularisation', 'Prevent overfitting in large models.', ['L2 and dropout', 'Early stopping', 'Data augmentation']],
          ['Normalisation & Initialisation', 'Stable signals make training work.', ['Xavier/He initialisation', 'Batch normalisation', 'Gradient vanishing/exploding']],
          ['Hyperparameter Tuning', 'Systematically improve models.', ['Learning rate is key', 'Batch size effects', 'Experiment tracking']],
        ],
      },
      {
        u: 'Unit 3 · Computer Vision with CNNs',
        topics: [
          ['Convolutions', 'CNNs exploit spatial structure in images.', ['Filters and feature maps', 'Stride and padding', 'Pooling']],
          ['CNN Architectures', 'Classic designs inform modern ones.', ['LeNet → AlexNet → ResNet', 'Transfer learning', 'Fine-tuning']],
          ['Image Tasks', 'Vision goes beyond classification.', ['Object detection overview', 'Segmentation overview', 'Data augmentation']],
          ['Vision Practice', 'Build an image classifier.', ['Dataset loaders', 'Training loop', 'Evaluation and confusion matrix']],
        ],
      },
      {
        u: 'Unit 4 · Sequences, NLP & Transformers',
        topics: [
          ['Sequence Data', 'Text and time series have order.', ['Tokenisation and embeddings', 'RNN intuition', 'LSTM/GRU']],
          ['Attention & Transformers', 'Attention changed deep learning.', ['Self-attention', 'Encoder/decoder', 'BERT/GPT families']],
          ['NLP Tasks', 'Common language problems.', ['Sentiment classification', 'Named entity recognition', 'Translation/summarisation']],
          ['Transfer Learning for NLP', 'Use pretrained models.', ['Hugging Face pipelines', 'Fine-tuning basics', 'Token limits']],
        ],
      },
      {
        u: 'Unit 5 · Practice, Tools & Deployment',
        topics: [
          ['PyTorch / TensorFlow', 'Choose and learn a framework.', ['Tensors and autograd', 'Dataset/DataLoader', 'Training loop']],
          ['GPU & Cloud', 'Deep learning needs compute.', ['Colab/Kaggle GPUs', 'CUDA intuition', 'Saving checkpoints']],
          ['Model Deployment', 'Put models into products.', ['ONNX/TorchScript', 'FastAPI inference', 'Quantisation basics']],
          ['When NOT to Use Deep Learning', 'Avoid unnecessary complexity.', ['Small tabular data → classical ML', 'Interpretability needs', 'Cost/benefit']],
        ],
      },
    ],
  },

  // ------------------------------------------------------- DATA ANALYTICS ----
  {
    code: 'DA',
    name: 'Data Analytics with Python',
    category: 'foundation',
    icon: 'search-check',
    color: 'teal',
    priority: 1,
    credits: 3,
    description:
      'Practical analytics workflow: asking business questions, cleaning data, EDA, statistics, SQL, dashboards and insight reporting.',
    why: 'Data Analyst is the fastest entry role for Data Science students. This subject builds the exact portfolio employers expect.',
    outcomes: [
      'Run a complete analytics project from question to recommendation',
      'Clean and transform messy datasets with Pandas and SQL',
      'Build interactive dashboards',
      'Write clear insight reports with charts',
    ],
    resources: [
      { title: 'Google Data Analytics Certificate', type: 'course', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
      { title: 'Kaggle Datasets', type: 'practice', url: 'https://www.kaggle.com/datasets' },
    ],
    units: [
      {
        u: 'Unit 1 · Analytics Process',
        topics: [
          ['Analytics Lifecycle', 'Good analytics starts with questions, not tools.', ['Define business problem', 'Identify metrics', 'Plan analysis']],
          ['Metrics & KPIs', 'Metrics connect analysis to decisions.', ['North-star metric', 'Leading/lagging indicators', 'Vanity vs actionable metrics']],
          ['Data Requirements', 'Know what data you need.', ['Data sources', 'Granularity', 'Time ranges']],
          ['Ethics in Analytics', 'Handle data responsibly.', ['Privacy', 'Bias', 'Honest visualisation']],
        ],
      },
      {
        u: 'Unit 2 · Data Wrangling',
        topics: [
          ['Loading Data', 'Import from files and databases.', ['CSV/Excel/JSON', 'SQL via Python', 'APIs']],
          ['Cleaning', 'Fix quality issues systematically.', ['Missing data', 'Duplicates', 'Inconsistent categories and dates']],
          ['Transformation', 'Shape data for analysis.', ['Filter, sort, assign', 'Melt/pivot', 'Merge/join/concat']],
          ['Feature Creation', 'Derive useful columns.', ['Date parts', 'Binning', 'Ratios and flags']],
        ],
      },
      {
        u: 'Unit 3 · EDA & Statistics',
        topics: [
          ['Exploratory Analysis', 'Understand distributions and relationships.', ['Univariate analysis', 'Bivariate analysis', 'Multivariate overview']],
          ['Cohort & Funnel Analysis', 'Analyse user behaviour over time.', ['Retention cohorts', 'Conversion funnels', 'Churn signals']],
          ['Statistical Analysis', 'Support insights with tests.', ['Comparing groups', 'Correlation', 'Confidence intervals']],
          ['Segmentation', 'Group similar records.', ['RFM analysis', 'K-Means segmentation', 'Personas']],
        ],
      },
      {
        u: 'Unit 4 · Visualisation & Dashboards',
        topics: [
          ['Chart Selection', 'Pick the right chart for the message.', ['Comparison → bar', 'Trend → line', 'Relationship → scatter']],
          ['Design Principles', 'Make charts clear and honest.', ['Declutter', 'Colour and annotation', 'Avoid misleading axes']],
          ['Python Dashboards', 'Build interactive apps.', ['Streamlit', 'Plotly', 'Filters and KPIs']],
          ['BI Tools', 'Industry dashboards.', ['Power BI / Tableau', 'Data modelling', 'DAX/calculated fields intro']],
        ],
      },
      {
        u: 'Unit 5 · Reporting & Portfolio',
        topics: [
          ['Insight Reporting', 'Turn analysis into decisions.', ['Situation-complication-resolution', 'Actionable recommendations', 'Executive summary']],
          ['Case Study Projects', 'Portfolio-ready analytics.', ['Sales analysis', 'Customer churn analysis', 'COVID/finance dashboard']],
          ['SQL + Python Workflow', 'Combine tools effectively.', ['Extract with SQL', 'Analyse in Pandas', 'Visualise']],
          ['Presenting Data', 'Communicate like an analyst.', ['Story structure', 'Slide design', 'Stakeholder Q&A']],
        ],
      },
    ],
  },

  // --------------------------------------------------------- VISUALIZATION ---
  {
    code: 'DATAVIZ',
    name: 'Data Visualization',
    category: 'foundation',
    icon: 'pie-chart',
    color: 'amber',
    priority: 2,
    credits: 2,
    description:
      'Visual design for data: chart grammar, Matplotlib, Seaborn, Plotly, Power BI/Tableau and dashboard storytelling.',
    why: 'Visualisation is how your work gets seen and understood. Strong dashboards are portfolio centrepieces and interview talking points.',
    outcomes: [
      'Create correct, beautiful charts in Python',
      'Build interactive dashboards in Streamlit/Power BI',
      'Apply visual design and colour theory',
      'Build a data story with a clear narrative',
    ],
    resources: [
      { title: 'Data-to-Viz (chart chooser)', type: 'docs', url: 'https://www.data-to-viz.com/' },
      { title: 'Storytelling with Data', type: 'book', url: 'https://www.storytellingwithdata.com/' },
    ],
    units: [
      {
        u: 'Unit 1 · Visualisation Theory',
        topics: [
          ['Why Visualise?', 'Vision processes patterns faster than tables.', ['Pre-attentive attributes', 'Cognitive load', 'Truthfulness']],
          ['Chart Grammar', 'Charts map data to visual channels.', ['Marks and channels', 'Encoding: position, length, colour, size', 'Facets']],
          ['Choosing Charts', 'Match chart to question.', ['Comparison, distribution, relationship, composition', 'When to avoid pie charts', 'Dual-axis caution']],
          ['Colour & Accessibility', 'Design for everyone.', ['Sequential/diverging/categorical palettes', 'Colour blindness', 'Contrast']],
        ],
      },
      {
        u: 'Unit 2 · Python Visualisation',
        topics: [
          ['Matplotlib', 'The foundational Python plotting library.', ['Figure and axes', 'Labels, ticks, legends', 'Subplots']],
          ['Seaborn', 'Statistical visualisation made easy.', ['relplot/displot/catplot', 'Heatmaps', 'Themes and palettes']],
          ['Plotly Express', 'Interactive charts.', ['Hover and zoom', 'Animated charts', 'HTML export']],
          ['Customisation', 'Make charts publication-ready.', ['Annotations', 'Stylesheets', 'Saving figures']],
        ],
      },
      {
        u: 'Unit 3 · Dashboards',
        topics: [
          ['Dashboard Design', 'Dashboards support decisions at a glance.', ['KPI row', 'Filtering and drill-down', 'Layout patterns']],
          ['Streamlit Dashboards', 'Python-only interactive apps.', ['Widgets', 'Caching', 'Multipage apps']],
          ['Power BI / Tableau', 'Enterprise BI tools.', ['Data preparation', 'Measures/calculated fields', 'Publishing']],
          ['Performance & Usability', 'Dashboards must be fast and clear.', ['Limit data', 'Consistent filters', 'Mobile layout']],
        ],
      },
      {
        u: 'Unit 4 · Data Storytelling',
        topics: [
          ['Narrative Structure', 'Stories make insights memorable.', ['Context, conflict, resolution', 'Hero metric', 'Call to action']],
          ['Annotating Charts', 'Guide attention.', ['Titles that state insights', 'Annotations', 'Highlighting']],
          ['Presentations', 'Deliver with confidence.', ['Slide design', 'Live demos', 'Handling questions']],
          ['Ethical Visualisation', 'Never mislead.', ['Axis manipulation', 'Cherry-picking', 'Uncertainty display']],
        ],
      },
      {
        u: 'Unit 5 · Portfolio Lab',
        topics: [
          ['Project 1: EDA Report', 'Notebook with rich visuals.', ['Clean code', 'Insight markdown', 'Export']],
          ['Project 2: Live Dashboard', 'Interactive Streamlit app.', ['Deploy to Streamlit Cloud', 'GitHub README with GIF', 'Share link']],
          ['Project 3: BI Dashboard', 'Power BI/Tableau report.', ['Data model', 'DAX/calculations', 'Publish']],
          ['Design Review', 'Critique and improve.', ['Peer checklist', 'Before/after redesign', 'Build a template library']],
        ],
      },
    ],
  },

  // ------------------------------------------------------------- I4.0 --------
  {
    code: 'I40',
    name: 'Industry 4.0 & Industrial IoT',
    category: 'foundation',
    icon: 'factory',
    color: 'slate',
    priority: 3,
    credits: 2,
    description:
      'Technologies transforming manufacturing and industry: IIoT, cyber-physical systems, digital twins, smart factories, robotics, cloud and data analytics.',
    why: 'Useful for IoT/Industry projects and companies in manufacturing, energy and automation. Combines well with Data Science.',
    outcomes: [
      'Explain the Industry 4.0 technology stack',
      'Describe IIoT architectures and protocols',
      'Understand digital twins and predictive maintenance',
      'Design a smart-industry mini case study',
    ],
    resources: [
      { title: 'NPTEL Industry 4.0 courses', type: 'course', url: 'https://nptel.ac.in/' },
      { title: 'Industrial IoT (IIoT) overview — IBM', type: 'docs', url: 'https://www.ibm.com/topics/industrial-iot' },
    ],
    units: [
      {
        u: 'Unit 1 · Industry Revolutions',
        topics: [
          ['From Industry 1.0 to 4.0', 'Each revolution introduced a new enabling technology.', ['Steam → electricity → computing → cyber-physical', 'Smart factory vision', 'Industry 5.0 human-centric view']],
          ['Drivers of Industry 4.0', 'Business and technology forces.', ['Mass customisation', 'Cost pressure', 'Sensors and connectivity']],
          ['Key Technologies Map', 'The nine pillars.', ['IIoT, cloud, big data, simulation', 'AR, robots, additive manufacturing', 'Cybersecurity, integration']],
          ['Impact on Jobs', 'Skills transformation.', ['Automation of repetitive tasks', 'New data/robotics roles', 'Upskilling']],
        ],
      },
      {
        u: 'Unit 2 · Industrial IoT',
        topics: [
          ['IIoT Architecture', 'Industrial systems need reliability and safety.', ['Edge → fog → cloud', 'OT vs IT networks', 'Gateways']],
          ['Industrial Protocols', 'Specialised communication standards.', ['Modbus, OPC UA', 'MQTT Sparkplug B', 'PROFINET/EtherNet/IP']],
          ['Sensors & Edge Analytics', 'Data collection on the factory floor.', ['Vibration, temperature, pressure', 'Edge ML', 'Condition monitoring']],
          ['SCADA, PLC & DCS', 'Industrial control systems.', ['PLC logic', 'SCADA monitoring', 'Safety systems']],
        ],
      },
      {
        u: 'Unit 3 · Data, Cloud & Digital Twins',
        topics: [
          ['Industrial Big Data', 'High-frequency machine data.', ['Time-series storage', 'Data lakes', 'Data governance']],
          ['Predictive Maintenance', 'Data predicts failures before they happen.', ['Reactive vs preventive vs predictive', 'Remaining useful life', 'Anomaly detection']],
          ['Digital Twins', 'Virtual replicas of physical assets.', ['Real-time synchronisation', 'Simulation and what-if', 'Product lifecycle']],
          ['Cloud & Edge Computing', 'Where computation happens.', ['Latency vs scale', 'Hybrid architecture', 'Containers at edge']],
        ],
      },
      {
        u: 'Unit 4 · Smart Systems',
        topics: [
          ['Smart Manufacturing', 'Flexible, connected production.', ['MES/ERP integration', 'Digital thread', 'Quality analytics']],
          ['Robotics & Automation', 'Robots work with humans.', ['Industrial robots', 'Cobots', 'Computer vision inspection']],
          ['Additive Manufacturing & AR', 'New production and assistance methods.', ['3D printing', 'AR maintenance guidance', 'Simulation']],
          ['Supply Chain 4.0', 'Connected logistics.', ['RFID tracking', 'Demand forecasting', 'Smart warehousing']],
        ],
      },
      {
        u: 'Unit 5 · Security & Case Studies',
        topics: [
          ['OT Cybersecurity', 'Industrial attacks have physical consequences.', ['IT/OT convergence risks', 'Defence in depth', 'Incident response']],
          ['Standards & Reference Models', 'Frameworks guide implementation.', ['RAMI 4.0', 'IIRA', 'ISO standards']],
          ['Case Studies', 'Learn from real deployments.', ['Predictive maintenance', 'Smart energy metering', 'Connected logistics']],
          ['Mini Project Design', 'Apply concepts.', ['Choose an industry problem', 'Design sensor-data pipeline', 'Analytics and dashboard']],
        ],
      },
    ],
  },
]
