import type { McqQuestion, NqtConfig } from "@/types/companion";

export const DEFAULT_NQT_CONFIG: NqtConfig = {
  examName: "TCS NQT (Integrated Pattern)",
  lastUpdated: "2027-01-01",
  notes:
    "Configurable reference structure based on TCS NQT Foundation + Advanced sections. Update anytime if TCS releases a revised exam blueprint.",
  sections: [
    { name: "Numerical Ability", questions: 20, durationMinutes: 25, part: "Foundation" },
    { name: "Verbal Ability", questions: 25, durationMinutes: 25, part: "Foundation" },
    { name: "Reasoning Ability", questions: 20, durationMinutes: 25, part: "Foundation" },
    { name: "Advanced Quantitative & Reasoning", questions: 15, durationMinutes: 25, part: "Advanced" },
    { name: "Advanced Coding (2 Problems)", questions: 2, durationMinutes: 90, part: "Advanced" },
  ],
};

export interface NqtTopicGroup {
  area: "Quantitative Aptitude" | "Logical Reasoning" | "Verbal Ability" | "Programming & Coding";
  color: "sky" | "mint" | "yellow" | "pink";
  topics: string[];
}

export const NQT_TOPIC_GROUPS: NqtTopicGroup[] = [
  {
    area: "Quantitative Aptitude",
    color: "sky",
    topics: [
      "Number system",
      "Percentages",
      "Profit and loss",
      "Ratio and proportion",
      "Averages",
      "Time and work",
      "Speed, distance and time",
      "Simple and compound interest",
      "Probability",
      "Permutations and combinations",
    ],
  },
  {
    area: "Logical Reasoning",
    color: "mint",
    topics: [
      "Number series",
      "Coding and decoding",
      "Blood relations",
      "Direction sense",
      "Seating arrangements",
      "Syllogisms",
      "Puzzles",
      "Logical deductions",
    ],
  },
  {
    area: "Verbal Ability",
    color: "yellow",
    topics: [
      "Grammar",
      "Vocabulary",
      "Sentence correction",
      "Reading comprehension",
      "Sentence arrangement",
      "Verbal reasoning",
    ],
  },
  {
    area: "Programming & Coding",
    color: "pink",
    topics: [
      "Python fundamentals",
      "Basic programming",
      "Arrays and strings",
      "Searching and sorting",
      "Problem-solving",
      "Data structures",
      "Algorithm fundamentals",
      "Coding challenges",
    ],
  },
];

export interface NqtQuestion extends McqQuestion {
  area: "Quantitative Aptitude" | "Logical Reasoning" | "Verbal Ability" | "Programming & Coding";
}

export const NQT_QUESTION_BANK: NqtQuestion[] = [
  {
    id: "nqt-q1",
    area: "Quantitative Aptitude",
    topicTag: "Percentages",
    question: "A study guide costs Rs. 500. Its price increases by 20% and then decreases by 10%. What is the final price?",
    options: ["Rs. 540", "Rs. 550", "Rs. 560", "Rs. 520"],
    correctIndex: 0,
    explanation: "500 * 1.20 = 600. Then 600 * 0.90 = Rs. 540.",
  },
  {
    id: "nqt-q2",
    area: "Quantitative Aptitude",
    topicTag: "Time and work",
    question: "A can complete a task in 10 days and B in 15 days. Working together, how many days will they take?",
    options: ["5 days", "6 days", "7.5 days", "8 days"],
    correctIndex: 1,
    explanation: "Combined rate = 1/10 + 1/15 = 5/30 = 1/6 task per day, so 6 days.",
  },
  {
    id: "nqt-q3",
    area: "Quantitative Aptitude",
    topicTag: "Speed, distance and time",
    question: "A train covers 180 km in 3 hours. What is its speed in m/s?",
    options: ["15 m/s", "16.67 m/s", "18 m/s", "20 m/s"],
    correctIndex: 1,
    explanation: "180 / 3 = 60 km/h. Multiply by 5/18: 60 * 5 / 18 = 16.67 m/s.",
  },
  {
    id: "nqt-q4",
    area: "Quantitative Aptitude",
    topicTag: "Probability",
    question: "What is the probability of getting a sum of 7 when rolling two fair six-sided dice?",
    options: ["1/12", "1/9", "1/6", "5/36"],
    correctIndex: 2,
    explanation: "There are 6 favorable pairs ((1,6), (2,5), (3,4), (4,3), (5,2), (6,1)) out of 36: 6/36 = 1/6.",
  },
  {
    id: "nqt-l1",
    area: "Logical Reasoning",
    topicTag: "Number series",
    question: "Find the next number in the series: 3, 7, 15, 31, 63, ?",
    options: ["95", "126", "127", "129"],
    correctIndex: 2,
    explanation: "Pattern: multiply by 2 and add 1. 63 * 2 + 1 = 127.",
  },
  {
    id: "nqt-l2",
    area: "Logical Reasoning",
    topicTag: "Direction sense",
    question: "Riya walks 4 km North, turns East and walks 3 km. How far is she from her starting point?",
    options: ["7 km", "5 km", "6 km", "4 km"],
    correctIndex: 1,
    explanation: "By Pythagoras theorem: sqrt(4^2 + 3^2) = sqrt(25) = 5 km.",
  },
  {
    id: "nqt-l3",
    area: "Logical Reasoning",
    topicTag: "Blood relations",
    question: "Pointing to a photograph, Arun says, 'He is the only son of my father's only daughter.' How is Arun related to the boy?",
    options: ["Father", "Uncle", "Brother", "Grandfather"],
    correctIndex: 1,
    explanation: "Arun's father's only daughter is Arun's sister. Her son's uncle is Arun.",
  },
  {
    id: "nqt-l4",
    area: "Logical Reasoning",
    topicTag: "Coding and decoding",
    question: "If CODE is coded as DPEF, how is DATA coded?",
    options: ["EBUB", "ECUC", "DBUB", "EBTB"],
    correctIndex: 0,
    explanation: "Each letter shifts forward by +1: D->E, A->B, T->U, A->B.",
  },
  {
    id: "nqt-v1",
    area: "Verbal Ability",
    topicTag: "Grammar",
    question: "Choose the grammatically correct sentence:",
    options: [
      "Neither the mentor nor the students was late.",
      "Neither the mentor nor the students were late.",
      "Neither the mentor or the students were late.",
      "Neither the mentor nor the students is late.",
    ],
    correctIndex: 1,
    explanation: "With 'neither...nor', the verb agrees with the closer subject ('students' -> 'were').",
  },
  {
    id: "nqt-v2",
    area: "Verbal Ability",
    topicTag: "Vocabulary",
    question: "Choose the word closest in meaning to 'PRAGMATIC':",
    options: ["Dreamy", "Practical", "Careless", "Temporary"],
    correctIndex: 1,
    explanation: "Pragmatic means dealing with things sensibly and realistically (practical).",
  },
  {
    id: "nqt-v3",
    area: "Verbal Ability",
    topicTag: "Sentence correction",
    question: "Fill in the blank: She has been studying Python ___ January 2027.",
    options: ["for", "since", "from", "by"],
    correctIndex: 1,
    explanation: "'Since' is used with a specific starting point in time (January 2027).",
  },
  {
    id: "nqt-c1",
    area: "Programming & Coding",
    topicTag: "Searching and sorting",
    question: "What is the worst-case time complexity of binary search on a sorted array of size n?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    correctIndex: 1,
    explanation: "Binary search halves the search range each step, giving O(log n) worst-case time.",
  },
  {
    id: "nqt-c2",
    area: "Programming & Coding",
    topicTag: "Arrays and strings",
    question: "In Python, what does `'career'[::-1]` evaluate to?",
    options: ["'career'", "'reerac'", "'caree'", "IndexError"],
    correctIndex: 1,
    explanation: "A slice step of -1 reverses the string.",
  },
  {
    id: "nqt-c3",
    area: "Programming & Coding",
    topicTag: "Data structures",
    question: "Which data structure follows the LIFO (Last-In, First-Out) principle?",
    options: ["Queue", "Stack", "Linked List", "Heap"],
    correctIndex: 1,
    explanation: "A stack removes the most recently pushed element first (LIFO).",
  },
];
