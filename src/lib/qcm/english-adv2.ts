// QCM d'anglais, groupe « Anglais avancé Gr2 » : 3 QCM de 25 questions sur les 4 documents du cours
// (What Is A Computer System, The Evolution of Computers, The Role of Computer Science in Modern
// Engineering, Describing Systems), pour préparer le QCM de 22 questions. Chaque QCM couvre les
// 4 documents avec des questions différentes. Questions et explications en anglais, comme le cours.
import type { Qcm, QcmQuestion } from "./types";

type Choices = QcmQuestion["choices"];
export const q = (id: string, topic: string, text: string, choices: Choices, answers: number[], explanation: string): QcmQuestion => ({
  id,
  topic,
  q: text,
  choices,
  answers,
  explanation,
});

export const SYSTEM = "What Is A Computer System";
export const EVOLUTION = "The Evolution of Computers";
export const ENGINEERING = "Computer Science in Engineering";
export const GST = "Describing Systems (C1)";

/** QCM 1 (garde l'adresse déjà partagée sur le canal : ?id=en-adv2-controle). */
export const ENGLISH_ADV2_QCM1: Qcm = {
  id: "en-adv2-controle",
  module: null,
  title: "QCM d'anglais 1 · Computer systems & engineering",
  short: "Anglais avancé Gr2 · QCM 1",
  description: "25 questions en anglais sur les 4 documents : définitions, générations d'ordinateurs, vocabulaire du texte d'ingénierie, systems theory.",
  questions: [
    // --- What Is A Computer System -------------------------------------------------------------
    q(
      "en1",
      SYSTEM,
      "According to the text, a computer system is…",
      [
        "a single machine that stores files",
        "a set of connected components that work together to process data and produce information",
        "a program that controls the hardware",
        "a network of computers sharing resources",
      ],
      [1],
      "The text opens with this definition: a computer system is a set of connected components that work together to process data and produce information.",
    ),
    q(
      "en2",
      SYSTEM,
      "Which are the three main components of a computer system according to the text? (plusieurs réponses)",
      ["Hardware", "Software", "Users", "Networks"],
      [0, 1, 2],
      "The components typically include hardware, software and users. Networks connect systems together, but they are not listed as one of the three components.",
    ),
    q(
      "en3",
      SYSTEM,
      "What is the role of the CPU?",
      [
        "It temporarily stores information for quick access",
        "It performs calculations and controls data flow",
        "It presents results to the user",
        "It allows data to enter the system",
      ],
      [1],
      "The CPU performs calculations and controls data flow. Memory stores information temporarily, output devices present results, input devices let data enter.",
    ),
    q(
      "en4",
      SYSTEM,
      "Why is the operating system important?",
      [
        "Because it replaces the CPU",
        "Because it manages hardware resources, controls processes and provides an interface between the user and the machine",
        "Because it prints the results",
        "Because it connects the computer to the Internet",
      ],
      [1],
      "The operating system is critical: it manages hardware resources, controls processes and provides an interface between the user and the machine.",
    ),
    q(
      "en5",
      SYSTEM,
      "In the vocabulary exercise, what does “interface” mean?",
      [
        "Information or signals sent into a system",
        "A result produced by a system",
        "A connection point between two systems or users",
        "A component such as memory or processing power",
      ],
      [2],
      "Interface = a connection point between two systems or users. Input = information sent into a system; output = a result; resource = a component such as memory or processing power.",
    ),
    // --- The Evolution of Computers --------------------------------------------------------------
    q(
      "en6",
      EVOLUTION,
      "Which electronic component did first-generation computers (1940-1956) use?",
      ["Transistors", "Integrated circuits", "Vacuum tubes", "Microprocessors"],
      [2],
      "First generation = vacuum tubes; second = transistors; third = integrated circuits; fourth = microprocessors.",
    ),
    q(
      "en7",
      EVOLUTION,
      "Which statements about first-generation computers are true? (plusieurs réponses)",
      [
        "They were large, heavy and consumed a lot of electricity",
        "They were programmed in machine language",
        "They had no operating systems",
        "They used graphical user interfaces",
      ],
      [0, 1, 2],
      "First-generation computers were large and power-hungry, used machine language and had no operating systems; input and output used punched cards and paper tape. GUIs only spread with the fourth generation.",
    ),
    q(
      "en8",
      EVOLUTION,
      "Which programming languages were introduced with the second generation?",
      ["BASIC and Python", "FORTRAN and COBOL", "Machine language only", "Natural language"],
      [1],
      "The second generation (transistors) introduced assembly language and high-level languages like FORTRAN and COBOL. BASIC became popular in the third generation.",
    ),
    q(
      "en9",
      EVOLUTION,
      "Integrated circuits (ICs) and operating systems running multiple jobs simultaneously belong to the…",
      ["first generation", "second generation", "third generation", "fifth generation"],
      [2],
      "The third generation (1964-1971) introduced integrated circuits and operating systems that ran several jobs at once. Examples: IBM System/360, DEC PDP-11.",
    ),
    q(
      "en10",
      EVOLUTION,
      "What characterizes the fourth generation (1971-present)?",
      [
        "Vacuum tubes and punched cards",
        "Microprocessors, personal computers and graphical user interfaces",
        "Artificial intelligence and natural language only",
        "Transistors and COBOL",
      ],
      [1],
      "Microprocessors put thousands of transistors on one chip, leading to personal computers (IBM PC, Apple Macintosh) and GUIs, with multiprocessing, time-sharing and virtual memory.",
    ),
    q(
      "en11",
      EVOLUTION,
      "What does the fifth generation focus on?",
      [
        "Punched cards and paper tape",
        "Artificial intelligence and parallel processing",
        "Cheaper transistors",
        "Larger vacuum tubes",
      ],
      [1],
      "The fifth generation focuses on AI and parallel processing: understanding natural language, voice recognition, decision-making (IBM Watson, Google's DeepMind).",
    ),
    // --- The Role of Computer Science in Modern Engineering ---------------------------------------
    q(
      "en12",
      ENGINEERING,
      "In “computer science has become a fundamental pillar of modern engineering”, what does “pillar” mean?",
      [
        "A temporary solution",
        "An important part or principle that supports a system, organization or activity",
        "A particular area of a larger subject",
        "A weakness in a system",
      ],
      [1],
      "Pillar (n): an important part or principle that supports a system, organization or activity. A particular area of a subject is a “branch”.",
    ),
    q(
      "en13",
      ENGINEERING,
      "In “computer science provides the methodologies required to address them effectively”, “address” means…",
      ["to write an e-mail to someone", "to deal with or take action to solve a problem", "to give a speech", "to locate a place"],
      [1],
      "Address (v): to deal with, or take action to solve, a problem or challenge.",
    ),
    q(
      "en14",
      ENGINEERING,
      "“The distinction between traditional engineering and computer science is becoming increasingly blurred.” What does “blurred” mean?",
      [
        "Made less clear or distinct; difficult to separate from something else",
        "Completely separated",
        "Officially defined",
        "Faster and more efficient",
      ],
      [0],
      "Blurred (adj): made less clear or distinct; difficult to separate from something else. The two fields are merging.",
    ),
    q(
      "en15",
      ENGINEERING,
      "Which word or phrase means “despite what has just been said; however; even so”?",
      ["Looking ahead", "Furthermore", "Nevertheless", "Consequently"],
      [2],
      "Nevertheless (adv) = however, even so. “Looking ahead” means thinking about the future; “Furthermore” adds a point; “Consequently” introduces a result.",
    ),
    q(
      "en16",
      ENGINEERING,
      "What do predictive maintenance systems do, according to the text?",
      [
        "They replace engineers with robots",
        "They detect unusual behavior in machinery and anticipate technical failures before they occur",
        "They build physical prototypes faster",
        "They reduce the amount of data collected by sensors",
      ],
      [1],
      "Predictive maintenance detects unusual behavior and anticipates failures before they occur, which reduces downtime and increases the efficiency and lifespan of equipment.",
    ),
    q(
      "en17",
      ENGINEERING,
      "Which new responsibilities does the growing dependence on computer science bring to engineers? (plusieurs réponses)",
      ["Cybersecurity", "Data privacy", "The ethical consequences of autonomous technologies", "Building fewer simulations"],
      [0, 1, 2],
      "The last paragraph lists cybersecurity, data privacy, algorithmic reliability and the ethical consequences of increasingly autonomous technologies.",
    ),
    // --- Describing Systems (General Systems Theory) ---------------------------------------------
    q(
      "en18",
      GST,
      "Who originally proposed General Systems Theory?",
      ["Alan Turing", "Biologist Ludwig von Bertalanffy", "John von Neumann", "IBM engineers"],
      [1],
      "General Systems Theory was originally proposed by biologist Ludwig von Bertalanffy as a response to reductionist scientific approaches.",
    ),
    q(
      "en19",
      GST,
      "What are emergent properties?",
      [
        "Properties that each component has on its own",
        "Behaviors or patterns that arise from interactions within the system but are not present in any individual component",
        "Errors that appear when a system starts",
        "Properties defined by the system's boundaries only",
      ],
      [1],
      "Emergence: behaviors that arise from interactions, not from any single part, e.g. intelligence emerging from interacting neurons, or network performance emerging from interacting servers.",
    ),
    q(
      "en20",
      GST,
      "How does holism differ from reductionism?",
      [
        "Holism breaks phenomena into smaller elements; reductionism studies the whole",
        "Reductionism breaks phenomena into smaller elements; holism argues complex systems must be understood within their broader context",
        "They mean the same thing",
        "Holism only applies to computers",
      ],
      [1],
      "Reductionism explains phenomena by breaking them down into smaller elements; systems theory emphasizes holism: understanding complex systems in their broader context.",
    ),
    q(
      "en21",
      GST,
      "According to the text, a system is defined by… (plusieurs réponses)",
      ["Its components", "Its boundaries", "Its inputs, outputs and feedback mechanisms", "The colour of its hardware"],
      [0, 1, 2],
      "Systems are defined not only by their components, but also by their boundaries, inputs, outputs and feedback mechanisms.",
    ),
    q(
      "en22",
      GST,
      "What role do feedback loops play in modern systems science?",
      [
        "They delete unnecessary components",
        "They regulate system behavior over time, and small changes can lead to significant, sometimes unpredictable outcomes",
        "They make every system predictable",
        "They only exist in biological systems",
      ],
      [1],
      "Cybernetics, complexity theory and systems dynamics study how feedback loops regulate behavior over time and how small changes can have large, unpredictable effects.",
    ),
    q(
      "en23",
      SYSTEM,
      "In the vocabulary exercise, which word means “a component such as memory or processing power”?",
      ["Input", "Output", "Resource", "Interface"],
      [2],
      "Resource = a component such as memory or processing power. Input = information sent into a system; output = a result; interface = a connection point.",
    ),
    q(
      "en24",
      EVOLUTION,
      "How were input and output handled on first-generation computers?",
      ["With keyboards and screens", "With punched cards and paper tape", "With a mouse and a printer", "By voice recognition"],
      [1],
      "First-generation computers handled input and output using punched cards and paper tape.",
    ),
    q(
      "en25",
      GST,
      "Which examples of emergence are given in the text? (plusieurs réponses)",
      [
        "Intelligence emerging from the interaction of neurons in the brain",
        "Global network performance emerging from interactions between servers",
        "A single transistor switching on and off",
        "A keyboard sending a character",
      ],
      [0, 1],
      "The text gives two examples: intelligence from interacting neurons, and network performance from interacting servers in a distributed system.",
    ),
  ],
};
