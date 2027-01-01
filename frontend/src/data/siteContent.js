export const BRAND = {
  name: 'Oxyegen AI',
  email: 'gavhaneabhi9545@gmail.com',
  tagline: 'Applied intelligence, built to breathe in production.',
  year: new Date().getFullYear(),
};

export const HERO_DISCIPLINES = [
  { label: '01', text: 'Applied LLM Systems' },
  { label: '02', text: 'Agentic Workflows' },
  { label: '03', text: 'Evaluation & Safety' },
  { label: '04', text: 'Production Infrastructure' },
];

export const SERVICES = [
  {
    id: 'applied-llm',
    index: '01',
    title: 'Applied AI & LLM Systems',
    summary:
      'Custom retrieval, reasoning, and structured-output pipelines tuned to your proprietary data and real operating constraints.',
    deliverables: [
      'Domain-tuned RAG architectures with hybrid retrieval and reranking',
      'Low-latency inference orchestration across hosted or self-managed models',
      'Structured extraction, summarization, and document intelligence pipelines',
    ],
    outcome: 'Deterministic behavior where off-the-shelf prompts break down.',
  },
  {
    id: 'agentic-workflows',
    index: '02',
    title: 'Autonomous Workflows & Agents',
    summary:
      'Reliable multi-step systems that call tools, verify state, escalate edge cases to humans, and complete operational work end to end.',
    deliverables: [
      'Tool-using workflow engines with strict schema validation and retries',
      'Human-in-the-loop review surfaces and auditable action logs',
      'CRM, internal API, data warehouse, and ticketing integrations',
    ],
    outcome: 'Operational leverage without sacrificing oversight or control.',
  },
  {
    id: 'evaluation-safety',
    index: '03',
    title: 'Evaluation, Safety & Guardrails',
    summary:
      'Quantitative benchmarks and runtime checks that catch regressions, hallucinations, and cost drift before your users do.',
    deliverables: [
      'Golden evaluation datasets grounded in actual production failure modes',
      'Automated CI regression gates for prompts, models, and retrievers',
      'Input/output guardrails, PII redaction, and citation verification',
    ],
    outcome: 'Measured confidence before every model update or release.',
  },
  {
    id: 'production-infra',
    index: '04',
    title: 'Production Infrastructure & MLOps',
    summary:
      'Resilient APIs, observability, caching, and cost governance that carry AI prototypes cleanly into enterprise workloads.',
    deliverables: [
      'FastAPI and Python/TypeScript service layers with streaming UX',
      'Latency, token cost, and quality tracing integrated into your stack',
      'Secure deployment playbooks with role-based access and audit trails',
    ],
    outcome: 'Predictable latency, transparent unit economics, zero brittle demos.',
  },
];

export const APPROACH_STEPS = [
  {
    index: '01',
    title: 'Map the constraint',
    description:
      'We start with the operational bottleneck, error tolerance, and existing data surface—never with a model looking for a problem.',
  },
  {
    index: '02',
    title: 'Architect for clarity',
    description:
      'Thin, modular interfaces separate prompts, retrieval, tools, and business logic so every component can be inspected and swapped.',
  },
  {
    index: '03',
    title: 'Measure before scaling',
    description:
      'Every milestone ships alongside task-specific evaluations covering accuracy, latency, edge cases, and unit cost.',
  },
  {
    index: '04',
    title: 'Ship with ownership',
    description:
      'We integrate directly with your team, instrument live traffic, and hand over readable systems you can extend confidently.',
  },
];

export const PRINCIPLES = [
  {
    metric: '01',
    label: 'Boringly reliable',
    detail: 'Prefer predictable state machines and verifiable checks over opaque autonomy.',
  },
  {
    metric: '02',
    label: 'Data first',
    detail: 'Better context and cleaner evaluation sets outperform endless prompt tweaking.',
  },
  {
    metric: '03',
    label: 'Calm handoff',
    detail: 'Full documentation, reproducible tests, and no black-box vendor lock-in.',
  },
];

export const CAREER_ROLES = [
  'Open Application',
  'ML / AI Engineer',
  'Full-Stack Engineer',
  'Applied Researcher',
  'Product Designer',
];
