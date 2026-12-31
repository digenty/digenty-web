// Sample schemes of work, keyed by class then subject. A missing entry means no scheme has been added yet.
export const SCHEME_CLASSES = ["JSS 1", "JSS 2", "JSS 3"];

export const SCHEME_SUBJECTS = ["Mathematics", "English Language", "Basic Science", "Basic Technology", "Business Studies", "Civic Education"];

export const WEEK_STARTS = ["14 Sep", "21 Sep", "28 Sep", "5 Oct", "12 Oct", "19 Oct", "26 Oct", "2 Nov", "9 Nov", "16 Nov", "23 Nov", "30 Nov"];

const weeks = (topics: string) => [...topics.split("|"), "Revision", "Examinations"];

export const SCHEMES: Record<string, Record<string, string[]>> = {
  "JSS 1": {
    Mathematics: weeks(
      "Whole numbers up to millions|Place value|Lowest common multiple|Highest common factor|Types of fractions, equivalent fractions|Comparing and ordering fractions|Adding and subtracting fractions|Multiplying and dividing fractions|Decimals and percentages|Estimation",
    ),
    "English Language": weeks(
      "Parts of speech: nouns|Pronouns|Reading for the main idea|Verbs and tenses|Informal letters|Adjectives|Parts of speech: adverbs|Prepositions|Narrative essays|Punctuation",
    ),
    "Basic Science": weeks(
      "Meaning of science|Laboratory safety|The environment|Environmental pollution|Matter|States of matter|Living and non-living things|Parts of a plant|Parts of an animal|Energy",
    ),
    "Basic Technology": weeks(
      "What technology is|Tools we use at home|Materials: wood|Materials: metal|Workshop layout|Workshop rules|Safety in the workshop|Drawing instruments|Board practice|Lines and lettering",
    ),
    "Business Studies": weeks(
      "What business studies is|The office|Office documents|Office records|Filing|Buying and selling|Source documents: invoices and receipts|The cash book|Bookkeeping basics|Consumer rights",
    ),
    "Civic Education": weeks(
      "Our values|Honesty|Cooperation|Self-reliance|Citizenship|Kinds of citizens|Rights and duties of citizens|National symbols|National unity|Community service",
    ),
  },
  "JSS 2": {
    Mathematics: weeks(
      "Whole numbers in standard form|Prime factors|Squares and square roots|LCM and HCF word problems|Fractions, decimals, percentages|Ratio and proportion|Expanding algebraic expressions|Factorising expressions|Simple equations|Profit and loss",
    ),
    "English Language": weeks(
      "Nouns and noun phrases|Verb phrases|Reading for details|Active and passive voice|Descriptive essays|Synonyms and antonyms|Writing a formal letter|Direct and reported speech|Debate|Comprehension",
    ),
    "Basic Science": weeks(
      "Living things and habitats|Adaptation|Human body systems|The digestive system|Classes of food|Growth|The human skeleton|Joints and movement|Work and energy|Simple machines",
    ),
    "Business Studies": weeks(
      "Forms of business|Trade|Banking|Insurance|Advertising|The receptionist|Office equipment|Keyboarding|Petty cash|The ledger",
    ),
    "Civic Education": weeks(
      "Right attitude to work|Negative behaviour|Rule of law|The constitution|Democracy|Political parties|Voting and elections|Civil society|Human rights|Consumer rights",
    ),
  },
  "JSS 3": {
    Mathematics: weeks(
      "Binary numbers|Word problems with fractions|Factorisation|Change of subject|Simple equations|Variation|Simple equations with brackets|Simultaneous equations|Similar shapes|Trigonometry",
    ),
    "English Language": weeks(
      "Phrases and clauses|Tenses review|Reading for inference|Argumentative essays|Idioms|Question tags|Summary writing|Report writing|Speech writing|Comprehension",
    ),
    "Basic Science": weeks(
      "Family traits|Environmental hazards|Soil erosion|Reproductive health|Metabolism|Light energy|Electrical energy|Magnetism|Radioactivity|Space travel",
    ),
  },
};

/** Subjects a class doesn't take, as opposed to ones still waiting for a scheme. */
export const NOT_TAUGHT: Record<string, string[]> = { "JSS 3": ["Basic Technology", "Business Studies", "Civic Education"] };

/** What "Copy last session's scheme" and "Upload a file" bring in for JSS 2 Basic Technology, the one subject still without a scheme. */
export const LAST_SESSION_TOPICS = weeks(
  "Properties of wood|Timber processing|Wood defects|Metals and alloys|Plane shapes|Drawing circles|Woodwork hand tools|Metalwork hand tools|Joints in woodwork|Simple projects",
);
