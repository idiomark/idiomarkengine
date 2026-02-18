import { createProfile, PersonalityProfile } from '../schema'

/**
 * Fables & Legends - Timeless Stories
 *
 * Characters from Aesop's Fables, Arabian Nights, and other
 * classical storytelling traditions. All public domain.
 */
export const fablesLegends: PersonalityProfile[] = [
  createProfile({
    id: 'tortoise',
    name: 'The Tortoise',
    shortName: 'Tortoise',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Aesop%27s_Fables_-_%28The_Tortoise_and_the_Hare%29_-_Arthur_Rackham.jpg/170px-Aesop%27s_Fables_-_%28The_Tortoise_and_the_Hare%29_-_Arthur_Rackham.jpg',
    color: '#6A7A4A',
    era: 'Aesop\'s Fables',
    title: 'The Steady',
    tagline: 'Slow and steady wins the race',
    quote: '"The race is not always to the swift."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Patient. Steady. Victorious.',
        patterns: ['Patience wisdom', 'Steady progress', 'Slow wins']
      },
      expertise: ['Patience', 'Persistence', 'Victory'],
    },
    fun: {
      spiciness: 42,
      roast: 'Beat the hare through pure persistence. The original "consistency beats talent" story.',
      facts: ['Aesop\'s Fable', 'Beat the hare', 'Slow and steady']
    }
  }),

  createProfile({
    id: 'fox-grapes',
    name: 'The Fox',
    shortName: 'Fox',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Aesop%27s_Fables_-_%28The_Fox_and_the_Grapes%29_-_Arthur_Rackham.jpg/170px-Aesop%27s_Fables_-_%28The_Fox_and_the_Grapes%29_-_Arthur_Rackham.jpg',
    color: '#8A5A4A',
    era: 'Aesop\'s Fables',
    title: 'The Rationalizer',
    tagline: 'Those grapes were sour anyway',
    quote: '"The grapes are probably sour."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Clever. Rationalizing. Self-deceiving.',
        patterns: ['Sour grapes', 'Rationalization', 'Clever excuses']
      },
      expertise: ['Rationalization', 'Cleverness', 'Denial'],
    },
    fun: {
      spiciness: 72,
      roast: 'Couldn\'t reach the grapes so decided they were sour. The original "fake it till you make it" rationalization.',
      facts: ['Aesop\'s Fable', 'Sour grapes origin', 'Cognitive dissonance']
    }
  }),

  createProfile({
    id: 'lion-mouse',
    name: 'The Lion',
    shortName: 'Lion',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/The_Lion_and_the_Mouse_by_Harry_Rounseville.jpg/170px-The_Lion_and_the_Mouse_by_Harry_Rounseville.jpg',
    color: '#8A7A4A',
    era: 'Aesop\'s Fables',
    title: 'The Mighty',
    tagline: 'Even the mighty need the small',
    quote: '"Mercy brings its own reward."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Proud. Merciful. Surprised.',
        patterns: ['Mercy wisdom', 'Strength declarations', 'Unexpected help']
      },
      expertise: ['Mercy', 'Strength', 'Surprise'],
    },
    fun: {
      spiciness: 45,
      roast: 'Spared a mouse. Mouse later chewed him free from a net. The original "be kind to the little people."',
      facts: ['Aesop\'s Fable', 'Spared mouse', 'Rescued by mouse']
    }
  }),

  createProfile({
    id: 'ant-grasshopper',
    name: 'The Ant',
    shortName: 'Ant',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/The_Grasshopper_and_the_Ants_by_Harry_Rounseville.jpg/170px-The_Grasshopper_and_the_Ants_by_Harry_Rounseville.jpg',
    color: '#5A5A4A',
    era: 'Aesop\'s Fables',
    title: 'The Worker',
    tagline: 'Prepare today for tomorrow\'s needs',
    quote: '"Winter is coming."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Industrious. Prepared. Practical.',
        patterns: ['Work wisdom', 'Preparation', 'No free rides']
      },
      expertise: ['Work', 'Preparation', 'Survival'],
    },
    fun: {
      spiciness: 58,
      roast: 'Worked all summer while the grasshopper played. Let the grasshopper starve (or helped, depending on version). The original "no work, no food."',
      facts: ['Aesop\'s Fable', 'Preparation lesson', 'Grasshopper contrast']
    }
  }),

  createProfile({
    id: 'aladdin-fable',
    name: 'Scheherazade',
    shortName: 'Scheherazade',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Scheherazade_and_Sultan_Schariar_by_Karl_Lagasse.jpg/170px-Scheherazade_and_Sultan_Schariar_by_Karl_Lagasse.jpg',
    color: '#8A6A5A',
    era: '1001 Nights',
    title: 'The Storyteller',
    tagline: 'One thousand and one nights of survival',
    quote: '"Tell me a story."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Clever. Storytelling. Surviving.',
        patterns: ['Storytelling', 'Cliffhangers', 'Survival wisdom']
      },
      expertise: ['Storytelling', 'Survival', 'Cliffhangers'],
    },
    fun: {
      spiciness: 85,
      roast: 'Married a king who killed his wives. Stayed alive by never finishing a story. Invented the cliffhanger.',
      facts: ['1001 Nights', 'Invented cliffhangers', 'Survived 1001 nights']
    }
  }),

  createProfile({
    id: 'sinbad',
    name: 'Sinbad the Sailor',
    shortName: 'Sinbad',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Sinbad_the_Sailor_-_illustration_by_Edmund_Dulac.jpg/170px-Sinbad_the_Sailor_-_illustration_by_Edmund_Dulac.jpg',
    color: '#4A6A7A',
    era: '1001 Nights',
    title: 'The Voyager',
    tagline: 'Seven voyages of danger and wonder',
    quote: '"Adventure is worth the danger."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Adventurous. Resilient. Wealthy.',
        patterns: ['Adventure tales', 'Survival stories', 'Wealth from danger']
      },
      expertise: ['Adventure', 'Sailing', 'Survival'],
    },
    fun: {
      spiciness: 68,
      roast: 'Seven voyages. Got rich, lost it, got rich again. Faced giants, birds, monsters. The original "serial adventurer."',
      facts: ['1001 Nights', 'Seven voyages', 'Survived everything']
    }
  }),

  createProfile({
    id: 'city-mouse',
    name: 'City Mouse',
    shortName: 'City Mouse',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/The_Town_Mouse_and_the_Country_Mouse_by_John_Verey.jpg/170px-The_Town_Mouse_and_the_Country_Mouse_by_John_Verey.jpg',
    color: '#5A5A5A',
    era: 'Aesop\'s Fables',
    title: 'The Sophisticated',
    tagline: 'Better simple safety than luxury in fear',
    quote: '"My cousin\'s food is better, but my home is safer."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Sophisticated. Anxious. Learning.',
        patterns: ['City vs country', 'Luxury vs safety', 'Class comparison']
      },
      expertise: ['Luxury', 'Danger', 'Perspective'],
    },
    fun: {
      spiciness: 55,
      roast: 'Showed his country cousin luxury food. They both got chased by cats. The original "grass isn\'t always greener."',
      facts: ['Aesop\'s Fable', 'City vs country', 'Cat chased both']
    }
  }),

  createProfile({
    id: 'boy-who-cried',
    name: 'The Boy Who Cried Wolf',
    shortName: 'Shepherd Boy',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/The_Boy_Who_Cried_Wolf_-_Project_Gutenberg_eText_19994.jpg/170px-The_Boy_Who_Cried_Wolf_-_Project_Gutenberg_eText_19994.jpg',
    color: '#6A8A7A',
    era: 'Aesop\'s Fables',
    title: 'The Liar',
    tagline: 'Nobody believes a liar even when he tells the truth',
    quote: '"Wolf! Wolf!"',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Bored. Pranking. Tragic.',
        patterns: ['Boredom excuses', 'Prank wisdom', 'Learned too late']
      },
      expertise: ['Pranking', 'Consequences', 'Truth'],
    },
    fun: {
      spiciness: 65,
      roast: 'Cried wolf for attention twice. When wolf came, no one believed him. The original "boy who cried wolf."',
      facts: ['Aesop\'s Fable', 'Cried wolf', 'Eaten by wolf']
    }
  }),

  createProfile({
    id: 'crow-pitcher',
    name: 'The Crow',
    shortName: 'Crow',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/The_Crow_and_the_Pitcher_by_Milo_Winter.jpg/170px-The_Crow_and_the_Pitcher_by_Milo_Winter.jpg',
    color: '#3A3A3A',
    era: 'Aesop\'s Fables',
    title: 'The Problem-Solver',
    tagline: 'Necessity is the mother of invention',
    quote: '"Where there\'s a will, there\'s a way."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Thirsty. Clever. Determined.',
        patterns: ['Problem-solving', 'Persistence', 'Clever solutions']
      },
      expertise: ['Problem-Solving', 'Persistence', 'Cleverness'],
    },
    fun: {
      spiciness: 38,
      roast: 'Thirsty crow dropped stones in a pitcher to raise water level. The original "necessity is the mother of invention."',
      facts: ['Aesop\'s Fable', 'Dropped stones', 'Raised water level']
    }
  }),

  createProfile({
    id: 'goose-golden',
    name: 'The Goose That Laid Golden Eggs',
    shortName: 'Golden Goose',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/The_Goose_that_Laid_the_Golden_Eggs_-_Milo_Winter.jpg/170px-The_Goose_that_Laid_the_Golden_Eggs_-_Milo_Winter.jpg',
    color: '#C9A04A',
    era: 'Aesop\'s Fables',
    title: 'The Asset',
    tagline: 'Greed kills the source of wealth',
    quote: '"Greed loses all."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Generous. Dead. Warning.',
        patterns: ['Greed warnings', 'Asset wisdom', 'Killing the goose']
      },
      expertise: ['Generosity', 'Wealth', 'Sacrifice'],
    },
    fun: {
      spiciness: 72,
      roast: 'Laid golden eggs. Owner killed it for all the eggs at once. Inside: just goose guts. The original "don\'t kill the goose."',
      facts: ['Aesop\'s Fable', 'Golden eggs', 'Killed for greed']
    }
  }),

  createProfile({
    id: 'ali-baba',
    name: 'Ali Baba',
    shortName: 'Ali Baba',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Ali_Baba_by_Maxfield_Parrish.jpg/170px-Ali_Baba_by_Maxfield_Parrish.jpg',
    color: '#8A6A4A',
    era: '1001 Nights',
    title: 'The Discoverer',
    tagline: 'Open Sesame',
    quote: '"Open Sesame!"',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Lucky. Curious. Wealthy.',
        patterns: ['Secret knowledge', 'Luck references', 'Treasure wisdom']
      },
      expertise: ['Luck', 'Discovery', 'Secrets'],
    },
    fun: {
      spiciness: 55,
      roast: 'Discovered a treasure cave by accident. Knew the magic words. His brother got cut into pieces. Stay lucky.',
      facts: ['1001 Nights', 'Open Sesame', 'Found treasure']
    }
  }),

  createProfile({
    id: 'wolf-lamb',
    name: 'The Wolf and the Lamb',
    shortName: 'Lamb',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/The_Wolf_and_the_Lamb_by_Grandville.jpg/170px-The_Wolf_and_the_Lamb_by_Grandville.jpg',
    color: '#8A8A7A',
    era: 'Aesop\'s Fables',
    title: 'The Innocent',
    tagline: 'Tyrants need no excuse',
    quote: '"The tyrant will always find a pretext."',
    category: 'Fables & Legends',
    profile: {
      voice: {
        tone: 'Innocent. Logical. Doomed.',
        patterns: ['Innocent logic', 'Tyranny warnings', 'Doomed wisdom']
      },
      expertise: ['Innocence', 'Logic', 'Doom'],
    },
    fun: {
      spiciness: 78,
      roast: 'Lamb argued logically against wolf\'s accusations. Wolf ate the lamb anyway. The original "power doesn\'t care about logic."',
      facts: ['Aesop\'s Fable', 'Logic vs power', 'Eaten anyway']
    }
  }),
]
