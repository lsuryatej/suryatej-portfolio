/** Every word and link on the site that is not layout. Each number comes from the project's own README or results. */

export const personal = {
  name: "Suryatej Lalam",
  role: "ML Engineer",
  company: "Lloyds Technology Centre",
  location: "Hyderabad, India",
  email: "lsuryatej@gmail.com",
  github: "https://github.com/lsuryatej",
  linkedin: "https://www.linkedin.com/in/suryatej-l/",
};

export type Slug = "mule" | "elastic-hyderabad" | "fossil-record";

export interface CaseStudy {
  slug: Slug;
  title: string;
  play: string;
  playLabel: string;
  code: string;
  /** One line for the home page and search results. */
  line: string;
  /** What it is, for someone who has never seen it. */
  intro: string;
  finding: { title: string; text: string };
  made: string;
  sections: { title: string; text: string[] }[];
  table?: { caption: string; head: string[]; rows: string[][] };
  limits: string[];
}

export const cases: Record<Slug, CaseStudy> = {
  mule: {
    slug: "mule",
    title: "Mule",
    play: "https://lsuryatej.github.io/mule/",
    playLabel: "Play Mule",
    code: "https://github.com/lsuryatej/mule",
    line: "Can you walk £10,000 past a fraud detector I trained?",
    intro: "You have eight days to move stolen money through other people’s accounts. Every night a trained model reads all 600 customers and freezes its top two suspects. When it is over, the game shows which of your payments gave you away.",
    finding: {
      title: "Better detection only gets you so far",
      text: "A detective who already knows every guilty account still loses £2,551 to the best plan I found. The Hound is about £480 away from that, so most of what is left comes down to how often it may act, not how well it sees.",
    },
    made: "Everything in Mule is made up: the town, the people, the bank, the money. It uses no real bank’s data, rules or methods.",
    sections: [
      { title: "Why a game", text: [
        "Fraud models are usually judged by a score on last month’s data. Thieves do not hold still like that. I wanted to see what a detector is worth against someone who is trying to beat it, and to let anyone be that someone.",
        "So I wrote a simulator of a small town: 600 people with wages, rent, pensions and nights out over 38 days. Plenty of innocent people look guilty on purpose. Someone shares out an inheritance, flatmates pool the rent, builders pay a crew in cash.",
      ] },
      { title: "Three detectives", text: [
        "The Rulebook is five rules a careful person might write. The Clerk is boosted trees, which also see a summary of each customer’s neighbours. The Hound is a graph neural network with 30,049 weights that passes messages along every payment.",
        "They learned from 1,200 simulated towns and were judged on towns they had never seen. The models run in the browser, rewritten in TypeScript and checked against 10,800 scores from the Python version.",
      ] },
      { title: "Who you deal with gives you away", text: [
        "Showing the trees a summary of each account’s neighbours lifted average precision from 0.66 to 0.84. The graph network reached 0.98, and held up on a gang pattern it never trained on.",
      ] },
      { title: "What did not work", text: [
        "I built a search that plays thousands of games to find the plan that beats a detective, then trained the detective on those plans, three times over. For the best model it did not help. All six plans found by the search got slightly more past it afterwards, so the game uses the version from before.",
      ] },
    ],
    table: {
      caption: "Average precision, and how much of £10,000 escapes with the worst plan found for each detective",
      head: ["Detective", "Average precision", "Escapes"],
      rows: [
        ["Rules", "0.206", "£5,791"],
        ["Trees that see neighbours", "0.840", "£3,448"],
        ["Graph network", "0.980", "£3,028"],
        ["Knows the truth", "n/a", "£2,551"],
      ],
    },
    limits: [
      "A simulated town is far tidier than a real one. These scores would not survive real customers.",
      "Each model was trained once. Another random start could change the smaller differences.",
      "Two freezes a night, guilty or not, makes a good game and a poor policy. Each mistake would be a person who cannot pay their rent.",
    ],
  },
  "elastic-hyderabad": {
    slug: "elastic-hyderabad",
    title: "Elastic Hyderabad",
    play: "https://lsuryatej.github.io/elastic-hyderabad/",
    playLabel: "Open the map",
    code: "https://github.com/lsuryatej/elastic-hyderabad",
    line: "A map where far means slow to reach.",
    intro: "Tap any spot and the whole city stretches around it by travel time, by bus and metro or by car. Drag the clock and it stretches again. A third view shows where buses hardly run.",
    finding: {
      title: "The published bus times were broken",
      text: "Taken as written, the typical bus crawled at 1.5 km/h. Minutes had been counted again at every stop. Undoing that put all 44,892 trips back in order, at about 20 km/h.",
    },
    made: "Timetables, not live positions: buses from February 2026, metro from April 2025. Car speeds are TomTom’s hourly averages for 2025.",
    sections: [
      { title: "Repairing the timetable", text: [
        "The public feed put the median bus at 1.5 km/h. Each stop’s elapsed time had been added to the previous stop’s clock, so the minutes piled up along the route. Taking differences between neighbours undoes it, with no negative step in 1,087,915.",
        "Some trips were still impossibly fast. The feed links a few stops to a namesake in another town, up to 180 km away. I left those out of 495 trips and gave their minutes back.",
      ] },
      { title: "The whole day, in the browser", text: [
        "There is no server. A worker in the page finds the quickest route from one point to all 3,208 stops, for every half hour of the day, in about half a second on a laptop. The router is checked against a separate Python version that uses a different algorithm.",
      ] },
      { title: "A map that cannot fold", text: [
        "A place 11 km away on the metro can be quicker to reach than one 9 km away, so a map that obeyed time exactly would fold over itself. I keep every direction true and let distance only grow along each ray. The price is accuracy: at 9 am the typical place is drawn 3.9% off its timetable time, and the worst tenth more than 20% off.",
      ] },
      { title: "What a fresh look changed", text: [
        "The first version coloured quick places red. Coming back to it fresh, I read red as bad traffic myself, so green now means quick to reach at every hour. Cars came the same way: I knew the midnight trip was faster by cab than the map claimed.",
      ] },
    ],
    limits: [
      "Bus times barely change by hour in the feed, so rush hour trips really take longer than shown.",
      "It assumes buses run on time and every change works.",
      "Local MMTS trains are missing. Their last public timetable expired in 2020.",
    ],
  },
  "fossil-record": {
    slug: "fossil-record",
    title: "Fossil record",
    play: "https://lsuryatej.github.io/fossil-record/",
    playLabel: "Open the cliff",
    code: "https://github.com/lsuryatej/fossil-record",
    line: "A cliff where every fossil can wake up.",
    intro: "A computer ran a small planet for 13 of its years. I set two kinds of animal loose, and 30 more evolved from them. 16 of the 32 died out. Pick one and the rock gives way: it is alive behind it, in the world it lived in.",
    finding: {
      title: "The dead mostly could not come back",
      text: "I released 60 of each kind into the last year. Ten simulated minutes later a typical living kind had grown to 126. A typical extinct one had dropped to 49.",
    },
    made: "One simulated history, not a model of real evolution. A different start would give different animals.",
    sections: [
      { title: "Nobody drew these animals", text: [
        "Each one carries 8 genes and a small neural network of 146 weights. Nothing rewards it except living long enough to breed. The width of each fossil is a head count, the rock colours are that age’s climate, and the dark lines are impacts.",
      ] },
      { title: "Waking a world exactly", text: [
        "I saved eleven whole worlds as bytes: every animal, plant, drop of soil water, and the random number generator. Opening one carries on the original run bit for bit. A test wakes the first and last, runs each for 500 steps and compares every animal with the original.",
      ] },
      { title: "The one that broke the pattern", text: [
        "One extinct scavenger, nicknamed Wonder Woman, grew from 60 to 632, far more than anything alive. I tested two reasons. Prey forgetting to be afraid was probably not it: giving them back a little of their early fear changed almost nothing. Being stuck on an island was. Kept to that landmass again, it only reached 85.",
      ] },
      { title: "What killed them", text: [
        "Of 157,152 recorded deaths, 45% were heat or cold, 31% hunger, 21% old age and only 4% hunters. From year 6 to year 10 no animal alive could hunt, and then a grazing line took it up again.",
      ] },
    ],
    table: {
      caption: "60 of each kind released into the last age, eight times each, counted ten simulated minutes later",
      head: ["Released", "Typical count", "Died out"],
      rows: [["16 extinct kinds", "49", "16 of 128"], ["16 living kinds", "126", "0 of 128"]],
    },
    limits: [
      "It is one run. Shuffled labels give a gap this large 3.5% of the time.",
      "The kinds are cousins, so those odds are rough.",
    ],
  },
};
export const caseOrder: Slug[] = ["mule", "elastic-hyderabad", "fossil-record"];

export const job = {
  title: "ML Engineer, Lloyds Technology Centre",
  period: "June 2024 to now, Hyderabad",
  text: "I work on customer protection: models that estimate who is at risk of fraud, and the pipelines that keep those models fed and honest.",
  points: [
    { title: "Catching more of the right people", text: "Raised precision by 5 to 8% on a production scam model built with LightGBM and XGBoost." },
    { title: "Spotting a score too good to be true", text: "Found training data that leaked the future, and rebuilt the split in time order before a weaker model shipped." },
    { title: "Noticing when a model goes stale", text: "Built the monitoring that watches for drift in the data and in the scores." },
    { title: "Handing paperwork to an agent", text: "Built an LLM agent that drafts change requests and has its output checked. One took about eight hours. Now it takes under 15 minutes." },
    { title: "Pipelines that finish", text: "Rebuilt ETL on Dataflow and BigQuery and cut pipeline failures by over 70%. Took more than four hours off a regulatory batch run." },
    { title: "Hackathons", text: "Prototyped a knowledge graph for messy documents on Neo4j. Recognised at Reboot for a trusted access idea for people who are not comfortable online." },
  ],
  before: [
    "BTech in Electrical and Electronics Engineering, IIT Guwahati, 2020 to 2024",
    "Google Cloud Associate Cloud Engineer, valid to September 2027",
    "AI and Machine Learning, Wadhwani School, IIT Madras, September 2025",
  ],
};

export const contract = {
  title: "On the side, I write exams for AI coding agents",
  role: "Datacurve, Terminus",
  text: "I built seven sealed Docker environments, each with a planted fault and a checker that gives the same verdict every time. In one, every agent passed by reading a decoy log. I rebuilt it so the answer had to come from the running system.",
};

export const apps = {
  jot: {
    title: "Jot",
    text: "A scratchpad that does the maths. Press Option+A anywhere and type. It adds up totals, converts units and currency, and runs timers.",
    detail: "Plain Swift, no dependencies, no tracking, about a 1.3 MB download.",
    download: "https://github.com/lsuryatej/jot/releases/latest",
    code: "https://github.com/lsuryatej/jot",
  },
  pixelcat: {
    title: "PixelCat",
    text: "A small cat at the bottom of your screen. It purrs when you pet it and meows when your AI agent finishes a task.",
    detail: "Not notarised by Apple, so macOS warns you the first time.",
    download: "https://github.com/lsuryatej/PixelCat/releases/latest",
    code: "https://github.com/lsuryatej/PixelCat",
  },
  recast: { title: "Recast", text: "Right-click a file in Finder and convert it. The app also does video, audio, HEIC and batches, all on your own Mac.", href: "https://github.com/lsuryatej/recast" },
  ghost: { title: "Ghost Text", text: "Grey next-word suggestions in any Mac app. This page only knows a few dozen phrases. The app asks a language model on your own Mac. Early, but working.", href: "https://github.com/lsuryatej/ghost-text" },
};

export const studies = {
  gold: {
    finding: "Gold does not rally into Diwali.",
    text: "I tested three claims about festival season on 5,935 trading days. None held up. Take out gold’s usual climb, and it did better than normal before Dhanteras in 10 years out of 21.",
    name: "Gold and silver seasonality",
    href: undefined,
    /** Change in the rupee price over the 30 trading days before Dhanteras, 2004 to 2025, in percent. */
    years: [3.6, 5.7, -8.7, 10.9, 4.6, 2.5, 3.6, -4.8, 0.2, -6.8, 0.9, -5.6, -3.3, -0.8, 5.2, -1.2, -0.8, 3.6, -0.03, 5.6, 8.2, 15.7],
  },
  parcels: {
    finding: "A late parcel is rated 1.7 stars lower. So I trained a model to spot them early.",
    text: "From about 100,000 orders in Brazil. The model ranks which will be late with a ROC-AUC of 0.71, against 0.64 for a simple baseline.",
    name: "Late delivery prediction",
    href: "https://github.com/lsuryatej/Operational-Intelligence-for-Digital-Marketplace",
  },
  search: {
    finding: "Extra search words helped the vague question most.",
    text: "The best match scored 27% higher on the vague question and no better on the one that already matched well. A small test: four questions, ten documents.",
    name: "Context-aware retrieval",
    href: "https://github.com/lsuryatej/context-aware-retrieval-engine",
    /** How close the best match was, from 0 to 1. */
    tries: [
      { asked: "why is everything so slow sometimes", words: "latency, bottleneck, performance degradation", plain: 0.333, added: 0.4228 },
      { asked: "How is data consistency maintained across distributed nodes?", words: "replication, synchronization, CAP theorem, storage, persistence", plain: 0.7128, added: 0.7095 },
    ],
  },
  bank: {
    finding: "Made-up customers can stand in for most of the real ones.",
    text: "Trained only on synthetic data, the model scored an F1 of 0.555 on real customers. Trained on real data it scored 0.594.",
    name: "Synthetic and real bank data",
    href: "https://github.com/lsuryatej/ML-Project-Predicting-Bank-Term-Deposit-Subscriptions-",
  },
};

export const civic = {
  title: "CivicSignal",
  finding: "Ask what a city council did, and check the answer.",
  text: "It transcribes Boston council meetings, one of them over six hours long, and answers with the moment it was said. When it says what happened to a docket, one numbered item, that is checked against a separate record the writing model never sees. If it cannot be checked, it says so.",
};

export const market = {
  title: "market-etl",
  finding: "3 trading strategies, 16 stocks, 48 tries. None got past my tests.",
  text: "I built a test bench that catches trading ideas which only look good. Then I asked who can call a share’s next five days. Over 5,210 calls each, always saying “up” was right 55.6% of the time and my best forecaster, a rule that reads indicators, 50.9%. Claude got 48.5% of 295, where “up” got 58.0%.",
  dare: "Your turn. Beat “up”.",
  href: "https://github.com/lsuryatej/market-etl",
  code: "Code and full write-ups",
};

export interface Item { title: string; text: string; tools: string; href: string }
/** Only projects that appear nowhere higher up the page. */
export const more: { group: string; items: Item[] }[] = [
  { group: "Machine learning and data", items: [
    { title: "FPL optimiser", text: "Plans fantasy football transfers weeks ahead", tools: "Python, PuLP, pandas", href: "https://github.com/lsuryatej/fpl" },
    { title: "Kerb", text: "Finds venue listings that reuse the same photos. Early and unfinished", tools: "PyTorch, CLIP, hnswlib", href: "https://github.com/lsuryatej/kerb" },
    { title: "marketwatch", text: "Share prices beside the mood of the news about them", tools: "FinBERT, TimescaleDB, FastAPI, Next.js", href: "https://github.com/lsuryatej/marketwatch" },
  ] },
  { group: "Tools for AI agents", items: [
    { title: "flowstate", text: "A desktop app for Claude Code that keeps track of where you left off. In progress", tools: "Tauri, React, TypeScript", href: "https://github.com/lsuryatej/flowstate" },
    { title: "Skill router", text: "Sends a request to the right Claude skill. Merged into an open source collection", tools: "Claude skills, Markdown", href: "https://github.com/sickn33/agentic-awesome-skills/pull/189" },
  ] },
  { group: "Mac tools", items: [
    { title: "Ledge", text: "Volume for each Mac app, in the notch. A fork of boring.notch, in progress", tools: "Swift, Core Audio", href: "https://github.com/lsuryatej/ledge" },
    { title: "mac-healthkit", text: "Scripts that log a Mac’s health and warn you early", tools: "Bash, launchd", href: "https://github.com/lsuryatej/mac-healthkit" },
  ] },
  { group: "Websites", items: [
    { title: "Brahmi", text: "Website for an Indian clothing brand", tools: "Next.js, TypeScript, Shopify", href: "https://wearbrahmi.com" },
    { title: "Spectrable", text: "Website for a healthcare startup", tools: "Next.js, TypeScript", href: "https://spectrablecare.vercel.app" },
  ] },
];

/** The resume page. The phone number is left off on purpose. */
export const resume = {
  pdf: "/Suryatej-Lalam-Resume.pdf",
  summary: "Machine learning engineer working on fraud and scam models at a UK bank since June 2024. I also build and test AI agents, and ship my own apps.",
  jobs: [
    { title: "Machine Learning Engineer", at: "Lloyds Technology Centre, Hyderabad", when: "June 2024 to now", points: [
      "Own a LightGBM and XGBoost scam propensity model in production: features, validation, thresholds, deployment and monitoring.",
      "Raised its precision by 5 to 8% across three types of scam by redesigning features and preprocessing.",
      "Found that a random split was leaking later behaviour into training. Rebuilt it in time order before a degraded model shipped.",
      "Built an LLM agent that drafts change requests, with guardrails and output validation. Creation time fell from about 8 hours to under 15 minutes.",
      "Built ETL pipelines in Python on Dataflow and BigQuery, cutting pipeline failures by over 70%.",
      "Moved on-premises pipelines to BigQuery and cut processing time by 30% through partitioning and clustering.",
      "Took more than four hours off the FSCS regulatory batch run.",
    ] },
    { title: "Agent evaluation environments", at: "Datacurve, Terminus", when: "2026", points: [
      "Built seven sandboxed Docker environments with planted defects and deterministic pass or fail verifiers for LLM coding agents.",
      "Closed a shortcut that let every agent pass one task by reading a decoy log.",
      "Wrote the method: each requirement maps to exactly one check, and tasks aim for a 5 to 25% solve rate.",
    ] },
  ],
  projects: [
    { title: "Mule", href: "https://lsuryatej.github.io/mule/", text: "A graph neural network fraud detector with 0.98 average precision on unseen simulated towns, playable in the browser. PyTorch, TypeScript." },
    { title: "market-etl", href: "https://github.com/lsuryatej/market-etl", text: "An evaluation harness that scored five forecasters on 26,050 predictions, then a Claude agent on 295, with calibration and paired significance tests. Python, pytest." },
    { title: "Elastic Hyderabad", href: "https://lsuryatej.github.io/elastic-hyderabad/", text: "Repaired a public timetable of 44,892 trips and routes all 3,208 stops in the browser in about half a second on a laptop. TypeScript, Python." },
    { title: "Late delivery prediction", href: "https://github.com/lsuryatej/Operational-Intelligence-for-Digital-Marketplace", text: "About 100,000 orders across eight tables, split by time. ROC-AUC 0.707 against 0.641 for logistic regression. LightGBM, SHAP, FastAPI." },
    { title: "Jot", href: "https://github.com/lsuryatej/jot", text: "A native Mac scratchpad with released downloads and no dependencies. Swift." },
  ],
  skills: [
    ["Languages", "Python, SQL, TypeScript, Swift, Bash"],
    ["Machine learning", "scikit-learn, LightGBM, XGBoost, PyTorch, SHAP, statsmodels, time-based validation, calibration, significance testing"],
    ["Agents and language models", "Agent evaluation, verifier design, retrieval, FAISS, LangGraph, Claude API"],
    ["Cloud and data", "BigQuery, Dataflow, Apache Beam, Vertex AI, Airflow, Pub/Sub, PySpark, Neo4j"],
    ["Engineering", "Docker, Kubernetes, FastAPI, pytest, GitHub Actions, Linux, Git"],
  ],
  education: job.before,
};
