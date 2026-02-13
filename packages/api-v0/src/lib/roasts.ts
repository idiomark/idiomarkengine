import type { Personality } from '@pcp/core'

interface RoastPattern {
  condition: (p: Personality) => boolean
  templates: string[]
}

const roastPatterns: RoastPattern[] = [
  {
    condition: p => p.voice.formality < 0.3,
    templates: [
      "Your code is so casual it wears shorts to the office",
      "You write comments like you're texting your best friend",
      "Formality level nonexistent? More like formality absent.",
      "Let me guess: you type `function` as `func` to save characters."
    ]
  },
  {
    condition: p => p.voice.formality > 0.7,
    templates: [
      "Your code is so formal it wears a tuxedo to a Zoom call",
      "You write comments like you're submitting a PR to Linus Torvalds",
      "Professional? You named your variable `dataTransferObject`.",
      "Let me guess: you have a template for `if (err) return`."
    ]
  },
  {
    condition: p => p.patterns?.emoji_usage?.frequency === 'high',
    templates: [
      "Your commits are 80% emojis. Are you coding or reacting?",
      "⚡️ 🔥 💡 ✨ - is this a commit or a rave?",
      "You use so many emojis Git thinks you're writing Unicode.",
      "Emoji usage: criminal. Please report to emoji court."
    ]
  },
  {
    condition: p => p.patterns?.punctuation?.exclamation_frequency > 0.3,
    templates: [
      "So much excitement! Or are you just surprised everything compiles?",
      "Your exclamations are exclaiming. Take it down a notch.",
      "!!! ??? We get it, you're passionate.",
      "Someone's excited. (Hint: it's you.)"
    ]
  },
  {
    condition: p => p.voice.sarcasm > 0.7,
    templates: [
      "Of course this works. You wrote it. Said everyone.",
      "Your commits are so sarcastic they have negative sincerity.",
      "Code works great. Comments are well, interesting.",
      "You've been doing this for 10 years and still comment like it's day one."
    ]
  },
  {
    condition: p => p.patterns?.capitalization?.all_caps_frequency > 0.1,
    templates: [
      "YOUR CODE IS SO LOUD!!!",
      "We get it, you're passionate. No need to YELL.",
      "All caps? Did your shift key get stuck?",
      "WARNING: EXCESSIVE CAPITALIZATION DETECTED"
    ]
  }
]

export function generateRoast(personality: Personality): string {
  const matches = roastPatterns.filter(pattern => pattern.condition(personality))

  if (matches.length === 0) {
    return "Your code is pleasantly average. A robot couldn't find complaints."
  }

  // Pick random template from matching pattern
  const pattern = matches[Math.floor(Math.random() * matches.length)]
  const template = pattern.templates[Math.floor(Math.random() * pattern.templates.length)]

  return template
}

export function generateSpicinessLevel(personality: Personality): number {
  let score = 50

  // Adjust based on traits
  if (personality.voice.formality < 0.3) score += 20
  if (personality.voice.formality > 0.7) score -= 10
  if (personality.voice.humor > 0.7) score += 15
  if (personality.voice.sarcasm > 0.7) score += 25
  if (personality.patterns?.emoji_usage?.frequency === 'high') score += 20
  if (personality.patterns?.punctuation?.exclamation_frequency > 0.3) score += 10
  if (personality.patterns?.capitalization?.all_caps_frequency > 0.1) score += 15

  return Math.max(0, Math.min(100, score))
}
