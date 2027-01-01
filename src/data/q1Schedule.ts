import { getDateForDayNumber, type DailyPlan, type DayTaskItem } from '../engine/schedule'
import type { ResourceItem } from '../engine/types'

const RES = {
  exercism: {
    title: 'Exercism Java Track',
    type: 'practice' as const,
    url: 'https://exercism.org/tracks/java',
    note: 'Local Gradle + JUnit exercises. AI autocomplete OFF.',
  },
  devJava: {
    title: 'Dev.java Official Guide',
    type: 'docs' as const,
    url: 'https://dev.java/learn/',
    note: 'Modern Java 17/21 language & JVM reference.',
  },
  proGit: {
    title: 'Pro Git — Ch. 10 Internals',
    type: 'docs' as const,
    url: 'https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain',
    note: 'Blobs, trees, commits, refs & reflog.',
  },
  gitBranching: {
    title: 'Learn Git Branching',
    type: 'practice' as const,
    url: 'https://learngitbranching.js.org/',
    note: 'Interactive rebase, reset & cherry-pick drills.',
  },
  jvmDocs: {
    title: 'Dev.java — Inside the JVM',
    type: 'docs' as const,
    url: 'https://dev.java/learn/jvm/',
    note: 'Classloading, Heap/Stack, JIT & Garbage Collection.',
  },
  petclinic: {
    title: 'spring-projects/spring-petclinic',
    type: 'repo' as const,
    url: 'https://github.com/spring-projects/spring-petclinic',
    note: 'Official Spring Boot reference codebase.',
  },
  springRest: {
    title: 'Spring REST Guide',
    type: 'docs' as const,
    url: 'https://spring.io/guides/gs/rest-service',
    note: 'Controllers, DTOs & Jackson serialization.',
  },
  springWebDocs: {
    title: 'Spring Boot Web & Validation',
    type: 'docs' as const,
    url: 'https://docs.spring.io/spring-boot/reference/web/servlet.html',
    note: 'Bean validation, @RestControllerAdvice & ProblemDetail.',
  },
  springSecDocs: {
    title: 'Spring Security Architecture',
    type: 'docs' as const,
    url: 'https://docs.spring.io/spring-security/reference/servlet/architecture.html',
    note: 'SecurityFilterChain, BCrypt & JWT filters.',
  },
  initializr: {
    title: 'Spring Initializr',
    type: 'tool' as const,
    url: 'https://start.spring.io/',
    note: 'Bootstrap Spring Boot + JPA + Flyway + Security.',
  },
  neetcode: {
    title: 'NeetCode 150 Roadmap',
    type: 'practice' as const,
    url: 'https://neetcode.io/roadmap',
    note: 'Pattern revision only (30m/day).',
  },
}

function day(
  dayNumber: number,
  areaId: string,
  sprintTitle: string,
  title: string,
  objective: string,
  tasks: Array<[string, number, boolean?]>,
  resources: ResourceItem[],
  unlocksTopicId?: string,
): DailyPlan {
  const dateISO = getDateForDayNumber(dayNumber)
  const formattedTasks: DayTaskItem[] = tasks.map(([text, minutes, handCode], idx) => ({
    id: `d${dayNumber}-t${idx + 1}`,
    text,
    minutes,
    handCode,
  }))
  return {
    dayNumber,
    dateISO,
    areaId,
    sprintTitle,
    title,
    objective,
    tasks: formattedTasks,
    resources,
    unlocksTopicId,
  }
}

export const Q1_DAILY_SCHEDULE: DailyPlan[] = [
  // DAY 0: Planning Day (Jan 1, 2027)
  day(
    0,
    'daily-tools',
    'Day 0 · Planning & Environment Setup',
    'Lock In Your 2027 Environment (No Coding Overwhelm Yet)',
    'Prepare your machine and disable AI autocomplete so Day 1 (tomorrow) starts with zero friction.',
    [
      ['Verify Java 17 or 21 installed (`java -version`) and Maven/Gradle working', 10],
      ['Install Exercism CLI and authenticate your account for the Java track', 15],
      ['Disable AI inline autocomplete (Copilot/Tab) in your IDE for Q1 hand-coding', 5],
      ['Clone `spring-projects/spring-petclinic` and verify `./mvnw test` passes locally', 15],
    ],
    [RES.exercism, RES.petclinic],
  ),

  // DAYS 1–7: Sprint 1 — Rewire Java Syntax & Collections by Hand
  day(
    1,
    'lang-runtime',
    'Sprint 1 · Rewire Java by Hand',
    'Exercism Kickoff: Basics, Strings & Control Flow',
    'Shake off months of rust by writing pure Java methods and passing JUnit tests yourself.',
    [
      ['Solve Exercism Java `lasagna` & `annalyns-infiltration` without AI typing', 45, true],
      ['Run `./gradlew test` locally and inspect JUnit failure output', 15],
      ['Revise 1 Array/Two-Pointer problem you previously solved (no autocomplete)', 30, true],
    ],
    [RES.exercism, RES.devJava],
  ),
  day(
    2,
    'lang-runtime',
    'Sprint 1 · Rewire Java by Hand',
    'Arrays, Loops & String Manipulation',
    'Build fluency with Java arrays, StringBuilder, and char indexing.',
    [
      ['Solve Exercism Java `bird-watcher` & `log-levels` by hand', 45, true],
      ['Write a small helper using `StringBuilder` and verify edge cases (empty/null)', 20, true],
      ['Revise 1 Sliding Window problem in Java and state its O(n) invariant out loud', 30, true],
    ],
    [RES.exercism, RES.neetcode],
  ),
  day(
    3,
    'lang-runtime',
    'Sprint 1 · Rewire Java by Hand',
    'OOP, Interfaces & Constructors',
    'Rewire class design, encapsulation, and interface contracts in Java.',
    [
      ['Solve Exercism Java `need-for-speed` & `wizards-and-warriors` by hand', 50, true],
      ['Refactor one class to use `record` or `final` fields where immutable', 20, true],
      ['Revise 1 Stack/Valid Parentheses DSA problem by hand', 25, true],
    ],
    [RES.exercism, RES.devJava],
  ),
  day(
    4,
    'lang-runtime',
    'Sprint 1 · Rewire Java by Hand',
    'Collections: HashMap, HashSet & equals/hashCode',
    'Master Java collection internals—one of the top Java interview filters.',
    [
      ['Implement a class with custom `equals()` and `hashCode()` and test it in a `HashSet`', 35, true],
      ['Solve Exercism Java `football-match-reports` or `salary-calculator` by hand', 40, true],
      ['Revise 1 HashMap frequency/Two-Sum variant without looking at solutions', 25, true],
    ],
    [RES.exercism, RES.devJava],
  ),
  day(
    5,
    'lang-runtime',
    'Sprint 1 · Rewire Java by Hand',
    'Java Streams, Lambdas & Optional',
    'Write clean declarative pipelines without abusing Optional.',
    [
      ['Rewrite 3 for-loops into `stream().filter().map().toList()` pipelines by hand', 30, true],
      ['Solve Exercism Java `cars-assemble` & `squeaky-clean` by hand', 45, true],
      ['Write down 3 rules for when NOT to use `Optional` (fields, params, collections)', 15],
    ],
    [RES.exercism, RES.devJava],
  ),
  day(
    6,
    'lang-runtime',
    'Sprint 1 · Rewire Java by Hand',
    'Exceptions, Checked vs. Unchecked & Try-with-Resources',
    'Handle failures cleanly instead of swallowing stack traces.',
    [
      ['Create a custom `RuntimeException` and `AutoCloseable` resource test in JUnit', 35, true],
      ['Solve 1 medium Exercism Java problem (`wizards-and-warriors-2` or `diamond`)', 45, true],
      ['Revise 1 Binary Search DSA problem by hand', 25, true],
    ],
    [RES.exercism, RES.devJava],
  ),
  day(
    7,
    'lang-runtime',
    'Sprint 1 · Rewire Java by Hand',
    'Week 1 Checkpoint: Master Java Syntax Topic & Recall',
    'Consolidate Week 1 so nothing decays before moving to Git & Daily Tools.',
    [
      ['Complete 1 timed 30-min Exercism Java exercise with zero AI & zero Google', 30, true],
      ['Mark "Rewire Java Syntax & Collections" as Mastered in DarkMap and write notes', 15],
      ['Review your Week 1 code and list 3 syntax habits you fixed', 15],
    ],
    [RES.exercism],
    'q1-java-rewire',
  ),

  // DAYS 8–14: Sprint 2 — Git Internals & Daily Tools
  day(
    8,
    'daily-tools',
    'Sprint 2 · Daily Tools & Git Internals',
    'Inside .git/objects: Blobs, Trees & Commits',
    'Understand how Git actually stores data using content addressing.',
    [
      ['Create a scratch repo, make 2 commits, and inspect `git cat-file -p HEAD`', 30],
      ['Read Pro Git Ch. 10 (Git Objects) and trace commit -> tree -> blob hashes', 35],
      ['Solve 1 Exercism Java exercise to keep hand-coding warm', 25, true],
    ],
    [RES.proGit, RES.exercism],
  ),
  day(
    9,
    'daily-tools',
    'Sprint 2 · Daily Tools & Git Internals',
    'Branches as Pointers, Merge vs. Rebase',
    'Stop fearing rebase conflicts by seeing what pointers actually move.',
    [
      ['Complete 4 levels of Learn Git Branching (rebase + cherry-pick)', 35],
      ['Practice `git rebase -i HEAD~3` (squash + reword) in a scratch repo', 30],
      ['Solve 1 Linked List DSA problem in Java by hand', 25, true],
    ],
    [RES.gitBranching, RES.proGit],
  ),
  day(
    10,
    'daily-tools',
    'Sprint 2 · Daily Tools & Git Internals',
    'Git Reflog Recovery & Reset Modes',
    'Know how to rescue any "lost" commit with reflog.',
    [
      ['Run `git reset --hard HEAD~2` in scratch repo, then recover using `git reflog`', 30],
      ['Document the difference between `--soft`, `--mixed`, and `--hard` in your notes', 20],
      ['Solve 1 Tree BFS/DFS DSA problem in Java by hand', 30, true],
    ],
    [RES.proGit, RES.neetcode],
  ),
  day(
    11,
    'daily-tools',
    'Sprint 2 · Daily Tools & Git Internals',
    'Maven Wrapper Lifecycle & Dependency Tree',
    'Understand how `./mvnw` compiles, tests, packages, and resolves transitive jars.',
    [
      ['Run `./mvnw dependency:tree` inside `spring-petclinic` and trace Spring Boot starters', 30],
      ['Inspect `target/` after `./mvnw clean package -DskipTests` vs full test run', 25],
      ['Solve 1 Exercism Java exercise by hand', 30, true],
    ],
    [RES.petclinic, RES.exercism],
  ),
  day(
    12,
    'daily-tools',
    'Sprint 2 · Daily Tools & Git Internals',
    'Terminal Fluency: Pipes, Grep, Curl & Exit Codes',
    'Debug servers and logs from the command line like a backend engineer.',
    [
      ['Practice `curl -i`, `grep -rn`, `find`, and `|` pipelines on local project logs', 35],
      ['Inspect process exit codes (`$LASTEXITCODE` / `$?`) and HTTP status codes', 20],
      ['Revise 1 Graph / BFS DSA problem in Java by hand', 30, true],
    ],
    [RES.proGit, RES.neetcode],
  ),
  day(
    13,
    'daily-tools',
    'Sprint 2 · Daily Tools & Git Internals',
    'Git Internals + Daily Tools Recall Check',
    'Lock in Git & tooling knowledge into your spaced-repetition queue.',
    [
      ['Explain out loud: content addressing, rebase vs merge, and reflog recovery', 20],
      ['Mark "Git Internals, Rebase & Reflog" as Mastered and complete any Due reviews', 20],
      ['Solve 1 Exercism Java exercise by hand', 30, true],
    ],
    [RES.proGit, RES.exercism],
    'q1-git-internals',
  ),
  day(
    14,
    'daily-tools',
    'Sprint 2 · Daily Tools & Git Internals',
    'Week 2 Review & Active Recall Sweep',
    'Zero new topics today—clear your Review Queue and verify retention >= 85%.',
    [
      ['Clear every item in the Anti-Forgetting Review Queue', 25],
      ['Re-solve 2 previously solved Java problems from scratch without hints', 40, true],
    ],
    [RES.exercism, RES.neetcode],
  ),

  // DAYS 15–21: Sprint 3 — JVM Memory, Bytecode, JIT & GC
  day(
    15,
    'lang-runtime',
    'Sprint 3 · JVM & Runtime Internals',
    'From .java to Bytecode: javap & Classloading',
    'See what `javac` actually produces before the JVM runs it.',
    [
      ['Compile a small Java class and inspect its bytecode with `javap -c -v`', 35],
      ['Read Dev.java JVM overview on Classloaders (Bootstrap, Platform, App)', 30],
      ['Revise 1 Recursion / Backtracking problem in Java by hand', 25, true],
    ],
    [RES.jvmDocs, RES.devJava],
  ),
  day(
    16,
    'lang-runtime',
    'Sprint 3 · JVM & Runtime Internals',
    'Stack Frames vs. Heap Memory',
    'Visualize exactly where local primitives, references, and objects live.',
    [
      ['Write a recursive function to trigger `StackOverflowError` and trace stack frames', 25, true],
      ['Write a loop allocating objects to observe Heap growth and `OutOfMemoryError`', 25, true],
      ['Solve 1 Exercism Java exercise by hand', 30, true],
    ],
    [RES.jvmDocs, RES.exercism],
  ),
  day(
    17,
    'lang-runtime',
    'Sprint 3 · JVM & Runtime Internals',
    'Garbage Collection & -Xlog:gc*',
    'Understand Young/Old gen, G1GC, and why GC pauses create server tail latency.',
    [
      ['Run a Java allocation stress test with `-Xmx128m -Xlog:gc*` and read pause times', 40, true],
      ['Summarize how reachability analysis (GC Roots) differs from reference counting', 20],
      ['Revise 1 Heap / PriorityQueue DSA problem in Java by hand', 30, true],
    ],
    [RES.jvmDocs, RES.neetcode],
  ),
  day(
    18,
    'lang-runtime',
    'Sprint 3 · JVM & Runtime Internals',
    'HotSpot JIT Compiler & Warmup',
    'Understand why Java servers start slower than C/Go but get faster under load.',
    [
      ['Read how HotSpot JIT profiles hot loops and compiles bytecode to native code', 35],
      ['Benchmark a tight loop over 10 iterations vs 1,000,000 iterations in Java', 30, true],
      ['Solve 1 Exercism Java exercise by hand', 25, true],
    ],
    [RES.jvmDocs, RES.exercism],
  ),
  day(
    19,
    'lang-runtime',
    'Sprint 3 · JVM & Runtime Internals',
    'Modern Java: Records, Sealed Classes & Pattern Matching',
    'Use Java 17/21 features cleanly for DTOs and domain models.',
    [
      ['Model an API response and domain result using `record` and `sealed interface`', 35, true],
      ['Practice `switch` pattern matching in Java 21', 25, true],
      ['Revise 1 Dynamic Programming (1D) DSA problem by hand', 30, true],
    ],
    [RES.devJava, RES.neetcode],
  ),
  day(
    20,
    'lang-runtime',
    'Sprint 3 · JVM & Runtime Internals',
    'JVM Checkpoint: Lock In Runtime Knowledge',
    'Test your recall on JVM internals and clear your review queue.',
    [
      ['Mark "JVM Memory, JIT & Garbage Collection" as Mastered and write key notes', 20],
      ['Clear all due items in the Anti-Forgetting Review Queue', 25],
      ['Solve 1 Exercism Java exercise by hand', 30, true],
    ],
    [RES.jvmDocs, RES.exercism],
    'q1-jvm-runtime',
  ),
  day(
    21,
    'spring-anchor',
    'Sprint 3 · JVM & Runtime Internals',
    'Bridge Day: Boot Spring PetClinic & Read Startup Logs',
    'Connect JVM classloading + Spring Boot auto-configuration.',
    [
      ['Run `./mvnw spring-boot:run` in `spring-petclinic` with `--debug` to see AutoConfig report', 40],
      ['Open `http://localhost:8080` and inspect `PetClinicApplication.java`', 25],
    ],
    [RES.petclinic],
  ),

  // DAYS 22–31: Sprint 4 — Spring PetClinic Immersion & Hand-Coded Extensions
  day(
    22,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Trace OwnerController -> Repository -> H2 End-to-End',
    'Read a real Spring Boot codebase like a Day-1 backend hire.',
    [
      ['Read `OwnerController.java`, `OwnerRepository.java`, and `Owner.java` line-by-line', 45],
      ['Draw the request flow on paper: HTTP -> DispatcherServlet -> Controller -> JPA -> H2', 20],
      ['Revise 1 Array/Map DSA problem by hand', 25, true],
    ],
    [RES.petclinic, RES.springRest],
  ),
  day(
    23,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Spring IoC Container & Bean Lifecycle',
    'Understand constructor injection vs field injection and singleton bean scope.',
    [
      ['List all beans injected into `OwnerController` and trace where each is defined', 30],
      ['Explain why constructor injection is preferred over `@Autowired` field injection', 20],
      ['Solve 1 Exercism Java exercise by hand', 30, true],
    ],
    [RES.petclinic, RES.springRest],
  ),
  day(
    24,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Build Ticket #1: Add REST Endpoint Returning a Record DTO',
    'Write your first Spring Boot REST endpoint in PetClinic completely by hand.',
    [
      ['Create `OwnerSummaryDto` as a Java `record` (id, fullName, petCount, city)', 20, true],
      ['Add `GET /api/owners/{id}/summary` in a new `@RestController` returning `ResponseEntity`', 45, true],
      ['Test it live with `curl -i http://localhost:8080/api/owners/1/summary`', 15],
    ],
    [RES.petclinic, RES.springRest],
  ),
  day(
    25,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Build Ticket #2: Write JUnit + MockMvc Tests by Hand',
    'Prove your endpoint works for both 200 OK and 404 Not Found.',
    [
      ['Write a `@WebMvcTest` with `MockMvc` asserting JSON fields for valid owner ID', 45, true],
      ['Add a negative test asserting `404` when owner ID does not exist', 25, true],
      ['Run `./mvnw test` and confirm green build', 15],
    ],
    [RES.petclinic, RES.springWebDocs],
  ),
  day(
    26,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Bean Validation (@Valid) & Global Exception Handler',
    'Never let raw stack traces or unvalidated payloads hit your database.',
    [
      ['Create a `CreatePetRequest` record with `@NotBlank`, `@PastOrPresent` annotations', 25, true],
      ['Add `@RestControllerAdvice` handling `MethodArgumentNotValidException` -> 400 JSON', 45, true],
      ['Test invalid input with `curl` and verify clean field error messages', 15],
    ],
    [RES.springWebDocs, RES.petclinic],
  ),
  day(
    27,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Spring Data JPA Queries & @Transactional Boundaries',
    'Understand derived queries, `@Query`, and what `@Transactional` actually does.',
    [
      ['Write a custom `@Query` in `OwnerRepository` and inspect generated SQL (`show-sql=true`)', 40, true],
      ['Note how Spring creates dynamic proxies for `@Transactional` methods', 20],
      ['Revise 1 Tree/BST DSA problem in Java by hand', 25, true],
    ],
    [RES.petclinic, RES.springWebDocs],
  ),
  day(
    28,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Spring Boot Profiles & Externalized Config',
    'Separate local H2 dev config from production PostgreSQL config cleanly.',
    [
      ['Inspect `application.properties` / `application-postgres.properties` in PetClinic', 30],
      ['Practice overriding config via environment variables (`SPRING_PROFILES_ACTIVE`)', 25],
      ['Clear all due items in your Anti-Forgetting Review Queue', 25],
    ],
    [RES.petclinic, RES.springWebDocs],
  ),
  day(
    29,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'MockMvc & Mockito Unit Testing Deep Dive',
    'Test service-layer business rules in isolation with Mockito.',
    [
      ['Write a pure JUnit 5 + `@ExtendWith(MockitoExtension.class)` test for a service method', 45, true],
      ['Verify `verify(repo, times(1)).save(...)` and exception paths', 25, true],
    ],
    [RES.springWebDocs],
  ),
  day(
    30,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Month 1 Checkpoint: Lock In PetClinic & Validation Topics',
    'Mark your Spring Boot foundation topics mastered and review everything from Jan.',
    [
      ['Mark "Spring PetClinic" and "Bean Validation & Exception Handling" as Mastered', 15],
      ['Run a full Spaced-Recall sweep of all Month 1 topics', 30],
      ['Commit your PetClinic extensions cleanly to your own GitHub fork', 20],
    ],
    [RES.petclinic],
    'q1-petclinic-read',
  ),
  day(
    31,
    'spring-anchor',
    'Sprint 4 · Spring PetClinic Immersion',
    'Bootstrap Your Q1 Anchor API Project',
    'Generate your own standalone production-style Spring Boot + Postgres API.',
    [
      ['Choose your Q1 Anchor API (Issue Tracker OR Expense Splitter)', 15],
      ['Generate project on `start.spring.io` (Web, JPA, Validation, Security, Flyway, Postgres)', 20],
      ['Push initial skeleton to GitHub and verify `/actuator/health` returns `UP`', 30, true],
    ],
    [RES.initializr],
    'q1-spring-validation-errors',
  ),

  // DAYS 32–45: Sprint 5 — Anchor API Part 1 (Postgres, Flyway, Domain & CRUD)
  ...Array.from({ length: 14 }, (_, i): DailyPlan => {
    const d = 32 + i
    const subPlans: Array<[string, string, Array<[string, number, boolean?]>]> = [
      [
        'Docker Compose PostgreSQL + Flyway V1 Migration',
        'Run real Postgres locally and version-control your schema with Flyway.',
        [
          ['Write `compose.yaml` with PostgreSQL 16 and configure `application.yml`', 30, true],
          ['Write `V1__init_schema.sql` with `users`, `projects`/`groups`, and foreign keys', 45, true],
        ],
      ],
      [
        'Design JPA Entities Matching Flyway Tables',
        'Keep `ddl-auto: validate` so Hibernate verifies your SQL schema strictly.',
        [
          ['Write `@Entity` classes with proper `@Table`, `@Column`, and `Instant` timestamps', 45, true],
          ['Boot app with `spring.jpa.hibernate.ddl-auto=validate` and fix any mismatch', 25, true],
        ],
      ],
      [
        'Repository Layer & Custom Queries',
        'Write clean Spring Data JPA repositories with pagination support.',
        [
          ['Create repository interfaces using `Page<T>` and `Pageable`', 35, true],
          ['Revise 1 HashMap/Sliding Window DSA problem in Java by hand', 30, true],
        ],
      ],
      [
        'Service Layer & Business Invariants',
        'Put business rules in `@Service`, never inside controllers.',
        [
          ['Implement core create/update service methods with `@Transactional`', 50, true],
          ['Throw domain-specific `RuntimeException`s (NotFound, Conflict, Forbidden)', 25, true],
        ],
      ],
      [
        'REST Controllers & Request/Response Records',
        'Expose clean RESTful endpoints with strict DTO boundaries.',
        [
          ['Build `@RestController` endpoints with `@Valid` request records & response DTOs', 50, true],
          ['Test all endpoints via `curl` against real Postgres', 20],
        ],
      ],
      [
        'Global Error Handling with ProblemDetail (RFC 9457)',
        'Return consistent machine-readable error payloads across your entire API.',
        [
          ['Implement `@RestControllerAdvice` returning `ProblemDetail` for 400, 404, 409', 45, true],
          ['Clear all due items in your Anti-Forgetting Review Queue', 25],
        ],
      ],
      [
        'Week 6 Checkpoint: Service Unit Tests (JUnit + Mockito)',
        'Cover happy paths and edge-case failures in your service layer.',
        [
          ['Write 6+ JUnit 5 + Mockito tests covering domain rules and exceptions', 55, true],
          ['Revise 1 Graph/Tree DSA problem by hand', 25, true],
        ],
      ],
      [
        'Pagination, Sorting & Filtering Endpoint',
        'Handle real list endpoints without loading entire tables into memory.',
        [
          ['Add status/date filtering + `Pageable` sorting to your main list endpoint', 45, true],
          ['Inspect generated SQL `LIMIT/OFFSET` in logs', 20],
        ],
      ],
      [
        'Non-Trivial Domain Feature (Workflow / Balance Math)',
        'Build the signature feature that interviewers will ask you to explain.',
        [
          ['Implement state transitions (e.g. Ticket lifecycle OR Expense balance settlement)', 60, true],
          ['Write unit tests proving edge cases (zero/negative/invalid transition)', 30, true],
        ],
      ],
      [
        'Integration Tests with H2/Postgres Test Profile',
        'Test Controller -> Service -> Repository -> DB together.',
        [
          ['Write `@SpringBootTest` + `MockMvc` end-to-end tests for your core feature', 55, true],
          ['Verify `./mvnw test` passes cleanly', 15],
        ],
      ],
      [
        'Mid-Q1 Application Prep: Clean GitHub README & Resume Bullet',
        'Turn your working API into crisp, defensible resume proof.',
        [
          ['Write an architecture diagram & API table in `README.md`', 35],
          ['Draft 3 impact-focused resume bullets for your Anchor API', 25],
        ],
      ],
      [
        'Apply Sprint Begins: First 5 Targeted Java Backend Applications',
        'Start applying while building—never wait for "perfection".',
        [
          ['Apply to 5 Java / Spring Boot / Backend fresher roles or ask for referrals', 35],
          ['Revise 2 DSA patterns (Two Pointers + Stack) in Java by hand', 35, true],
        ],
      ],
      [
        'Audit SQL Queries & Indexes in Your Anchor API',
        'Check for N+1 queries before adding Spring Security.',
        [
          ['Enable SQL logging and verify list endpoints do not fire N+1 queries', 40],
          ['Add `V2__add_indexes.sql` Flyway migration for foreign/filter columns', 30, true],
        ],
      ],
      [
        'Sprint 5 Recall & Review Sweep',
        'Protect everything you built in Weeks 1–6 from memory decay.',
        [
          ['Clear all due items in the Anti-Forgetting Review Queue', 30],
          ['Explain your Anchor API schema & endpoints out loud in 3 minutes', 20],
        ],
      ],
    ]
    const [title, objective, tasks] = subPlans[i]
    return day(
      d,
      'spring-anchor',
      'Sprint 5 · Anchor API (Postgres + Flyway + Domain)',
      title,
      objective,
      tasks,
      [RES.initializr, RES.springWebDocs],
    )
  }),

  // DAYS 46–60: Sprint 6 — Spring Security, JWT & Hardening
  ...Array.from({ length: 15 }, (_, i): DailyPlan => {
    const d = 46 + i
    const subPlans: Array<[string, string, Array<[string, number, boolean?]>, string?]> = [
      [
        'Spring Security Architecture & Filter Chain',
        'Understand how `SecurityFilterChain` intercepts every HTTP request before controllers.',
        [
          ['Read Spring Security Servlet Architecture docs (`DelegatingFilterProxy`)', 35],
          ['Add `spring-boot-starter-security` and configure stateless session policy', 35, true],
        ],
      ],
      [
        'BCrypt Password Hashing & User Registration',
        'Store passwords safely and reject duplicate emails with 409 Conflict.',
        [
          ['Configure `BCryptPasswordEncoder` bean and build `POST /api/auth/register`', 50, true],
          ['Apply to 5 Java backend roles', 25],
        ],
      ],
      [
        'JWT Signing & Verification Utility',
        'Build a clean JWT service that signs claims and validates expiration/signature.',
        [
          ['Implement `JwtService` (generate token, extract username, validate signature)', 55, true],
          ['Write unit tests for valid, expired, and tampered tokens', 25, true],
        ],
      ],
      [
        'OncePerRequestFilter & SecurityContextHolder',
        'Authenticate incoming Bearer tokens on every request without sessions.',
        [
          ['Write `JwtAuthenticationFilter extends OncePerRequestFilter` by hand', 55, true],
          ['Test protected endpoints returning `401` without token and `200` with token', 25],
        ],
      ],
      [
        'Login Endpoint & Role-Based Authorization',
        'Enforce ownership/role rules so users cannot mutate others’ data.',
        [
          ['Implement `POST /api/auth/login` using `AuthenticationManager`', 40, true],
          ['Add `@PreAuthorize` / ownership check on update & delete endpoints', 35, true],
        ],
      ],
      [
        'Security Integration Tests (MockMvc + JWT)',
        'Prove auth boundaries cannot be bypassed.',
        [
          ['Write MockMvc tests for 401 unauthenticated, 403 wrong user, 200 authorized', 50, true],
          ['Clear due items in Anti-Forgetting Review Queue', 25],
        ],
      ],
      [
        'Lock In Spring Security & JWT Topic',
        'Solidify auth fundamentals into long-term spaced repetition.',
        [
          ['Mark "Spring Security Filter Chain & JWT Auth" as Mastered', 15],
          ['Revise 2 DSA problems (Binary Search + Trees) by hand', 35, true],
          ['Apply to 5 Java backend roles', 25],
        ],
        'q1-spring-security-jwt',
      ],
      [
        'DSA Pattern Day: Sliding Window & Prefix Sums',
        'Keep your 200-problem DSA foundation sharp for technical rounds.',
        [
          ['Solve 2 Sliding Window / Prefix Sum problems in Java by hand', 50, true],
          ['Apply to 5 Java backend roles', 25],
        ],
      ],
      [
        'DSA Pattern Day: Trees, Recursion & BFS/DFS',
        'Practice thinking out loud while coding tree/graph traversals.',
        [
          ['Solve 2 Tree/Graph problems in Java while narrating your steps out loud', 50, true],
          ['Mark "DSA Pattern Retention" as Mastered', 15],
        ],
        'q1-dsa-maintenance',
      ],
      [
        'Write Production Dockerfile (Multi-Stage Build)',
        'Package your Spring Boot JAR cleanly into a slim container image.',
        [
          ['Write a multi-stage `Dockerfile` (Maven build stage -> JRE 21 runtime stage)', 45, true],
          ['Build image locally and run it connected to Postgres', 30],
        ],
      ],
      [
        'Deploy Anchor API + Postgres Live',
        'Put a real live URL on your resume (Render / Railway / Fly.io + Neon/Supabase).',
        [
          ['Configure environment variables (`DATABASE_URL`, `JWT_SECRET`) securely', 30],
          ['Deploy and verify live `/actuator/health` + `/api/auth/login` via `curl`', 45],
        ],
      ],
      [
        'OpenAPI / Swagger Docs + Live Demo Examples',
        'Make it effortless for recruiters and interviewers to test your live API.',
        [
          ['Add `springdoc-openapi` and verify `/swagger-ui.html` works cleanly', 35, true],
          ['Add copy-paste `curl` walkthrough to `README.md`', 25],
        ],
      ],
      [
        'Lock In Anchor Project Milestone',
        'Official Q1 Anchor API shipped and live.',
        [
          ['Mark "Ship Q1 Anchor Project" as Mastered in DarkMap', 15],
          ['Apply to 8 targeted Java/Spring Boot roles with your live repo & URL', 40],
        ],
        'q1-anchor-project',
      ],
      [
        'Core Java & OOPs Interview Drill',
        'Eliminate the exact core-CS gaps that cause fresher rejections.',
        [
          ['Answer out loud: `HashMap` internals, `String` pool, `final/finally/finalize`, SOLID', 35],
          ['Solve 1 DSA problem by hand', 30, true],
        ],
      ],
      [
        'Sprint 6 Recall & Review Sweep',
        'Clear every due card so nothing from Weeks 1–9 fades.',
        [
          ['Clear all due items in the Anti-Forgetting Review Queue', 30],
          ['Review your Anchor API code end-to-end and note any weak spots', 25],
        ],
      ],
    ]
    const [title, objective, tasks, unlocks] = subPlans[i]
    return day(
      d,
      d === 53 || d === 54 ? 'dsa-core' : 'spring-anchor',
      'Sprint 6 · Spring Security, Docker & Live Deploy',
      title,
      objective,
      tasks,
      [RES.springSecDocs, RES.neetcode],
      unlocks,
    )
  }),

  // DAYS 61–75: Sprint 7 — Interview Defense, Core SQL & OSS Warmup
  ...Array.from({ length: 15 }, (_, i): DailyPlan => {
    const d = 61 + i
    return day(
      d,
      i % 3 === 0 ? 'dsa-core' : 'spring-anchor',
      'Sprint 7 · Interview Defense & Job Pipeline',
      `Day ${d}: Mock Defense, DSA Warmup & Targeted Applications`,
      'Convert your shipped Q1 skills into interview passes and real offers.',
      [
        [
          i % 2 === 0
            ? 'Practice 5-minute live walkthrough of your Anchor API (Auth, Flyway, DTOs, Tests)'
            : 'Drill 5 core CS/SQL questions (ACID, Indexes, JOINs, HTTP codes, Spring IoC) out loud',
          30,
        ],
        ['Solve 1–2 DSA pattern problems in Java by hand (explain complexity out loud)', 35, true],
        ['Send 5–10 targeted Java backend applications / LinkedIn referral messages', 35],
      ],
      [RES.neetcode, RES.springWebDocs],
    )
  }),

  // DAYS 76–89: Sprint 8 — Final Q1 Consolidation & Q2 Readiness
  ...Array.from({ length: 14 }, (_, i): DailyPlan => {
    const d = 76 + i
    const isLast = d === 89
    return day(
      d,
      isLast ? 'daily-tools' : 'spring-anchor',
      'Sprint 8 · Q1 Lock-In & Q2 Readiness',
      isLast
        ? 'Day 89 · Q1 Final Review & Q2 Unlock Prep'
        : `Day ${d}: Spaced Recall, Coding Polish & Applications`,
      isLast
        ? 'Audit all 8 Q1 topics at >= 80% retention and prepare to unlock Q2 (Databases, Networking, Concurrency).'
        : 'Keep daily coding, spaced recall, and job applications steady through the end of Q1.',
      isLast
        ? [
            ['Clear 100% of due items in the Anti-Forgetting Review Queue', 30],
            ['Review your Q1 notes and export a JSON backup of your Q1 progress', 15],
            ['Prepare to unlock Q2 (Database Internals, Networking & Concurrency) on April 1', 15],
          ]
        : [
            ['Clear due items in Anti-Forgetting Review Queue', 20],
            ['Write 1 small improvement or extra test in PetClinic / Anchor API by hand', 40, true],
            ['Send 5 targeted Java/Spring Boot applications or follow-ups', 30],
          ],
      [RES.petclinic, RES.exercism],
    )
  }),
]
