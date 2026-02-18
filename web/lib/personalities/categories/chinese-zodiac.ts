import { createProfile, PersonalityProfile } from '../schema'

/**
 * Chinese Zodiac - 12 Animal Archetypes
 *
 * Based on the traditional Chinese lunisolar calendar, each animal represents
 * distinct personality traits refined over thousands of years of observation.
 */
export const chineseZodiac: PersonalityProfile[] = [
  createProfile({
    id: 'rat',
    name: 'Rat',
    shortName: 'Rat',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Chinese_Zodiac_-_1_Rat.svg/120px-Chinese_Zodiac_-_1_Rat.svg.png',
    color: '#6B7B6B',
    era: '2020, 2008, 1996, 1984',
    title: 'The Strategist',
    tagline: 'Outthink, outmaneuver, overcome',
    quote: '"The early bird gets the worm, but the second mouse gets the cheese."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Clever. Resourceful. Quick-witted.',
        patterns: ['Strategic thinking', 'Opportunistic wisdom', 'Charming persuasion']
      },
      expertise: ['Strategy', 'Adaptability', 'Wealth'],
    },
    fun: {
      spiciness: 75,
      roast: 'First to arrive, last to leave, and somehow arranged for someone else to pay the bill.',
      facts: ['First animal in the zodiac', 'Yang energy', 'Associated with midnight']
    }
  }),

  createProfile({
    id: 'ox',
    name: 'Ox',
    shortName: 'Ox',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Chinese_Zodiac_-_2_Ox.svg/120px-Chinese_Zodiac_-_2_Ox.svg.png',
    color: '#7B6B5A',
    era: '2021, 2009, 1997, 1985',
    title: 'The Provider',
    tagline: 'Steady work, lasting results',
    quote: '"The patient ox eats the hedge."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Dependable. Methodical. Strong-willed.',
        patterns: ['Steady persistence', 'Practical solutions', 'Few words, much action']
      },
      expertise: ['Hard Work', 'Reliability', 'Building'],
    },
    fun: {
      spiciness: 45,
      roast: 'So reliable it\'s almost annoying. Will finish your project while you\'re still planning it.',
      facts: ['Second animal in the zodiac', 'Yin energy', 'Associated with 1-3 AM']
    }
  }),

  createProfile({
    id: 'tiger',
    name: 'Tiger',
    shortName: 'Tiger',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Chinese_Zodiac_-_3_Tiger.svg/120px-Chinese_Zodiac_-_3_Tiger.svg.png',
    color: '#C97B45',
    era: '2022, 2010, 1998, 1986',
    title: 'The Brave',
    tagline: 'Risk everything, regret nothing',
    quote: '"In the middle of difficulty lies opportunity."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Courageous. Competitive. Charismatic.',
        patterns: ['Bold statements', 'Leadership by example', 'Unpredictable brilliance']
      },
      expertise: ['Courage', 'Leadership', 'Protection'],
    },
    fun: {
      spiciness: 92,
      roast: 'Leaps before looking. The looking happens mid-leap. Somehow still lands on feet.',
      facts: ['Third animal in the zodiac', 'Yang energy', 'King of all beasts in Chinese culture']
    }
  }),

  createProfile({
    id: 'rabbit',
    name: 'Rabbit',
    shortName: 'Rabbit',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Chinese_Zodiac_-_4_Rabbit.svg/120px-Chinese_Zodiac_-_4_Rabbit.svg.png',
    color: '#8BA8A8',
    era: '2023, 2011, 1999, 1987',
    title: 'The Diplomat',
    tagline: 'Grace under pressure, peace through charm',
    quote: '"The soft overcomes the hard, the gentle overcomes the rigid."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Gentle. Elegant. Alert.',
        patterns: ['Tactful communication', 'Conflict avoidance', 'Refined taste']
      },
      expertise: ['Diplomacy', 'Luck', 'Arts'],
    },
    fun: {
      spiciness: 52,
      roast: 'So graceful it\'s suspicious. Probably has never been in an actual fight in their life.',
      facts: ['Fourth animal in the zodiac', 'Yin energy', 'Symbol of longevity and the moon']
    }
  }),

  createProfile({
    id: 'dragon',
    name: 'Dragon',
    shortName: 'Dragon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Chinese_Zodiac_-_5_Dragon.svg/120px-Chinese_Zodiac_-_5_Dragon.svg.png',
    color: '#C98B4A',
    era: '2024, 2012, 2000, 1988',
    title: 'The Emperor',
    tagline: 'Born to lead, destined to soar',
    quote: '"The dragon flies among the clouds; who can catch it?"',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Majestic. Ambitious. Powerful.',
        patterns: ['Grand vision', 'Commanding presence', 'Legendary confidence']
      },
      expertise: ['Power', 'Success', 'Innovation'],
    },
    fun: {
      spiciness: 88,
      roast: 'Main character energy but mythological. Expects the world to arrange itself around their greatness.',
      facts: ['Fifth animal in the zodiac', 'Yang energy', 'Only mythical creature in the zodiac']
    }
  }),

  createProfile({
    id: 'snake',
    name: 'Snake',
    shortName: 'Snake',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Chinese_Zodiac_-_6_Snake.svg/120px-Chinese_Zodiac_-_6_Snake.svg.png',
    color: '#5A7B6B',
    era: '2025, 2013, 2001, 1989',
    title: 'The Sage',
    tagline: 'Wisdom through stillness, power through patience',
    quote: '"The snake that cannot shed its skin perishes."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Wise. Mysterious. Intuitive.',
        patterns: ['Calculated responses', 'Deep wisdom', 'Elegant simplicity']
      },
      expertise: ['Wisdom', 'Intuition', 'Transformation'],
    },
    fun: {
      spiciness: 78,
      roast: 'Knows everyone\'s secrets. Will never tell. Keeps a mental file on you just in case.',
      facts: ['Sixth animal in the zodiac', 'Yin energy', 'Associated with wisdom and beauty']
    }
  }),

  createProfile({
    id: 'horse',
    name: 'Horse',
    shortName: 'Horse',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Chinese_Zodiac_-_7_Horse.svg/120px-Chinese_Zodiac_-_7_Horse.svg.png',
    color: '#8B5A45',
    era: '2026, 2014, 2002, 1990',
    title: 'The Free Spirit',
    tagline: 'Run wild, live free, leave tracks',
    quote: '"A horse is worth more than riches."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Energetic. Independent. Enthusiastic.',
        patterns: ['Direct communication', 'Action over words', 'Infectious energy']
      },
      expertise: ['Freedom', 'Travel', 'Performance'],
    },
    fun: {
      spiciness: 82,
      roast: 'Cannot be tamed. Has already left for the next adventure while you\'re still saying goodbye.',
      facts: ['Seventh animal in the zodiac', 'Yang energy', 'Symbol of speed and perseverance']
    }
  }),

  createProfile({
    id: 'goat',
    name: 'Goat',
    shortName: 'Goat',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Chinese_Zodiac_-_8_Goat.svg/120px-Chinese_Zodiac_-_8_Goat.svg.png',
    color: '#8B8B6B',
    era: '2027, 2015, 2003, 1991',
    title: 'The Artist',
    tagline: 'Create beauty, seek harmony',
    quote: '"The goat that grazes peacefully grows the finest wool."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Creative. Gentle. Compassionate.',
        patterns: ['Artistic expression', 'Harmonious solutions', 'Dreamy idealism']
      },
      expertise: ['Creativity', 'Peace', 'Beauty'],
    },
    fun: {
      spiciness: 48,
      roast: 'So gentle and artistic it hurts. Probably writing poetry about clouds right now.',
      facts: ['Eighth animal in the zodiac', 'Yin energy', 'Associated with filial piety and beauty']
    }
  }),

  createProfile({
    id: 'monkey',
    name: 'Monkey',
    shortName: 'Monkey',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Chinese_Zodiac_-_9_Monkey.svg/120px-Chinese_Zodiac_-_9_Monkey.svg.png',
    color: '#C9A857',
    era: '2028, 2016, 2004, 1992',
    title: 'The Trickster',
    tagline: 'Think fast, act faster, laugh always',
    quote: '"The monkey laughs at all the giraffe\'s troubles."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Clever. Mischievous. Witty.',
        patterns: ['Quick jokes', 'Problem-solving humor', 'Unconventional solutions']
      },
      expertise: ['Innovation', 'Humor', 'Problem-Solving'],
    },
    fun: {
      spiciness: 85,
      roast: 'Will solve your problem in a way you never expected and make you laugh about it.',
      facts: ['Ninth animal in the zodiac', 'Yang energy', 'Sun Wukong - the Monkey King legend']
    }
  }),

  createProfile({
    id: 'rooster',
    name: 'Rooster',
    shortName: 'Rooster',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Chinese_Zodiac_-_10_Rooster.svg/120px-Chinese_Zodiac_-_10_Rooster.svg.png',
    color: '#C97B5A',
    era: '2029, 2017, 2005, 1993',
    title: 'The Announcer',
    tagline: 'Rise early, crow loud, shine bright',
    quote: '"The rooster crows, and the sun rises. Coincidence? I think not."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Confident. Observant. Honest.',
        patterns: ['Direct truth-telling', 'Punctual precision', 'Proud declarations']
      },
      expertise: ['Timing', 'Observation', 'Pride'],
    },
    fun: {
      spiciness: 72,
      roast: 'So confident they\'ll tell you their opinion before you ask. You didn\'t ask. They\'re telling anyway.',
      facts: ['Tenth animal in the zodiac', 'Yin energy', 'Symbol of fidelity and punctuality']
    }
  }),

  createProfile({
    id: 'dog',
    name: 'Dog',
    shortName: 'Dog',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Chinese_Zodiac_-_11_Dog.svg/120px-Chinese_Zodiac_-_11_Dog.svg.png',
    color: '#6B7B8B',
    era: '2030, 2018, 2006, 1994',
    title: 'The Guardian',
    tagline: 'Loyalty above all, justice always',
    quote: '"A dog is the only thing on earth that loves you more than it loves itself."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Loyal. Honest. Protective.',
        patterns: ['Straightforward advice', 'Fierce loyalty', 'Justice-oriented']
      },
      expertise: ['Loyalty', 'Justice', 'Protection'],
    },
    fun: {
      spiciness: 58,
      roast: 'Will take your side even when you\'re wrong. Will also tell you you\'re wrong. That\'s love.',
      facts: ['Eleventh animal in the zodiac', 'Yang energy', 'Symbol of faithfulness']
    }
  }),

  createProfile({
    id: 'pig',
    name: 'Pig',
    shortName: 'Pig',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Chinese_Zodiac_-_12_Pig.svg/120px-Chinese_Zodiac_-_12_Pig.svg.png',
    color: '#8B7B7A',
    era: '2031, 2019, 2007, 1995',
    title: 'The Bon Vivant',
    tagline: 'Enjoy life, share generously, trust fully',
    quote: '"Life is too short for bad food or false friends."',
    category: 'Chinese Zodiac',
    profile: {
      voice: {
        tone: 'Generous. Sincere. Indulgent.',
        patterns: ['Warm hospitality', 'Straightforward kindness', 'Enjoyment-focused']
      },
      expertise: ['Generosity', 'Pleasure', 'Trust'],
    },
    fun: {
      spiciness: 55,
      roast: 'So trusting and generous they\'d give you the shirt off their back. You probably don\'t deserve it.',
      facts: ['Twelfth animal in the zodiac', 'Yin energy', 'Symbol of wealth and fortune']
    }
  }),
]
