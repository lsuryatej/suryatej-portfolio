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

export type Slug = "mule" | "elastic-hyderabad" | "fossil-record" | "kal-kya";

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
  /** What turned out strange. Both show on the home page. */
  odd: { title: string; text: string }[];
  made: string;
  sections: { title: string; text: string[] }[];
  table?: { caption: string; head: string[]; rows: string[][] };
  /** What the project cannot tell you, in plain words. */
  fine: string;
}

export const cases: Record<Slug, CaseStudy> = {
  mule: {
    slug: "mule",
    title: "Mule",
    play: "https://lsuryatej.github.io/mule/",
    playLabel: "Play Mule",
    code: "https://github.com/lsuryatej/mule",
    line: "Can you walk £10,000 past a fraud detector I trained?",
    intro: "You have £10,000 of stolen money and eight days to get it out of a small town’s bank. Every night a model I trained goes through all 600 accounts and freezes the two it trusts least. When your time is up, the game shows you which payments gave you away.",
    odd: [
      { title: "A near-perfect detective, and mostly innocent people", text: "The Hound scores 0.98 out of 1 at telling thieves from customers. It usually has an ordinary gang locked up by the third night, but the rules say it freezes two accounts every night. So of the 16 it freezes in a game, about 14 belong to someone innocent." },
      { title: "Knowing every thief still loses £2,551", text: "I also let one play who is simply told who is guilty. With two freezes a night, the best plan I found got £2,551 past it anyway." },
    ],
    made: "Everything in Mule is made up: the town, the people, the bank, the money. It uses no real bank’s data, rules or methods.",
    sections: [
      { title: "Everyone looks a bit guilty", text: [
        "It started with a town. I wrote a simulator for 600 people and gave them 38 days of ordinary life, with wages, rent, pensions and nights out. Then I gave some of them complicated weeks. Someone has to share out an aunt’s estate. A builder gets paid for a job and pays a crew who like cash. Flatmates collect the rent in one account and send it straight on to the landlord, and a few people get married, which is expensive in every direction.",
        "On a bank statement, all of them look like money launderers. A lot of money arrives and most of it is gone again within days. Only about one account in 125 is really in on it, and the detective has to find that one without freezing the bride.",
      ] },
      { title: "Three detectives", text: [
        "You choose who hunts you. The Rulebook is five rules a careful person might write down, about things like fast exits and heavy cash. The Clerk is a set of boosted trees that also looks at the people you deal with. The Hound is a graph neural network that follows the payments themselves, three steps out in both directions, so an account that looks spotless can still be given away by the company it keeps.",
        "The Clerk and the Hound learned from 1,200 simulated towns, and all three play inside your browser. I rewrote the models in TypeScript for that and checked them against 10,800 scores from the Python originals.",
      ] },
      { title: "Sorry about your wedding", text: [
        "I went back through 240 games to see who gets frozen by mistake. The Rulebook froze almost a third of the people sharing out an estate, and one in eight of the newlyweds. The Hound is much kinder to couples and only froze about one in 30. The person it keeps getting wrong is the builder. It froze one in six of them.",
        "Most of that isn’t bad judgement. The Hound catches nearly all of an ordinary gang by the third night, and then there are five nights left and two freezes due on each of them. Somebody has to be the most suspicious person in a town full of innocent people.",
      ] },
      { title: "Three times better, robbed just as badly", text: [
        "One version of the Clerk only looked at a single account at a time. On paper it was three times better than the Rulebook, with an average precision of 0.66 against 0.21. Then I went looking for the worst gang each of them could meet. The Rulebook lost £5,791. The Clerk lost £5,809.",
        "What helped was letting it see who an account deals with. That took it to 0.84 and brought the worst loss I could find down to £3,448.",
      ] },
      { title: "A better thief", text: [
        "Most of those gangs came from a program that plays the thief. It plays thousands of games, keeps the plans that got the most money out, and builds new ones from those. I tried training the Hound on its best plans as well, three rounds of it, and the Hound came out slightly worse. Every plan the thief had found got between £118 and £201 more past it. The game uses the Hound from before the lessons.",
        "Then I set the thief on a detective who can’t be fooled, because it’s simply told who is guilty. It still lost £2,551. It knows everybody’s name and only gets two freezes a night, and the money keeps moving while it waits for the next one.",
      ] },
      { title: "How you got caught", text: [
        "At the end your banknote goes under ultraviolet light and the payments that gave you away show up. To find them, the game takes your payments out one at a time and asks the detective again. The ones that drop you furthest down its list are the ones you’d want back.",
      ] },
    ],
    table: {
      caption: "How well each detective picks out thieves (average precision, where 1 is perfect), and how much of £10,000 the best plan gets past it",
      head: ["Detective", "Average precision", "Gets past"],
      rows: [
        ["The Rulebook", "0.206", "£5,791"],
        ["The Clerk", "0.840", "£3,448"],
        ["The Hound", "0.980", "£3,028"],
        ["Told who is guilty", "n/a", "£2,551"],
      ],
    },
    fine: "Everything here is made up: the town, the people, the bank and the money. No real bank’s data, rules or methods went into it. A simulated town is also far tidier than a real one, so these scores wouldn’t survive real customers. Each model was trained once, which means the smaller gaps between them could be luck. And please don’t run a bank this way. Freezing two people a night whether they did anything or not is fun in a game, but each wrong guess would be somebody who can’t pay their rent.",
  },
  "elastic-hyderabad": {
    slug: "elastic-hyderabad",
    title: "Elastic Hyderabad",
    play: "https://lsuryatej.github.io/elastic-hyderabad/",
    playLabel: "Open the map",
    code: "https://github.com/lsuryatej/elastic-hyderabad",
    line: "A map where far means slow to reach.",
    intro: "Tap anywhere in Hyderabad and the city rearranges itself around you. Places you can get to quickly slide in close, and the slow ones drift out to the edge. It works by bus and metro or by car, from 5 am to midnight, and a third view shows where buses hardly run at all.",
    odd: [
      { title: "Golconda Fort takes longer than HITEC City", text: "At 9 am, Golconda Fort is 8 km from Charminar and takes 68 minutes by bus. HITEC City is 14 km away and takes 58." },
      { title: "On paper, the buses were slower than walking", text: "The public timetable had a typical bus doing 1.5 km/h, because minutes were being counted again at every stop. Undoing that put all 44,892 trips back in order, at about 20 km/h." },
    ],
    made: "Timetables, not live positions: buses from February 2026, metro from April 2025. Car speeds are TomTom’s hourly averages for 2025.",
    sections: [
      { title: "The fort takes longer than HITEC City", text: [
        "Stand at Charminar at 9 in the morning with no car. Golconda Fort is 8 km away and takes 68 minutes. HITEC City is 14 km away and takes 58. Two of the city’s best-known landmarks are ten minutes further apart than Charminar and the office parks.",
        "It gets stranger if you start from HITEC City. LB Nagar is 21 km off, right across the city, and takes about an hour. Bowrampet is only 12 km away and takes an hour and three quarters. LB Nagar has the metro and Bowrampet doesn’t. An ordinary map can’t show you any of that. This one puts the places that take longest furthest away.",
      ] },
      { title: "Sometimes you should just walk", text: [
        "I checked every short trip between 182 of the better-known parts of the city, up to 3 km apart, at 9 am. For one in four of them, walking is as quick as anything the timetable can offer. Kishan Bagh to Khilwat, in the old city, is 2.5 km. That’s 41 minutes on foot, and nothing in the timetable beats it.",
      ] },
      { title: "Rush hour, end to end", text: [
        "Miyapur and LB Nagar are the two ends of the metro’s Red Line, 26 km apart. By public transport it takes 69 minutes at 9 am and 69 minutes at 6 pm. The same trip by car takes 84 in the morning and 103 in the evening, before you’ve looked for parking.",
      ] },
      { title: "The city shrinks at night", text: [
        "Drag the clock and watch what an hour gets you. From HITEC City at 9 am you can reach 627 of the 1,763 places on the map within an hour by bus and metro. At 11 pm it’s 164.",
        "By midnight even the neighbours are a journey. HITEC City to Jubilee Hills is under 4 km. That’s about 14 minutes by public transport at 9 am and 47 at midnight, when a car does it in 9.",
      ] },
      { title: "The 1.5 km/h bus", text: [
        "All of this comes from timetables that anyone can download. TGSRTC, which runs the city’s buses, publishes its own, and according to the file a typical bus in Hyderabad does 1.5 km/h. You could overtake it on foot, with shopping. It turned out that each stop’s running time had been added on top of the previous stop’s clock, so the minutes piled up the further a bus went. Once I took that back out, all 44,892 trips fell into order at about 20 km/h.",
        "Then some of the buses started to fly. The file had confused a few stops with places of the same name in other towns, up to 180 km away, so on paper a bus crossing Hyderabad shot out into the districts and back between two stops. There were 495 trips like that. I removed the wrong stops and gave the trips their minutes back.",
      ] },
      { title: "Stretching a city without tearing it", text: [
        "When a far place is quicker to reach than a nearer one in the same direction, a map that obeyed the clock exactly would have to fold over itself. So every place stays in its true direction, and distance is only ever allowed to grow as you move out from the middle. That costs a little accuracy. At 9 am, among places within two hours, the typical one is drawn 3.9% off its travel time and one in ten is out by more than 20%.",
        "All of it happens in your browser, with no server behind it. Pick a starting point and it finds the quickest way to all 3,208 stops, for every half hour of the day, in about half a second on a laptop.",
      ] },
    ],
    fine: "These are timetables, not live buses. TGSRTC’s is from February 2026 and the metro’s from April 2025, and the map assumes every bus is on time and every change works. The bus timetable hardly changes at rush hour, so expect real trips to be slower then. Car times use TomTom’s hourly averages for 2025 and leave out parking and waiting for a cab. MMTS trains are missing, because their last public timetable ran out in 2020.",
  },
  "fossil-record": {
    slug: "fossil-record",
    title: "Fossil record",
    play: "https://lsuryatej.github.io/fossil-record/",
    playLabel: "Open the cliff",
    code: "https://github.com/lsuryatej/fossil-record",
    line: "A cliff where every fossil can wake up.",
    intro: "A computer ran a small planet for 13 of its years. I put two kinds of animal on it, and 30 more evolved from them. By the end 16 of the 32 had died out. They’re all in this cliff. Pick one and the rock gives way, and it’s alive again behind it, in the world it lived in.",
    odd: [
      { title: "The ones that noticed most died out", text: "Of the nine kinds with the sharpest senses, eight are extinct. Of the nine with the dullest, eight are still alive." },
      { title: "One came back and took over", text: "I released 60 of each kind into the planet’s last year. A typical extinct kind had dropped to 49 ten simulated minutes later. Wonder Woman, extinct for years, had grown to 632, more than anything alive." },
    ],
    made: "One simulated history, not a model of real evolution. A different start would give different animals.",
    sections: [
      { title: "Zeus and Mufasa", text: [
        "Every kind of animal on the cliff has a Latin name, and a nickname chosen from how it lived. The first two were Zeus, who ate plants, and Mufasa, who hunted. Each animal got 8 genes and a very small brain, a neural network with 146 weights, and nobody told any of them what to do. The ones that lived long enough had young that were slightly different from their parents, and that was enough to get the other 30.",
        "Zeus is still around at the top of the cliff, with six kinds that split directly from it. Mufasa was gone by the end of year 2.",
      ] },
      { title: "Ignorance pays", text: [
        "Sharp senses sound like a good thing to have. On this planet they mostly belonged to the losers. Line all 32 kinds up by how far they can sense, and eight of the top nine are extinct. At the other end, eight of the bottom nine are still going. Patrick Star has the dullest senses of all and is doing fine. Homer Simpson notices almost nothing, and at one point there were 809 of him.",
        "Sensing further costs energy here, all day, every day, so that’s my best guess at why. They’re all cousins, so I wouldn’t call it proof.",
        "Speed didn’t save anyone either. Sonic was the fastest animal the planet ever had and lasted about two years. Master Oogway is the second slowest, there were never more than 103 of him, and ten years on he’s still there.",
      ] },
      { title: "Four years without hunters", text: [
        "Mufasa left two kinds behind. Hannibal Lecter ate more meat than anything else that ever lived there and didn’t see year 3. Wonder Woman was a scavenger and lasted longer, but from year 6 nothing on the planet could hunt.",
        "The grazers relaxed. They’re born with a habit of swerving away from danger, and over those years it faded by almost a quarter. Then, in year 10, a plant eater called Anakin gave rise to a kind that had got a taste for meat. That one is Darth Vader. Luke, Leia and Kylo Ren all came from him, hunting was back, and by the end the grazers were as jumpy as before. The names came afterwards. The rest happened by itself.",
      ] },
      { title: "Mostly it was the weather", text: [
        "You might expect hunters to have done most of the killing. Of 157,152 recorded deaths, they caused 4%. Heat and cold took 45% and hunger 31%, and another 21% of the animals simply got old. Bilbo is the only kind that dies of old age more than anything else.",
      ] },
      { title: "Bringing them back", text: [
        "Along the way I saved eleven whole worlds, with every animal, every plant, the water in the soil and even the state of the random numbers. Open one and it carries on from that moment. I checked the first and the last against the original run, and every animal matched. That’s what you’re looking at when a fossil wakes up.",
        "It also let me ask whether the extinct ones would manage today. I dropped 60 of each kind into the last year and counted them ten simulated minutes later, eight times over. Most of the living kinds had doubled or come close. More than half of the extinct ones had shrunk, and Olaf melted away completely in six tries out of eight.",
        "Wonder Woman went from 60 to 632, more than anything alive. In the world she was copied from, all 124 of her kind lived on one landmass with 13% of the planet’s land. When I kept the visitors there they only got to 85. As far as I can tell she’d been stuck on an island the whole time.",
      ] },
    ],
    table: {
      caption: "60 of each kind released into the last year, eight times each, and counted ten simulated minutes later",
      head: ["Released", "Typical count", "Died out"],
      rows: [["16 extinct kinds", "49", "16 of 128"], ["16 living kinds", "126", "0 of 128"]],
    },
    fine: "This is one planet with one history. I tuned the simulator by hand until hunters and impacts made for a lively record, and picked this run out of several, so it says nothing about real evolution. A gap this big between living and extinct kinds would turn up by chance about 3.5% of the time, and since they’re all cousins, even that number is rough.",
  },
  "kal-kya": {
    slug: "kal-kya",
    title: "Kal Kya?",
    play: "https://lsuryatej.github.io/kal-kya/",
    playLabel: "Play Kal Kya",
    code: "https://github.com/lsuryatej/kal-kya",
    line: "Guess what India was reading on Wikipedia.",
    intro: "You get a real date and eight Wikipedia pages. Three of them were in India’s top 10 most-read that day, and you have to find them. A small model I trained plays against you, knowing only what was public the night before.",
    odd: [
      { title: "India couldn’t stop reading about Google Chrome", text: "On 76 days at the end of 2025, one of the country’s ten most-read pages was the one about Google Chrome. It never once came first." },
      { title: "Nobody comes back for your birthday", text: "290 times, a page that had once been in the top ten had its birthday or anniversary. It got back in on 7 of them." },
    ],
    made: "Real counts from Wikimedia. They say what was read, never why. “Kal” is Hindi for both yesterday and tomorrow, and “kya” means what.",
    sections: [
      { title: "Seventy-six days of Google Chrome", text: [
        "Wikimedia publishes the pages people in India read most, day by day. I went through 481 of those lists, most of them from October 2025 to December 2026. You’d expect films, and you get them. Dhurandhar alone came first on 42 days.",
        "You also get Google Chrome. It was in the top ten on 76 days at the end of 2025, week after week, and never made it to first place. The lists only say what was read. I don’t know why, and I’d love to.",
      ] },
      { title: "Famous until tomorrow", text: [
        "Most pages don’t stay long. I counted 1,471 separate stays in the top ten, and 711 of them were over after a single day. That’s nearly half.",
        "I was expecting birthdays to bring people back. They don’t. A page that had once been in the top ten had its birthday or anniversary 290 times, and it broke back in on 7 of them.",
      ] },
      { title: "The model that lost to copying", text: [
        "My first version guessed the whole top ten. It was pointless. Copying the last list out got more than half of it right, and no model I tried clearly beat that. So now only the newcomers count: pages that weren’t in the ten two days earlier.",
        "Then I turned it into a game, and the model lost at that too. I’d been filling each question with its own favourite wrong guesses, so every trap was one it had already fallen for, and it did worse than picking blind. The wrong answers now come from the same part of the list as the right ones.",
      ] },
      { title: "Only what was known the night before", text: [
        "A day’s list comes out some hours after the day ends. So the night before, the newest list you can have is already two days old, and that’s all the model gets, along with dates anyone could look up, like a film’s release. One of the tests turns every later list upside down and checks that the guess doesn’t change.",
        "Over 88 days it hadn’t been tuned on, picking any page it liked, it got 0.82 of 3 right a day. Always taking the three pages just outside the ten gets 0.51. It’s a hard thing to guess. Of the pages that broke in, 54% weren’t even in the top fifty two days before.",
      ] },
      { title: "A guess it can’t take back", text: [
        "It’s easy to fool yourself with old days. So the model also saves its three picks for a day that hasn’t started, and the file is never changed after that. The first was for 29 December 2026. It was saved at 1:10 that morning, over four hours before Wikipedia’s count for the day began.",
      ] },
    ],
    table: {
      caption: "How many of three picks were right on an average day",
      head: ["Who picks", "Any page", "From the game’s eight"],
      rows: [
        ["The model", "0.82", "1.61"],
        ["The three just outside the ten", "0.51", "1.30"],
        ["Picking blind", "n/a", "1.12"],
      ],
    },
    fine: "The model doesn’t read the news, so it can see a page climbing but not that somebody will win a match tonight. Release dates are the ones on Wikidata today, and a few may have moved since the night in question. Wikimedia rounds its counts up, and I leave out adult, betting and piracy pages. People who read Wikipedia in India aren’t all of India, and most of the list is English pages.",
  },
};
export const caseOrder: Slug[] = ["mule", "elastic-hyderabad", "fossil-record", "kal-kya"];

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
    detail: "Plain Swift, no dependencies, no tracking, about a 1.3 MB download.",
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
    { title: "flowstate", text: "Claude Code for ADHD brains. It fills the wait while Claude thinks, calls you back when the answer lands, and remembers where you were. In progress", tools: "Tauri, React, TypeScript", href: "https://github.com/lsuryatej/flowstate" },
    { title: "Skill router", text: "Sends a request to the right Claude skill. Merged into an open source collection", tools: "Claude skills, Markdown", href: "https://github.com/sickn33/agentic-awesome-skills/pull/189" },
  ] },
  { group: "Mac tools", items: [
    { title: "Ledge", text: "Volume for each Mac app, in the notch. A fork of boring.notch, in progress", tools: "Swift, Core Audio", href: "https://github.com/lsuryatej/ledge" },
    { title: "mac-healthkit", text: "Remembers months of your Mac’s battery wear, storage, memory and sleep, and sums it up in a verdict you can read in ten seconds", tools: "Bash, launchd", href: "https://github.com/lsuryatej/mac-healthkit" },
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
