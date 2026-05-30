# pyrefly: ignore [missing-import]
import google.generativeai as genai
# pyrefly: ignore [missing-import]
from openai import OpenAI
import os
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
import json
import random
import re

load_dotenv()

# OpenAI (ChatGPT) models - tried first as primary provider
OPENAI_MODELS_TO_TRY = ["gpt-4o", "gpt-4o-mini", "gpt-3.5-turbo"]

# Gemini models - used as fallback if OpenAI fails
GEMINI_MODELS_TO_TRY = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-flash-latest", "gemini-pro-latest"]

def call_openai(prompt: str, is_json: bool = False) -> str:
    """
    Attempt to call the OpenAI ChatGPT API using a fallback chain of models.
    """
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not configured in backend/.env")
    
    client = OpenAI(api_key=api_key)
    
    last_error = None
    for model_name in OPENAI_MODELS_TO_TRY:
        try:
            print(f"[AI SERVICE] Attempting OpenAI API call with model: {model_name} (JSON={is_json})")
            
            kwargs = {
                "model": model_name,
                "messages": [
                    {"role": "system", "content": "You are a professional technical interviewer and career coach. Provide clear, high-quality responses."},
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.7,
                "max_tokens": 4096 if is_json else 1024,
            }
            
            if is_json:
                kwargs["response_format"] = {"type": "json_object"}
            
            response = client.chat.completions.create(**kwargs)
            
            if response and response.choices and response.choices[0].message.content:
                res_text = response.choices[0].message.content.strip()
                print(f"[AI SERVICE] Successfully received output from OpenAI {model_name}.")
                return res_text
        except Exception as e:
            print(f"[AI SERVICE] Error during execution with OpenAI model {model_name}: {e}")
            last_error = e
            continue
    
    if last_error:
        raise last_error
    raise Exception("All configured OpenAI models returned errors or failed.")

def call_gemini_with_fallback(prompt: str, is_json: bool = False) -> str:
    """
    Attempt to call the Gemini API using a fallback chain of models to bypass 429 rate limit or quota issues.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not configured in backend/.env")
    
    genai.configure(api_key=api_key)
    
    last_error = None
    for model_name in GEMINI_MODELS_TO_TRY:
        try:
            print(f"[AI SERVICE] Attempting Gemini API call with model: {model_name} (JSON={is_json})")
            config = {
                "temperature": 0.7,
                "top_p": 0.9,
                "top_k": 50,
                "max_output_tokens": 4096 if is_json else 1024,
            }
            if is_json:
                config["response_mime_type"] = "application/json"
            else:
                config["response_mime_type"] = "text/plain"
                
            model = genai.GenerativeModel(
                model_name=model_name,
                generation_config=config
            )
            response = model.generate_content(prompt)
            if response and response.text:
                res_text = response.text.strip()
                print(f"[AI SERVICE] Successfully received output from Gemini {model_name}.")
                return res_text
        except Exception as e:
            print(f"[AI SERVICE] Error during execution with Gemini model {model_name}: {e}")
            last_error = e
            continue
            
    if last_error:
        raise last_error
    raise Exception("All configured Gemini models returned errors or failed.")

def call_ai_with_full_fallback(prompt: str, is_json: bool = False) -> str:
    """
    Master AI caller: Tries OpenAI (ChatGPT) first, then falls back to Gemini.
    """
    # Try OpenAI (ChatGPT) first
    try:
        return call_openai(prompt, is_json)
    except Exception as e:
        print(f"[AI SERVICE] All OpenAI models failed: {e}. Falling back to Gemini...")
    
    # Fallback to Gemini
    return call_gemini_with_fallback(prompt, is_json)

# ==========================================
# OFFLINE FALLBACKSIMULATION ENGINE DATABASE
# ==========================================

OFFLINE_QUESTIONS = {
    "frontend": [
        "Hello! Welcome to your mock interview for the Frontend Developer position. To start, could you please introduce yourself and tell me about your key skills and experience with HTML, CSS, JavaScript, or modern frontend frameworks?",
        "Can you explain the concept of the Virtual DOM in React and discuss how the reconciliation process updates the actual DOM? What are key advantages and performance implications of this model?",
        "Describe a complex application state management architecture you've worked with. How did you choose between local state management, the Context API, Redux, or other global state systems, and how did you prevent unnecessary re-renders?",
        "Tell me about a time you had to optimize a frontend application's web performance. What specific metrics did you measure (like Core Web Vitals, LCP, CLS, or FCP) and what steps did you take to improve them?",
        "How would you design a highly reusable and accessible infinite scroll or virtualized list component from scratch? What key browser APIs, edge cases (such as screen reader support and network latency), and performance practices would you use?",
        "How do you ensure code reliability and quality in your frontend codebase? Explain your approach to testing (unit, integration, and end-to-end), CI/CD pipelines, and writing highly maintainable components."
    ],
    "backend": [
        "Hello! Welcome to your mock interview for the Backend Developer position. To start, could you please introduce yourself and tell me about your key skills and experience in backend systems, APIs, database design, or cloud services?",
        "Can you explain the differences between SQL and NoSQL databases? In what scenarios would you choose a relational model (like PostgreSQL) versus a non-relational model (like MongoDB or Redis), and how do you handle data consistency?",
        "Describe the architecture of an API or backend service you built recently. How did you design the endpoints (REST vs GraphQL vs gRPC), secure them (JWT, OAuth), and handle authentication and authorization efficiently?",
        "Tell me about a time you had to diagnose and resolve a severe performance bottleneck or memory leak in a backend service or database query. What tools did you use and how did you verify the fix worked?",
        "How would you design a scalable, real-time message queue or notification system that needs to process millions of tasks or messages per day? Discuss architectural decisions, load balancing, caching, and how you handle failures and retries.",
        "How do you approach database migrations, containerization with Docker, and cloud deployments (AWS/GCP/Azure) in a production environment while ensuring zero-downtime and robust logging/monitoring?"
    ],
    "datascience": [
        "Hello! Welcome to your mock interview for the Data Science and Machine Learning position. To start, could you please introduce yourself and tell me about your background, key models, datasets, or analytical techniques you specialize in?",
        "Can you explain the difference between supervised and unsupervised learning, and outline how you address common issues like overfitting, underfitting, and high variance in ML models?",
        "Walk me through a machine learning project you built from scratch. How did you approach feature engineering, data cleaning, and selecting the evaluation metrics (e.g., Precision, Recall, F1-Score, ROC-AUC) suitable for the business problem?",
        "Tell me about a scenario where your model's predictions didn't align with business expectations, or when the training data had severe bias or imbalance. How did you resolve the issue and communicate the findings to stakeholders?",
        "How would you design and deploy a scalable real-time machine learning inference pipeline (e.g., product recommendations) in production? Explain your strategies for data versioning, model monitoring, drift detection, and latency reduction.",
        "What is your methodology for large-scale data processing, distributed computing (e.g., Spark), MLOps principles, and ensuring continuous training and validation of models in a live environment?"
    ],
    "fullstack": [
        "Hello! Welcome to your mock interview for the Software Engineer position. To start, could you please introduce yourself and tell me about your overall technical background, core programming languages, and recent projects?",
        "Can you explain the key principles of Object-Oriented Programming (OOP) versus Functional Programming (FP)? What are the advantages of each paradigm and when would you choose one over the other?",
        "Describe a recent software project you worked on. What were the key architectural layers, how did you choose your technology stack, and what major design patterns (like MVC, Singleton, Factory, or Observer) did you apply?",
        "Tell me about a specific technical challenge you faced on a recent project, how you analyzed the root cause, made architectural trade-offs, and collaborated with others to resolve it.",
        "How would you design a scalable URL shortening service (like Bit.ly) from scratch? Discuss high-level architecture, database schema, caching strategy, hashing algorithms, and how you estimate traffic and storage requirements.",
        "How do you write clean, maintainable, and highly secure code? Discuss your strategies for unit testing, git branching/code reviews, vulnerability scanning, and implementing robust CI/CD practices."
    ]
}

OFFLINE_EVAL_DATA = {
    "frontend": [
        # Stage 1 (Intro)
        {
            "keywords": ["html", "css", "js", "javascript", "react", "frontend", "web", "experience", "kalasalingam"],
            "better_answer": "Situation: Applying for a Frontend Developer position at Kalasalingam University / corporate placement.\nTask: Deliver a structured introduction highlighting frontend skills.\nAction: Discussed my foundational HTML, CSS, JavaScript expertise along with React libraries. Highlighted key academic and personal projects including responsive UI layouts.\nResult: Established a strong professional image aligned with modern frontend engineering standards.",
            "improvements": "Structure your background using a brief STAR outline, mentioning exact projects, tools (like Vite or Webpack), and years of learning."
        },
        # Stage 2 (Virtual DOM)
        {
            "keywords": ["dom", "virtual", "reconcil", "diff", "update", "render", "patch", "react"],
            "better_answer": "Situation: Manipulating the real DOM directly is computationally expensive and causes performance latency.\nTask: Explain React's solution using the Virtual DOM.\nAction: Defined the Virtual DOM as a lightweight memory abstraction. Detailed the reconciliation process where React runs a diffing algorithm (O(n) complexity) on states and surgically patches only the required real DOM nodes in batches.\nResult: Reduced layout thrashing and ensured exceptionally smooth, performant user interfaces.",
            "improvements": "Make sure to cover reconciliation, the diffing algorithm, browser painting optimization, and surgical real DOM patching."
        },
        # Stage 3 (State Management)
        {
            "keywords": ["redux", "context", "state", "render", "prop", "action", "reducer", "global"],
            "better_answer": "Situation: Managing state across 50+ nested components caused extreme prop drilling and rendering lag.\nTask: Construct a modular state management architecture.\nAction: Adopted local component state for UI controls, React Context API for low-frequency global settings (auth/theme), and Redux Toolkit for complex, highly interactive business data flows.\nResult: Avoided prop drilling entirely and reduced redundant re-renders by 35% using memoized reselect selectors.",
            "improvements": "Mention the distinct use cases of React Context versus Redux/Zustand, highlighting the problem of Context's global re-renders."
        },
        # Stage 4 (Performance / Web Vitals)
        {
            "keywords": ["web vital", "lcp", "cls", "fcp", "perf", "lazy", "load", "bundle", "image", "optim"],
            "better_answer": "Situation: A production frontend portal suffered high load latency (LCP over 4 seconds) and user drop-offs.\nTask: Elevate Core Web Vitals and general speed metrics.\nAction: Implemented dynamic route splitting using React.lazy, compressed image assets to next-gen WebP formats, specified explicit layouts to cure layout shifts (CLS), and minimized render-blocking resources.\nResult: Lowered the Largest Contentful Paint to 1.4 seconds, achieving an ideal 98 Lighthouse score.",
            "improvements": "Mention the actual Core Web Vitals metrics (LCP, CLS, INP) and specific optimizations (code-splitting, compression, caching)."
        },
        # Stage 5 (Infinite Scroll / Virtualization)
        {
            "keywords": ["virtual", "scroll", "intersection", "observer", "listen", "height", "performance"],
            "better_answer": "Situation: Loading thousands of catalog items on a single scroll feed caused browser tab crashes due to DOM bloat.\nTask: Develop a high-performance infinite scroll container.\nAction: Built a virtualized list using the browser's Intersection Observer API, rendering only visible elements inside the viewport window plus a safe buffer. Assigned static row positions dynamically.\nResult: Reduced active DOM nodes from 5000+ to under 30, keeping memory usage constant and page scroll fluid.",
            "improvements": "Explain why absolute positioning is needed in virtualization, how browser rendering lists are pruned, and why Intersection Observer is superior to window scroll listeners."
        },
        # Stage 6 (Testing & CI/CD)
        {
            "keywords": ["jest", "testing library", "cypress", "playwright", "unit", "mock", "ci", "cd", "coverage"],
            "better_answer": "Situation: Rapid collaborative feature rollouts frequently triggered regression bugs in the user signup pipeline.\nTask: Integrate a automated quality gates framework.\nAction: Configured Jest and React Testing Library for unit testing UI components. Wrote E2E user flow tests using Cypress to cover authentication and checkout. Integrated these tests into GitHub Actions to block breaking commits.\nResult: Code coverage reached 85%, and post-release regressions dropped to virtually zero.",
            "improvements": "Detail your testing architecture, distinguishing between unit tests (mocking APIs), integration tests (component interaction), and E2E tests (Cypress/Playwright)."
        }
    ],
    "backend": [
        # Stage 1
        {
            "keywords": ["backend", "api", "database", "sql", "nosql", "server", "python", "node", "java", "experience"],
            "better_answer": "Situation: Interviewing for a Backend Developer role.\nTask: Explain my technical stack proficiency in backend architectures.\nAction: Highlighted backend development experience using Node.js/Express or Python/FastAPI. Emphasized strong schemas modeling in PostgreSQL and MongoDB, along with JWT token authentication methods.\nResult: Effectively demonstrated the capacity to design and maintain high-performance API structures.",
            "improvements": "Focus on database choices, API protocols (REST/GraphQL), routing, and security protocols in your professional summary."
        },
        # Stage 2
        {
            "keywords": ["sql", "nosql", "relational", "schema", "mongodb", "postgresql", "index", "scale", "query", "acid"],
            "better_answer": "Situation: Choosing the appropriate data storage engine for a new transactional ledger system.\nTask: Contrast SQL vs NoSQL systems.\nAction: Compared PostgreSQL (relational structure, strict schemas, ACID compliance) with MongoDB (document-based, schema-less, horizontal scalability). Formulated indexing strategies for each based on read/write ratios.\nResult: Ensured strong transaction isolation for ledgers using SQL while utilizing MongoDB for fast scaling metadata storage.",
            "improvements": "Incorporate structural definitions (tables vs collections), scalability paths (vertical scaling vs horizontal sharding), and ACID compliance vs BASE systems."
        },
        # Stage 3
        {
            "keywords": ["jwt", "oauth", "auth", "token", "rest", "graphql", "endpoint", "security", "hash"],
            "better_answer": "Situation: Designing a multi-service web backend requiring stateless, secure client authentication.\nTask: Formulate and implement API endpoint patterns and secure authorization flows.\nAction: Developed RESTful endpoints with Flask/Express, utilizing JWT tokens transmitted via HTTP-Only secure cookies. Implemented role-based access control (RBAC) middleware and password hashing using bcrypt.\nResult: Protected routes against unauthorized requests while reducing server memory usage through stateless token verification.",
            "improvements": "Elaborate on stateless session advantages, JWT signature mechanics, CORS configuration, and security practices like HTTP-Only cookies."
        },
        # Stage 4
        {
            "keywords": ["leak", "bottleneck", "profiler", "query", "index", "memory", "slow", "metric", "redis"],
            "better_answer": "Situation: A core API endpoint's response latency spiked to 8 seconds under minor concurrency loads.\nTask: Diagnose the database query and backend bottleneck.\nAction: Used database query analyzers (EXPLAIN ANALYZE) to uncover a missing table index, causing a full table scan of 1M rows. Implemented a composite index and introduced a Redis cache layer for static query results.\nResult: Reduced average database fetch times from 8.2 seconds to 45 milliseconds, reducing server CPU utilization by 60%.",
            "improvements": "Walk through concrete profiling tools (like cProfile or datadog), database explain execution logs, and how caching addresses resource constraints."
        },
        # Stage 5
        {
            "keywords": ["queue", "rabbitmq", "kafka", "redis", "scale", "load balancer", "caching", "retry", "microservice"],
            "better_answer": "Situation: High-volume flash sales caused system downtime when microservices were overloaded with concurrent notification requests.\nTask: Architect a highly scalable, fault-tolerant message queuing pipeline.\nAction: Introduced RabbitMQ to decouple the ordering service from notification dispatches. Configured dead-letter exchanges for retries, added Nginx load balancers, and containerized consumer worker tasks.\nResult: Processed over 10 million transactions a day with zero system crashes and full transactional delivery guarantees.",
            "improvements": "Focus on horizontal scaling, publisher-subscriber design patterns, consumer group processing, caching strategies, and robust retry backoffs."
        },
        # Stage 6
        {
            "keywords": ["docker", "kubernetes", "migration", "aws", "deploy", "logging", "monitoring", "cicd"],
            "better_answer": "Situation: Manual server setups resulted in structural discrepancies between local developer machines and live production environments.\nTask: Automate backend deployment containers and environment setups.\nAction: Standardized server configurations using Docker containers. Created multi-stage builds to optimize image sizes. Authored robust CI/CD workflows using GitHub Actions for automated linting, test suites execution, and secure deployments.\nResult: Dropped standard application deployment cycles from 2 hours to 4 minutes with fully reproducible setups.",
            "improvements": "Detail Docker containerization steps, cluster orchestration basics (Kubernetes), blue-green/canary deployment strategies, and monitoring tools (Prometheus/Grafana)."
        }
    ],
    "datascience": [
        # Stage 1
        {
            "keywords": ["data", "ml", "python", "model", "analysis", "pandas", "pytorch", "tensorflow", "statistics"],
            "better_answer": "Situation: Interviewing for a Data Science role.\nTask: Summarize technical skills, statistics background, and ML models applied.\nAction: Outlined proficiency in Python libraries (Pandas, Scikit-Learn, PyTorch) for data manipulation and predictive modeling. Mentioned key statistical tests and regression models used in analytics.\nResult: Demonstrated foundational scientific analytical abilities suitable for enterprise decision-making.",
            "improvements": "Outline python environment setups, model hyperparameter tuning, validation splits, and core math/stats topics you specialize in."
        },
        # Stage 2
        {
            "keywords": ["supervised", "unsupervised", "overfitting", "variance", "bias", "regularization", "lasso", "ridge"],
            "better_answer": "Situation: A predictive machine learning model suffered high test error rates due to training data overfitting.\nTask: Differentiate learning paradigms and resolve overfitting constraints.\nAction: Contrasted supervised learning (labeled training) with unsupervised grouping. To curb overfitting, applied L2 Ridge regularization, added dropout layers to the neural network, and executed 5-fold cross-validation.\nResult: Balanced the bias-variance trade-off, lowering test-set generalization error by 14%.",
            "improvements": "Address the fundamental definitions (labeled vs unlabeled), the bias-variance equation, and specific regularization techniques like Ridge/Lasso or early stopping."
        },
        # Stage 3
        {
            "keywords": ["precision", "recall", "f1", "roc", "auc", "cleaning", "feature", "imbalance", "smote"],
            "better_answer": "Situation: A fraud detection dataset had a highly imbalanced target variable (0.1% fraud cases), rendering normal accuracy metrics useless.\nTask: Engineer features and establish meaningful model evaluations.\nAction: Performed SMOTE oversampling to balance data ratios. Scaled numerical features using standard normalization. Selected Recall and F1-Score as prime metrics to guarantee that fraudulent activities are caught while keeping false alerts low.\nResult: Identified 95% of active fraud cases, avoiding costly false positives for standard clients.",
            "improvements": "Describe data prep workflows (imputation, encoding), feature selection methods, and why accuracy is deceptive for imbalanced datasets."
        },
        # Stage 4
        {
            "keywords": ["bias", "stakeholder", "expectation", "metric", "business", "data", "leakage", "communicate"],
            "better_answer": "Situation: An ML recommendation engine exhibited strong training scores but underperformed in initial live cohort runs.\nTask: Identify discrepancies and communicate recommendations clearly to non-technical partners.\nAction: Diagnosed systemic data leakage where target metrics contaminated training sets. Re-ran models with chronological data splits. Translated raw accuracy drops into potential revenue gains in a presentation to business leaders.\nResult: Successfully rebuilt confidence in the data pipeline while ensuring high business value alignments.",
            "improvements": "Incorporate steps to identify data/target leakage, explain complex algorithmic structures simply using business metrics, and manage expectation bounds."
        },
        # Stage 5
        {
            "keywords": ["pipeline", "inference", "drift", "version", "monitor", "scaling", "latency", "realtime", "api"],
            "better_answer": "Situation: A model was deployed, but its inference time exceeded 2 seconds, which made it too slow for real-time customer usage.\nTask: Redesign the inference pipeline for scale and latency control.\nAction: Serialized the model to ONNX format to accelerate executions. Created an asynchronous FastAPI endpoint, deployed model versions using MLflow, and set up continuous monitoring for concept and data drift.\nResult: Dropped average API inference response time to 25 milliseconds, allowing full scalability to 10,000 concurrent requests.",
            "improvements": "Discuss serialization formats (ONNX, TensorRT), API containerization, model registries, drift detection mechanisms (like Kolmogorov-Smirnov test), and model fallback pipelines."
        },
        # Stage 6
        {
            "keywords": ["spark", "mlops", "ci", "cd", "continuous", "validation", "orchestration", "airflow"],
            "better_answer": "Situation: Machine learning performance degraded in production over time due to changing consumer habits.\nTask: Architect a continuous retraining and validation loop.\nAction: Configured Apache Airflow workflows to pull new datasets monthly. Integrated automated model evaluation checks to ensure the retrained model outperformed the live version before deployment. Managed deployment promotions through CI/CD pipelines.\nResult: Automatically prevented model degradation, maintaining high prediction accuracy year-round.",
            "improvements": "Focus on data drift triggers, continuous validation methodologies, automated rollback processes, and orchestration tools (like Airflow, Kubeflow)."
        }
    ],
    "fullstack": [
        # Stage 1
        {
            "keywords": ["software", "engineering", "language", "python", "java", "stack", "experience", "computer science"],
            "better_answer": "Situation: Interviewing for a Software Engineer role.\nTask: Provide a high-level overview of core languages, engineering principles, and systems experience.\nAction: Summarized experience building web/desktop applications using languages like Python, Java, or C++. Highlighted study of algorithms, data structures, and standard development lifecycle stages.\nResult: Established foundational software engineering proficiency ready for team development projects.",
            "improvements": "Address data structures, runtime analysis (Big O), and modular coding structures you use on a daily basis."
        },
        # Stage 2
        {
            "keywords": ["oop", "functional", "class", "encapsulation", "inheritance", "polymorphism", "pure", "immutable"],
            "better_answer": "Situation: Designing a highly modular payment processing framework with secure transaction pathways.\nTask: Compare Object-Oriented and Functional programming approaches.\nAction: Leveraged OOP encapsulation, inheritance, and polymorphism to model discrete payment channels. Applied Functional Programming principles (pure functions, immutable states) for mathematical transaction verifications.\nResult: Isolated sensitive payment properties through OOP while eliminating side effects in transactions through FP.",
            "improvements": "Define OOP pillars (encapsulation, abstraction, inheritance, polymorphism) and FP pillars (pure functions, immutability, first-class functions)."
        },
        # Stage 3
        {
            "keywords": ["architecture", "mvc", "singleton", "factory", "observer", "design", "pattern", "decouple"],
            "better_answer": "Situation: Designing a multi-tenant corporate platform with complex event-driven notification channels.\nTask: Select and implement suitable software design patterns.\nAction: Applied the Factory Pattern to construct dynamic notification drivers. Utilized the Observer Pattern to push event messages to subscribers. Maintained modular data representation separating UI and storage layers using MVC architecture.\nResult: Decoupled code structures, which allowed adding new service channels in days instead of weeks.",
            "improvements": "Focus on the specific mechanics of design patterns you mention (like how Singleton enforces one instance, or how Observer manages push subscriptions)."
        },
        # Stage 4
        {
            "keywords": ["challenge", "conflict", "tradeoff", "resolution", "git", "collaborate", "root cause", "debug"],
            "better_answer": "Situation: A core system integration failed in staging 2 days before a major release due to schema changes.\nTask: Resolve the conflict and secure staging stability.\nAction: Analyzed Git history to identify the conflicting commits. Collaborated with the backend team to align on schema standards. Implemented automated API mock testing in CI to catch similar integration issues earlier.\nResult: Resolved database schemas in under 4 hours, and successfully released the software package on schedule.",
            "improvements": "Structure your story clearly using STAR. Mention exact tools (git, docker, linting, tracking) and describe how you handled communication with colleagues."
        },
        # Stage 5
        {
            "keywords": ["shortener", "bitly", "hash", "base62", "cache", "redis", "schema", "scale", "estimate"],
            "better_answer": "Situation: Designing a high-performance URL shortening service capable of handling millions of redirects daily.\nTask: Architect a scalable storage, caching, and hashing structure.\nAction: Used Base62 encoding on auto-incrementing IDs to generate short, unique hash strings. Configured PostgreSQL with a high-read index, added a Redis cache for hot redirects, and used standard load balancers.\nResult: Achieved redirection latency of under 10 milliseconds, comfortably scaling to 10,000 requests per second.",
            "improvements": "Include storage volume estimates (e.g. storage needed for 1B records), caching policies (LRU), hash collisions handling, and load-balancer strategies."
        },
        # Stage 6
        {
            "keywords": ["clean", "maintainable", "secure", "test", "coverage", "review", "ci", "cd", "scan"],
            "better_answer": "Situation: A legacy software repository was difficult to refactor because of untested spaghetti code codebases.\nTask: Standardize code quality, security scans, and test automation rules.\nAction: Enforced styling standards using linters and formatting tools. Set a requirement for at least 80% test coverage before code reviews. Integrated SonarQube scans into the CI/CD pipeline to automatically catch security vulnerabilities.\nResult: Reduced production crash frequencies by 40% and improved developer onboarding times by 50%.",
            "improvements": "Focus on linting/formatting automation, pre-commit git hooks, code review best practices, dependency vulnerability scans, and CI pipeline automation."
        }
    ]
}

def get_role_group(role: str) -> str:
    role_lower = role.lower() if role else ""
    if any(k in role_lower for k in ["front", "react", "angular", "vue", "web", "html", "css", "js", "ui", "ux", "javascript"]):
        return "frontend"
    elif any(k in role_lower for k in ["back", "python", "node", "django", "flask", "java", "spring", "golang", "go", "ruby", "php", "c#", "dotnet", "api"]):
        return "backend"
    elif any(k in role_lower for k in ["data", "ml", "machine", "ai", "nlp", "deep", "analyst", "science"]):
        return "datascience"
    else:
        return "fullstack"

def map_question_to_stage(question: str) -> int:
    q_lower = question.lower()
    if any(x in q_lower for x in ["introduce", "welcom", "background", "interest"]):
        return 0
    elif any(x in q_lower for x in ["virtual dom", "reconciliation", "sql vs", "sql and nosql", "supervised", "oop", "object-oriented"]):
        return 1
    elif any(x in q_lower for x in ["state management", "redux", "architecture", "endpoints", "project", "feature engineering", "design patterns"]):
        return 2
    elif any(x in q_lower for x in ["optimize", "vitals", "bottleneck", "leak", "stakeholder", "expectation", "challenge", "resolved"]):
        return 3
    elif any(x in q_lower for x in ["infinite scroll", "virtualized", "queue", "notification", "pipeline", "deploy", "url shortener", "bit.ly"]):
        return 4
    elif any(x in q_lower for x in ["testing", "reliability", "migration", "docker", "mlops", "retrain", "clean", "maintainable", "secure"]):
        return 5
    return 3

def infer_role_group_from_question(question: str) -> str:
    question_lower = question.lower()
    for group, q_list in OFFLINE_QUESTIONS.items():
        for q in q_list:
            if q.lower()[:40] in question_lower or question_lower[:40] in q.lower():
                return group
    if any(x in question_lower for x in ["virtual dom", "react", "html", "css", "frontend", "reconciliation"]):
        return "frontend"
    elif any(x in question_lower for x in ["sql vs", "nosql", "database", "backend", "api", "jwt"]):
        return "backend"
    elif any(x in question_lower for x in ["supervised", "unsupervised", "data science", "machine learning", "mlops"]):
        return "datascience"
    return "fullstack"

def extract_skills_from_resume_offline(resume_text: str) -> str:
    skills_pool = [
        "HTML", "CSS", "JavaScript", "React", "Vue", "Angular", "Node.js", "Express",
        "Python", "Django", "Flask", "FastAPI", "Java", "Spring Boot", "C++", "C#", "Go", "Golang",
        "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker", "Kubernetes", "AWS",
        "Git", "GitHub", "REST API", "GraphQL", "Machine Learning", "Data Science", "PyTorch", "TensorFlow"
    ]
    found = []
    text_upper = resume_text.upper()
    for skill in skills_pool:
        if skill.upper() in text_upper:
            found.append(skill)
    if found:
        return ", ".join(found)
    return "HTML, CSS, JavaScript, React, Web Development"

def evaluate_answer_offline(question: str, answer: str, target_role: str = "Full Stack Engineer") -> dict:
    group = infer_role_group_from_question(question)
    stage_idx = map_question_to_stage(question)
    
    eval_item = OFFLINE_EVAL_DATA[group][stage_idx]
    ans_lower = answer.lower() if answer else ""
    
    matched = []
    missed = []
    for kw in eval_item["keywords"]:
        if kw in ans_lower:
            matched.append(kw)
        else:
            missed.append(kw)
            
    word_count = len(answer.split()) if answer else 0
    score = 3
    
    # Calculate grade based on word count
    if word_count > 70:
        score += 3
    elif word_count > 30:
        score += 2
    elif word_count > 10:
        score += 1
        
    # Calculate grade based on keyword percentage
    kw_pct = len(matched) / len(eval_item["keywords"]) if eval_item["keywords"] else 1.0
    if kw_pct >= 0.8:
        score += 4
    elif kw_pct >= 0.5:
        score += 3
    elif kw_pct >= 0.2:
        score += 2
    elif kw_pct > 0:
        score += 1
        
    score = min(score, 10)
    
    # Custom customized feedback
    if score >= 8:
        strengths = f"Excellent and comprehensive answer! You showed deep understanding by accurately including core industry terms like: {', '.join(matched[:5])}. Your response is highly structured and professional."
        weaknesses = "Very minimal gaps identified. You could slightly polish the delivery to be even more succinct."
    elif score >= 5:
        strengths = f"Decent response covering the basics. You correctly referenced some relevant concepts such as: {', '.join(matched[:3]) if matched else 'standard practices'}."
        weaknesses = f"Lacks deep structural support and technical depth. You missed key concepts and terminology such as: {', '.join(missed[:3]) if missed else 'advanced metrics'}."
    else:
        strengths = "Good initiative in making an attempt to respond to the prompt."
        weaknesses = f"The response is overly brief or off-topic. It misses major technical concepts such as: {', '.join(missed[:4]) if missed else 'crucial architectural patterns'}."
        
    return {
        "score": score,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "improvements": eval_item["improvements"],
        "better_answer": eval_item["better_answer"]
    }

# ==========================================
# PUBLIC INTERFACE BOUND TO ROBUST FALLBACKS
# ==========================================

def extract_skills_from_resume(resume_text: str) -> str:
    prompt = f"""Analyze the following resume text and extract a concise list of key technical and soft skills, along with a brief professional summary.
    Your output should be a clean, concise, comma-separated summary of their skills and experience. Keep it under 150 words total.
    
    Resume Text:
    {resume_text}
    """
    try:
        return call_ai_with_full_fallback(prompt)
    except Exception as e:
        print(f"[AI SERVICE] Failed extracting skills via API: {e}. Activating offline parser...")
        return extract_skills_from_resume_offline(resume_text)

def generate_initial_question(role: str, resume_skills: str, asked_questions: list = None, difficulty: str = "Mid", tone: str = "Professional") -> str:
    prompt = f"""Based on the candidate's resume summary/skills: "{resume_skills}", generate one initial interview question for the role of {role}.
    
    INTERVIEW PARAMETERS:
    - Target Role: {role}
    - Difficulty Level: {difficulty} (Entry-level focuses on core syntax/basics; Mid-level focuses on standard engineering concepts/trade-offs; Senior-level focuses on architecture, scaling, systems design, and edge cases)
    - Interviewer Tone: {tone} (Supportive focuses on encouraging and warm; Professional focuses on direct and corporate; Stress Interview focuses on challenging assumptions critically and demanding rigorous explanations)
    
    IMPORTANT INSTRUCTIONS:
    1. Your response MUST be in English.
    2. Start your response with a brief, friendly greeting to the student in the specified tone ({tone}), welcoming them to the mock interview, followed directly by the first question.
    3. The first question should be an introductory question asking about their background and why they are interested in the {role} position at the specified {difficulty} level.
    """
    try:
        return call_ai_with_full_fallback(prompt)
    except Exception as e:
        print(f"[AI SERVICE] Failed generating initial question via API: {e}. Activating offline database...")
        group = get_role_group(role)
        return OFFLINE_QUESTIONS[group][0]

def generate_followup_question(role: str, resume_skills: str, previous_answer: str, asked_questions: list = None, difficulty: str = "Mid", tone: str = "Professional") -> str:
    cleaned_asked = []
    if asked_questions:
        seen = set()
        cleaned_asked = [q.strip() for q in asked_questions if q and q.strip() and not (q.strip() in seen or seen.add(q.strip()))]
        
    asked_str = "\n".join([f"- {q}" for q in cleaned_asked]) if cleaned_asked else "None"
    stage_idx = len(cleaned_asked)
    
    prompt = f"""You are a professional, senior technical interviewer conducting a mock interview for the role of {role}.
    
    INTERVIEW CONFIGURATION:
    - Target Role: {role}
    - Candidate Resume Skills/Summary: {resume_skills}
    - Difficulty Level: {difficulty} (Scale your questions accordingly: Entry, Mid, or Senior depth)
    - Interviewer Tone: {tone} (Adopt this personality in your question delivery: Supportive, Professional, or Stressful/Challenging)
    
    CRITICAL: We have already asked the following questions in this active session:
    ===
    {asked_str}
    ===
    
    Under NO circumstances should you ask a question that is similar in content, topic, structure, or wording to any of the questions above. It is extremely important that every question explores a completely new area of the candidate's skills and background! If you asked a coding/tool question previously, ask a behavioral, system design, or architecture question now to ensure a diverse skill evaluation.
    
    Candidate's last answer was:
    ---
    {previous_answer}
    ---
    
    You need to generate the next interview question. Follow these strict progressive stage guidelines based on how many unique questions have already been asked (which is {len(cleaned_asked)} unique questions so far):
    
    - Stage 1 (already completed): Introduction.
    - Stage 2 (if {len(cleaned_asked)} == 1): Ask a core technical question about one of their primary technical skills, frameworks, or tools listed in their resume (e.g. React, Python, Docker, etc.).
    - Stage 3 (if {len(cleaned_asked)} == 2): Ask a deep-dive question about a project from their resume or follow up in-depth on technical architecture/design decisions.
    - Stage 4 (if {len(cleaned_asked)} == 3): Ask a situational or behavioral question (e.g., handling a challenging workplace scenario, team collaboration, conflict resolution).
    - Stage 5 (if {len(cleaned_asked)} == 4): Ask an analytical problem-solving scenario, high-level system design challenge, or coding logic scenario tailored to their role.
    - Stage 6+ (if {len(cleaned_asked)} >= 5): Ask an advanced question exploring modern industry best practices, DevOps/scaling patterns, or a follow-up technical challenge.
    
    Output ONLY the plain question text itself, adapted to the '{tone}' personality. Do NOT include any greetings, notes, introductions ("Here is your next question..."), or conversational filler.
    """
    try:
        return call_ai_with_full_fallback(prompt)
    except Exception as e:
        print(f"[AI SERVICE] Failed generating followup question via API: {e}. Activating offline database...")
        group = get_role_group(role)
        # Cap index to size of questions list
        idx = min(stage_idx, len(OFFLINE_QUESTIONS[group]) - 1)
        return OFFLINE_QUESTIONS[group][idx]

def evaluate_answer(question: str, answer: str) -> dict:
    prompt = f"""
    You are an expert technical interviewer and executive coach.
    Evaluate the candidate's answer to the following question.
    
    Question: {question}
    Candidate's Answer: {answer}
    
    Provide a comprehensive, high-quality assessment of their answer. Your response MUST be a JSON object with the following fields:
    1. "score": An integer from 1 to 10 evaluating their performance. Be realistic and fair.
    2. "strengths": A detailed explanation of what the candidate did well (e.g. good vocabulary, correct core concepts).
    3. "weaknesses": A constructive explanation of any mistakes, gaps in knowledge, missing keywords, or weak styling.
    4. "improvements": Specific, step-by-step guidance on how to fix their mistakes and strengthen their response.
    5. "better_answer": A fully rewritten, highly polished, and perfect 10/10 model answer that rectifies all mistakes in the candidate's answer. It must be professional, structured (preferably using the STAR framework or clear bullet points where applicable), and contain rich industry-standard keywords.
    
    Ensure the output is valid, parsable JSON matching this schema exactly.
    """
    try:
        res_json = call_ai_with_full_fallback(prompt, is_json=True)
        return json.loads(res_json)
    except Exception as e:
        print(f"[AI SERVICE] Failed evaluating answer via API: {e}. Activating offline evaluation analyzer...")
        return evaluate_answer_offline(question, answer)

def analyze_and_score_resume_offline(resume_text: str, target_role: str = "Candidate") -> dict:
    skills = extract_skills_from_resume_offline(resume_text)
    word_count = len(resume_text.split())
    score = 65
    if word_count > 300:
        score += 15
    elif word_count > 150:
        score += 8
    
    rt_upper = resume_text.upper()
    if "REACT" in rt_upper or "PYTHON" in rt_upper or "JAVASCRIPT" in rt_upper:
        score += 5
    if "DOCKER" in rt_upper or "AWS" in rt_upper or "KUBERNETES" in rt_upper:
        score += 5
        
    score = min(score, 95)
    
    return {
        "score": score,
        "skills": skills,
        "strengths": [
            "Includes clean formatting and solid technical skills section.",
            "Demonstrates relevant development experience and domain tools."
        ],
        "gaps": [
            "Missing concrete business metrics and quantifiable results (e.g. speed gains, costs saved).",
            "Could expand coverage on software testing paradigms or continuous integrations."
        ],
        "improvements": [
            "Structure your project bullet points using the STAR format (Situation, Task, Action, Result).",
            "Incorporate automated unit testing coverage stats or CI/CD integrations you led."
        ]
    }

def analyze_and_score_resume(resume_text: str, target_role: str = "Software Engineer") -> dict:
    prompt = f"""
    You are an expert senior technical recruiter and career coach.
    Critically analyze the candidate's resume for the target role of "{target_role}".
    
    Resume Text:
    {resume_text}
    
    Provide a comprehensive, high-quality professional audit of this resume. Your response MUST be a JSON object with the following fields:
    1. "score": An integer from 1 to 100 evaluating the resume's competitiveness, tech stack depth, projects descriptions, and grammar. Be objective and realistic.
    2. "skills": A concise list of key technical skills and a brief professional summary under 120 words total.
    3. "strengths": A JSON array of 2-3 key strengths or highlights found in the resume.
    4. "gaps": A JSON array of 2-3 noticeable gaps or missing skills/parameters.
    5. "improvements": A JSON array of 2-3 actionable, concrete changes to improve the resume score.
    
    Ensure the output is valid, parsable JSON matching this schema exactly.
    """
    try:
        res_json = call_ai_with_full_fallback(prompt, is_json=True)
        return json.loads(res_json)
    except Exception as e:
        print(f"[AI SERVICE] Failed evaluating resume via API: {e}. Activating offline resume evaluator...")
        return analyze_and_score_resume_offline(resume_text, target_role)

