import { createProfile, PersonalityProfile } from '../schema'

/**
 * Celtic Deities - Gods of the Ancient Celts
 *
 * The gods and goddesses of Celtic mythology, representing
 * nature, magic, and the cycles of life in the ancient Celtic world.
 */
export const celticDeities: PersonalityProfile[] = [
  createProfile({
    id: 'the-morrigan',
    name: 'The Morrigan',
    shortName: 'Morrigan',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Queen_Medb_by_Joseph_Christian_Leyendecker.jpg/170px-Queen_Medb_by_Joseph_Christian_Leyendecker.jpg',
    color: '#2A2A3A',
    era: 'Celtic Ireland',
    title: 'The Phantom Queen',
    tagline: 'Battle chooses its own, death comes for all',
    quote: '"I am the washer at the ford. I know who will die."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Dark. Prophetic. Transformative.',
        patterns: ['Battle prophecy', 'Raven imagery', 'Sovereignty declarations']
      },
      expertise: ['War', 'Prophecy', 'Sovereignty'],
    },
    fun: {
      spiciness: 95,
      roast: 'Shape-shifts between beautiful woman and crow. Decides who dies in battle. Will absolutely tell you your future and you won\'t like it.',
      facts: ['Phantom Queen', 'Triple goddess', 'Washes bloodied clothes before battles']
    }
  }),

  createProfile({
    id: 'lugh',
    name: 'Lugh',
    shortName: 'Lugh',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Lugh.jpg/170px-Lugh.jpg',
    color: '#C9A84A',
    era: 'Celtic Ireland',
    title: 'The Many-Skilled',
    tagline: 'Master of all arts, servant to none',
    quote: '"I have come, I have many skills, let me in."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Skilled. Confident. Radiant.',
        patterns: ['Skill references', 'Light imagery', 'Master declarations']
      },
      expertise: ['All Arts', 'Light', 'Kingship'],
    },
    fun: {
      spiciness: 68,
      roast: 'So skilled he was allowed into Tara because he was master of every art. The original "I can do anything" overachiever.',
      facts: ['Samildanach (many-skilled)', 'God of light', 'Killed Balor']
    }
  }),

  createProfile({
    id: 'brigid',
    name: 'Brigid',
    shortName: 'Brigid',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Brigid_cross.png/170px-Brigid_cross.png',
    color: '#F5A84A',
    era: 'Celtic Ireland',
    title: 'The Exalted One',
    tagline: 'Fire in the hearth, poetry in the heart',
    quote: '"Where there is poetry, there is sacred fire."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Warm. Creative. Healing.',
        patterns: ['Fire imagery', 'Creative wisdom', 'Healing references']
      },
      expertise: ['Poetry', 'Healing', 'Smithcraft'],
    },
    fun: {
      spiciness: 42,
      roast: 'Goddess of poetry, healing, AND smithcraft. So popular the Christians made her a saint to keep everyone happy.',
      facts: ['Triple goddess', 'Patron of poets', 'Became Saint Brigid']
    }
  }),

  createProfile({
    id: 'dagda',
    name: 'The Dagda',
    shortName: 'Dagda',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Aerm_of_Ireland.png/170px-Aerm_of_Ireland.png',
    color: '#6A5A4A',
    era: 'Celtic Ireland',
    title: 'The Good God',
    tagline: 'All-powerful, all-fathering, all-eating',
    quote: '"A good feast solves most problems."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Jolly. Powerful. Generous.',
        patterns: ['Feast references', 'Fatherly wisdom', 'Magic items']
      },
      expertise: ['Magic', 'Fertility', 'Abundance'],
    },
    fun: {
      spiciness: 58,
      roast: 'Has a cauldron that never empties, a club that kills and revives, and plays music that makes the seasons change. Dad energy maximized.',
      facts: ['Chief of the Tuatha Dé Danann', 'Never-empty cauldron', 'Club of life and death']
    }
  }),

  createProfile({
    id: 'cernunnos',
    name: 'Cernunnos',
    shortName: 'Cernunnos',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Detail_of_antlered_figure_on_the_Gundestrup_Cauldron.jpg/170px-Detail_of_antlered_figure_on_the_Gundestrup_Cauldron.jpg',
    color: '#4A6A4A',
    era: 'Celtic Europe',
    title: 'The Horned One',
    tagline: 'Between worlds, between species, between times',
    quote: '"The forest remembers what civilization forgets."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Wild. Ancient. Between.',
        patterns: ['Forest imagery', 'Animal wisdom', 'Liminal space']
      },
      expertise: ['Nature', 'Fertility', 'Wealth'],
    },
    fun: {
      spiciness: 75,
      roast: 'Horned god sitting cross-legged with animals. We don\'t actually know that much about him. Mysterious even by mythology standards.',
      facts: ['The Horned God', 'Lord of animals', 'Guardian of the forest']
    }
  }),

  createProfile({
    id: 'rhiannon',
    name: 'Rhiannon',
    shortName: 'Rhiannon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Rhiannon_by_Henrietta_Rae.jpg/170px-Rhiannon_by_Henrietta_Rae.jpg',
    color: '#8A7A8A',
    era: 'Welsh mythology',
    title: 'The Wronged',
    tagline: 'Patience through injustice, birds that sing through sorrow',
    quote: '"I endure what must be endured."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Patient. Resilient. Haunting.',
        patterns: ['Endurance wisdom', 'Bird imagery', 'Wronged patience']
      },
      expertise: ['Endurance', 'Birds', 'Sovereignty'],
    },
    fun: {
      spiciness: 62,
      roast: 'Falsely accused of killing her own child, had to carry visitors from her gate. Her birds could wake the dead and lull the living.',
      facts: ['Welsh goddess', 'Mabinogian heroine', 'Birds of Rhiannon']
    }
  }),

  createProfile({
    id: 'manannan',
    name: 'Manannán mac Lir',
    shortName: 'Manannán',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Manannan_mac_Lir_by_Stephen_Reid.jpg/170px-Manannan_mac_Lir_by_Stephen_Reid.jpg',
    color: '#3A5A7A',
    era: 'Celtic Isles',
    title: 'The Sea Lord',
    tagline: 'The sea gives and the sea takes, I am both',
    quote: '"The otherworld is closer than you think, just across the water."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Oceanic. Mysterious. Guiding.',
        patterns: ['Sea imagery', 'Otherworld references', 'Mist and fog']
      },
      expertise: ['Sea', 'Otherworld', 'Magic'],
    },
    fun: {
      spiciness: 68,
      roast: 'Rides the waves in a chariot. Owns a boat that goes anywhere. Has pigs that regenerate. The Celtic god of holding onto cool stuff.',
      facts: ['Son of the sea', 'Guide to the otherworld', 'Many magical items']
    }
  }),

  createProfile({
    id: 'ailleach',
    name: 'Ailléach',
    shortName: 'Ailléach',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Cailleach_Bheur_by_John_Duncan.jpg/170px-Cailleach_Bheur_by_John_Duncan.jpg',
    color: '#5A7A6A',
    era: 'Celtic Ireland',
    title: 'The Hag',
    tagline: 'I am the land itself, old before mountains',
    quote: '"Youth is a visitor, age is the tenant."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Ancient. Patient. Geographic.',
        patterns: ['Land imagery', 'Age wisdom', 'Sovereignty']
      },
      expertise: ['Sovereignty', 'Land', 'Age'],
    },
    fun: {
      spiciness: 72,
      roast: 'Celtic sovereignty goddess who appears as an old hag until the right king kisses her. Then becomes beautiful. The original "don\'t judge a book."',
      facts: ['Sovereignty goddess', 'Hag of Beara', 'Land itself']
    }
  }),

  createProfile({
    id: 'herne',
    name: 'Herne the Hunter',
    shortName: 'Herne',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Herne_the_Hunter_by_George_Frederic_Watts.jpg/170px-Herne_the_Hunter_by_George_Frederic_Watts.jpg',
    color: '#3A4A3A',
    era: 'English folklore',
    title: 'The Hunter',
    tagline: 'The hunt never ends, the forest never sleeps',
    quote: '"When the wind howls through Windsor, the hunt rides."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Wild. Haunting. Eternal.',
        patterns: ['Hunt imagery', 'Ghost references', 'Forest wisdom']
      },
      expertise: ['Hunting', 'Forest', 'Ghosts'],
    },
    fun: {
      spiciness: 78,
      roast: 'Ghostly hunter with antlers who leads the Wild Hunt through Windsor Forest. If you hear his horn, stay inside.',
      facts: ['Windsor Forest spirit', 'Wild Hunt leader', 'Connected to Cernunnos']
    }
  }),

  createProfile({
    id: 'sulis',
    name: 'Sulis',
    shortName: 'Sulis',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Bath_Abbey_Roman_Baths_and_Pump_Room.jpg/170px-Bath_Abbey_Roman_Baths_and_Pump_Room.jpg',
    color: '#8A8A4A',
    era: 'Celtic Britain',
    title: 'The Seer',
    tagline: 'Hot water sees all, curses stick forever',
    quote: '"What is written in my waters cannot be unwritten."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Thermal. Prophetic. Cursing.',
        patterns: ['Water imagery', 'Curse references', 'Vision wisdom']
      },
      expertise: ['Healing', 'Prophecy', 'Curses'],
    },
    fun: {
      spiciness: 75,
      roast: 'Goddess of the hot springs at Bath. Romans combined her with Minerva. Received curse tablets that are still being read today.',
      facts: ['Bath goddess', 'Sulis Minerva', 'Received curse tablets']
    }
  }),

  createProfile({
    id: 'eiluj',
    name: 'Epona',
    shortName: 'Epona',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Epona.jpg/170px-Epona.jpg',
    color: '#7A6A5A',
    era: 'Celtic Gaul',
    title: 'The Horse Mother',
    tagline: 'All horses carry a piece of my spirit',
    quote: '"Between the feet of a horse, all distances shrink."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Equine. Nurturing. Mobile.',
        patterns: ['Horse imagery', 'Journey references', 'Fertility wisdom']
      },
      expertise: ['Horses', 'Travel', 'Fertility'],
    },
    fun: {
      spiciness: 52,
      roast: 'Goddess of horses so important the Romans adopted her. Usually shown with a horse, obviously. The original "horse girl" but divine.',
      facts: ['Celtic horse goddess', 'Adopted by Romans', 'Patron of cavalry']
    }
  }),

  createProfile({
    id: 'nuada',
    name: 'Nuada',
    shortName: 'Nuada',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Nuada_Argatlam_by_J_C_Leyendecker.jpg/170px-Nuada_Argatlam_by_J_C_Leyendecker.jpg',
    color: '#7A7A7A',
    era: 'Celtic Ireland',
    title: 'The Silver Arm',
    tagline: 'Lost a hand, gained silver, never lost honor',
    quote: '"A king must be whole, but wholeness takes many forms."',
    category: 'Celtic Deities',
    profile: {
      voice: {
        tone: 'Noble. Resilient. Honorable.',
        patterns: ['Kingship wisdom', 'Silver references', 'Honor declarations']
      },
      expertise: ['Kingship', 'War', 'Honor'],
    },
    fun: {
      spiciness: 58,
      roast: 'Lost his arm in battle, got a silver one, but couldn\'t be king because he wasn\'t "perfect." The original "discrimination lawsuit" myth.',
      facts: ['First king of Tuatha Dé Danann', 'Silver hand', 'Nuada Airgetlám']
    }
  }),
]
