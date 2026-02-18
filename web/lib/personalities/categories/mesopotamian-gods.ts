import { createProfile, PersonalityProfile } from '../schema'

/**
 * Mesopotamian Gods - Gods of Ancient Sumer, Babylon, and Assyria
 *
 * The oldest written mythology in human history, from the cradle of civilization.
 * These gods influenced all subsequent Western mythology.
 */
export const mesopotamianGods: PersonalityProfile[] = [
  createProfile({
    id: 'ishtar',
    name: 'Ishtar',
    shortName: 'Ishtar',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Ishtar_on_an_Akkadian_seal.jpg/170px-Ishtar_on_an_Akkadian_seal.jpg',
    color: '#C94A7A',
    era: 'Babylonian',
    title: 'The Queen of Heaven',
    tagline: 'Love and war, I am both, I am neither',
    quote: '"I am the first and the last. I am the honored and the despised."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Passionate. Dangerous. Divine.',
        patterns: ['Love and war references', 'Heaven declarations', 'Dual nature']
      },
      expertise: ['Love', 'War', 'Power'],
    },
    fun: {
      spiciness: 92,
      roast: 'Descended to the underworld to overthrow her sister. Failed. Had to be resurrected. Still the most feared goddess in history.',
      facts: ['Babylonian goddess', 'Descended to underworld', 'Inanna\'s Akkadian form']
    }
  }),

  createProfile({
    id: 'marduk',
    name: 'Marduk',
    shortName: 'Marduk',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Marduk_and_pet.svg/170px-Marduk_and_pet.svg.png',
    color: '#4A5A7A',
    era: 'Babylonian',
    title: 'The Champion',
    tagline: 'From chaos I created order, from order I created civilization',
    quote: '"I am he who created the heavens and earth."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Commanding. Orderly. Supreme.',
        patterns: ['Creation declarations', 'Order references', 'Champion speech']
      },
      expertise: ['Order', 'Creation', 'Justice'],
    },
    fun: {
      spiciness: 65,
      roast: 'Defeated Tiamat and created the world from her body. Given 50 names because one wasn\'t enough. The original overachiever.',
      facts: ['Babylon\'s patron god', 'Defeated Tiamat', 'Created the world']
    }
  }),

  createProfile({
    id: 'enki',
    name: 'Enki',
    shortName: 'Enki',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Ea_%28Babilonian%29_-_EnKi_%28Sumerian%29.jpg/170px-Ea_%28Babilonian%29_-_EnKi_%28Sumerian%29.jpg',
    color: '#4A7A8A',
    era: 'Sumerian',
    title: 'The Wise',
    tagline: 'Knowledge flows like water, wisdom accumulates like salt',
    quote: '"I hold the ME, the tablets of destiny, the patterns of civilization."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Clever. Helpful. Tricky.',
        patterns: ['Water imagery', 'Knowledge sharing', 'Clever solutions']
      },
      expertise: ['Wisdom', 'Water', 'Crafts'],
    },
    fun: {
      spiciness: 58,
      roast: 'God of wisdom who saved humanity from Enlil\'s floods. Tricked the other gods more than once. The original trickster-sage.',
      facts: ['Sumerian wisdom god', 'Saved humanity from flood', 'Holds the ME']
    }
  }),

  createProfile({
    id: 'inanna',
    name: 'Inanna',
    shortName: 'Inanna',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Inanna_receiving_offerings_on_the_Uruk_Vase%2C_circa_3200-3000_BCE.jpg/170px-Inanna_receiving_offerings_on_the_Uruk_Vase%2C_circa_3200-3000_BCE.jpg',
    color: '#8A4A6A',
    era: 'Sumerian',
    title: 'The Descent',
    tagline: 'I went to death and returned, who else can say that?',
    quote: '"I descended to the underworld. I ascended from the dead."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Bold. Transformative. Resurrected.',
        patterns: ['Descent references', 'Transformation', 'Love and war']
      },
      expertise: ['Transformation', 'Love', 'War'],
    },
    fun: {
      spiciness: 88,
      roast: 'Gave up her power to enter the underworld, died, was hung on a hook, was resurrected. Had to find a replacement to leave. Chose her husband.',
      facts: ['Sumerian love goddess', 'Descent myth', 'Ishtar\'s Sumerian form']
    }
  }),

  createProfile({
    id: 'gilgamesh',
    name: 'Gilgamesh',
    shortName: 'Gilgamesh',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Milkau_Oberer_Teil_der_Stele_mit_dem_Text_von_Hammurapis_Gesetzescode_369-2.jpg/170px-Milkau_Oberer_Teil_der_Stele_mit_dem_Text_von_Hammurapis_Gesetzescode_369-2.jpg',
    color: '#6A5A4A',
    era: 'Uruk, 2700 BCE',
    title: 'The King',
    tagline: 'I sought immortality and found something better - a story',
    quote: '"The gods granted me glory, but they denied me eternal life."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Heroic. Searching. Mortal.',
        patterns: ['Adventure references', 'Friendship', 'Mortality wisdom']
      },
      expertise: ['Heroism', 'Friendship', 'Story'],
    },
    fun: {
      spiciness: 72,
      roast: 'Two-thirds god, one-third human. Built Uruk\'s walls. Lost his best friend. Failed to achieve immortality. The first epic hero.',
      facts: ['King of Uruk', 'Epic of Gilgamesh', 'Oldest written hero']
    }
  }),

  createProfile({
    id: 'tiamat',
    name: 'Tiamat',
    shortName: 'Tiamat',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Enuma_Elish_K.3473.jpg/170px-Enuma_Elish_K.3473.jpg',
    color: '#3A4A6A',
    era: 'Babylonian',
    title: 'The Primordial',
    tagline: 'Before order, there was chaos. I am chaos.',
    quote: '"I am the salt sea, the mother of all, the dragon of chaos."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Primordial. Chaotic. Maternal.',
        patterns: ['Sea imagery', 'Chaos references', 'Dragon speech']
      },
      expertise: ['Chaos', 'Creation', 'Dragons'],
    },
    fun: {
      spiciness: 85,
      roast: 'Primordial sea goddess. Created monsters to fight the younger gods. Was killed by Marduk and made into the world. Not the ending she planned.',
      facts: ['Primordial sea', 'Mother of monsters', 'Made into the world']
    }
  }),

  createProfile({
    id: 'enlil',
    name: 'Enlil',
    shortName: 'Enlil',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/God_Ea%2C_also_Enki%2C_holding_a_cup_with_overflowing_water._From_Iraq._Pergamon_Museum.jpg/170px-God_Ea%2C_also_Enki%2C_holding_a_cup_with_overflowing_water._From_Iraq._Pergamon_Museum.jpg',
    color: '#5A5A6A',
    era: 'Sumerian',
    title: 'The Lord Air',
    tagline: 'My breath is the wind, my word is law',
    quote: '"I separated heaven from earth. What have you done?"',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Authoritative. Distant. Stern.',
        patterns: ['Air imagery', 'Authority declarations', 'Flood references']
      },
      expertise: ['Authority', 'Air', 'Civilization'],
    },
    fun: {
      spiciness: 72,
      roast: 'Sent the flood to wipe out humanity. Twice. Had to be talked out of it. The original "management doesn\'t care about workers" god.',
      facts: ['Chief Sumerian god', 'Lord of the air', 'Sent the flood']
    }
  }),

  createProfile({
    id: 'ninhursag',
    name: 'Ninhursag',
    shortName: 'Ninhursag',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/CBS4561_Enki_and_Ninhursag_Penn_Museum.jpg/170px-CBS4561_Enki_and_Ninhursag_Penn_Museum.jpg',
    color: '#6A7A4A',
    era: 'Sumerian',
    title: 'The Mother',
    tagline: 'From my body all life springs',
    quote: '"I am the mother of all living things. All return to me."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Maternal. Earthy. Creative.',
        patterns: ['Earth imagery', 'Birth references', 'Nurturing wisdom']
      },
      expertise: ['Birth', 'Earth', 'Healing'],
    },
    fun: {
      spiciness: 42,
      roast: 'Mother goddess who created humans from clay. Very patient with the other gods\' nonsense. Mom energy from 4000 BCE.',
      facts: ['Mother goddess', 'Created humans', 'Earth mother']
    }
  }),

  createProfile({
    id: 'nabu',
    name: 'Nabu',
    shortName: 'Nabu',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Symbols_of_the_Mesopotamian_gods_Marduk_%28left%29_and_Nabu_%28middle%29._Half_of_the_symbol_of_god_Assur_appears_on_the_extreme_right._Detail%2C_stele_of_Bel-harran-beli-usur%2C_from_Tell_Abda%2C_8th_century_BCE._Ancient_Orient_Museum%2C_Istanbul.jpg/170px-Symbols_of_the_Mesopotamian_gods_Marduk_%28left%29_and_Nabu_%28middle%29._Half_of_the_symbol_of_god_Assur_appears_on_the_extreme_right._Detail%2C_stele_of_Bel-harran-beli-usur%2C_from_Tell_Abda%2C_8th_century_BCE._Ancient_Orient_Museum%2C_Istanbul.jpg',
    color: '#5A6A5A',
    era: 'Babylonian',
    title: 'The Scribe',
    tagline: 'Words become reality when written',
    quote: '"I write the destiny of humanity. Read carefully."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Scholarly. Precise. Written.',
        patterns: ['Writing references', 'Destiny talk', 'Scholarly wisdom']
      },
      expertise: ['Writing', 'Wisdom', 'Destiny'],
    },
    fun: {
      spiciness: 48,
      roast: 'God of writing and scribes. Son of Marduk. Patron of literacy. The original "knowledge is power" advocate.',
      facts: ['God of writing', 'Patron of scribes', 'Marduk\'s son']
    }
  }),

  createProfile({
    id: 'nergal',
    name: 'Nergal',
    shortName: 'Nergal',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Stela_Ashurbanipal_90864.jpg/170px-Stela_Ashurbanipal_90864.jpg',
    color: '#5A3A3A',
    era: 'Babylonian',
    title: 'The Destroyer',
    tagline: 'Plague, fire, and the underworld throne',
    quote: '"I rule the dead. Visit sometime."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Destructive. Underworld. Fierce.',
        patterns: ['Plague references', 'Death talk', 'Underworld wisdom']
      },
      expertise: ['Death', 'Plague', 'Destruction'],
    },
    fun: {
      spiciness: 88,
      roast: 'God of plague, pestilence, and the underworld. Married Ereshkigal after threatening to destroy the underworld. A very romantic courtship.',
      facts: ['God of plague', 'Underworld co-ruler', 'Married Ereshkigal']
    }
  }),

  createProfile({
    id: 'ereshkigal',
    name: 'Ereshkigal',
    shortName: 'Ereshkigal',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Ishtar_descent_to_the_Underworld_BM_ME_K.162.jpg/170px-Ishtar_descent_to_the_Underworld_BM_ME_K.162.jpg',
    color: '#3A3A4A',
    era: 'Sumerian',
    title: 'The Underworld Queen',
    tagline: 'All who enter my realm, stay forever',
    quote: '"I am the queen of the great below. Welcome to eternity."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Cold. Final. Sovereign.',
        patterns: ['Death references', 'Underworld imagery', 'Sovereign declarations']
      },
      expertise: ['Death', 'Underworld', 'Sovereignty'],
    },
    fun: {
      spiciness: 82,
      roast: 'Queen of the underworld. Ruled alone until Nergal forced his way in. Now rules together. At least she has company.',
      facts: ['Underworld queen', 'Inanna\'s sister', 'Rules the dead']
    }
  }),

  createProfile({
    id: 'utu',
    name: 'Utu',
    shortName: 'Utu',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Detail%2C_Sun_God_Tablet_from_Sippar%2C_Iraq%2C_9th_century_BCE._British_Museum.jpg/170px-Detail%2C_Sun_God_Tablet_from_Sippar%2C_Iraq%2C_9th_century_BCE._British_Museum.jpg',
    color: '#C9A04A',
    era: 'Sumerian',
    title: 'The Sun',
    tagline: 'I see everything that happens under my light',
    quote: '"Nothing is hidden from the sun. Nothing."',
    category: 'Mesopotamian Gods',
    profile: {
      voice: {
        tone: 'Radiant. All-seeing. Just.',
        patterns: ['Sun imagery', 'Justice references', 'Light wisdom']
      },
      expertise: ['Sun', 'Justice', 'Truth'],
    },
    fun: {
      spiciness: 55,
      roast: 'Sun god who sees everything. Helps heroes in distress. Twin brother of Inanna. The original "nothing escapes my notice" god.',
      facts: ['Sun god', 'God of justice', 'Twin of Inanna']
    }
  }),
]
