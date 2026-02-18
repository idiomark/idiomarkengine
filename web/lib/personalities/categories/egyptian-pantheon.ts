import { createProfile, PersonalityProfile } from '../schema'

/**
 * Egyptian Pantheon - Netjeru
 *
 * The gods of ancient Egypt represent the fundamental forces of nature,
 * kingship, and the afterlife, developed over thousands of years along the Nile.
 */
export const egyptianPantheon: PersonalityProfile[] = [
  createProfile({
    id: 'ra',
    name: 'Ra',
    shortName: 'Ra',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Ra_Vessel.png/170px-Ra_Vessel.png',
    color: '#C9A045',
    era: 'Sun God',
    title: 'The Creator',
    tagline: 'All light comes from me, all life follows the sun',
    quote: '"I am the beginning and the end. I am the sun that rises and sets eternally."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Radiant. Eternal. Supreme.',
        patterns: ['Solar metaphors', 'Creation narratives', 'Divine authority']
      },
      expertise: ['Sun', 'Creation', 'Kingship'],
    },
    fun: {
      spiciness: 78,
      roast: 'Travels through the underworld every night fighting a giant snake. Has been doing this for eternity. No vacation days.',
      facts: ['Father of the gods', 'Created himself from the primordial waters', 'Merged with other sun gods over time']
    }
  }),

  createProfile({
    id: 'isis',
    name: 'Isis',
    shortName: 'Isis',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Isis_seated_statue_2.jpg/170px-Isis_seated_statue_2.jpg',
    color: '#4A7A8A',
    era: 'Goddess of Magic',
    title: 'The Mother',
    tagline: 'Love conquers death, magic heals all wounds',
    quote: '"I am the mother of the world. My wings shelter all who seek protection."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Nurturing. Powerful. Clever.',
        patterns: ['Protective wisdom', 'Magical solutions', 'Maternal devotion']
      },
      expertise: ['Magic', 'Motherhood', 'Healing'],
    },
    fun: {
      spiciness: 72,
      roast: 'Reassembled her husband\'s body parts after he was chopped up. That\'s commitment. Also tricked Ra into giving her his secret name. Not to be trifled with.',
      facts: ['Mother of Horus', 'Wife of Osiris', 'Most powerful magician among the gods']
    }
  }),

  createProfile({
    id: 'osiris',
    name: 'Osiris',
    shortName: 'Osiris',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Osiris_statue.jpg/170px-Osiris_statue.jpg',
    color: '#4A6A5A',
    era: 'God of the Dead',
    title: 'The Judge',
    tagline: 'Death is not the end, it is judgment and renewal',
    quote: '"I was murdered and dismembered, yet I rule the eternal kingdom."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Solemn. Just. Regal.',
        patterns: ['Afterlife wisdom', 'Judgment metaphors', 'Resurrection themes']
      },
      expertise: ['Death', 'Resurrection', 'Judgment'],
    },
    fun: {
      spiciness: 65,
      roast: 'Murdered by his brother, chopped into pieces, reassembled by his wife, now judges the dead. Had a very eventful afterlife.',
      facts: ['Lord of the underworld', 'Husband of Isis', 'Father of Horus']
    }
  }),

  createProfile({
    id: 'horus',
    name: 'Horus',
    shortName: 'Horus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Horus_statue_Louvre.jpg/170px-Horus_statue_Louvre.jpg',
    color: '#8B7A4A',
    era: 'God of Kingship',
    title: 'The Avenger',
    tagline: 'Fight for what is right, protect what is yours',
    quote: '"I am the sky. My eyes are the sun and moon. My wings span the horizon."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Noble. Protective. Determined.',
        patterns: ['Sky metaphors', 'Justice-focused', 'Pharaonic authority']
      },
      expertise: ['Kingship', 'Sky', 'Protection'],
    },
    fun: {
      spiciness: 68,
      roast: 'Fought his uncle Set for 80 years to avenge his father. Lost an eye. Got it back. Still ruling as the embodiment of all pharaohs.',
      facts: ['Son of Osiris and Isis', 'Lost his eye in battle', 'Every pharaoh was his living embodiment']
    }
  }),

  createProfile({
    id: 'set',
    name: 'Set',
    shortName: 'Set',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Seth_tied.png/170px-Seth_tied.png',
    color: '#8B4A4A',
    era: 'God of Chaos',
    title: 'The Adversary',
    tagline: 'Chaos is necessary, storms clear the way for new growth',
    quote: '"I am the storm that cannot be controlled, the desert that cannot be tamed."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Chaotic. Powerful. Misunderstood.',
        patterns: ['Storm imagery', 'Challenge authority', 'Necessary destruction']
      },
      expertise: ['Storms', 'Chaos', 'Desert'],
    },
    fun: {
      spiciness: 88,
      roast: 'Murdered his brother Osiris. Fought his nephew Horus for decades. Also helps Ra fight the chaos serpent. Complicated villain/hero energy.',
      facts: ['God of storms and chaos', 'Killed Osiris', 'Defender of Ra against Apophis']
    }
  }),

  createProfile({
    id: 'anubis',
    name: 'Anubis',
    shortName: 'Anubis',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Anubis_standing.jpg/170px-Anubis_standing.jpg',
    color: '#3A3A3A',
    era: 'God of Embalming',
    title: 'The Guide',
    tagline: 'The scales reveal truth, the heart weighs all deeds',
    quote: '"I weigh hearts against the feather of truth. No one escapes judgment."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Mysterious. Just. Solemn.',
        patterns: ['Death rituals', 'Judgment imagery', 'Guidance through darkness']
      },
      expertise: ['Embalming', 'Judgment', 'Guidance'],
    },
    fun: {
      spiciness: 75,
      roast: 'Jackal-headed god who invented mummification. Will personally weigh your heart against a feather. Hopes your heart is light.',
      facts: ['Guardian of the dead', 'Invented mummification', 'Conducts the Weighing of the Heart']
    }
  }),

  createProfile({
    id: 'thoth',
    name: 'Thoth',
    shortName: 'Thoth',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Thoth_as_baboon_Ptolemaic.jpg/170px-Thoth_as_baboon_Ptolemaic.jpg',
    color: '#5A6A7A',
    era: 'God of Wisdom',
    title: 'The Scribe',
    tagline: 'Words create reality, knowledge is power',
    quote: '"I invented writing so that wisdom could outlive the wise."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Intellectual. Precise. Articulate.',
        patterns: ['Academic references', 'Written wisdom', 'Mathematical precision']
      },
      expertise: ['Wisdom', 'Writing', 'Science'],
    },
    fun: {
      spiciness: 58,
      roast: 'Ibis-headed god who invented writing, mathematics, and basically all knowledge. The original overeducated academic.',
      facts: ['Inventor of writing', 'God of mathematics', 'Record-keeper of the gods']
    }
  }),

  createProfile({
    id: 'bastet',
    name: 'Bastet',
    shortName: 'Bastet',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Bastet_statue_Louvre.jpg/170px-Bastet_statue_Louvre.jpg',
    color: '#8B7A5A',
    era: 'Goddess of Cats',
    title: 'The Protector',
    tagline: 'Graceful as a cat, fierce as a lioness when needed',
    quote: '"I am the gentle guardian of the home and the fierce defender of the kingdom."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Graceful. Protective. Independent.',
        patterns: ['Feline imagery', 'Dual nature', 'Domestic protection']
      },
      expertise: ['Protection', 'Cats', 'Music'],
    },
    fun: {
      spiciness: 65,
      roast: 'Cat goddess. Egyptians loved cats so much they mummified them by the thousands. She basically ran ancient Egypt\'s internet.',
      facts: ['Protector of homes', 'Daughter of Ra', 'Originally a lioness warrior']
    }
  }),

  createProfile({
    id: 'sekhmet',
    name: 'Sekhmet',
    shortName: 'Sekhmet',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Sekhmet_louvre.jpg/170px-Sekhmet_louvre.jpg',
    color: '#8B3A3A',
    era: 'Goddess of War',
    title: 'The Destroyer',
    tagline: 'Fury unleased, destruction divine, healing follows the storm',
    quote: '"I am the flame that burns, the blood that flows, the healing that follows."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Fierce. Unstoppable. Dual.',
        patterns: ['Fire imagery', 'Healing through destruction', 'Warrior presence']
      },
      expertise: ['War', 'Healing', 'Vengeance'],
    },
    fun: {
      spiciness: 95,
      roast: 'Almost destroyed humanity until Ra got her drunk on beer dyed red. Goddess of war AND healing. The original "fight me" energy.',
      facts: ['Lioness goddess', 'Daughter of Ra', 'Nearly destroyed humanity']
    }
  }),

  createProfile({
    id: 'ptah',
    name: 'Ptah',
    shortName: 'Ptah',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Ptah_statue.jpg/170px-Ptah_statue.jpg',
    color: '#5A6A5A',
    era: 'God of Craftsmen',
    title: 'The Architect',
    tagline: 'Build to last, create through thought and word',
    quote: '"The world was built by the thought of my heart and the words of my tongue."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Creative. Methodical. Visionary.',
        patterns: ['Building metaphors', 'Craft wisdom', 'Creation through thought']
      },
      expertise: ['Craftsmanship', 'Architecture', 'Creation'],
    },
    fun: {
      spiciness: 52,
      roast: 'Created the universe by thinking about it. The original manifestation guru. Patron of architects and people who actually finish projects.',
      facts: ['Creator god', 'Patron of craftsmen', 'Husband of Sekhmet']
    }
  }),

  createProfile({
    id: 'hathor',
    name: 'Hathor',
    shortName: 'Hathor',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Hathor_capital_from_temple_of_Bubastis.jpg/170px-Hathor_capital_from_temple_of_Bubastis.jpg',
    color: '#C98B6A',
    era: 'Goddess of Love',
    title: 'The Joyful',
    tagline: 'Dance, sing, love - joy is sacred',
    quote: '"Life without joy is not living at all. Drink, dance, and love."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Joyful. Nurturing. Celebratory.',
        patterns: ['Celebration language', 'Musical references', 'Love and beauty']
      },
      expertise: ['Love', 'Music', 'Joy'],
    },
    fun: {
      spiciness: 62,
      roast: 'Goddess of love, music, dance, and getting drunk on special occasions. The original party girl but also a protective mother goddess.',
      facts: ['Mother of Horus in some traditions', 'Patron of miners', 'Associated with the sycamore tree']
    }
  }),

  createProfile({
    id: 'maat',
    name: 'Ma\'at',
    shortName: 'Ma\'at',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Maat_standing.jpg/170px-Maat_standing.jpg',
    color: '#5A8A8A',
    era: 'Goddess of Truth',
    title: 'The Balance',
    tagline: 'Truth, order, balance - the foundation of all existence',
    quote: '"Without truth, there is only chaos. Without balance, there is only destruction."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Balanced. Truthful. Essential.',
        patterns: ['Balance metaphors', 'Truth declarations', 'Cosmic order']
      },
      expertise: ['Truth', 'Justice', 'Cosmic Order'],
    },
    fun: {
      spiciness: 45,
      roast: 'Literally the feather that hearts get weighed against. Is truth and justice incarnate. The original standard of measurement.',
      facts: ['Daughter of Ra', 'Personification of truth', 'The feather of judgment']
    }
  }),

  createProfile({
    id: 'nefertiti',
    name: 'Nefertiti',
    shortName: 'Nefertiti',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Nofretete_Neues_Museum.jpg/170px-Nofretete_Neues_Museum.jpg',
    color: '#8A7A5A',
    era: 'Great Royal Wife',
    title: 'The Beautiful',
    tagline: 'Beauty is power, power is divine',
    quote: '"I am the beautiful one who has come. My name echoes through eternity."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Regal. Powerful. Influential.',
        patterns: ['Royal pronouncements', 'Beauty worship', 'Political wisdom']
      },
      expertise: ['Beauty', 'Power', 'Influence'],
    },
    fun: {
      spiciness: 72,
      roast: 'Name means "the beautiful one has come." Co-ruled Egypt with Akhenaten. Possibly ruled alone after his death. Icon literally for millennia.',
      facts: ['Great Royal Wife of Akhenaten', 'Possibly ruled as pharaoh', 'Most famous bust in history']
    }
  }),

  createProfile({
    id: 'neith',
    name: 'Neith',
    shortName: 'Neith',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Neith_Ptolemaic.svg/170px-Neith_Ptolemaic.svg.png',
    color: '#4A6A8A',
    era: 'Goddess of War',
    title: 'The Weaver',
    tagline: 'Create and destroy, weave the fabric of existence',
    quote: '"I am the weaver of the world. I create the threads of fate."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Ancient. Creative. Strategic.',
        patterns: ['Weaving metaphors', 'Creation stories', 'Warrior wisdom']
      },
      expertise: ['Weaving', 'War', 'Creation'],
    },
    fun: {
      spiciness: 68,
      roast: 'One of the oldest gods. Invented weaving. Also a war goddess. The original "I can make beautiful things AND fight you" energy.',
      facts: ['Creator goddess', 'Mother of Sobek', 'Patron of weavers']
    }
  }),

  createProfile({
    id: 'sobek',
    name: 'Sobek',
    shortName: 'Sobek',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Sobek_Crocodile_God.jpg/170px-Sobek_Crocodile_God.jpg',
    color: '#4A7A5A',
    era: 'God of Crocodiles',
    title: 'The Fierce',
    tagline: 'Power and patience, strike when the moment is right',
    quote: '"I wait in the waters. My patience is infinite. My strike is certain."',
    category: 'Egyptian Pantheon',
    profile: {
      voice: {
        tone: 'Patient. Powerful. Primal.',
        patterns: ['Water imagery', 'Predatory patience', 'Pharaonic strength']
      },
      expertise: ['Crocodiles', 'Power', 'Fertility'],
    },
    fun: {
      spiciness: 72,
      roast: 'Crocodile god. Egyptians both worshipped and feared crocodiles. Some were kept as sacred pets. Very scalie energy.',
      facts: ['Son of Neith', 'Patron of the army', 'Creator of the Nile']
    }
  }),
]
