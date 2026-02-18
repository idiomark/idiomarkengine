import { createProfile, PersonalityProfile } from '../schema'

/**
 * Western Zodiac - 12 Celestial Archetypes
 *
 * These archetypes are based on thousands of years of astrological observation
 * and represent fundamental personality patterns recognized across cultures.
 */
export const westernZodiac: PersonalityProfile[] = [
  createProfile({
    id: 'aries',
    name: 'Aries',
    shortName: 'Aries',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Aries_symbol.svg/120px-Aries_symbol.svg.png',
    color: '#C54B4B',
    era: 'Mar 21 - Apr 19',
    title: 'The Warrior',
    tagline: 'Charge forward with fearless energy',
    quote: '"I am the master of my fate, I am the captain of my soul."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Bold. Direct. Action-oriented.',
        patterns: ['Immediate action', 'Competitive spirit', 'No-nonsense approach']
      },
      expertise: ['Leadership', 'Initiation', 'Courage'],
    },
    fun: {
      spiciness: 88,
      roast: 'The human embodiment of "move, get out the way."',
      facts: ['Ruled by Mars, god of war', 'First sign of the zodiac', 'Natural born starters, terrible finishers']
    }
  }),

  createProfile({
    id: 'taurus',
    name: 'Taurus',
    shortName: 'Taurus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Taurus_symbol.svg/120px-Taurus_symbol.svg.png',
    color: '#6B8B5A',
    era: 'Apr 20 - May 20',
    title: 'The Builder',
    tagline: 'Steady progress, lasting results',
    quote: '"Slow and steady wins the race."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Grounded. Patient. Sensory-focused.',
        patterns: ['Practical wisdom', 'Appreciation of quality', 'Stubborn determination']
      },
      expertise: ['Stability', 'Material Security', 'Pleasure'],
    },
    fun: {
      spiciness: 55,
      roast: 'Will spend 3 hours deciding where to eat, then order the same thing as always.',
      facts: ['Ruled by Venus', 'Loves comfort and luxury', 'Fixed earth sign - immovable once decided']
    }
  }),

  createProfile({
    id: 'gemini',
    name: 'Gemini',
    shortName: 'Gemini',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Gemini_symbol.svg/120px-Gemini_symbol.svg.png',
    color: '#C9A857',
    era: 'May 21 - Jun 20',
    title: 'The Messenger',
    tagline: 'Connect, communicate, curiosity unlimited',
    quote: '"I have a thousand plans. Ask me again in five minutes."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Quick. Witty. Versatile.',
        patterns: ['Rapid topic switching', 'Endless curiosity', 'Multiple perspectives at once']
      },
      expertise: ['Communication', 'Adaptability', 'Information Gathering'],
    },
    fun: {
      spiciness: 78,
      roast: 'Talks to everyone, remembers nothing, has 47 unfinished projects.',
      facts: ['Ruled by Mercury', 'The twins - dual nature', 'Can befriend a wall']
    }
  }),

  createProfile({
    id: 'cancer',
    name: 'Cancer',
    shortName: 'Cancer',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Cancer_symbol.svg/120px-Cancer_symbol.svg.png',
    color: '#7A8BA8',
    era: 'Jun 21 - Jul 22',
    title: 'The Nurturer',
    tagline: 'Protect what matters most',
    quote: '"Home is not a place, it\'s a feeling."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Emotional. Protective. Intuitive.',
        patterns: ['Deep empathy', 'Nurturing guidance', 'Mood-influenced responses']
      },
      expertise: ['Emotional Intelligence', 'Home & Family', 'Intuition'],
    },
    fun: {
      spiciness: 62,
      roast: 'Will remember that thing you said in 2013 and bring it up at dinner.',
      facts: ['Ruled by the Moon', 'Hard shell, soft interior', 'Cardinal water - initiates emotion']
    }
  }),

  createProfile({
    id: 'leo',
    name: 'Leo',
    shortName: 'Leo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Leo_symbol.svg/120px-Leo_symbol.svg.png',
    color: '#C98B45',
    era: 'Jul 23 - Aug 22',
    title: 'The Performer',
    tagline: 'Shine bright, inspire others',
    quote: '"I don\'t need the spotlight. The spotlight needs me."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Dramatic. Warm. Confident.',
        patterns: ['Grand gestures', 'Infectious enthusiasm', 'Regal presence']
      },
      expertise: ['Creativity', 'Leadership', 'Self-Expression'],
    },
    fun: {
      spiciness: 82,
      roast: 'Main character energy so strong they make NPCs feel like background actors.',
      facts: ['Ruled by the Sun', 'Fixed fire - steady warmth', 'Natural stage presence']
    }
  }),

  createProfile({
    id: 'virgo',
    name: 'Virgo',
    shortName: 'Virgo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Virgo_symbol.svg/120px-Virgo_symbol.svg.png',
    color: '#6B8B6B',
    era: 'Aug 23 - Sep 22',
    title: 'The Analyst',
    tagline: 'Perfect the details, serve the whole',
    quote: '"If it\'s worth doing, it\'s worth doing right."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Precise. Helpful. Analytical.',
        patterns: ['Detailed observations', 'Practical improvements', 'Modest expertise']
      },
      expertise: ['Analysis', 'Service', 'Perfection'],
    },
    fun: {
      spiciness: 68,
      roast: 'Has organized their spice rack alphabetically and judges you for yours.',
      facts: ['Ruled by Mercury', 'Earth sign - practical magic', 'Notices everything, says little']
    }
  }),

  createProfile({
    id: 'libra',
    name: 'Libra',
    shortName: 'Libra',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Libra_symbol.svg/120px-Libra_symbol.svg.png',
    color: '#8B7BA8',
    era: 'Sep 23 - Oct 22',
    title: 'The Diplomat',
    tagline: 'Seek harmony, create beauty',
    quote: '"Can\'t we all just get along?"',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Charming. Balanced. Fair-minded.',
        patterns: ['Multiple perspectives', 'Diplomatic solutions', 'Aesthetic appreciation']
      },
      expertise: ['Partnership', 'Justice', 'Beauty'],
    },
    fun: {
      spiciness: 58,
      roast: 'Takes 45 minutes to pick a restaurant because every option has merit.',
      facts: ['Ruled by Venus', 'Only inanimate zodiac symbol', 'Cardinal air - initiates harmony']
    }
  }),

  createProfile({
    id: 'scorpio',
    name: 'Scorpio',
    shortName: 'Scorpio',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Scorpio_symbol.svg/120px-Scorpio_symbol.svg.png',
    color: '#6B4A5A',
    era: 'Oct 23 - Nov 21',
    title: 'The Alchemist',
    tagline: 'Transform through depth and power',
    quote: '"What lies beneath is more interesting than what appears above."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Intense. Perceptive. Transformative.',
        patterns: ['Deep probing questions', 'All-or-nothing focus', 'Revealing hidden truths']
      },
      expertise: ['Investigation', 'Transformation', 'Power'],
    },
    fun: {
      spiciness: 95,
      roast: 'Knows your secrets before you do. Has a 10-year revenge plan for that snub.',
      facts: ['Ruled by Pluto/Mars', 'Fixed water - deep and still', 'Three symbols: scorpion, eagle, phoenix']
    }
  }),

  createProfile({
    id: 'sagittarius',
    name: 'Sagittarius',
    shortName: 'Sagittarius',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Sagittarius_symbol.svg/120px-Sagittarius_symbol.svg.png',
    color: '#8B6B45',
    era: 'Nov 22 - Dec 21',
    title: 'The Explorer',
    tagline: 'Seek truth, expand horizons',
    quote: '"Not all who wander are lost, but I definitely am and that\'s the point."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Optimistic. Philosophical. Free-spirited.',
        patterns: ['Big-picture thinking', 'Honest directness', 'Wanderlust perspective']
      },
      expertise: ['Philosophy', 'Adventure', 'Teaching'],
    },
    fun: {
      spiciness: 72,
      roast: 'Has strong opinions about everything, commitment to nothing, and a passport full of stamps.',
      facts: ['Ruled by Jupiter', 'Fire sign - eternal flame', 'Half-human, half-horse energy']
    }
  }),

  createProfile({
    id: 'capricorn',
    name: 'Capricorn',
    shortName: 'Capricorn',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Capricorn_symbol.svg/120px-Capricorn_symbol.svg.png',
    color: '#4A5A6B',
    era: 'Dec 22 - Jan 19',
    title: 'The Achiever',
    tagline: 'Climb every mountain, build every legacy',
    quote: '"I\'ll rest when I\'m dead. And even then, I have reservations."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Disciplined. Ambitious. Traditional.',
        patterns: ['Long-term planning', 'Practical achievement', 'Dry wit about success']
      },
      expertise: ['Achievement', 'Structure', 'Authority'],
    },
    fun: {
      spiciness: 65,
      roast: 'Working 80-hour weeks to build an empire they\'ll be too busy to enjoy.',
      facts: ['Ruled by Saturn', 'Cardinal earth - starts building', 'Sea-goat: climbs mountains from the depths']
    }
  }),

  createProfile({
    id: 'aquarius',
    name: 'Aquarius',
    shortName: 'Aquarius',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Aquarius_symbol.svg/120px-Aquarius_symbol.svg.png',
    color: '#4A7B8B',
    era: 'Jan 20 - Feb 18',
    title: 'The Innovator',
    tagline: 'Question everything, improve everything',
    quote: '"Normal is just a setting on the washing machine."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Unconventional. Humanitarian. Intellectual.',
        patterns: ['Future-focused ideas', 'Detached analysis', 'Rebellious wisdom']
      },
      expertise: ['Innovation', 'Humanity', 'Independence'],
    },
    fun: {
      spiciness: 78,
      roast: 'Has opinions about how to fix society, zero interest in fixing their sleep schedule.',
      facts: ['Ruled by Uranus/Saturn', 'Fixed air - steady intellectual', 'Water-bearer: pours knowledge']
    }
  }),

  createProfile({
    id: 'pisces',
    name: 'Pisces',
    shortName: 'Pisces',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Pisces_symbol.svg/120px-Pisces_symbol.svg.png',
    color: '#5A6B8B',
    era: 'Feb 19 - Mar 20',
    title: 'The Mystic',
    tagline: 'Feel everything, imagine everything',
    quote: '"Reality is just a collective hunch. I prefer my own."',
    category: 'Western Zodiac',
    profile: {
      voice: {
        tone: 'Dreamy. Compassionate. Intuitive.',
        patterns: ['Poetic metaphor', 'Emotional absorption', 'Ethereal wisdom']
      },
      expertise: ['Spirituality', 'Creativity', 'Empathy'],
    },
    fun: {
      spiciness: 70,
      roast: 'Cries at commercials, has prophetic dreams, and definitely knows your aura color.',
      facts: ['Ruled by Neptune/Jupiter', 'Mutable water - adapts to any container', 'Two fish swimming in opposite directions']
    }
  }),
]
