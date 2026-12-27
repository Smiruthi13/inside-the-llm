export type Recap = {
  takeaway: string;
  everyday: string;
  question: string;
  options: string[];
  answer: number;
  why: string;
};

/** The route text takes through a model. `chapters` lists where each stop is explained. */
export const ROUTE = [
  { name: "Your words", chapters: [0] },
  { name: "Tokens", chapters: [1] },
  { name: "Numbers", chapters: [2] },
  { name: "Context", chapters: [3, 4] },
  { name: "Next token", chapters: [5] },
  { name: "Your judgement", chapters: [6] },
];

/** One per chapter, shown after the experiment. */
export const RECAPS: Recap[] = [
  {
    takeaway: "An LLM is a program that has learned, from huge amounts of text, to guess what comes next.",
    everyday: "You can finish “Salt and…” without thinking, because you've heard it so many times. An LLM does that for almost any text.",
    question: "What does a language model learn to do?",
    options: ["Look up answers in a list", "Predict what text comes next", "Copy whole web pages"],
    answer: 1,
    why: "It predicts the next piece of text from patterns it has learned. Everything else it does is built on that.",
  },
  {
    takeaway: "Text is cut into tokens, and each token is swapped for a number.",
    everyday: "Like building with bricks. A small set of pieces can make any word, even one the model has never met.",
    question: "Is one token always one word?",
    options: ["Yes, always", "No, it can be part of a word"],
    answer: 1,
    why: "“Unbelievably” took three tokens here. A comma or an exclamation mark can be a token too.",
  },
  {
    takeaway: "Each token becomes a list of numbers, and similar words get similar lists.",
    everyday: "Like places on a map. Two numbers tell you where a town is, and nearby towns have nearby numbers. Here, nearby words have related meanings.",
    question: "Which word would sit closest to “cat”?",
    options: ["dog", "train", "bread"],
    answer: 0,
    why: "Cats and dogs turn up in similar sentences, so their numbers end up close together.",
  },
  {
    takeaway: "Attention lets each token use the other words around it to work out what it means here.",
    everyday: "Like hearing “it's cold” in a kitchen or on a mountain. You use what's around you to know whether it means the soup or the weather.",
    question: "In “The trophy didn't fit in the bag because it was too big”, what helps with “it”?",
    options: ["The other words in the sentence", "The number of letters in “it”"],
    answer: 0,
    why: "“It” could be the trophy or the bag. Only the surrounding words, such as “too big”, point to the trophy.",
  },
  {
    takeaway: "A Transformer repeats two steps, share information then process it, over and over.",
    everyday: "Like editing an essay in several drafts. Each round starts from the last one and makes it a little better.",
    question: "What does each new layer work on?",
    options: ["The original text, from scratch", "The result of the layer before"],
    answer: 1,
    why: "Layers build on each other. That's how simple steps add up to something capable.",
  },
  {
    takeaway: "The model picks one token, adds it to the text, and repeats until the reply is done.",
    everyday: "Like tapping the suggested word on your phone keyboard, again and again, with far better suggestions.",
    question: "How does an LLM write a paragraph?",
    options: ["It plans it all, then prints it", "It adds one token at a time"],
    answer: 1,
    why: "Each token is chosen by looking at everything written so far, including the model's own words.",
  },
  {
    takeaway: "An LLM gives you likely text, not guaranteed facts. Check anything that matters.",
    everyday: "Like a well-read friend who never says “I'm not sure”. Good company, but you'd still check before booking the flight.",
    question: "An answer sounds confident and is well written. Is it correct?",
    options: ["Yes, confidence means it's right", "Maybe, so check it"],
    answer: 1,
    why: "The model writes true and false sentences in the same smooth voice, so the style can't tell you which is which.",
  },
];
