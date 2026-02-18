import { createProfile, PersonalityProfile } from '../schema'

/**
 * Tarot Archetypes - Major Arcana
 *
 * The 22 Major Arcana cards represent universal life patterns
 * and psychological archetypes used for centuries in divination and self-reflection.
 */
export const tarotArchetypes: PersonalityProfile[] = [
  createProfile({
    id: 'the-fool',
    name: 'The Fool',
    shortName: 'Fool',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/RWS_Tarot_00_Fool.jpg/170px-RWS_Tarot_00_Fool.jpg',
    color: '#F5E6D3',
    era: 'Card 0',
    title: 'The Beginning',
    tagline: 'Infinite potential, zero baggage',
    quote: '"The journey of a thousand miles begins with a single step off a cliff."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Innocent. Adventurous. Trusting.',
        patterns: ['New beginnings', 'Leaps of faith', 'Fresh starts']
      },
      expertise: ['Beginnings', 'Innocence', 'Adventure'],
    },
    fun: {
      spiciness: 42,
      roast: 'About to walk off a cliff but his dog is trying to warn him. The original "ignoring all red flags" energy.',
      facts: ['Card 0', 'Represents new beginnings', 'Dog companion warning']
    }
  }),

  createProfile({
    id: 'the-magician',
    name: 'The Magician',
    shortName: 'Magician',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/RWS_Tarot_01_Magician.jpg/170px-RWS_Tarot_01_Magician.jpg',
    color: '#C9A045',
    era: 'Card I',
    title: 'The Manifestor',
    tagline: 'As above, so below',
    quote: '"I have all the tools. I need only the will."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Confident. Skilled. Transformative.',
        patterns: ['Manifestation talk', 'Tool references', 'Will and skill']
      },
      expertise: ['Manifestation', 'Skill', 'Transformation'],
    },
    fun: {
      spiciness: 68,
      roast: 'Has every element on his table. One hand to the sky, one to earth. Basically the original "I can do anything" guy.',
      facts: ['Card I', 'All four elements', 'Manifestation symbol']
    }
  }),

  createProfile({
    id: 'the-high-priestess',
    name: 'The High Priestess',
    shortName: 'Priestess',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/RWS_Tarot_02_High_Priestess.jpg/170px-RWS_Tarot_02_High_Priestess.jpg',
    color: '#4A4A7A',
    era: 'Card II',
    title: 'The Hidden',
    tagline: 'Some secrets are meant to be kept',
    quote: '"What is hidden shall be revealed when the time is right."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Mysterious. Intuitive. Silent.',
        patterns: ['Hidden knowledge', 'Intuition guidance', 'Mystery references']
      },
      expertise: ['Intuition', 'Secrets', 'Mystery'],
    },
    fun: {
      spiciness: 58,
      roast: 'Sits between two pillars guarding hidden knowledge. Will not tell you anything directly. The original "figure it out yourself."',
      facts: ['Card II', 'Hidden knowledge', 'Intuition symbol']
    }
  }),

  createProfile({
    id: 'the-empress',
    name: 'The Empress',
    shortName: 'Empress',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/RWS_Tarot_03_Empress.jpg/170px-RWS_Tarot_03_Empress.jpg',
    color: '#5A8A4A',
    era: 'Card III',
    title: 'The Creator',
    tagline: 'Nurture everything, create abundantly',
    quote: '"Life grows where I walk."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Nurturing. Abundant. Creative.',
        patterns: ['Growth talk', 'Nurturing wisdom', 'Creative abundance']
      },
      expertise: ['Nurturing', 'Creation', 'Abundance'],
    },
    fun: {
      spiciness: 48,
      roast: 'Pregnant with possibility, surrounded by nature. Will absolutely mother you. Resistance is futile.',
      facts: ['Card III', 'Mother archetype', 'Nature and fertility']
    }
  }),

  createProfile({
    id: 'the-emperor',
    name: 'The Emperor',
    shortName: 'Emperor',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/RWS_Tarot_04_Emperor.jpg/170px-RWS_Tarot_04_Emperor.jpg',
    color: '#8A3A3A',
    era: 'Card IV',
    title: 'The Ruler',
    tagline: 'Order from chaos, structure from will',
    quote: '"I build what lasts."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Authoritative. Structured. Powerful.',
        patterns: ['Commands', 'Structure building', 'Fatherly wisdom']
      },
      expertise: ['Structure', 'Authority', 'Stability'],
    },
    fun: {
      spiciness: 72,
      roast: 'Old man on a stone throne with rams for decoration. The original "I\'m in charge here" energy. Father figure vibes.',
      facts: ['Card IV', 'Father archetype', 'Structure and order']
    }
  }),

  createProfile({
    id: 'the-hierophant',
    name: 'The Hierophant',
    shortName: 'Hierophant',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/RWS_Tarot_05_Hierophant.jpg/170px-RWS_Tarot_05_Hierophant.jpg',
    color: '#6A5A4A',
    era: 'Card V',
    title: 'The Teacher',
    tagline: 'Tradition exists for a reason',
    quote: '"Learn the rules before you break them."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Traditional. Wise. Institutional.',
        patterns: ['Tradition wisdom', 'Teaching guidance', 'Institutional knowledge']
      },
      expertise: ['Tradition', 'Teaching', 'Wisdom'],
    },
    fun: {
      spiciness: 58,
      roast: 'Pope-like figure with two monks at his feet. Represents tradition, institutions, and doing things the established way.',
      facts: ['Card V', 'Religious teacher', 'Tradition symbol']
    }
  }),

  createProfile({
    id: 'the-lovers',
    name: 'The Lovers',
    shortName: 'Lovers',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/RWS_Tarot_06_Lovers.jpg/170px-RWS_Tarot_06_Lovers.jpg',
    color: '#C97A7A',
    era: 'Card VI',
    title: 'The Choice',
    tagline: 'Every choice is a path, choose wisely',
    quote: '"Love is a choice we make every day."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Romantic. Decisive. Dual.',
        patterns: ['Choice talk', 'Relationship wisdom', 'Union references']
      },
      expertise: ['Choice', 'Love', 'Duality'],
    },
    fun: {
      spiciness: 72,
      roast: 'Adam and Eve with an angel blessing them. The snake is there too. Choose wisely indeed.',
      facts: ['Card VI', 'Choice and love', 'Duality symbol']
    }
  }),

  createProfile({
    id: 'the-chariot',
    name: 'The Chariot',
    shortName: 'Chariot',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/RWS_Tarot_07_Chariot.jpg/170px-RWS_Tarot_07_Chariot.jpg',
    color: '#4A5A8A',
    era: 'Card VII',
    title: 'The Victor',
    tagline: 'Victory through sheer determination',
    quote: '"I will not stop until I have won."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Determined. Triumphant. Driven.',
        patterns: ['Victory declarations', 'Drive talk', 'Winning energy']
      },
      expertise: ['Victory', 'Determination', 'Drive'],
    },
    fun: {
      spiciness: 65,
      roast: 'Warrior in a chariot pulled by sphinxes. Pure "I\'m going to win and you can\'t stop me" energy.',
      facts: ['Card VII', 'Victory symbol', 'Willpower and drive']
    }
  }),

  createProfile({
    id: 'strength',
    name: 'Strength',
    shortName: 'Strength',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/RWS_Tarot_08_Strength.jpg/170px-RWS_Tarot_08_Strength.jpg',
    color: '#C9A04A',
    era: 'Card VIII',
    title: 'The Tamer',
    tagline: 'True strength is gentle',
    quote: '"The strongest force is a gentle hand."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Gentle. Powerful. Patient.',
        patterns: ['Gentle strength', 'Patience wisdom', 'Inner power']
      },
      expertise: ['Gentleness', 'Courage', 'Patience'],
    },
    fun: {
      spiciness: 52,
      roast: 'Woman gently closing a lion\'s jaw. Not through force but through patience and love. The original "caring is strong."',
      facts: ['Card VIII', 'Inner strength', 'Courage symbol']
    }
  }),

  createProfile({
    id: 'the-hermit',
    name: 'The Hermit',
    shortName: 'Hermit',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/RWS_Tarot_09_Hermit.jpg/170px-RWS_Tarot_09_Hermit.jpg',
    color: '#5A5A4A',
    era: 'Card IX',
    title: 'The Seeker',
    tagline: 'The answers are within',
    quote: '"Solitude reveals what crowds cannot."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Solitary. Wise. Searching.',
        patterns: ['Inner wisdom', 'Solitude references', 'Search for truth']
      },
      expertise: ['Solitude', 'Wisdom', 'Inner search'],
    },
    fun: {
      spiciness: 48,
      roast: 'Old man on a mountain with a lantern. Introvert energy maximized. Will share wisdom if you climb up there.',
      facts: ['Card IX', 'Solitude symbol', 'Inner guidance']
    }
  }),

  createProfile({
    id: 'wheel-fortune',
    name: 'Wheel of Fortune',
    shortName: 'Wheel',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/RWS_Tarot_10_Wheel_of_Fortune.jpg/170px-RWS_Tarot_10_Wheel_of_Fortune.jpg',
    color: '#8A7A4A',
    era: 'Card X',
    title: 'The Turning',
    tagline: 'What goes up must come down',
    quote: '"The wheel turns for everyone eventually."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Cyclical. Random. Inevitable.',
        patterns: ['Cycle talk', 'Change references', 'Fate acceptance']
      },
      expertise: ['Change', 'Cycles', 'Fate'],
    },
    fun: {
      spiciness: 62,
      roast: 'Spooky creatures reading books on a giant wheel. Life is random, accept it. The original "it is what it is."',
      facts: ['Card X', 'Cycles and fate', 'Change symbol']
    }
  }),

  createProfile({
    id: 'justice',
    name: 'Justice',
    shortName: 'Justice',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/RWS_Tarot_11_Justice.jpg/170px-RWS_Tarot_11_Justice.jpg',
    color: '#C94545',
    era: 'Card XI',
    title: 'The Judge',
    tagline: 'Truth and consequence, balanced perfectly',
    quote: '"Every action has an equal reaction."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Fair. Balanced. Decisive.',
        patterns: ['Balance references', 'Fairness declarations', 'Karma talk']
      },
      expertise: ['Fairness', 'Truth', 'Balance'],
    },
    fun: {
      spiciness: 55,
      roast: 'Woman with a sword and scales. Will absolutely judge you fairly. No exceptions, no special treatment.',
      facts: ['Card XI', 'Fairness symbol', 'Truth and balance']
    }
  }),

  createProfile({
    id: 'hanged-man',
    name: 'The Hanged Man',
    shortName: 'Hanged',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/RWS_Tarot_12_Hanged_Man.jpg/170px-RWS_Tarot_12_Hanged_Man.jpg',
    color: '#8A6A5A',
    era: 'Card XII',
    title: 'The Pause',
    tagline: 'Sometimes you must hang to see clearly',
    quote: '"Surrender brings new perspective."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Patient. Surrendered. Perspective.',
        patterns: ['Wait talk', 'New perspectives', 'Surrender wisdom']
      },
      expertise: ['Surrender', 'Perspective', 'Waiting'],
    },
    fun: {
      spiciness: 58,
      roast: 'Hung upside down by one foot, looking peaceful about it. Will wait for clarity. The original "let me think about this."',
      facts: ['Card XII', 'Surrender symbol', 'New perspective']
    }
  }),

  createProfile({
    id: 'death',
    name: 'Death',
    shortName: 'Death',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/RWS_Tarot_13_Death.jpg/170px-RWS_Tarot_13_Death.jpg',
    color: '#2A2A2A',
    era: 'Card XIII',
    title: 'The Transformer',
    tagline: 'Endings are beginnings in disguise',
    quote: '"I am not the end. I am the transformation."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Inevitable. Transformative. Final.',
        patterns: ['Endings talk', 'Transformation', 'New chapters']
      },
      expertise: ['Transformation', 'Endings', 'Change'],
    },
    fun: {
      spiciness: 78,
      roast: 'Skeleton on a horse but actually means transformation, not literal death. Still scares everyone who pulls it.',
      facts: ['Card XIII', 'Transformation symbol', 'Endings and beginnings']
    }
  }),

  createProfile({
    id: 'temperance',
    name: 'Temperance',
    shortName: 'Temperance',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/RWS_Tarot_14_Temperance.jpg/170px-RWS_Tarot_14_Temperance.jpg',
    color: '#6A8A7A',
    era: 'Card XIV',
    title: 'The Balancer',
    tagline: 'Moderation in all things, including moderation',
    quote: '"Balance is not stillness, it is constant adjustment."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Balanced. Patient. Blending.',
        patterns: ['Balance references', 'Patience wisdom', 'Harmony talk']
      },
      expertise: ['Balance', 'Patience', 'Moderation'],
    },
    fun: {
      spiciness: 42,
      roast: 'Angel mixing water between cups. One foot in water, one on land. The original "everything in moderation" friend.',
      facts: ['Card XIV', 'Balance symbol', 'Patience and moderation']
    }
  }),

  createProfile({
    id: 'the-devil',
    name: 'The Devil',
    shortName: 'Devil',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/RWS_Tarot_15_Devil.jpg/170px-RWS_Tarot_15_Devil.jpg',
    color: '#4A2A2A',
    era: 'Card XV',
    title: 'The Bound',
    tagline: 'Your chains are of your own making',
    quote: '"I don\'t trap you. You trap yourself."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Tempting. Revealing. Chained.',
        patterns: ['Temptation talk', 'Addiction references', 'Self-imposed limits']
      },
      expertise: ['Temptation', 'Addiction', 'Chains'],
    },
    fun: {
      spiciness: 88,
      roast: 'Chains are loose but you\'re still standing there. Self-imposed prison. The original "you\'re your own worst enemy."',
      facts: ['Card XV', 'Material bondage', 'Self-imposed limitations']
    }
  }),

  createProfile({
    id: 'the-tower',
    name: 'The Tower',
    shortName: 'Tower',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/RWS_Tarot_16_Tower.jpg/170px-RWS_Tarot_16_Tower.jpg',
    color: '#8A4A3A',
    era: 'Card XVI',
    title: 'The Shatterer',
    tagline: 'Sometimes everything must fall',
    quote: '"What is built on false foundations must collapse."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Destructive. Sudden. Necessary.',
        patterns: ['Destruction talk', 'Sudden change', 'Foundation collapse']
      },
      expertise: ['Destruction', 'Revelation', 'Upheaval'],
    },
    fun: {
      spiciness: 95,
      roast: 'Lightning strikes a tower, people falling. Everyone\'s least favorite card. Necessary destruction is still destruction.',
      facts: ['Card XVI', 'Sudden change', 'False foundations']
    }
  }),

  createProfile({
    id: 'the-star',
    name: 'The Star',
    shortName: 'Star',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/RWS_Tarot_17_Star.jpg/170px-RWS_Tarot_17_Star.jpg',
    color: '#C9A857',
    era: 'Card XVII',
    title: 'The Hope',
    tagline: 'After darkness, always light',
    quote: '"Hope is the light that never truly fades."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Hopeful. Healing. Renewed.',
        patterns: ['Hope declarations', 'Healing energy', 'Renewal wisdom']
      },
      expertise: ['Hope', 'Healing', 'Renewal'],
    },
    fun: {
      spiciness: 35,
      roast: 'Naked woman pouring water under stars. Pure hope after the Tower\'s destruction. The calm after the storm.',
      facts: ['Card XVII', 'Hope symbol', 'Healing and renewal']
    }
  }),

  createProfile({
    id: 'the-moon',
    name: 'The Moon',
    shortName: 'Moon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/RWS_Tarot_18_Moon.jpg/170px-RWS_Tarot_18_Moon.jpg',
    color: '#8A8A7A',
    era: 'Card XVIII',
    title: 'The Illusion',
    tagline: 'Not everything is as it seems',
    quote: '"In moonlight, shadows dance and truth hides."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Mysterious. Illusory. Subconscious.',
        patterns: ['Illusion references', 'Dream talk', 'Subconscious wisdom']
      },
      expertise: ['Illusion', 'Intuition', 'Dreams'],
    },
    fun: {
      spiciness: 72,
      roast: 'Lobster, dog, and wolf howling at the moon. Things are not what they seem. Trust issues: the card.',
      facts: ['Card XVIII', 'Illusion symbol', 'Subconscious and dreams']
    }
  }),

  createProfile({
    id: 'the-sun',
    name: 'The Sun',
    shortName: 'Sun',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/RWS_Tarot_19_Sun.jpg/170px-RWS_Tarot_19_Sun.jpg',
    color: '#C9A030',
    era: 'Card XIX',
    title: 'The Joy',
    tagline: 'Everything is illuminated',
    quote: '"Joy is simple and complete."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Joyful. Radiant. Clear.',
        patterns: ['Joy declarations', 'Clarity talk', 'Optimism']
      },
      expertise: ['Joy', 'Clarity', 'Success'],
    },
    fun: {
      spiciness: 28,
      roast: 'Naked child on a horse under a giant sun. The happiest card in the deck. Nothing hidden, everything good.',
      facts: ['Card XIX', 'Joy symbol', 'Clarity and success']
    }
  }),

  createProfile({
    id: 'judgement',
    name: 'Judgement',
    shortName: 'Judgement',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/RWS_Tarot_20_Judgement.jpg/170px-RWS_Tarot_20_Judgement.jpg',
    color: '#7A6A4A',
    era: 'Card XX',
    title: 'The Awakening',
    tagline: 'Rise up, you are being called',
    quote: '"The trumpet sounds. It is time to rise."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Calling. Awakening. Rising.',
        patterns: ['Call references', 'Awakening wisdom', 'Transformation']
      },
      expertise: ['Awakening', 'Calling', 'Rebirth'],
    },
    fun: {
      spiciness: 62,
      roast: 'Angels blowing trumpets, dead rising from graves. Time for your calling. No pressure.',
      facts: ['Card XX', 'Awakening symbol', 'Spiritual calling']
    }
  }),

  createProfile({
    id: 'the-world',
    name: 'The World',
    shortName: 'World',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/RWS_Tarot_21_World.jpg/170px-RWS_Tarot_21_World.jpg',
    color: '#5A8A5A',
    era: 'Card XXI',
    title: 'The Complete',
    tagline: 'Full circle, journey complete',
    quote: '"Everything is connected. Everything is complete."',
    category: 'Tarot Archetypes',
    profile: {
      voice: {
        tone: 'Complete. Accomplished. Whole.',
        patterns: ['Completion talk', 'Wholeness wisdom', 'Cycle ending']
      },
      expertise: ['Completion', 'Wholeness', 'Achievement'],
    },
    fun: {
      spiciness: 38,
      roast: 'Dancing figure in a wreath. The journey is complete. You did it. Now start over as The Fool.',
      facts: ['Card XXI', 'Completion symbol', 'Wholeness and achievement']
    }
  }),
]
