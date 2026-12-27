export type Beat = { title: string; body: string };
export type ChapterInfo = { id: string; name: string; beats: Beat[] };

/** The scroll story. Each beat holds the screen for a while; the 3D exhibit follows along. */
export const CHAPTERS: ChapterInfo[] = [
  {
    id: "beginning",
    name: "What is an LLM?",
    beats: [
      { title: "Inside the LLM", body: "A journey through the mind of a language model. Scroll to go in." },
      {
        title: "A language model guesses what comes next",
        body: "Read this: “The sky is…” You thought “blue”. A language model does the same thing: it guesses the next word from the words so far. LLM is short for large language model.",
      },
      {
        title: "Large means two things",
        body: "It has read a huge amount of text, often trillions of words. And it has a huge number of parameters. Think of them as tiny dials that shape its guesses. There are often billions.",
      },
      {
        title: "It learns by guessing",
        body: "In training, the model sees real text with the next piece hidden. It guesses, sees the real answer, and turns its dials slightly so the next guess is a little better. After an enormous number of tries, the dials hold the patterns of language.",
      },
    ],
  },
  {
    id: "tokens",
    name: "Tokens",
    beats: [
      {
        title: "First, language is broken into pieces",
        body: "A computer can't read a sentence the way you do. It needs small pieces it can count and look up. So the first step is to cut the text up.",
      },
      {
        title: "The pieces are called tokens",
        body: "A token can be a whole word, part of a word, or a punctuation mark. “Unbelievably” becomes three tokens here. “Words” stays whole. A space usually travels with the word after it.",
      },
      {
        title: "Every token has a number",
        body: "The model keeps a fixed list of all the tokens it knows, its vocabulary. Each token is swapped for its position in that list. That number is its token ID.",
      },
      {
        title: "From here on, it's all numbers",
        body: "The ID is only a label, like a coat-check ticket. 6602 says nothing about what “token” means. Meaning comes next.",
      },
    ],
  },
  {
    id: "embeddings",
    name: "Embeddings",
    beats: [
      {
        title: "How do you give a number meaning?",
        body: "A model works by doing maths. But a token ID is only a ticket number: it doesn't tell the model that a cat is more like a dog than a train. Each token needs numbers that describe it.",
      },
      {
        title: "Each token becomes a list of numbers",
        body: "Picture a score card: how animal-like is it, how food-like, how big? That list of scores is called an embedding. Taller bars are bigger numbers. Words used in similar ways end up with similar lists.",
      },
      {
        title: "A list of numbers is also a place",
        body: "Two numbers can mark a spot on a map. In the same way, a list of numbers can give every word a spot in space. Animals drift towards animals, food towards food.",
      },
      {
        title: "Close together means used alike",
        body: "Nobody files the words by hand. In a real model these positions come from training. This map is a simplified projection: real embeddings have hundreds or thousands of dimensions, not three.",
      },
    ],
  },
  {
    id: "attention",
    name: "Attention",
    beats: [
      {
        title: "A word alone isn't enough",
        body: "“The animal didn't cross the street because it was tired.” What does “it” mean? You knew at once, because you used the other words.",
      },
      {
        title: "Attention lets words look at each other",
        body: "For each token, the model asks: which other words help me here? Then it takes in information from those words. This is called self-attention.",
      },
      {
        title: "Query, key, value",
        body: "Think of a library. The query is the question you bring. The key is the label on each book. The value is what the book says. When your question matches a label, you read that book more closely. Every token does all three.",
      },
      {
        title: "The matches become weights",
        body: "Each token has 100% of its attention to share out. Here “it” gives most of it to “animal”, so the model can treat “it” as the animal. These lines are an illustration, not measurements from a real model.",
      },
    ],
  },
  {
    id: "transformer",
    name: "Transformer",
    beats: [
      {
        title: "Now stack it up",
        body: "The Transformer is the design behind most of today's language models. It is one simple block, repeated many times.",
      },
      {
        title: "Attention mixes the tokens",
        body: "Each column is one token travelling upwards. On the blue plates, tokens trade information with each other.",
      },
      {
        title: "Feed-forward works on each one alone",
        body: "After sharing, each token takes a moment alone. A small neural network, which is a set of simple sums with adjustable dials, works on what that token just gathered. Nothing crosses between columns.",
      },
      {
        title: "Why so many layers?",
        body: "Each block refines the last one's result, so later layers can build on patterns found earlier. We draw four. Large models often have dozens. The full design has more parts than this simplified view.",
      },
    ],
  },
  {
    id: "generation",
    name: "Generation",
    beats: [
      {
        title: "Out comes one token",
        body: "After the last layer, the model gives every token it knows a score: how well would this fit next? It isn't writing a whole answer. It is answering one question: what comes next?",
      },
      {
        title: "Scores become probabilities",
        body: "Raw scores, called logits, are hard to compare. So a formula called softmax turns them into percentages that add up to 100%. The taller the column, the more likely the word.",
      },
      {
        title: "Temperature sets the risk",
        body: "Temperature is a setting for how adventurous the model is. Low: it nearly always picks the favourite. High: the columns even out, and less likely words get a chance. Watch them change as you scroll.",
      },
      {
        title: "Then it does it again",
        body: "The chosen token joins the text, and the whole process runs again with one more token to read. Every reply you've seen from an LLM was built this way, piece by piece.",
      },
    ],
  },
  {
    id: "limits",
    name: "Limits",
    beats: [
      {
        title: "Fluent is not the same as true",
        body: "Everything so far makes text that is likely. Nothing in it checks that the text is correct.",
      },
      {
        title: "It can make things up",
        body: "When the patterns are thin, the model still produces the next token, in the same confident voice. Invented facts, quotes and sources are called hallucinations.",
      },
      {
        title: "It reflects what it read",
        body: "Gaps and prejudices in the training text can show up in the answers. And training stops at some date. Without a search tool or documents, later events are missing.",
      },
      {
        title: "It can only see so much",
        body: "Think of a desk that only holds so many pages. The context window is the most text a model can have in front of it at once. Anything outside it is invisible to the model. Even inside it, details can be missed.",
      },
    ],
  },
];
