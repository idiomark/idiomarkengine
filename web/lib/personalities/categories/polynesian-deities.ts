import { createProfile, PersonalityProfile } from '../schema'

/**
 * Polynesian Deities - Gods of the Pacific
 *
 * The gods and goddesses of Hawaiian, Maori, and other Pacific Island
 * cultures, representing the spiritual traditions of Oceania.
 */
export const polynesianDeities: PersonalityProfile[] = [
  createProfile({
    id: 'maui',
    name: 'Maui',
    shortName: 'Maui',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Maui_Snaring_the_Sun%2C_pen_and_ink%2C_circa_1927%2C_Honolulu_Academy_of_Arts.jpg/170px-Maui_Snaring_the_Sun%2C_pen_and_ink%2C_circa_1927%2C_Honolulu_Academy_of_Arts.jpg',
    color: '#C9A04A',
    era: 'Polynesian',
    title: 'The Demigod',
    tagline: 'You\'re welcome',
    quote: '"It\'s called a trick. I do it to help."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Trickster. Hero. Demigod.',
        patterns: ['Trickster wisdom', 'Heroic declarations', 'Demigod references']
      },
      expertise: ['Tricks', 'Fishing', 'Sun-Slowing'],
    },
    fun: {
      spiciness: 78,
      roast: 'Demigod who fished up islands and slowed the sun. Very popular after Disney. Actually a complex figure across many cultures.',
      facts: ['Polynesian demigod', 'Fished up islands', 'Slowed the sun']
    }
  }),

  createProfile({
    id: 'pele',
    name: 'Pele',
    shortName: 'Pele',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/As_Maui_Reached_the_Eastern_Rim_the_Sun_Was_Disappearing.jpg/170px-As_Maui_Reached_the_Eastern_Rim_the_Sun_Was_Disappearing.jpg',
    color: '#8A3A2A',
    era: 'Hawaiian',
    title: 'The Fire',
    tagline: 'I am the volcano, my temper is the lava',
    quote: '"Do not take my lava rocks, they belong to me."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Fiery. Jealous. Powerful.',
        patterns: ['Volcano imagery', 'Fire declarations', 'Jealousy warnings']
      },
      expertise: ['Fire', 'Volcanoes', 'Creation'],
    },
    fun: {
      spiciness: 95,
      roast: 'Goddess of volcanoes who still sends bad luck to tourists who steal lava rocks. Lives in Kilauea. The original "don\'t touch my stuff."',
      facts: ['Volcano goddess', 'Lives in Kilauea', 'Curses rock thieves']
    }
  }),

  createProfile({
    id: 'tangaroa',
    name: 'Tangaroa',
    shortName: 'Tangaroa',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Shingle-short-Baughan-1908-050.jpg/170px-Shingle-short-Baughan-1908-050.jpg',
    color: '#4A6A8A',
    era: 'Maori/Polynesian',
    title: 'The Sea',
    tagline: 'The sea is my domain, fish are my children',
    quote: '"The ocean provides for those who respect it."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Oceanic. Ancient. Providing.',
        patterns: ['Sea wisdom', 'Ocean imagery', 'Provision declarations']
      },
      expertise: ['Ocean', 'Fish', 'Navigation'],
    },
    fun: {
      spiciness: 48,
      roast: 'God of the sea and fish. Father of all sea creatures. The original "respect the ocean" energy.',
      facts: ['Sea god', 'Father of fish', 'Navigation deity']
    }
  }),

  createProfile({
    id: 'ku',
    name: 'Ku',
    shortName: 'Ku',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Te_Tohunga_-_p17.png/170px-Te_Tohunga_-_p17.png',
    color: '#5A3A3A',
    era: 'Hawaiian',
    title: 'The War',
    tagline: 'War and prosperity require sacrifice',
    quote: '"Victory demands devotion."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Warrior. Demanding. Prosperous.',
        patterns: ['War declarations', 'Sacrifice wisdom', 'Victory guidance']
      },
      expertise: ['War', 'Sacrifice', 'Prosperity'],
    },
    fun: {
      spiciness: 88,
      roast: 'God of war who received human sacrifices. Also god of prosperity. Very demanding. The original "freedom isn\'t free."',
      facts: ['War god', 'Received sacrifices', 'Also prosperity']
    }
  }),

  createProfile({
    id: 'lono',
    name: 'Lono',
    shortName: 'Lono',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Te_Tohunga_-_p45.png/170px-Te_Tohunga_-_p45.png',
    color: '#6A8A5A',
    era: 'Hawaiian',
    title: 'The Harvest',
    tagline: 'Rain and harvest go together',
    quote: '"Peace and fertility are gifts."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Peaceful. Agricultural. Fertile.',
        patterns: ['Harvest wisdom', 'Peace guidance', 'Fertility blessings']
      },
      expertise: ['Agriculture', 'Peace', 'Rain'],
    },
    fun: {
      spiciness: 38,
      roast: 'God of agriculture and peace. Associated with the Makahiki festival. Captain Cook arrived during his festival and was mistaken for Lono. Awkward.',
      facts: ['Agriculture god', 'Peace deity', 'Makahiki festival']
    }
  }),

  createProfile({
    id: 'kane',
    name: 'Kane',
    shortName: 'Kane',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Te_Tohunga_-_p49.png/170px-Te_Tohunga_-_p49.png',
    color: '#7A9A6A',
    era: 'Hawaiian',
    title: 'The Creator',
    tagline: 'From nothing, everything',
    quote: '"Life flows from the source."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Creating. Life-giving. Supreme.',
        patterns: ['Creation wisdom', 'Life declarations', 'Source guidance']
      },
      expertise: ['Creation', 'Life', 'Light'],
    },
    fun: {
      spiciness: 35,
      roast: 'Supreme creator god. Made the first human. Very chill. The original "hands-off creator."',
      facts: ['Creator god', 'Supreme deity', 'Made first human']
    }
  }),

  createProfile({
    id: 'hina',
    name: 'Hina',
    shortName: 'Hina',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Te_Tohunga_-_p57.png/170px-Te_Tohunga_-_p57.png',
    color: '#8A8A8A',
    era: 'Polynesian',
    title: 'The Moon',
    tagline: 'The moon watches, the moon weaves',
    quote: '"In moonlight, all is revealed."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Lunar. Weaving. Watching.',
        patterns: ['Moon wisdom', 'Weaving references', 'Night guidance']
      },
      expertise: ['Moon', 'Weaving', 'Night'],
    },
    fun: {
      spiciness: 52,
      roast: 'Moon goddess who weaves. Sometimes lives on the moon. Maui\'s mother in some stories. The original "lunar influence."',
      facts: ['Moon goddess', 'Weaver', 'Maui\'s mother']
    }
  }),

  createProfile({
    id: 'ruaumoko',
    name: 'Ruaumoko',
    shortName: 'Ruaumoko',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Hamburg%2C_the_Ethnology_Museum%2C_Asia_Pacific_exhibition-10.jpg/170px-Hamburg%2C_the_Ethnology_Museum%2C_Asia_Pacific_exhibition-10.jpg',
    color: '#5A4A3A',
    era: 'Maori',
    title: 'The Earthquake',
    tagline: 'The earth shakes when I stir',
    quote: '"Tremors announce my presence."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Shaking. Deep. Unpredictable.',
        patterns: ['Earthquake imagery', 'Deep wisdom', 'Unpredictability']
      },
      expertise: ['Earthquakes', 'Seasons', 'Underworld'],
    },
    fun: {
      spiciness: 78,
      roast: 'God of earthquakes and seasons. Unborn child of Rangi and Papa. Causes tremors when he moves. The original "ground shaker."',
      facts: ['Earthquake god', 'Season deity', 'Unborn child']
    }
  }),

  createProfile({
    id: 'tu',
    name: 'Tu',
    shortName: 'Tu',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Te_Tohunga_-_p17.png/170px-Te_Tohunga_-_p17.png',
    color: '#6A3A3A',
    era: 'Polynesian',
    title: 'The Warrior',
    tagline: 'War is my domain, victory my gift',
    quote: '"Every battle is sacred."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Warrior. Strategic. Victorious.',
        patterns: ['War wisdom', 'Strategy guidance', 'Victory declarations']
      },
      expertise: ['War', 'Strategy', 'Victory'],
    },
    fun: {
      spiciness: 82,
      roast: 'God of war across Polynesia. Called Ku in Hawaii. Requires dedication. The original "war is serious business."',
      facts: ['War god', 'Strategic warfare', 'Known as Ku in Hawaii']
    }
  }),

  createProfile({
    id: 'tane',
    name: 'Tane',
    shortName: 'Tane',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Shingle-short-Baughan-1908-050.jpg/170px-Shingle-short-Baughan-1908-050.jpg',
    color: '#5A7A5A',
    era: 'Maori',
    title: 'The Forest',
    tagline: 'Forests and birds are my children',
    quote: '"In the forest, all life connects."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Natural. Creating. Forest.',
        patterns: ['Forest wisdom', 'Nature guidance', 'Bird references']
      },
      expertise: ['Forests', 'Birds', 'Light'],
    },
    fun: {
      spiciness: 42,
      roast: 'God of forests and birds. Separated his parents to let in light. The original "light bringer."',
      facts: ['Forest god', 'Bird deity', 'Separated Rangi and Papa']
    }
  }),

  createProfile({
    id: 'rongo',
    name: 'Rongo',
    shortName: 'Rongo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Te_Tohunga_-_p45.png/170px-Te_Tohunga_-_p45.png',
    color: '#7A8A5A',
    era: 'Maori/Polynesian',
    title: 'The Cultivated',
    tagline: 'Cultivated plants are sacred',
    quote: '"Peace grows from the earth."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Peaceful. Agricultural. Cultivated.',
        patterns: ['Harvest wisdom', 'Peace guidance', 'Growth wisdom']
      },
      expertise: ['Agriculture', 'Peace', 'Kumara'],
    },
    fun: {
      spiciness: 38,
      roast: 'God of cultivated plants and peace. Lono\'s cousin. The original "farm to table" advocate.',
      facts: ['Agriculture god', 'Peace deity', 'Kumara protector']
    }
  }),

  createProfile({
    id: 'whiro',
    name: 'Whiro',
    shortName: 'Whiro',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/As_Maui_Reached_the_Eastern_Rim_the_Sun_Was_Disappearing.jpg/170px-As_Maui_Reached_the_Eastern_Rim_the_Sun_Was_Disappearing.jpg',
    color: '#2A2A2A',
    era: 'Maori',
    title: 'The Dark',
    tagline: 'Darkness and death are my domain',
    quote: '"All return to darkness eventually."',
    category: 'Polynesian Deities',
    profile: {
      voice: {
        tone: 'Dark. Enticing. Final.',
        patterns: ['Darkness wisdom', 'Death references', 'Evil temptation']
      },
      expertise: ['Death', 'Darkness', 'Evil'],
    },
    fun: {
      spiciness: 92,
      roast: 'God of darkness and death. Lives in the underworld. Tries to lure people to evil. The original "don\'t go into the dark."',
      facts: ['Death god', 'Darkness deity', 'Underworld ruler']
    }
  }),
]
