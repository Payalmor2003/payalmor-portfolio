export interface SocialLink {
  label: string;
  url: string;
}

export const profile = {
  name: 'Payal Mor',
  title: 'AI/ML Engineer | Generative AI | LLM Applications | AI Automation',
  email: 'payalmor20@gmail.com',
  phone: '+91 8684010222',
  location: 'Delhi NCR',
  github: 'https://github.com/Payalmor2003',
  // Leave empty until a real LinkedIn URL is provided — the UI only renders
  // the LinkedIn button when this constant is non-empty.
  linkedin: 'https://www.linkedin.com/in/payal-mor-a0a5b3285/',
  currentRole: {
    title: 'Junior AI Engineer',
    company: 'Benzeen Pvt. Ltd.',
    period: 'February 2026 – Present',
  },
  summary:
    'AI/ML Engineer with hands-on experience designing, deploying, and operating production AI systems using Azure OpenAI, Retrieval-Augmented Generation, and agentic workflows with LangChain, LangGraph, and n8n. Experienced in prompt-engineered, queue-driven pipelines processing real business data with batching, fault isolation, and resilient error handling. Strong foundation in Deep Learning, PyTorch, Transformers, NLP, Machine Learning, hybrid search, REST APIs, FastAPI, and SQL Server.',
  positioningLine: "An engineer who builds practical AI systems, not just AI demos.",
  aboutParagraphs: [
    "I'm an AI/ML Engineer passionate about building intelligent systems that solve real-world problems. My work spans Generative AI, LLM applications, Retrieval-Augmented Generation, computer vision, intelligent automation, and applied machine learning.",
    'I enjoy working across the complete lifecycle of AI systems — from designing prompts and retrieval pipelines to API integration, database optimization, deployment, and operational reliability.',
  ],
  hero: {
    heading: "Engineering Intelligence. Building What's Next.",
    intro:
      "Hi, I'm Payal Mor — an AI/ML Engineer building intelligent applications, LLM-powered systems, and production-grade AI automation.",
    roles: [
      'AI/ML Engineer',
      'Generative AI Developer',
      'LLM Application Engineer',
      'AI Automation Engineer',
    ],
  },
} as const;
