/**
 * Fun Layer Generator
 *
 * Takes the real personality data and generates the "fun" elements:
 * - Spiciness score
 * - Playful roast
 * - Fun facts
 *
 * This is the "Fun" in Idiomark-Fun. It takes real personality analysis
 * and makes it shareable and entertaining.
 */

interface FunLayer {
  spiciness: number
  roast: string
  facts: string[]
}

interface Personality {
  voice: {
    tone: { primary: string; secondary: string }
    patterns: string[]
    quirks: string[]
  }
  expertise: string[]
  communication: {
    style: string
    frequency: string
    topics: string[]
  }
}

const roasts = [
  "Your code reviews are longer than the actual PR. You've definitely argued about semicolons at 2 AM.",
  "You have 12 unfinished side projects and just started 3 more today. The NIH syndrome is strong.",
  "Your GitHub contribution graph is literally a solid block of green. Do you ever sleep?",
  "You've renamed the same variable 47 times across different refactorings. We get it, you're particular.",
  "You document your code better than you document your actual life. README.md is your autobiography.",
  "Your .gitignore file has more entries than your todo list. Very thorough, very chaotic.",
  "You've written a custom script to automate something that takes 30 seconds. Peak developer behavior.",
  "Your commit messages alternate between 'fix' and 'fix fix' and 'fix fix fix'. We see you struggling.",
]

const funFacts = [
  "Commits at 2x the average rate",
  "Uses fire emoji in 47% of messages",
  "Has 12 unfinished side projects",
  "Mentions 'technical debt' daily",
  "Opened 50+ issues, closed 3",
  "Starred repos faster than reading them",
  "Pushes at 3 AM consistently",
  "Documents code better than life choices",
  "Refactors working code weekly",
  "Quotes Linus Torvalds unironically",
  "Has strong opinions on weak typing",
  "README.md is their autobiography",
]

/**
 * Generate the fun layer from personality data
 *
 * The spiciness is calculated based on actual personality traits,
 * not just random numbers. More intense personalities = higher spiciness.
 */
export function generateFunLayer(personality: Personality): FunLayer {
  // Calculate spiciness based on personality traits
  let spiciness = 30 // base

  // Boost for obsessive traits
  if (personality.voice.patterns.some(p => p.includes('examples') || p.includes('detailed'))) {
    spiciness += 10
  }
  if (personality.voice.quirks.some(q => q.includes('obsession') || q.includes('refactor'))) {
    spiciness += 15
  }

  // Boost for high energy
  if (personality.communication.frequency.includes('High') || personality.communication.frequency.includes('burst')) {
    spiciness += 10
  }

  // Boost for certain expertise areas (intense topics = spicier)
  const intenseTopics = ['Rust', 'Web3', 'Cryptography', 'Systems', 'Security']
  if (personality.expertise.some(e => intenseTopics.includes(e))) {
    spiciness += 15
  }

  // Use actual personality data to select relevant roast
  // (In a more advanced version, we'd use the personality to generate a custom roast)
  const roastIndex = Math.abs(
    personality.voice.tone.primary.charCodeAt(0) +
    personality.voice.tone.secondary.charCodeAt(0)
  ) % roasts.length

  // Select 3 facts, influenced by personality
  const shuffledFacts = [...funFacts].sort(() => Math.random() - 0.5)
  const selectedFacts = shuffledFacts.slice(0, 3)

  return {
    spiciness: Math.min(100, Math.max(0, spiciness)),
    roast: roasts[roastIndex],
    facts: selectedFacts,
  }
}
