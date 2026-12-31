import type { LessonContent, SubjectItem } from "@/types/companion";

export const ACADEMY_SUBJECTS: SubjectItem[] = [
  {
    slug: "python",
    title: "Python Programming",
    shortTitle: "Python",
    description:
      "Master Python from first principles: variables, control flow, data structures, functions, OOP, files, and clean problem solving.",
    phase: "Jan – Feb 2027",
    color: "sky",
    estimatedWeeks: 6,
    modules: [
      "Week 1 (Jan 1–7): Basics & Control Flow",
      "Week 2 (Jan 8–14): Loops & Data Structures",
      "Week 3 (Jan 15–21): Functions, Strings & Functional Tools",
      "Week 4 (Jan 22–28): OOP, Exceptions, Files & Modules",
      "Mini-Project (Jan 29–31): Personal Study Tracker",
    ],
  },
  {
    slug: "math-for-ai",
    title: "Mathematics for AI",
    shortTitle: "Math for AI",
    description:
      "Intuition-first linear algebra, vectors, matrices, derivatives, and gradients that power modern neural networks.",
    phase: "Mar – Apr 2027",
    color: "yellow",
    estimatedWeeks: 3,
    modules: ["Vectors & Dot Products", "Matrix Operations", "Calculus & Gradients"],
  },
  {
    slug: "statistics",
    title: "Statistics and Probability",
    shortTitle: "Statistics",
    description:
      "Distributions, Bayes theorem, hypothesis testing, variance, and correlation for reasoning with uncertain data.",
    phase: "Mar – Apr 2027",
    color: "mint",
    estimatedWeeks: 3,
    modules: ["Descriptive Statistics", "Probability & Bayes", "Inference & Metrics"],
  },
  {
    slug: "machine-learning",
    title: "Machine Learning",
    shortTitle: "Machine Learning",
    description:
      "Supervised and unsupervised algorithms, feature engineering, cross-validation, and evaluation with scikit-learn.",
    phase: "Mar – Apr 2027",
    color: "pink",
    estimatedWeeks: 5,
    modules: ["ML Workflow & Splits", "Regression & Classification", "Trees, Ensembles & Tuning"],
  },
  {
    slug: "deep-learning",
    title: "Deep Learning",
    shortTitle: "Deep Learning",
    description:
      "Perceptrons, backpropagation, CNNs, sequence models, attention mechanisms, and PyTorch fundamentals.",
    phase: "May – Jun 2027",
    color: "coral",
    estimatedWeeks: 6,
    modules: ["Neural Network Basics", "PyTorch Training Loops", "Attention & Transformers"],
  },
  {
    slug: "generative-ai",
    title: "Generative AI",
    shortTitle: "Gen AI",
    description:
      "How generative models create text, images, and code, plus prompt patterns and practical generation workflows.",
    phase: "Jul – Aug 2027",
    color: "yellow",
    estimatedWeeks: 4,
    modules: ["Tokenization & Sampling", "Prompt Engineering", "Multimodal Pipelines"],
  },
  {
    slug: "llms",
    title: "Large Language Models",
    shortTitle: "LLMs",
    description:
      "Context windows, embeddings, RAG, fine-tuning trade-offs, and structured outputs for reliable LLM apps.",
    phase: "Jul – Aug 2027",
    color: "sky",
    estimatedWeeks: 4,
    modules: ["LLM Architecture Intuition", "Embeddings & Semantic Search", "RAG & Evaluation"],
  },
  {
    slug: "agentic-ai",
    title: "Agentic AI",
    shortTitle: "Agentic AI",
    description:
      "Tool use, memory, planning loops, LangGraph workflows, multi-agent coordination, and production guardrails.",
    phase: "Sep – Oct 2027",
    color: "mint",
    estimatedWeeks: 8,
    modules: ["Tool Calling & State", "Planning & Memory", "Multi-Agent Systems"],
  },
  {
    slug: "ai-engineering",
    title: "AI Engineering",
    shortTitle: "AI Engineering",
    description:
      "Testing, tracing, caching, cost/latency budgeting, prompt versioning, and reliable backend APIs for AI systems.",
    phase: "Nov – Dec 2027",
    color: "pink",
    estimatedWeeks: 4,
    modules: ["System Design & APIs", "Observability & Evals", "Safety & Reliability"],
  },
  {
    slug: "deployment",
    title: "Deployment and Production",
    shortTitle: "Deployment",
    description:
      "Shipping AI applications safely with Docker, CI/CD, Vercel, environment secrets, monitoring, and rollback habits.",
    phase: "Nov – Dec 2027",
    color: "coral",
    estimatedWeeks: 4,
    modules: ["Containers & Config", "Cloud Deployment", "Monitoring & Iteration"],
  },
];

export const ANNUAL_ROADMAP = [
  {
    id: "phase-1",
    months: "January – February",
    title: "Python Foundations & Problem Solving",
    color: "sky" as const,
    focus: "90 min Python + 30 min TCS NQT daily",
    objectives: [
      "Master Python syntax, data structures, functions, OOP, files, and modules",
      "Build Personal Study Tracker CLI mini-project (Jan 29–31)",
      "Establish consistent TCS NQT aptitude & coding habit",
    ],
    projectGoal: "Personal Study Tracker & Python Calculator",
  },
  {
    id: "phase-2",
    months: "March – April",
    title: "Mathematics, Statistics & Machine Learning",
    color: "mint" as const,
    focus: "Vectors, probability, pandas, scikit-learn",
    objectives: [
      "Build intuition for vectors, matrices, gradients, and Bayes theorem",
      "Train and evaluate regression & classification models without data leakage",
      "Continue timed TCS NQT practice across all 4 sections",
    ],
    projectGoal: "ML Prediction App & Data Analysis Notebook",
  },
  {
    id: "phase-3",
    months: "May – June",
    title: "Deep Learning & Neural Networks",
    color: "yellow" as const,
    focus: "Backpropagation, PyTorch, Transformers intuition",
    objectives: [
      "Understand forward pass, loss functions, and gradient descent",
      "Write clean PyTorch training loops and inspect learning curves",
      "Understand self-attention as the bridge to modern LLMs",
    ],
    projectGoal: "Neural Text Classifier / Image Baseline",
  },
  {
    id: "phase-4",
    months: "July – August",
    title: "Generative AI & Large Language Models",
    color: "pink" as const,
    focus: "Prompting, structured outputs, embeddings, RAG",
    objectives: [
      "Build reliable prompt templates with JSON schema validation",
      "Implement semantic search with embeddings and vector databases",
      "Evaluate LLM answers for faithfulness and grounding",
    ],
    projectGoal: "RAG-Based AI Question Answering System",
  },
  {
    id: "phase-5",
    months: "September – October",
    title: "Agentic AI Specialization",
    color: "mint" as const,
    focus: "Tool calling, memory, LangChain, LangGraph, multi-agent",
    objectives: [
      "Design stateful agent graphs with retries and human-in-the-loop checkpoints",
      "Add short-term and long-term memory safely",
      "Build evaluation harnesses and guardrails for tool calls",
    ],
    projectGoal: "AI Research Agent & Multi-Agent Workflow",
  },
  {
    id: "phase-6",
    months: "November – December",
    title: "Real-World AI Engineering & Deployment",
    color: "coral" as const,
    focus: "Production APIs, observability, portfolio polish",
    objectives: [
      "Deploy full-stack AI apps securely with proper env management",
      "Instrument tracing, latency checks, and regression evaluations",
      "Complete final portfolio and TCS NQT mock test sprints",
    ],
    projectGoal: "Personal AI Learning Assistant (Production)",
  },
];

export const JANUARY_NQT_ROUTINE = [
  { day: "Monday", area: "Quantitative Aptitude", focus: "Number system, divisibility, LCM/HCF (30 min)" },
  { day: "Tuesday", area: "Logical Reasoning", focus: "Number series & coding-decoding patterns (30 min)" },
  { day: "Wednesday", area: "Verbal Ability", focus: "Grammar rules, subject-verb agreement & 1 RC passage (30 min)" },
  { day: "Thursday", area: "Basic Coding", focus: "Python loops, string slicing & pattern problems (30 min)" },
  { day: "Friday", area: "Quantitative Aptitude", focus: "Percentages, profit & loss, ratio basics (30 min)" },
  { day: "Saturday", area: "Logical & Verbal Mix", focus: "Blood relations, directions & sentence correction (30 min)" },
  { day: "Sunday", area: "Timed Mini-Review", focus: "15-question timed drill + error notebook review (30 min)" },
];

export const LESSONS: LessonContent[] = [
  {
    id: "py-01-intro-variables",
    subjectSlug: "python",
    moduleTitle: "Week 1 (Jan 1–7): Basics & Control Flow",
    order: 1,
    title: "Introduction to Python, Variables & Data Types",
    estimatedMinutes: 90,
    weekLabel: "Jan 1–2",
    objectives: [
      "Explain why Python is the primary language for AI engineering",
      "Create and update variables with clean, readable names",
      "Distinguish between int, float, str, and bool data types",
      "Inspect types using type() and display output using f-strings",
    ],
    introduction:
      "Every AI agent, data pipeline, and automation script starts with one simple skill: storing information and manipulating it cleanly. Think of Python variables as labeled sticky notes inside your computer's notebook.",
    detailedTheory: [
      "Python is an interpreted, high-level programming language known for readability. Instead of fighting punctuation, you can focus on solving the problem clearly—which is why PyTorch, LangChain, LangGraph, and nearly every AI framework are built in Python.",
      "A variable connects a human-readable name to a value stored in memory. In Python, you do not declare the type beforehand (dynamic typing): Python infers whether the value is an integer (int), decimal number (float), text string (str), or True/False flag (bool).",
      "Good variable names follow snake_case (lowercase words separated by underscores), like study_minutes or target_score. Clear names make debugging dramatically easier when your projects grow.",
    ],
    simpleExplanation:
      "Imagine a kitchen jar with a label 'coffee' on it. The label is the variable name, and what is inside is the value. You can refill the jar with a new value anytime, and type() lets you peek inside to check what kind of ingredient it holds.",
    realWorldExamples: [
      "Tracking your daily 2-hour study target: daily_target_minutes = 120 (int)",
      "Recording quiz accuracy: accuracy = 87.5 (float)",
      "Storing your current lesson title: lesson_name = 'Variables' (str)",
      "Checking if today's task is finished: is_completed = True (bool)",
    ],
    terminology: [
      { term: "Variable", meaning: "A named reference pointing to a value stored in memory." },
      { term: "Data Type", meaning: "The category of a value: int, float, str, bool, etc." },
      { term: "Dynamic Typing", meaning: "Python determines the type automatically from the assigned value." },
      { term: "f-string", meaning: "A formatted string starting with f\"...\" that embeds variables inside {}." },
    ],
    visualFlow: ["Choose clear name", "Assign value with =", "Python detects type", "Read or update via name"],
    codeExample: {
      language: "python",
      title: "study_profile.py",
      code: `learner = "Karthika"
daily_minutes = 120
python_ratio = 0.75
ready_for_2027 = True

python_minutes = int(daily_minutes * python_ratio)
print(f"{learner}: {python_minutes} min Python / {daily_minutes} min total")
print(type(python_minutes), type(python_ratio), type(ready_for_2027))`,
    },
    lineByLine: [
      { line: 'learner = "Karthika"', explanation: "Stores text (str) under the variable name learner." },
      { line: "daily_minutes = 120", explanation: "Stores a whole number (int) for your 2-hour target." },
      { line: "python_ratio = 0.75", explanation: "Stores a decimal number (float) representing 75% time." },
      { line: "ready_for_2027 = True", explanation: "Stores a boolean (bool). Note the capital T in True." },
      { line: "python_minutes = int(daily_minutes * python_ratio)", explanation: "Multiplies 120 * 0.75 = 90.0 and converts it to integer 90." },
      { line: "print(f\"{learner}: ...\")", explanation: "Uses an f-string to format variables cleanly into readable output." },
    ],
    practiceExercises: [
      "Create variables for your goal, daily AI minutes (90), and TCS NQT minutes (30), then print the total.",
      "Convert a temperature from Celsius to Fahrenheit using float arithmetic.",
      "Try assigning a string to a variable and inspect its type with type().",
    ],
    knowledgeCheck: {
      id: "kc-py-01",
      question: "What does type(90.0) return in Python?",
      options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'number'>"],
      correctIndex: 1,
      explanation: "Any number written with a decimal point like 90.0 is stored as a float in Python.",
      topicTag: "Data Types",
    },
    finalAssessment: [
      {
        id: "fa-py-01-1",
        question: "Which variable name follows Python's recommended naming convention?",
        options: ["2027Goal", "study-minutes", "daily_study_minutes", "Daily Study"],
        correctIndex: 2,
        explanation: "Python uses snake_case and cannot start variable names with a digit or contain spaces/hyphens.",
        topicTag: "Variables",
      },
      {
        id: "fa-py-01-2",
        question: "Which data type represents a True or False condition?",
        options: ["str", "bool", "int", "float"],
        correctIndex: 1,
        explanation: "Booleans (bool) represent logical truth values: True or False.",
        topicTag: "Data Types",
      },
    ],
  },
  {
    id: "py-02-io-operators-conditionals",
    subjectSlug: "python",
    moduleTitle: "Week 1 (Jan 1–7): Basics & Control Flow",
    order: 2,
    title: "Input, Output, Type Conversion & Conditionals",
    estimatedMinutes: 90,
    weekLabel: "Jan 3–7",
    objectives: [
      "Read user input safely using input() and convert types using int() or float()",
      "Apply arithmetic, comparison, and logical operators",
      "Control program decisions using if, elif, and else blocks",
    ],
    introduction:
      "Programs become truly useful when they respond to input and make decisions. Conditionals let your code behave like a smart checklist—taking different paths depending on the situation.",
    detailedTheory: [
      "input() always returns a string (str), even when the user types digits like 45. If you want to add or compare numbers, convert the text explicitly with int() or float().",
      "Comparison operators (==, !=, >, <, >=, <=) produce booleans (True/False). Logical operators (and, or, not) combine multiple checks.",
      "Python uses indentation (4 spaces) instead of curly braces to define which lines belong inside an if, elif, or else branch.",
    ],
    simpleExplanation:
      "Think of if / elif / else like traffic lights: if green, go; elif yellow, slow down; else stop. Only the first matching branch runs.",
    realWorldExamples: [
      "Checking whether daily study target (120 min) is achieved",
      "Routing an AI agent response when confidence score < 0.7",
      "Calculating pass/fail status on a TCS NQT practice quiz",
    ],
    terminology: [
      { term: "Type Casting", meaning: "Converting a value from one type to another, e.g., int('90')." },
      { term: "Indentation", meaning: "Leading spaces (4 spaces standard) defining a code block in Python." },
      { term: "Modulo (%)", meaning: "Returns the remainder after division, very useful in coding questions." },
    ],
    visualFlow: ["Read input() text", "Convert to int/float", "Evaluate condition", "Run matching branch"],
    codeExample: {
      language: "python",
      title: "daily_check.py",
      code: `minutes = int(input("Minutes studied today: "))

if minutes >= 120:
    print("Target complete. Great consistency!")
elif minutes >= 60:
    print(f"Good progress! {120 - minutes} minutes left.")
else:
    print("Every small session counts. Keep going.")`,
    },
    lineByLine: [
      { line: 'minutes = int(input("Minutes studied today: "))', explanation: "Reads text from keyboard and converts it to an integer." },
      { line: "if minutes >= 120:", explanation: "Checks the highest condition first." },
      { line: "elif minutes >= 60:", explanation: "Runs only if the first condition was False and minutes >= 60." },
      { line: "else:", explanation: "Fallback branch when none of the earlier conditions match." },
    ],
    practiceExercises: [
      "Write a program that asks for a number and prints whether it is even or odd using %.",
      "Ask for quiz score out of 20 and print grade bands using if/elif/else.",
      "Check whether a year is a leap year using logical operators (and / or).",
    ],
    knowledgeCheck: {
      id: "kc-py-02",
      question: "What happens if you run `input('Age: ') + 1` in Python?",
      options: ["Adds 1 normally", "Raises a TypeError", "Returns a float", "Prints 'Age: 1'"],
      correctIndex: 1,
      explanation: "input() returns a string, and Python cannot directly add an integer to a string without int() conversion.",
      topicTag: "Type Conversion",
    },
    finalAssessment: [
      {
        id: "fa-py-02-1",
        question: "Which operator checks if two values are equal?",
        options: ["=", "==", "===", "eq"],
        correctIndex: 1,
        explanation: "= assigns a value, while == compares two values for equality.",
        topicTag: "Operators",
      },
      {
        id: "fa-py-02-2",
        question: "What is the result of `17 % 5`?",
        options: ["3", "2", "3.4", "12"],
        correctIndex: 1,
        explanation: "17 divided by 5 is 3 with a remainder of 2.",
        topicTag: "Operators",
      },
    ],
  },
  {
    id: "py-03-loops-collections",
    subjectSlug: "python",
    moduleTitle: "Week 2 (Jan 8–14): Loops & Data Structures",
    order: 3,
    title: "Loops, Lists, Tuples, Sets & Dictionaries",
    estimatedMinutes: 90,
    weekLabel: "Jan 8–14",
    objectives: [
      "Repeat tasks cleanly with for and while loops",
      "Choose between list, tuple, set, and dict based on the problem",
      "Iterate through dictionary keys and values using .items()",
    ],
    introduction:
      "Real programs rarely handle a single item. Loops let you process hundreds of records automatically, while collections (list, tuple, set, dict) let you organize data cleanly.",
    detailedTheory: [
      "Use a for loop when you know what sequence or range you are looping through. Use a while loop when repetition depends on a condition staying True.",
      "Lists ([]) are ordered and changeable. Tuples (()) are ordered and unchangeable (immutable). Sets ({}) store unique items only. Dictionaries ({k: v}) map keys to values for fast lookup.",
      "In AI engineering, dictionaries look just like JSON objects returned by LLM APIs, so mastering them early pays off everywhere.",
    ],
    simpleExplanation:
      "List = shopping list you can edit. Tuple = birth date that should not change. Set = unique sticker collection (no duplicates). Dict = contact book linking a name to a phone number.",
    realWorldExamples: [
      "Storing daily study tasks in a list of dictionaries",
      "Tracking unique weak topics using a set",
      "Summing weekly study hours with a for loop",
    ],
    terminology: [
      { term: "Iterable", meaning: "Any object you can loop over, such as a list, string, range, or dict." },
      { term: "Mutable", meaning: "Can be modified after creation (lists, sets, dicts)." },
      { term: "Key-Value Pair", meaning: "An entry in a dictionary connecting a unique key to its value." },
    ],
    visualFlow: ["Pick collection type", "Store structured records", "Loop with for/while", "Aggregate result"],
    codeExample: {
      language: "python",
      title: "weekly_hours.py",
      code: `study_log = {"Mon": 120, "Tue": 90, "Wed": 120}
total = 0

for day, mins in study_log.items():
    total += mins
    print(f"{day}: {mins} min")

print(f"Total so far: {total / 60:.1f} hours")`,
    },
    lineByLine: [
      { line: 'study_log = {"Mon": 120, ...}', explanation: "Creates a dictionary mapping day labels to study minutes." },
      { line: "total = 0", explanation: "Accumulator variable initialized before the loop." },
      { line: "for day, mins in study_log.items():", explanation: "Unpacks each key-value pair into day and mins." },
      { line: "total += mins", explanation: "Shorthand for total = total + mins." },
    ],
    practiceExercises: [
      "Given a list of numbers, find the maximum value using a loop (without max()).",
      "Use a set to count how many unique words appear in a sentence.",
      "Build a dictionary storing 3 Python topics and your confidence score (1–5).",
    ],
    knowledgeCheck: {
      id: "kc-py-03",
      question: "Which Python collection automatically prevents duplicate values?",
      options: ["list", "tuple", "set", "dict values"],
      correctIndex: 2,
      explanation: "A set keeps only unique elements and removes duplicates automatically.",
      topicTag: "Data Structures",
    },
    finalAssessment: [
      {
        id: "fa-py-03-1",
        question: "Which collection is immutable (cannot be modified in place)?",
        options: ["list", "tuple", "set", "dictionary"],
        correctIndex: 1,
        explanation: "Tuples are immutable once created, making them safe for fixed data.",
        topicTag: "Data Structures",
      },
      {
        id: "fa-py-03-2",
        question: "Which method iterates over both keys and values of a dictionary?",
        options: [".keys()", ".values()", ".items()", ".pairs()"],
        correctIndex: 2,
        explanation: "dict.items() yields (key, value) tuples during iteration.",
        topicTag: "Dictionaries",
      },
    ],
  },
  {
    id: "py-04-functions-strings",
    subjectSlug: "python",
    moduleTitle: "Week 3 (Jan 15–21): Functions, Strings & Functional Tools",
    order: 4,
    title: "Functions, Recursion, Strings, Comprehensions & Lambda",
    estimatedMinutes: 90,
    weekLabel: "Jan 15–21",
    objectives: [
      "Write reusable functions with parameters and return values",
      "Clean and transform text using string methods and slicing",
      "Use list comprehensions, lambda, map, and filter concisely",
    ],
    introduction:
      "Functions turn repetitive code into named, testable building blocks. When you later build AI agents, every 'tool' an agent calls is simply a well-designed Python function.",
    detailedTheory: [
      "A function accepts inputs (parameters), performs a clear job, and returns an output using return. Prefer returning values over printing directly so functions remain reusable.",
      "List comprehensions like [x * 2 for x in nums if x > 0] express transformations cleanly in one readable line.",
      "Recursion happens when a function calls itself on a smaller sub-problem until it hits a base case—always define the base case first to prevent infinite recursion.",
    ],
    simpleExplanation:
      "A function is like a blender: you pass in fruit (arguments), it runs the recipe, and hands back a smoothie (return value).",
    realWorldExamples: [
      "A helper function that calculates completion percentage across lessons",
      "Cleaning messy user prompts using .strip() and .lower()",
      "Filtering pending tasks using a list comprehension",
    ],
    terminology: [
      { term: "Parameter", meaning: "A named input variable in a function definition." },
      { term: "Base Case", meaning: "The stopping condition inside a recursive function." },
      { term: "Lambda", meaning: "A small anonymous one-line function defined with lambda x: ..." },
    ],
    visualFlow: ["Pass arguments", "Run focused logic", "Transform or filter", "Return clean output"],
    codeExample: {
      language: "python",
      title: "progress_utils.py",
      code: `def calc_percent(done, total):
    if total == 0:
        return 0.0
    return round((done / total) * 100, 1)

scores = [65, 82, 91, 48, 76]
passed = [s for s in scores if s >= 60]
print(f"Pass rate: {calc_percent(len(passed), len(scores))}%")`,
    },
    lineByLine: [
      { line: "def calc_percent(done, total):", explanation: "Defines a reusable function accepting two parameters." },
      { line: "if total == 0: return 0.0", explanation: "Guard clause preventing division by zero errors." },
      { line: "passed = [s for s in scores if s >= 60]", explanation: "List comprehension keeping only scores >= 60." },
    ],
    practiceExercises: [
      "Write a function is_palindrome(text) ignoring case and spaces.",
      "Write a recursive function factorial(n) with a base case for 0 and 1.",
      "Rewrite a for-loop filter using filter() and a lambda function.",
    ],
    knowledgeCheck: {
      id: "kc-py-04",
      question: "What does a Python function return if it has no return statement?",
      options: ["0", "False", "None", "An empty string"],
      correctIndex: 2,
      explanation: "Functions without an explicit return value implicitly return None.",
      topicTag: "Functions",
    },
    finalAssessment: [
      {
        id: "fa-py-04-1",
        question: "What is mandatory in every recursive function to stop infinite calls?",
        options: ["A global variable", "A base case", "A lambda", "A while True loop"],
        correctIndex: 1,
        explanation: "Without a base case, recursion continues until Python raises RecursionError.",
        topicTag: "Recursion",
      },
      {
        id: "fa-py-04-2",
        question: "What does `[x**2 for x in range(3)]` evaluate to?",
        options: ["[1, 4, 9]", "[0, 1, 4]", "[0, 2, 4]", "(0, 1, 4)"],
        correctIndex: 1,
        explanation: "range(3) produces 0, 1, 2; squaring each yields [0, 1, 4].",
        topicTag: "Comprehensions",
      },
    ],
  },
  {
    id: "py-05-oop-files-modules",
    subjectSlug: "python",
    moduleTitle: "Week 4 (Jan 22–28): OOP, Exceptions, Files & Modules",
    order: 5,
    title: "OOP, Exception Handling, File I/O & Modules",
    estimatedMinutes: 90,
    weekLabel: "Jan 22–28",
    objectives: [
      "Model real concepts using classes, objects, __init__, and inheritance",
      "Handle runtime failures safely with try/except blocks",
      "Save and load structured JSON files using with open(...)",
    ],
    introduction:
      "Once your code grows beyond small scripts, classes help organize data and behavior together, exceptions prevent crashes, and file handling lets your programs remember data between runs.",
    detailedTheory: [
      "A class is a blueprint; an object is a real instance created from that blueprint. __init__ initializes each object's attributes, and inheritance lets specialized classes reuse shared behavior.",
      "Wrap risky operations (like parsing user input or opening files) in try / except blocks so your program recovers gracefully with a helpful message.",
      "Always open files with the `with` statement (context manager) so Python closes the file handle automatically even if an error happens.",
    ],
    simpleExplanation:
      "A class is like a planner template; each month's filled-in page is an object. try/except is your safety net when something unexpected occurs.",
    realWorldExamples: [
      "Modeling a StudyTask or AIAgent class with methods",
      "Saving study tracker logs into JSON on disk",
      "Organizing helper functions into reusable modules and packages",
    ],
    terminology: [
      { term: "Class / Object", meaning: "Blueprint vs concrete instance containing its own data." },
      { term: "Context Manager", meaning: "The `with` block that manages setup and cleanup safely." },
      { term: "Exception", meaning: "A runtime error (e.g., ValueError, FileNotFoundError) you can catch." },
    ],
    visualFlow: ["Design class blueprint", "Validate with try/except", "Persist via with open()", "Reuse via import"],
    codeExample: {
      language: "python",
      title: "study_tracker_io.py",
      code: `import json

class StudySession:
    def __init__(self, topic, minutes):
        self.topic = topic
        self.minutes = minutes

    def to_dict(self):
        return {"topic": self.topic, "minutes": self.minutes}

def save_sessions(sessions, path="sessions.json"):
    data = [s.to_dict() for s in sessions]
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)`,
    },
    lineByLine: [
      { line: "import json", explanation: "Loads Python's built-in JSON module for saving structured data." },
      { line: "class StudySession:", explanation: "Defines a blueprint for a single study log entry." },
      { line: "def __init__(self, topic, minutes):", explanation: "Constructor storing attributes on the new object." },
      { line: 'with open(path, "w", encoding="utf-8") as f:', explanation: "Safely opens the file for writing and closes it automatically." },
    ],
    practiceExercises: [
      "Create a base class Task and a subclass TimedTask that inherits from it.",
      "Load sessions.json inside a try/except FileNotFoundError block.",
      "Split your helper functions into utils.py and import them into main.py.",
    ],
    knowledgeCheck: {
      id: "kc-py-05",
      question: "Why should you use `with open(...) as f:` instead of plain `open(...)`?",
      options: ["It makes files smaller", "It closes the file automatically", "It encrypts the file", "It only works for JSON"],
      correctIndex: 1,
      explanation: "The `with` context manager guarantees the file closes properly even when exceptions occur.",
      topicTag: "File Handling",
    },
    finalAssessment: [
      {
        id: "fa-py-05-1",
        question: "Which method runs automatically when you create a new object of a class?",
        options: ["__start__", "__init__", "__new_obj__", "__main__"],
        correctIndex: 1,
        explanation: "__init__ initializes the newly created object's attributes.",
        topicTag: "OOP",
      },
      {
        id: "fa-py-05-2",
        question: "Which block handles errors without crashing the whole program?",
        options: ["if / else", "for / else", "try / except", "switch / case"],
        correctIndex: 2,
        explanation: "try/except catches raised exceptions so you can respond gracefully.",
        topicTag: "Exceptions",
      },
    ],
  },
  {
    id: "py-06-mini-project-tracker",
    subjectSlug: "python",
    moduleTitle: "Mini-Project (Jan 29–31): Personal Study Tracker",
    order: 6,
    title: "Build: Personal Study Tracker CLI & January Review",
    estimatedMinutes: 90,
    weekLabel: "Jan 29–31",
    objectives: [
      "Combine variables, loops, functions, dicts, OOP, and JSON files in one real app",
      "Validate user input and prevent crashes with try/except",
      "Summarize total study hours and track completion status",
    ],
    introduction:
      "You learn fastest by shipping something real. For January 29–31, build a command-line Personal Study Tracker that logs your Python & TCS NQT minutes and saves them persistently.",
    detailedTheory: [
      "Start with a clear menu loop: (1) Add session, (2) View sessions, (3) Show total hours, (4) Exit. Keep input/output separate from data storage functions.",
      "Store records as JSON so your progress stays safe after closing the terminal.",
      "After it works, write down 3 things you struggled with in January inside your Notes & Revision Centre.",
    ],
    simpleExplanation:
      "Every big app—even this 2027 AI Career Companion—is just a polished version of Add, View, Save, and Summarize.",
    realWorldExamples: [
      "Tracking your daily 90 min Python + 30 min TCS NQT habit",
      "Generating a quick weekly hours summary directly from the terminal",
    ],
    terminology: [
      { term: "CLI", meaning: "Command-Line Interface operated via text prompts in a terminal." },
      { term: "Persistence", meaning: "Saving state to disk or database so data survives restarts." },
    ],
    visualFlow: ["Show menu", "Capture validated input", "Update records list", "Save JSON to disk"],
    codeExample: {
      language: "python",
      title: "tracker_cli.py",
      code: `def show_summary(entries):
    total_mins = sum(e["minutes"] for e in entries)
    ai_mins = sum(e["minutes"] for e in entries if e["track"] == "AI")
    nqt_mins = sum(e["minutes"] for e in entries if e["track"] == "NQT")
    print(f"Total: {total_mins} min | AI: {ai_mins} min | NQT: {nqt_mins} min")`,
    },
    lineByLine: [
      { line: "total_mins = sum(...)", explanation: "Generator expression sums minutes across every saved record." },
      { line: 'if e["track"] == "AI"', explanation: "Filters only AI career study sessions." },
      { line: 'print(f"Total: ...")', explanation: "Displays a crisp breakdown matching your daily goal." },
    ],
    practiceExercises: [
      "Implement add_session() with validation so negative minutes are rejected.",
      "Add a delete-by-index option with confirmation before removing.",
      "Upload your finished tracker to GitHub and link it inside Project Studio.",
    ],
    knowledgeCheck: {
      id: "kc-py-06",
      question: "Which Python file format is easiest for storing a list of study session dictionaries?",
      options: ["JSON", "BMP", "WAV", "BIN"],
      correctIndex: 0,
      explanation: "JSON maps directly to Python dictionaries and lists and is human-readable.",
      topicTag: "Projects",
    },
    finalAssessment: [
      {
        id: "fa-py-06-1",
        question: "Why separate storage functions from menu/print logic?",
        options: ["Python requires it", "It makes code easier to test and reuse", "It runs faster only on Linux", "It avoids imports"],
        correctIndex: 1,
        explanation: "Separation of concerns lets you swap CLI for a web UI or database later cleanly.",
        topicTag: "Architecture",
      },
    ],
  },
  {
    id: "math-01-vectors",
    subjectSlug: "math-for-ai",
    moduleTitle: "Vectors & Dot Products",
    order: 1,
    title: "Vectors, Embeddings & Dot Product Intuition",
    estimatedMinutes: 90,
    objectives: [
      "Understand vectors as arrows and lists of numbers",
      "Compute a dot product and explain what it measures",
      "Connect cosine similarity directly to RAG and LLM search",
    ],
    introduction:
      "AI models do not read words directly—they turn text, images, and code into lists of numbers called vectors (embeddings). Understanding dot products unlocks how semantic search works.",
    detailedTheory: [
      "A vector like [0.8, 0.2, 0.9] holds coordinates describing features of an item. Two items with similar meaning end up pointing in similar directions.",
      "The dot product multiplies matching positions and sums them up. When normalized by vector length, it becomes cosine similarity (between -1 and 1).",
    ],
    simpleExplanation:
      "Think of a vector as a music taste profile: [pop, rock, classical]. Two friends with matching scores point the same way and have a high similarity.",
    realWorldExamples: [
      "Matching your question embedding against study note embeddings in RAG",
      "Recommendation engines ranking similar movies or lessons",
    ],
    terminology: [
      { term: "Vector", meaning: "An ordered list of numbers representing magnitude and direction." },
      { term: "Dot Product", meaning: "Sum of element-wise products measuring alignment between two vectors." },
    ],
    visualFlow: ["Text/data input", "Convert to vector", "Compare dot product", "Rank closest matches"],
    codeExample: {
      language: "python",
      title: "dot_product.py",
      code: `a = [1, 2, 3]
b = [4, 5, 6]
dot = sum(x * y for x, y in zip(a, b))
print("Dot product:", dot)  # 4 + 10 + 18 = 32`,
    },
    lineByLine: [
      { line: "zip(a, b)", explanation: "Pairs elements at the same index from both lists." },
      { line: "sum(x * y ...)", explanation: "Multiplies each pair and adds the results together." },
    ],
    practiceExercises: [
      "Compute the dot product of [2, -1, 3] and [1, 4, 2] by hand, then verify in Python.",
    ],
    knowledgeCheck: {
      id: "kc-math-01",
      question: "What does a high cosine similarity (near 1.0) between two embeddings indicate?",
      options: ["Opposite meaning", "Unrelated topics", "Very similar direction/meaning", "Empty vectors"],
      correctIndex: 2,
      explanation: "Cosine similarity close to 1 means the two vectors point in nearly the same direction.",
      topicTag: "Vectors",
    },
    finalAssessment: [
      {
        id: "fa-math-01-1",
        question: "What is the dot product of [1, 3] and [2, 4]?",
        options: ["10", "14", "9", "7"],
        correctIndex: 1,
        explanation: "(1 * 2) + (3 * 4) = 2 + 12 = 14.",
        topicTag: "Dot Product",
      },
    ],
  },
];

export function getLessonsBySubject(slug: string): LessonContent[] {
  return LESSONS.filter((l) => l.subjectSlug === slug).sort((a, b) => a.order - b.order);
}

export function getLessonById(id: string): LessonContent | undefined {
  return LESSONS.find((l) => l.id === id);
}
