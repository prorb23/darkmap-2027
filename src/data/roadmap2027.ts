import type { DailyHabit, MapArea, MapRoute, Quarter, TopicNode } from '../engine/types'

export const QUARTER_META: Record<
  Quarter,
  {
    label: string
    range: string
    startISO: string
    endISO: string
    theme: string
    unlocked: boolean
  }
> = {
  Q1: {
    label: 'Q1 · Jan – Mar 2027',
    range: 'Jan 1 – Mar 31, 2027',
    startISO: '2027-01-01',
    endISO: '2027-03-31',
    theme: 'Anchor & Rewire: Java by Hand + Spring Boot + Daily Tools',
    unlocked: true,
  },
  Q2: {
    label: 'Q2 · Apr – Jun 2027',
    range: 'Apr 1 – Jun 30, 2027',
    startISO: '2027-04-01',
    endISO: '2027-06-30',
    theme: 'Under the Hood: Databases, Networking & Concurrency',
    unlocked: false,
  },
  Q3: {
    label: 'Q3 · Jul – Sep 2027',
    range: 'Jul 1 – Sep 30, 2027',
    startISO: '2027-07-01',
    endISO: '2027-09-30',
    theme: 'Scale & Systems: OS, Cloud, Distributed Systems & OSS',
    unlocked: false,
  },
  Q4: {
    label: 'Q4 · Oct – Dec 2027',
    range: 'Oct 1 – Dec 31, 2027',
    startISO: '2027-10-01',
    endISO: '2027-12-31',
    theme: 'Mastery: Performance, Security & AI as a System',
    unlocked: false,
  },
}

export const DAILY_HABITS: DailyHabit[] = [
  {
    id: 'exercism',
    label: 'Java Syntax by Hand (Exercism / IDE)',
    minutes: 30,
    rule: 'AI autocomplete OFF. Make JUnit tests pass with your own hands.',
  },
  {
    id: 'spring-build',
    label: 'Spring Boot Real-Codebase Ticket',
    minutes: 60,
    rule: 'Write endpoints, DTOs, services, or tests in PetClinic / your API.',
  },
  {
    id: 'dsa-warm',
    label: 'DSA Pattern Warmup (1–2 Problems)',
    minutes: 30,
    rule: 'Revisit solved patterns (Arrays, Maps, Trees) & explain out loud.',
  },
  {
    id: 'spaced-review',
    label: 'Spaced-Recall Review Queue',
    minutes: 15,
    rule: 'Clear due items below 75% retention before learning anything new.',
  },
]

export const MAP_AREAS: MapArea[] = [
  // Q1 Active Areas
  {
    id: 'daily-tools',
    name: 'Daily Tools',
    quarter: 'Q1',
    x: 130,
    y: 120,
    tagline: 'Git object graph, Maven/Gradle cache, shell pipes & signals',
    keyIdeas: ['Content addressing', 'Branches as pointers', 'Rebase & reflog', 'Shell stdin/stdout'],
  },
  {
    id: 'lang-runtime',
    name: 'Java & JVM Runtime',
    quarter: 'Q1',
    x: 330,
    y: 110,
    tagline: 'Syntax by hand, bytecode, JIT compilation & Garbage Collection',
    keyIdeas: ['AST & Bytecode', 'Heap vs Stack', 'GC pauses', 'JIT HotSpot'],
  },
  {
    id: 'spring-anchor',
    name: 'Spring Boot Anchor',
    quarter: 'Q1',
    x: 240,
    y: 250,
    tagline: 'IoC container, REST, JPA, validation, security & testing',
    keyIdeas: ['DI / IoC', 'DTO boundaries', 'MockMvc tests', 'JWT & Spring Security'],
  },
  {
    id: 'dsa-core',
    name: 'Problem Solving & DSA',
    quarter: 'Q1',
    x: 100,
    y: 350,
    tagline: 'Keep 200+ problems warm without re-grinding from zero',
    keyIdeas: ['HashMaps & Sliding Window', 'Trees & Graphs', 'Time/Space tradeoffs'],
  },

  // Q2 Phase-Locked Areas
  {
    id: 'databases',
    name: 'Database Internals',
    quarter: 'Q2',
    x: 470,
    y: 220,
    tagline: 'B+ trees, WAL, MVCC/vacuum, query planner & N+1 elimination',
    keyIdeas: ['B+ Tree layout', 'Write-Ahead Log', 'MVCC & Vacuum', 'Vectorized column stores'],
    phaseNote: 'Phase 2 · Resources added in Q2',
  },
  {
    id: 'networking',
    name: 'Networking',
    quarter: 'Q2',
    x: 480,
    y: 380,
    tagline: 'TCP congestion control, DNS, TLS, HTTP/2 & QUIC, proxies',
    keyIdeas: ['TCP Vegas / Congestion', 'TLS handshake', 'Proxies & 502s'],
    phaseNote: 'Phase 2 · Resources added in Q2',
  },
  {
    id: 'concurrency',
    name: 'Concurrency',
    quarter: 'Q2',
    x: 320,
    y: 390,
    tagline: 'Threads, CAS, memory order, false sharing & Virtual Threads',
    keyIdeas: ['Compare-And-Swap', 'False sharing', 'Virtual Threads'],
    phaseNote: 'Phase 2 · Resources added in Q2',
  },

  // Q3 Phase-Locked Areas
  {
    id: 'os-linux',
    name: 'Operating System',
    quarter: 'Q3',
    x: 640,
    y: 120,
    tagline: 'Processes, syscalls, virtual memory, page cache, OOM & eBPF',
    keyIdeas: ['Virtual memory paging', 'Page cache & fsync', 'OOM killer', 'eBPF & io_uring'],
    phaseNote: 'Phase 3 · Resources added in Q3',
  },
  {
    id: 'distributed',
    name: 'Distributed Systems',
    quarter: 'Q3',
    x: 670,
    y: 280,
    tagline: 'Clocks, Raft, Kafka logs, idempotency & metastable failures',
    keyIdeas: ['Append-only log', 'Idempotency', 'Cache stampede', 'Metastable failures'],
    phaseNote: 'Phase 3 · Resources added in Q3',
  },
  {
    id: 'cloud',
    name: 'Cloud & Containers',
    quarter: 'Q3',
    x: 660,
    y: 440,
    tagline: 'Namespaces, cgroups, Copy-on-Write, K8s reconciliation & isolates',
    keyIdeas: ['Namespaces & cgroups', 'Copy-on-Write', 'K8s reconciliation', 'V8 Isolates'],
    phaseNote: 'Phase 3 · Resources added in Q3',
  },

  // Q4 Phase-Locked Areas
  {
    id: 'cpu-hardware',
    name: 'CPU & Hardware',
    quarter: 'Q4',
    x: 840,
    y: 100,
    tagline: 'Cache lines, pipelining, speculative execution, SIMD & HBM',
    keyIdeas: ['Cache lines', 'Speculative execution', 'SIMD'],
    phaseNote: 'Phase 4 · Resources added in Q4',
  },
  {
    id: 'ai-systems',
    name: 'AI as a System',
    quarter: 'Q4',
    x: 870,
    y: 250,
    tagline: 'KV cache, PagedAttention, speculative decoding & Spring AI',
    keyIdeas: ['PagedAttention', 'Speculative decoding', 'KV cache thrashing'],
    phaseNote: 'Phase 4 · Resources added in Q4',
  },
  {
    id: 'security',
    name: 'Security & Crypto',
    quarter: 'Q4',
    x: 850,
    y: 390,
    tagline: 'Trust boundaries, SQLi, JWT/auth, supply chain & reproducible builds',
    keyIdeas: ['Trust boundaries', 'Authenticated encryption', 'Supply chain'],
    phaseNote: 'Phase 4 · Resources added in Q4',
  },
  {
    id: 'performance',
    name: 'Performance & Tracing',
    quarter: 'Q4',
    x: 520,
    y: 90,
    tagline: 'End-to-end request tracing, flame graphs, tail latency & queuing',
    keyIdeas: ['Flame graphs', 'Tail latency', 'Latency vs Throughput'],
    phaseNote: 'Phase 4 · Resources added in Q4',
  },
]

export const MAP_ROUTES: MapRoute[] = [
  {
    id: 'r-git-cloud',
    from: 'daily-tools',
    to: 'cloud',
    label: 'Content Addressing',
    sharedIdea: 'Git object hashes & Docker image layers both use content addressing.',
  },
  {
    id: 'r-java-spring',
    from: 'lang-runtime',
    to: 'spring-anchor',
    label: 'JVM & Reflection',
    sharedIdea: 'Spring DI/AOP relies on JVM bytecode, proxies, and GC behavior.',
  },
  {
    id: 'r-spring-db',
    from: 'spring-anchor',
    to: 'databases',
    label: 'JPA -> SQL',
    sharedIdea: 'Hibernate queries map directly to Postgres B+ trees, locks & MVCC.',
  },
  {
    id: 'r-db-dist',
    from: 'databases',
    to: 'distributed',
    label: 'Append-Only Log',
    sharedIdea: 'Postgres WAL, Kafka partitions, and Raft consensus all share the log.',
  },
  {
    id: 'r-net-dist',
    from: 'networking',
    to: 'distributed',
    label: 'TCP Vegas -> Netflix',
    sharedIdea: 'TCP congestion control inspired Netflix concurrency-limits in Java.',
  },
  {
    id: 'r-os-ai',
    from: 'os-linux',
    to: 'ai-systems',
    label: 'Paging -> PagedAttention',
    sharedIdea: 'OS virtual memory paging solved GPU KV cache fragmentation in vLLM.',
  },
  {
    id: 'r-cpu-ai',
    from: 'cpu-hardware',
    to: 'ai-systems',
    label: 'Speculative Exec -> Decoding',
    sharedIdea: 'CPU branch prediction inspired speculative token decoding in LLMs.',
  },
  {
    id: 'r-os-cloud',
    from: 'os-linux',
    to: 'cloud',
    label: 'Copy-on-Write',
    sharedIdea: 'Linux fork() COW & cgroups/namespaces are literally what containers are.',
  },
  {
    id: 'r-conc-spring',
    from: 'concurrency',
    to: 'spring-anchor',
    label: 'Virtual Threads',
    sharedIdea: 'Java 21 Virtual Threads let Spring Boot handle high I/O concurrency cleanly.',
  },
]

export const Q1_TOPICS: TopicNode[] = [
  {
    id: 'q1-java-rewire',
    areaId: 'lang-runtime',
    quarter: 'Q1',
    weekTarget: 1,
    title: 'Rewire Java Syntax & Collections by Hand',
    summary:
      'Rebuild core Java muscle memory without AI autocomplete: classes, records, interfaces, List/Map/Set, Optional, and Stream pipelines.',
    handCodeRule: 'AI autocomplete OFF. Solve 10 Exercism Java exercises locally with ./gradlew test.',
    recallPrompts: [
      'When does HashMap resize, and why must equals() and hashCode() always agree?',
      'What is the difference between checked and unchecked exceptions in Java?',
      'Why is Optional intended for return types rather than fields or parameters?',
    ],
    resources: [
      {
        title: 'Exercism Java Track',
        type: 'practice',
        url: 'https://exercism.org/tracks/java',
        note: '160+ local Gradle + JUnit exercises to rewire syntax without tutorials.',
      },
      {
        title: 'Dev.java Official Language Guide',
        type: 'docs',
        url: 'https://dev.java/learn/',
        note: 'Concise official reference for modern Java (17/21) features & records.',
      },
    ],
  },
  {
    id: 'q1-git-internals',
    areaId: 'daily-tools',
    quarter: 'Q1',
    weekTarget: 2,
    title: 'Git Internals, Rebase & Reflog',
    summary:
      'Stop memorizing random Git commands. Understand blobs, trees, commits, branches as 40-char pointers, interactive rebase, and reflog recovery.',
    handCodeRule: 'Run git cat-file -p HEAD and inspect .git/objects in a real repo.',
    recallPrompts: [
      'What happens to old commits when you run git rebase, and how do you recover them?',
      'What is content addressing in Git, and how does it relate to Docker image layers?',
    ],
    resources: [
      {
        title: 'Pro Git Book — Ch. 10 Git Internals',
        type: 'docs',
        url: 'https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain',
        note: 'The clearest breakdown of Git objects, refs, and packfiles.',
      },
      {
        title: 'Learn Git Branching (Interactive)',
        type: 'practice',
        url: 'https://learngitbranching.js.org/',
        note: 'Visual sandbox for mastering rebase, cherry-pick, and reset.',
      },
    ],
  },
  {
    id: 'q1-jvm-runtime',
    areaId: 'lang-runtime',
    quarter: 'Q1',
    weekTarget: 3,
    title: 'JVM Memory, JIT & Garbage Collection',
    summary:
      'Understand what happens after javac compiles your code: bytecode, Stack vs. Heap, HotSpot JIT optimization, and why GC pauses affect server tail latency.',
    handCodeRule: 'Run a small Java program with -Xlog:gc* and inspect heap/GC output.',
    recallPrompts: [
      'What is stored on a thread Stack vs. the shared JVM Heap?',
      'How does a JIT compiler decide which methods to compile to native machine code?',
      'Why can a Stop-The-World GC pause cause cascading timeouts in a microservice?',
    ],
    resources: [
      {
        title: 'Inside the JVM & Garbage Collection (Dev.java)',
        type: 'docs',
        url: 'https://dev.java/learn/jvm/',
        note: 'Official guide to JVM architecture, classloading, and GC.',
      },
    ],
  },
  {
    id: 'q1-petclinic-read',
    areaId: 'spring-anchor',
    quarter: 'Q1',
    weekTarget: 4,
    title: 'Spring PetClinic: Read & Extend a Real Codebase',
    summary:
      'Clone the official Spring reference app, trace request -> controller -> repository -> DB, and add a new REST endpoint + JUnit MockMvc test by hand.',
    handCodeRule: 'Add /api/owners/{id}/summary returning a Java record DTO without AI typing.',
    recallPrompts: [
      'What does @SpringBootApplication actually configure under the hood?',
      'Why should REST controllers return DTOs/records instead of JPA @Entity classes?',
      'How does Spring IoC/Dependency Injection wire beans at startup?',
    ],
    resources: [
      {
        title: 'spring-projects/spring-petclinic',
        type: 'repo',
        url: 'https://github.com/spring-projects/spring-petclinic',
        note: 'Official Spring Boot reference app—run with ./mvnw spring-boot:run.',
      },
      {
        title: 'Spring Guides: Building a RESTful Web Service',
        type: 'docs',
        url: 'https://spring.io/guides/gs/rest-service',
        note: 'Official reference for REST controllers and JSON serialization.',
      },
    ],
  },
  {
    id: 'q1-spring-validation-errors',
    areaId: 'spring-anchor',
    quarter: 'Q1',
    weekTarget: 6,
    title: 'Bean Validation, Global Exception Handling & Profiles',
    summary:
      'Build clean API contracts using @Valid, @RestControllerAdvice, ProblemDetail/error DTOs, and environment-specific application.yml profiles.',
    handCodeRule: 'Write custom validation + @RestControllerAdvice + MockMvc failure tests by hand.',
    recallPrompts: [
      'How does @RestControllerAdvice intercept exceptions across all controllers?',
      'What HTTP status codes distinguish 400 Bad Request, 401, 403, 404, and 409 Conflict?',
    ],
    resources: [
      {
        title: 'Spring Boot Reference: Web & Error Handling',
        type: 'docs',
        url: 'https://docs.spring.io/spring-boot/reference/web/servlet.html',
        note: 'Official Spring Boot servlet, validation, and error-handling docs.',
      },
    ],
  },
  {
    id: 'q1-spring-security-jwt',
    areaId: 'spring-anchor',
    quarter: 'Q1',
    weekTarget: 8,
    title: 'Spring Security Filter Chain & JWT Auth',
    summary:
      'Understand how SecurityFilterChain intercepts requests before your controller, BCrypt password hashing, stateless JWT verification, and role-based access.',
    handCodeRule: 'Implement register/login + OncePerRequestFilter JWT check in your own project.',
    recallPrompts: [
      'What is the difference between Authentication and Authorization in Spring Security?',
      'Why must passwords be hashed with BCrypt/Argon2 instead of SHA-256?',
      'What does a JWT signature prove, and what does it NOT encrypt?',
    ],
    resources: [
      {
        title: 'Spring Security Architecture Docs',
        type: 'docs',
        url: 'https://docs.spring.io/spring-security/reference/servlet/architecture.html',
        note: 'Explains DelegatingFilterProxy, FilterChainProxy, and SecurityContextHolder.',
      },
    ],
  },
  {
    id: 'q1-dsa-maintenance',
    areaId: 'dsa-core',
    quarter: 'Q1',
    weekTarget: 9,
    title: 'DSA Pattern Retention (No Starting Over)',
    summary:
      'Keep your 200+ solved problems sharp with 30 mins/day of core patterns (Two Pointers, Sliding Window, HashMap, Trees, BFS/DFS) while explaining complexity out loud.',
    handCodeRule: 'Write solutions in plain Java without IDE autocomplete; dry-run edge cases first.',
    recallPrompts: [
      'When do you choose Sliding Window vs. Prefix Sum + HashMap?',
      'What is the time & space complexity of BFS vs. DFS on a graph with V vertices and E edges?',
    ],
    resources: [
      {
        title: 'NeetCode 150 Roadmap',
        type: 'practice',
        url: 'https://neetcode.io/roadmap',
        note: 'Use strictly for pattern-by-pattern revision, not starting from zero.',
      },
    ],
  },
  {
    id: 'q1-anchor-project',
    areaId: 'spring-anchor',
    quarter: 'Q1',
    weekTarget: 12,
    title: 'Ship Q1 Anchor Project: Deployed Spring Boot + Postgres API',
    summary:
      'Build, test, containerize, and deploy one complete Issue/Expense Tracker REST API with PostgreSQL, Flyway migrations, JWT auth, and JUnit tests.',
    handCodeRule: 'Every controller, service, migration, and test written by hand. Deploy live.',
    recallPrompts: [
      'Walk through a request from HTTP arrival to Postgres commit and response.',
      'What was the hardest bug you hit while building this, and how did you debug it?',
    ],
    resources: [
      {
        title: 'Spring Initializr',
        type: 'tool',
        url: 'https://start.spring.io/',
        note: 'Generate with Web, Data JPA, Validation, Security, Flyway, PostgreSQL.',
      },
    ],
  },
]
