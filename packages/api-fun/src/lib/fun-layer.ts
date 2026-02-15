import type { Personality } from './personality'

interface FunLayer {
  spiciness: number
  roast: string
  facts: string[]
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

export function generateFunLayer(personality: Personality): FunLayer {
  // Calculate spiciness based on personality traits
  let spiciness = 30 // base

  // Boost for obsessive traits
  if (personality.voice.patterns.some(p => p.includes('examples'))) spiciness += 10
  if (personality.voice.quirks.some(q => q.includes('obsession') || q.includes('refactor'))) spiciness += 15

  // Boost for communication style
  if (personality.communication.frequency.includes('bursts') || personality.communication.frequency.includes('High')) {
    spiciness += 10
  }

  // Boost for certain expertise areas
  if (personality.expertise.some(e => ['Rust', 'Web3', 'Cryptography'].includes(e))) {
    spiciness += 15
  }

  // Random variance
  spiciness += Math.floor(Math.random() * 20)
  spiciness = Math.min(100, Math.max(0, spiciness))

  // Select random roast
  const roastIndex = Math.floor(Math.random() * roasts.length)

  // Select 3 random facts
  const shuffledFacts = [...funFacts].sort(() => Math.random() - 0.5)
  const selectedFacts = shuffledFacts.slice(0, 3)

  return {
    spiciness,
    roast: roasts[roastIndex],
    facts: selectedFacts,
  }
}
