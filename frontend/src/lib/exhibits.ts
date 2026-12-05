export type Exhibit = {
  slug: string;
  number: string;
  title: string;
  category: string;
  subtitle: string;
  overview: string;
  problem: string;
  motivation: string;
  useCases: string[];
  architecture: string[];
  decisions: string[];
  contributions: string[];
  implementation: string[];
  challenges: string[];
  testing: string[];
  metrics: string[];
  limitations: string[];
  future: string[];
  images: string[];
  repository?: string;
  demo?: string;
  evidence: string;
};

export const exhibits: Exhibit[] = [
  {
    slug: "synapse", number: "01", title: "SYNAPSE", category: "Enterprise AI / permission-aware RAG",
    subtitle: "An evidence-first architecture for trusted, access-controlled enterprise knowledge.",
    overview: "An enterprise knowledge and grounded question-answering project. The public source currently documents its architecture, contracts, security boundaries and early test foundation. Additional retrieval, ingestion and UI phases are described as planned in its README.",
    problem: "Ordinary RAG can retrieve information users must not see, lose the provenance of citations and confidently answer questions with inadequate evidence.",
    motivation: "Explore what changes when the retrieval system must earn trust, not merely produce plausible text.",
    useCases: ["Authorized search over internal policy and engineering documents", "Answers with tenant and document-level provenance", "Auditable knowledge retrieval for sensitive teams"],
    architecture: ["Authenticated query + security context", "Compile tenant/role/ACL search filters", "Planned: parallel semantic and lexical retrieval", "Planned: fusion, reranking and abstention", "Planned: cited generation and append-only audit"],
    decisions: ["Authorization before retrieval, rather than filtering generated answers", "Domain contracts isolated from storage and model vendors", "Explicit abstention when authorized evidence is insufficient"],
    contributions: ["Project architecture and security strategy described in the public repository", "Domain, security and protocol contracts in the current codebase", "Architectural decision records for planned retrieval and generation"],
    implementation: ["The repository documents typed configuration, domain entities, permission context and RAG interfaces", "Architecture documents describe chunk provenance, pgvector/full-text retrieval, rank fusion and citation validation as the target design"],
    challenges: ["Balancing retrieval quality with strict authorization", "Keeping evidence provenance intact across processing stages", "Avoiding an architecture that assumes a single database or LLM provider"],
    testing: ["The public README reports 27 passing unit and security tests for the initial foundation; this is a repository-reported result, not an independently rerun benchmark"],
    metrics: [],
    limitations: ["The public README explicitly marks concrete ingestion, hybrid retrieval, generation and UI phases as planned", "Earlier portfolio or résumé figures may refer to a different build; they are not treated here as independently verified results"],
    future: ["Complete and test the ingestion pipeline", "Benchmark authorized hybrid retrieval and citation grounding", "Publish reproducible latency and quality measurements"],
    images: [], repository: "https://github.com/Tejesh135/synapse-enterprise-rag",
    demo: "https://synapse-enterprise-rag.onrender.com/#conversations",
    evidence: "Architecture and status based on the public SYNAPSE repository README. A demo URL is retained from the existing portfolio; its availability and alignment with this source version have not been independently validated."
  },
  {
    slug: "agents", number: "02", title: "28-Agent Engineering Organisation", category: "Agentic engineering / orchestration",
    subtitle: "An exploration of engineering roles, delegation and governed multi-agent workflows.",
    overview: "A project exploring an organisation of specialized AI engineering agents. The portfolio describes a 28-role vision; the linked public repository is currently minimally documented, so that vision must not be confused with a proven production runtime.",
    problem: "Long engineering tasks need explicit responsibility, validation, permissions and human review rather than one unconstrained agent.",
    motivation: "Study how autonomous systems can be organized around engineering accountability.",
    useCases: ["Engineering task handoffs between specialist roles", "Review and verification workflows", "Permissioned automation with human approval"],
    architecture: ["Central orchestrator (proposed)", "Task contract and routing (proposed)", "Specialist agent roles (project design)", "Independent validation and human approval (project design)"],
    decisions: ["Prefer one accountable role per task", "Separate execution from verification", "Require human review for irreversible operations"],
    contributions: ["The portfolio attributes the 28-agent engineering concept to this work", "The role roster and execution design need a public implementation reference before specific production claims"],
    implementation: ["The linked GitHub repository exists, but has very limited public project documentation at the time of review", "Treat the proposed architecture as design intent rather than verified deployed capability"],
    challenges: ["Preventing role and tool permission leakage", "Avoiding loops and redundant token consumption", "Evaluating whether agents actually improve outcomes"],
    testing: ["No reproducible evaluation suite could be verified from the public repository during this review"],
    metrics: [],
    limitations: ["The role count is a scope statement, not a tested throughput or quality metric", "Public examples, traces and agent evaluations remain to be documented"],
    future: ["Publish the agent registry and task contracts", "Add execution traces, tests and independent evaluator reports", "Demo an end-to-end approved engineering workflow"],
    images: [], repository: "https://github.com/Tejesh135/AI---Engg---Agents",
    evidence: "Project scope taken from the existing portfolio and linked repository. Implementation and evaluation are deliberately marked as unverified."
  },
  {
    slug: "neuralretail", number: "03", title: "NeuralRetail", category: "Applied ML / retail analytics",
    subtitle: "Forecasting, segmentation and retail decision support from transactional data.",
    overview: "A retail analytics project documented in the existing portfolio's project records and original screenshots. A separate public source repository was not identified in the GitHub account review.",
    problem: "Demand signals can be noisy, data incomplete and transactional classes imbalanced.",
    motivation: "Apply data preparation and learning methods to useful commercial forecasting questions.",
    useCases: ["Inventory planning experiments", "Customer segmentation exploration", "Demand forecast prototypes"],
    architecture: ["Retail transaction data", "Imputation and data preparation", "Class balancing where applicable", "TensorFlow/Keras modeling", "Proposed or documented API integration"],
    decisions: ["Prepare and validate data before training", "Keep class-imbalance treatment tied to the appropriate modeling task", "Separate serving concerns from model experiments"],
    contributions: ["Existing project record describes preprocessing, modeling and prediction serving", "Original interface screenshots are included in this portfolio repository"],
    implementation: ["Portfolio record names Python, Pandas, scikit-learn, TensorFlow, Keras and FastAPI", "Portfolio record describes SMOTE and imputation; forecast-specific validation remains undocumented"],
    challenges: ["Incomplete transaction records", "Class imbalance in relevant tasks", "Generalization across time periods"],
    testing: ["No independently reproducible forecast benchmark or holdout metrics were available from the reviewed source material"],
    metrics: [],
    limitations: ["No separate public code repository was located", "Model evaluation, deployment status and business impact should not be inferred from screenshots"],
    future: ["Publish training and evaluation code", "Compare temporal baselines and segment error", "Document inference API behavior and data leakage checks"],
    images: ["/projects/neural-retail/Screenshot (524).png", "/projects/neural-retail/Screenshot (525).png", "/projects/neural-retail/Screenshot (526).png"],
    repository: "https://github.com/Tejesh135/Portfolio1/tree/v2-interactive-portfolio-2026-12-03/frontend/public/projects/neural-retail",
    evidence: "Existing Portfolio1 project content and screenshots; implementation details require an independently browsable project source for stronger claims."
  },
  {
    slug: "task", number: "04", title: "Team Task Manager", category: "Full-stack application / access control",
    subtitle: "Project collaboration with protected workflows, roles and activity visibility.",
    overview: "A full-stack team task manager with a React/Vite interface and Node/Express/MongoDB API. The public README documents protected routes, admin/member permissions, task CRUD, comments, analytics and pagination.",
    problem: "Teams need a central place to track tasks without losing control over access or accountability.",
    motivation: "Go beyond isolated frontend screens and build a coherent product with data, roles and API contracts.",
    useCases: ["Team task assignment and status tracking", "Project oversight and activity logs", "Admin/member collaboration"],
    architecture: ["React/Vite client", "JWT authentication and protected routes", "Node/Express REST API", "MongoDB with Mongoose", "Analytics and activity feed"],
    decisions: ["Use JWT and bcrypt for authentication", "Constrain admin and member actions by role", "Paginate/filter list endpoints and validate inputs"],
    contributions: ["The repository contains frontend and backend application structure", "README documents authentication, collaboration and analytics workflows"],
    implementation: ["Project and task CRUD, comments and task filtering", "Activity logging and dashboard views", "Form validation using React Hook Form and Zod"],
    challenges: ["Maintaining consistent permissions across server and client", "Handling search/pagination without losing task context", "Designing meaningful loading and error states"],
    testing: ["Documentation describes validation and error handling; a verified test coverage figure was not found in the reviewed README"],
    metrics: [],
    limitations: ["README calls the application production-ready, but uptime and latency have not been independently benchmarked", "Screenshots and a verified live demo were not available in the reviewed README"],
    future: ["Publish CI and automated role-boundary tests", "Add production monitoring", "Document and measure application performance"],
    images: ["/projects/full-stack-ai/Screenshot (538).png", "/projects/full-stack-ai/Screenshot (539).png"],
    repository: "https://github.com/Tejesh135/Full-Stack",
    evidence: "Features, stack and structure grounded in the public Team Task Manager README. Portfolio screenshots are illustrative assets from the existing site."
  },
  {
    slug: "bert", number: "05", title: "BERT Sentiment Analysis", category: "NLP / transformer fine-tuning",
    subtitle: "Fine-tuning a transformer to interpret positive and negative review sentiment.",
    overview: "A natural language processing project described as preprocessing Amazon review data in fastText format and fine-tuning BERT with PyTorch and Hugging Face Transformers.",
    problem: "Keyword-only sentiment rules miss linguistic context and wording variation.",
    motivation: "Understand pretrained transformer adaptation rather than treating language intelligence as a black box.",
    useCases: ["Review classification experiments", "Sentiment-based feedback analysis", "Transfer learning education"],
    architecture: ["Amazon review text in fastText format", "Preprocessing and labels", "BERT tokenization", "PyTorch / Hugging Face fine-tuning", "Binary sentiment prediction"],
    decisions: ["Start from a pretrained contextual language model", "Frame classification as positive versus negative", "Keep preprocessing distinct from model inference"],
    contributions: ["Public repository README attributes BERT fine-tuning, evaluation and prediction to the project", "Per-file contribution records were not reviewed"],
    implementation: ["PyTorch and Hugging Face Transformers identified in the public README", "The README describes training, evaluation and prediction workflows"],
    challenges: ["Text preprocessing and label consistency", "Avoiding overfit to source review language", "Representing uncertainty on ambiguous opinions"],
    testing: ["Repository README mentions evaluation but publishes no reproducible accuracy, F1 or confusion matrix in the reviewed description"],
    metrics: [],
    limitations: ["No verified dataset split or evaluation metric is available from the reviewed README", "No verified live inference deployment"],
    future: ["Publish reproducible evaluation and confusion matrix", "Test transfer to other review domains", "Document model size and inference latency"],
    images: [], repository: "https://github.com/Tejesh135/Sentiment-Analysis-",
    evidence: "Project scope and libraries from the public Sentiment-Analysis- repository README."
  }
];

export function getExhibit(slug: string): Exhibit | undefined {
  return exhibits.find((exhibit) => exhibit.slug === slug);
}
