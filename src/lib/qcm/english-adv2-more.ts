// QCM d'anglais 2 et 3 du groupe « Anglais avancé Gr2 » : 25 nouvelles questions chacun sur les
// 4 documents du cours, pour élargir les notions vues dans le QCM 1.
import { ENGINEERING, EVOLUTION, GST, q, SYSTEM } from "./english-adv2";
import type { Qcm } from "./types";

export const ENGLISH_ADV2_QCM2: Qcm = {
  id: "en-adv2-qcm2",
  module: null,
  title: "QCM d'anglais 2 · Components, generations & systems",
  short: "Anglais avancé Gr2 · QCM 2",
  description: "25 nouvelles questions : périphériques, exemples de chaque génération, apports de l'informatique à l'ingénierie, General Systems Theory.",
  questions: [
    // --- What Is A Computer System
    q("q2-1", SYSTEM, "What does memory do, according to the text?", [
      "It performs calculations",
      "It temporarily stores information that the system needs to access quickly",
      "It presents results to the user",
      "It connects the computer to other systems",
    ], [1], "Memory temporarily stores information that the system needs to access quickly. The CPU performs calculations; output devices present results."),
    q("q2-2", SYSTEM, "Which input devices are mentioned in the text? (plusieurs réponses)", ["Keyboards", "Sensors", "Printers", "Screens"], [0, 1],
      "Input devices, such as keyboards and sensors, allow data to enter the system. Screens and printers are output devices."),
    q("q2-3", SYSTEM, "Which output devices are mentioned in the text? (plusieurs réponses)", ["Screens", "Printers", "Sensors", "Keyboards"], [0, 1],
      "Output devices, such as screens or printers, present the results to the user."),
    q("q2-4", SYSTEM, "According to the text, without software, hardware…", [
      "works faster",
      "cannot perform meaningful tasks",
      "becomes an operating system",
      "only needs users",
    ], [1], "Software tells the hardware what to do: without software, hardware cannot perform meaningful tasks."),
    q("q2-5", SYSTEM, "In the vocabulary exercise, what does “process” mean?", [
      "A result produced by a system",
      "To perform a series of actions on data",
      "A connection point between two systems",
      "Information sent into a system",
    ], [1], "Process = to perform a series of actions on data."),
    q("q2-6", SYSTEM, "Why are modern computer systems rarely isolated?", [
      "Because users prefer them that way",
      "Because they are often connected through networks to share data and resources",
      "Because they have no hardware",
      "Because they cannot store data",
    ], [1], "In modern computing, systems are often connected through networks, allowing them to share data and resources."),
    // --- The Evolution of Computers
    q("q2-7", EVOLUTION, "When was the second generation of computers?", ["1940-1956", "1956-1963", "1964-1971", "1971-present"], [1],
      "First: 1940-1956; second: 1956-1963; third: 1964-1971; fourth: 1971-present; fifth: present and beyond."),
    q("q2-8", EVOLUTION, "Which machines are examples of first-generation computers? (plusieurs réponses)", ["ENIAC", "EDVAC", "UNIVAC", "IBM PC"], [0, 1, 2],
      "ENIAC, EDVAC and UNIVAC are the first-generation examples. The IBM PC belongs to the fourth generation."),
    q("q2-9", EVOLUTION, "Compared with vacuum tubes, transistors were…", [
      "larger and slower",
      "smaller, faster and more reliable",
      "more expensive and less reliable",
      "only used for printing",
    ], [1], "The second generation replaced vacuum tubes with transistors, which were smaller, faster and more reliable."),
    q("q2-10", EVOLUTION, "During which generation did BASIC become popular?", ["First", "Second", "Third", "Fifth"], [2],
      "High-level languages like BASIC became popular in the third generation (FORTRAN and COBOL came with the second)."),
    q("q2-11", EVOLUTION, "What does a microprocessor do?", [
      "It replaces the operating system",
      "It integrates thousands of transistors onto a single chip",
      "It reads punched cards",
      "It cools the computer",
    ], [1], "Fourth-generation microprocessors integrate thousands of transistors onto a single chip."),
    q("q2-12", EVOLUTION, "Which technologies became standard in the fourth generation? (plusieurs réponses)", ["Multiprocessing", "Time-sharing", "Virtual memory", "Punched cards"], [0, 1, 2],
      "Multiprocessing, time-sharing and virtual memory became standard. Punched cards belong to the first generation."),
    q("q2-13", EVOLUTION, "Which is an example of a fifth-generation computer?", ["IBM 1401", "DEC PDP-11", "IBM Watson", "UNIVAC"], [2],
      "IBM Watson and Google's DeepMind illustrate the fifth generation (AI and parallel processing)."),
    // --- Computer Science in Engineering
    q("q2-14", ENGINEERING, "In “virtually every branch of engineering”, what does “branch” mean?", [
      "A part of a tree",
      "A particular area or field of a larger subject or profession",
      "A local office of a company",
      "A weakness",
    ], [1], "Branch (n): a particular area or field of a larger subject or profession."),
    q("q2-15", ENGINEERING, "In “these simulations enable evaluation of the performance”, “enable” means…", [
      "to prevent",
      "to make something possible",
      "to slow down",
      "to forget",
    ], [1], "Enable (v): to make something possible, to allow someone to do something."),
    q("q2-16", ENGINEERING, "What does “reliability” mean?", [
      "The quality of being dependable and performing correctly and consistently",
      "The ability to use as little energy as possible",
      "The size of a system",
      "The speed of a computer",
    ], [0], "Reliability (n): the quality of being dependable, and performing correctly and consistently. Using few resources is efficiency."),
    q("q2-17", ENGINEERING, "What do computer simulations allow engineers to do?", [
      "Build structures without any calculation",
      "Evaluate the performance of a structure, aircraft or vehicle before it is physically constructed",
      "Replace all physical tests forever",
      "Avoid using algorithms",
    ], [1], "Digital representations let engineers evaluate performance before construction."),
    q("q2-18", ENGINEERING, "Which benefits of simulation does the text mention? (plusieurs réponses)", [
      "Identifying weaknesses",
      "Reducing material consumption",
      "Minimizing development costs",
      "Eliminating the need for engineers",
    ], [0, 1, 2], "Engineers can identify weaknesses, optimize designs, reduce material consumption and minimize costs, while improving reliability and safety."),
    q("q2-19", ENGINEERING, "Which technologies depend on sophisticated software, according to the text? (plusieurs réponses)", [
      "Autonomous vehicles",
      "Smart manufacturing",
      "Robotics",
      "Typewriters",
    ], [0, 1, 2], "Autonomous vehicles, smart manufacturing, robotics and intelligent infrastructure depend on sophisticated software."),
    // --- Describing Systems
    q("q2-20", GST, "How does the text describe General Systems Theory?", [
      "As a programming language",
      "As a transdisciplinary framework developed to understand systems",
      "As a type of computer",
      "As a law about electricity",
    ], [1], "GST is a transdisciplinary framework developed to understand systems as cohesive groups of interacting components."),
    q("q2-21", GST, "Which kinds of systems does GST apply to? (plusieurs réponses)", ["Physical", "Biological", "Computational", "Only electrical"], [0, 1, 2],
      "Systems may be physical, biological, social or computational."),
    q("q2-22", GST, "General Systems Theory was proposed as a response to…", [
      "holism",
      "reductionist scientific approaches",
      "cloud computing",
      "the fifth generation of computers",
    ], [1], "Von Bertalanffy proposed GST as a response to reductionist approaches, which explain phenomena by breaking them into smaller elements."),
    q("q2-23", GST, "Which fields does modern systems science integrate? (plusieurs réponses)", ["Cybernetics", "Complexity theory", "Systems dynamics", "Astrology"], [0, 1, 2],
      "Modern systems science integrates ideas from cybernetics, complexity theory and systems dynamics."),
    q("q2-24", GST, "Why is systems thinking essential in computer science?", [
      "Because computers have only one component",
      "Because reliability and performance depend on interactions between many interdependent components",
      "Because it replaces programming",
      "Because networks never fail",
    ], [1], "It is essential for designing operating systems, networks and AI, where reliability and performance depend on interactions between interdependent components."),
    q("q2-25", GST, "According to the text, a system's behavior cannot be fully understood by…", [
      "studying the relationships between its parts",
      "analyzing its parts in isolation",
      "observing its feedback loops",
      "looking at its inputs and outputs",
    ], [1], "Meaningful insights come from studying relationships and interactions, not from analyzing parts in isolation."),
  ],
};

export const ENGLISH_ADV2_QCM3: Qcm = {
  id: "en-adv2-qcm3",
  module: null,
  title: "QCM d'anglais 3 · Vocabulary & understanding",
  short: "Anglais avancé Gr2 · QCM 3",
  description: "25 questions pour aller plus loin : sens des mots en contexte, connecteurs logiques, vrai ou faux sur les textes, idées principales.",
  questions: [
    // --- What Is A Computer System
    q("q3-1", SYSTEM, "In “the system functions effectively only when all parts interact correctly”, “interact” means…", [
      "to work separately",
      "to act on each other and work together",
      "to stop working",
      "to be installed",
    ], [1], "To interact is to act on each other: the parts of the system work together."),
    q("q3-2", SYSTEM, "Which statement is true according to the text?", [
      "Each part of a system works best alone",
      "The system functions effectively only when all parts interact correctly",
      "Users are not part of a computer system",
      "Hardware alone produces information",
    ], [1], "Each part has a specific role, and the system functions effectively only when all parts interact correctly."),
    q("q3-3", SYSTEM, "According to the text, human errors such as incorrect commands…", [
      "have no effect on the system",
      "can affect system performance as much as hardware or software problems",
      "only affect printers",
      "are corrected automatically by the CPU",
    ], [1], "Human errors (incorrect commands, poor configuration) can affect performance just as much as hardware or software problems."),
    q("q3-4", SYSTEM, "In the vocabulary exercise, what does “input” mean?", [
      "A result produced by a system",
      "Information or signals sent into a system",
      "A component such as memory",
      "A connection point between users",
    ], [1], "Input = information or signals sent into a system; output = a result produced by a system."),
    q("q3-5", SYSTEM, "In “the CPU performs calculations”, the verb “performs” is closest in meaning to…", ["carries out", "avoids", "describes", "receives"], [0],
      "To perform a calculation is to carry it out, to do it."),
    q("q3-6", SYSTEM, "What do users do in a computer system, according to the text? (plusieurs réponses)", [
      "Provide input",
      "Make decisions",
      "Interpret output",
      "Manufacture the CPU",
    ], [0, 1, 2], "Users interact with the system by providing input, making decisions and interpreting output."),
    // --- The Evolution of Computers
    q("q3-7", EVOLUTION, "How many generations of computers does the text describe?", ["Three", "Four", "Five", "Six"], [2],
      "The evolution of computers is categorized into five distinct generations."),
    q("q3-8", EVOLUTION, "Which generations are still going on, according to their dates? (plusieurs réponses)", ["First", "Second", "Fourth", "Fifth"], [2, 3],
      "The fourth generation runs from 1971 to the present, and the fifth is “present and beyond”."),
    q("q3-9", EVOLUTION, "Besides high-level languages, which type of language did the second generation introduce?", ["Machine language", "Assembly language", "Natural language", "HTML"], [1],
      "The second generation introduced assembly language and high-level languages like FORTRAN and COBOL."),
    q("q3-10", EVOLUTION, "What did integrated circuits allow?", [
      "The return of vacuum tubes",
      "The miniaturization of components and increased processing speed",
      "Voice recognition",
      "The end of operating systems",
    ], [1], "Third-generation integrated circuits allowed miniaturization of components and increased processing speed."),
    q("q3-11", EVOLUTION, "Personal computers and graphical user interfaces were made possible by…", ["vacuum tubes", "transistors alone", "microprocessors", "punched cards"], [2],
      "The microprocessor (fourth generation) led to personal computers and the widespread use of GUIs."),
    q("q3-12", EVOLUTION, "According to the summary, each generation brought improvements in… (plusieurs réponses)", ["Speed", "Size", "Efficiency", "Colour"], [0, 1, 2],
      "Each generation brought significant improvements in speed, size, efficiency and functionality."),
    // --- Computer Science in Engineering
    q("q3-13", ENGINEERING, "What does “weaknesses” mean?", [
      "Problems, faults, or areas where something is less strong, reliable or effective",
      "Strong points",
      "New technologies",
      "Costs of development",
    ], [0], "Weaknesses (n): problems, faults, or areas where something or someone is less strong, reliable or effective."),
    q("q3-14", ENGINEERING, "What does “efficiency” mean?", [
      "Being dependable",
      "Achieving a desired result while using as little time, energy, money or resources as possible",
      "Thinking about the future",
      "Being difficult to separate",
    ], [1], "Efficiency (n): achieving a desired result with as few resources as possible. Being dependable is reliability."),
    q("q3-15", ENGINEERING, "What does the phrase “looking ahead” mean?", [
      "Looking at a screen",
      "Thinking about or planning for the future",
      "Remembering the past",
      "Checking for errors",
    ], [1], "Looking ahead (phrase): thinking about or planning for the future."),
    q("q3-16", ENGINEERING, "In the third paragraph, “Furthermore” is used to…", [
      "contrast two ideas",
      "add another point to the argument",
      "give a conclusion",
      "introduce an example",
    ], [1], "Furthermore adds a new point. Nevertheless contrasts; ultimately concludes; for instance introduces an example."),
    q("q3-17", ENGINEERING, "Which technologies will help engineers monitor systems in real time? (plusieurs réponses)", ["Digital twins", "The Internet of Things", "Cloud computing", "Punched cards"], [0, 1, 2],
      "Digital twins, artificial intelligence, cloud computing and the Internet of Things will enable real-time monitoring and optimization."),
    q("q3-18", ENGINEERING, "Predictive maintenance reduces downtime and also increases…", [
      "the number of failures",
      "the efficiency and lifespan of expensive equipment",
      "material consumption",
      "development costs",
    ], [1], "Predictive maintenance reduces downtime and increases the efficiency and lifespan of expensive equipment."),
    q("q3-19", ENGINEERING, "What is the author's main conclusion?", [
      "Computer science is only a supporting discipline",
      "Computer science is fundamentally changing how engineers conceptualize problems and develop solutions",
      "Engineers should stop using software",
      "Traditional engineering will disappear",
    ], [1], "Computer science has become indispensable and is fundamentally changing how engineers conceptualize problems, develop solutions and shape the future."),
    // --- Describing Systems
    q("q3-20", GST, "Which word is the opposite of “holism” in the text?", ["Emergence", "Reductionism", "Cybernetics", "Feedback"], [1],
      "Holism studies systems in their broader context; reductionism breaks phenomena down into smaller elements."),
    q("q3-21", GST, "In “cohesive groups of interacting components”, “cohesive” means…", [
      "forming a united whole",
      "broken into pieces",
      "very expensive",
      "unpredictable",
    ], [0], "Cohesive: whose parts stick together and form a united whole."),
    q("q3-22", GST, "Which example from the text shows emergence in computing?", [
      "A single server's hard drive",
      "Global network performance arising from interactions between servers in a distributed system",
      "A keyboard sending data",
      "A printer printing a page",
    ], [1], "Network performance is not present in any single server: it emerges from their interactions."),
    q("q3-23", GST, "According to systems dynamics, small changes can lead to…", [
      "no change at all",
      "significant, sometimes unpredictable outcomes",
      "always predictable results",
      "the end of the system",
    ], [1], "Feedback loops regulate behavior over time, and small changes can lead to significant, sometimes unpredictable outcomes."),
    q("q3-24", GST, "Which statement about General Systems Theory is FALSE?", [
      "It was proposed by a biologist",
      "It says a system is best understood by studying each component separately",
      "It defines systems by their boundaries, inputs, outputs and feedback",
      "It applies to physical, biological, social and computational systems",
    ], [1], "This is the reductionist view that GST rejects: insights arise from the relationships and interactions among parts."),
    q("q3-25", GST, "According to the text, meaningful insights about a system arise from…", [
      "counting its components",
      "studying the relationships and interactions among its parts",
      "measuring its size",
      "its price",
    ], [1], "A system's behavior cannot be understood by analyzing parts in isolation: insights come from relationships and interactions."),
  ],
};
