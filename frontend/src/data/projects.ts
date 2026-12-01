export interface ProjectStep {
  title: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  tech: string[];
  overview: string;
  problem: string;
  architecture: ProjectStep[];
  implementation: string[];
  contribution: string;
  results: string[];
  note?: string;
  github?: string;
}

export const projects: Project[] = [
  {
    id: 'image-classification-pipeline',
    name: 'AI-Powered Image Classification Pipeline',
    tagline: 'Queue-driven GPT vision pipeline for odometer & document images',
    tech: ['Python', 'Azure AI Foundry GPT', 'REST APIs', 'SQL Server'],
    overview:
      'An end-to-end queue-driven image classification pipeline for odometer and document images, built for real production throughput rather than a demo notebook.',
    problem:
      'Inventory operations needed reliable, automated classification of thousands of queued images without manual review, while tolerating API failures, rate limits, and partial batch errors.',
    architecture: [
      { title: 'Image Queue', description: 'Up to 500 queued images batched for processing.' },
      { title: 'Batch API Call', description: 'Five-image API batching against Azure AI Foundry GPT.' },
      { title: 'Fallback', description: 'Automatic single-image fallback with failure isolation on batch errors.' },
      { title: 'SQL Server Write', description: 'Table-valued parameters and bulk DB updates for classified results.' },
      { title: 'Logging', description: 'Daily JSONL result logs with retention for operational auditing.' },
    ],
    implementation: [
      'Five-image API batching with automatic single-image fallback.',
      'Failure isolation so one bad image never fails an entire batch.',
      'SQL Server table-valued parameters and bulk DB updates for batches up to 500 queued images.',
      'Timeout retries and rate-limit handling.',
      'Operational logging and daily JSONL result logs with retention.',
    ],
    contribution:
      'Designed and built the full pipeline end-to-end: batching strategy, fault isolation, database layer, and logging.',
    results: [
      '97.9% classification accuracy in production (see Experience).',
      'Processes large queued batches (up to 500 images) reliably.',
    ],
  },
  {
    id: 'network-intrusion-detection',
    name: 'AI-Powered Network Intrusion Detection & Threat Intelligence System',
    tagline: 'CICIDS2017-based ML intrusion detection with an explainability dashboard',
    tech: ['Python', 'Scikit-learn', 'XGBoost', 'Pandas', 'FastAPI', 'React', 'SHAP'],
    overview:
      'A machine-learning intrusion detection system built on the CICIDS2017 dataset, combining supervised classification with anomaly detection and model explainability.',
    problem:
      'Detecting and explaining network intrusions across a large, imbalanced, multi-category traffic dataset in a way that is both accurate and interpretable for analysts.',
    architecture: [
      { title: 'Data Assessment', description: 'Data quality assessment and feature integrity validation across 2.83M+ flow records.' },
      { title: 'Statistical Analysis', description: 'Exploratory and statistical analysis across 78 network traffic features.' },
      { title: 'Classification', description: 'Random Forest + XGBoost classification across 15 attack categories.' },
      { title: 'Anomaly Detection', description: 'Isolation Forest anomaly detection with imbalanced class handling.' },
      { title: 'Explainability', description: 'SHAP explainability layered on top of model predictions.' },
      { title: 'Dashboard', description: 'FastAPI + React threat intelligence dashboard for exploring results.' },
    ],
    implementation: [
      'Data quality assessment and feature integrity validation.',
      'Statistical analysis across 78 network traffic features.',
      'Random Forest + XGBoost classification across 15 attack categories.',
      'Isolation Forest anomaly detection with imbalanced class handling.',
      'SHAP explainability for model interpretability.',
      'Performance evaluation and a FastAPI + React threat intelligence dashboard.',
    ],
    contribution:
      'Built the full ML pipeline — from data quality checks through classification, anomaly detection, explainability, and the dashboard.',
    results: [
      '2.83M+ network flow records processed.',
      '15 attack categories classified.',
      '78 network traffic features analyzed.',
    ],
    note: 'Dashboard is a demonstration, not connected to live network traffic.',
  },
  {
    id: 'ask-the-book',
    name: 'Ask The Book — RAG Textbook Q&A System',
    tagline: 'Retrieval-Augmented Generation built from scratch, no LangChain/LlamaIndex',
    tech: ['Python', 'FastAPI', 'FAISS', 'fastembed', 'Groq (Llama 3.3)', 'BM25'],
    overview:
      'A textbook question-answering system built entirely from first principles — custom chunking, hybrid retrieval, and rank fusion — without relying on RAG frameworks.',
    problem:
      'Answering questions grounded in a specific textbook with high faithfulness, while keeping the retrieval stack lightweight, inspectable, and framework-free.',
    architecture: [
      { title: 'Textbook', description: 'Source textbook ingested as raw text.' },
      { title: 'Chunking', description: 'Custom chunking strategy over the textbook.' },
      { title: 'Embeddings', description: 'Embedding generation via fastembed (ONNX-based).' },
      { title: 'FAISS + BM25', description: 'Parallel semantic (FAISS) and keyword (BM25) retrieval.' },
      { title: 'Reciprocal Rank Fusion', description: 'Fuses FAISS and BM25 rankings into one retrieved context.' },
      { title: 'Retrieved Context', description: 'Top fused passages assembled as grounding context.' },
      { title: 'LLM', description: 'Groq-hosted Llama 3.3 generates the final answer.' },
      { title: 'Answer', description: 'Delivered answer, evaluated for faithfulness and relevance.' },
    ],
    implementation: [
      'Custom chunking and embedding generation (no LangChain/LlamaIndex).',
      'Vector indexing with FAISS and keyword retrieval with BM25.',
      'Reciprocal Rank Fusion to merge semantic and keyword rankings.',
      'LLM answer generation via Groq (Llama 3.3).',
      'Retrieval hit-rate evaluation and LLM-as-judge faithfulness/relevance evaluation.',
      'Migrated the PyTorch embedding model to a lightweight ONNX-based fastembed model for production memory optimization.',
    ],
    contribution:
      'Designed and implemented the entire retrieval and generation stack from scratch, including evaluation methodology.',
    results: [
      'Hybrid retrieval (FAISS + BM25) fused via Reciprocal Rank Fusion.',
      'Evaluated via retrieval hit-rate and LLM-as-judge faithfulness/relevance scoring.',
      'Reduced production memory footprint by migrating to ONNX-based fastembed.',
    ],
  },
  {
    id: 'smartrank',
    name: 'SmartRank — AI Resume Intelligence System',
    tagline: 'NLP-powered resume ranking against job descriptions',
    tech: ['Python', 'Flask', 'NLP', 'TF-IDF', 'Scikit-learn', 'HTML/CSS'],
    overview:
      'A resume ranking application that evaluates candidate PDF resumes against a job description using classic NLP techniques.',
    problem:
      'Recruiters need a fast, transparent way to rank candidates against a job description without a black-box model.',
    architecture: [
      { title: 'PDF Extraction', description: 'Extract resume text from PDFs with PyPDF2.' },
      { title: 'Preprocessing', description: 'Text cleaning and preprocessing.' },
      { title: 'TF-IDF Vectorization', description: 'Vectorize resumes and job description text.' },
      { title: 'Cosine Similarity', description: 'Score candidates against the job description.' },
      { title: 'Skill Matching', description: 'Match across 60+ tracked skills for a three-way score breakdown.' },
      { title: 'Dashboard', description: 'Full-stack recruiter dashboard, deployed on Render.' },
    ],
    implementation: [
      'PDF extraction with PyPDF2.',
      'Text preprocessing and TF-IDF vectorization.',
      'Cosine similarity scoring.',
      'Matching across 60+ tracked skills with a three-way score breakdown.',
      'Full-stack recruiter dashboard, deployed on Render.',
    ],
    contribution: 'Built the complete application: backend scoring engine, skill matching, and the recruiter dashboard UI.',
    results: ['Three-way score breakdown across 60+ tracked skills.', 'Deployed, working recruiter dashboard on Render.'],
    note: 'Interactive sample UI only — no fabricated candidate data.',
    github: 'https://github.com/Payalmor2003/SmartResumeRanking',
  },
  {
    id: 'aanya',
    name: 'AANYA — LLM-Integrated AI Tutor Web App',
    tagline: 'React frontend for an LLM-powered AI tutoring platform',
    tech: ['React.js', 'Django REST Framework', 'MongoDB', 'Azure'],
    overview:
      'An AI tutoring platform with an LLM-powered backend. This entry is clearly labeled as a frontend-only contribution.',
    problem:
      'Learners needed a responsive interface to converse with an AI tutor and see personalized suggestions and feedback.',
    architecture: [
      { title: 'React Frontend', description: 'Chat and feedback UI built in React.js.' },
      { title: 'Django REST Framework', description: 'Backend API serving LLM-generated responses.' },
      { title: 'MongoDB', description: 'Persistence layer for sessions and feedback.' },
      { title: 'Azure', description: 'Hosting/infrastructure for the platform.' },
    ],
    implementation: [
      'Built the React frontend end-to-end.',
      'Created chat response interfaces.',
      'Displayed suggestions and personalized feedback.',
      'Integrated with the Django REST Framework backend.',
      'Worked with LLM-generated responses.',
    ],
    contribution:
      'Frontend-only contribution: React UI, chat interfaces, and integration with the existing Django REST Framework backend.',
    results: ['Shipped a working AI tutoring interface integrated with a live LLM-backed API.'],
  },
];
