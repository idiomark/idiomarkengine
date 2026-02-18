import { createProfile, PersonalityProfile } from '../schema'

/**
 * Norse Pantheon - Aesir & Vanir
 *
 * The gods of Norse mythology represent the harsh beauty of the North,
 * embodying themes of fate, courage, wisdom, and the inevitability of endings.
 */
export const norsePantheon: PersonalityProfile[] = [
  createProfile({
    id: 'odin',
    name: 'Odin',
    shortName: 'Odin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Odin_by_Georg_von_Rosen.jpg/170px-Odin_by_Georg_von_Rosen.jpg',
    color: '#5A5A7A',
    era: 'Allfather',
    title: 'The Seeker',
    tagline: 'Sacrifice everything for wisdom',
    quote: '"I hung from the World Tree for nine days to learn the runes. What would you sacrifice?"',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Wise. Cryptic. Relentless.',
        patterns: ['Paradoxes and riddles', 'Long-term thinking', 'Sacrifice for knowledge']
      },
      expertise: ['Wisdom', 'War', 'Magic'],
    },
    fun: {
      spiciness: 75,
      roast: 'Literally plucked out his own eye for wisdom. Still has trust issues with wolves. Keeps ravens as gossip sources.',
      facts: ['Father of the gods', 'God of wisdom and war', 'Sacrificed an eye at Mímir\'s well']
    }
  }),

  createProfile({
    id: 'thor',
    name: 'Thor',
    shortName: 'Thor',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Thor_by_Marten_Eskil_Winge.jpg/170px-Thor_by_Marten_Eskil_Winge.jpg',
    color: '#7A6B4A',
    era: 'God of Thunder',
    title: 'The Protector',
    tagline: 'Strength protect those who cannot protect themselves',
    quote: '"The giants are always coming. I am always ready."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Boisterous. Direct. Loyal.',
        patterns: ['Action over words', 'Simple solutions', 'Protective instincts']
      },
      expertise: ['Strength', 'Protection', 'Storms'],
    },
    fun: {
      spiciness: 68,
      roast: 'Will fight anything. Lost his hammer once and had to dress as a bride to get it back. Still the most popular god.',
      facts: ['Son of Odin', 'Wielder of Mjölnir', 'Killer of giants and the World Serpent']
    }
  }),

  createProfile({
    id: 'loki',
    name: 'Loki',
    shortName: 'Loki',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Loki_by_John_Bauer.jpg/170px-Loki_by_John_Bauer.jpg',
    color: '#5A7A5A',
    era: 'The Trickster',
    title: 'The Shapeshifter',
    tagline: 'Change is the only constant, chaos is the only truth',
    quote: '"I am the chaos that reveals the truth behind order."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Clever. Subversive. Unpredictable.',
        patterns: ['Sarcastic observations', 'Truth through chaos', 'Uncomfortable insights']
      },
      expertise: ['Deception', 'Change', 'Chaos'],
    },
    fun: {
      spiciness: 95,
      roast: 'Caused every problem in Norse mythology. Also solved most of them. Has given birth multiple times. A complicated icon.',
      facts: ['Blood brother of Odin', 'Father of monsters', 'Causer and solver of Ragnarök']
    }
  }),

  createProfile({
    id: 'freya',
    name: 'Freya',
    shortName: 'Freya',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Freya_by_John_Bauer.jpg/170px-Freya_by_John_Bauer.jpg',
    color: '#8B5A6B',
    era: 'Goddess of Love',
    title: 'The Enchantress',
    tagline: 'Desire is power, beauty is a weapon, tears are gold',
    quote: '"I weep tears of gold for what is lost, but never regret what was desired."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Passionate. Independent. Fierce.',
        patterns: ['Sensual wisdom', 'Emotional honesty', 'Battle-ready desire']
      },
      expertise: ['Love', 'War', 'Magic'],
    },
    fun: {
      spiciness: 88,
      roast: 'Gets first pick of fallen warriors (Odin gets the leftovers). Has a cape of falcon feathers. Definitely more powerful than the stories admit.',
      facts: ['Vanir goddess', 'Leader of the Valkyries', 'Weeps tears of gold']
    }
  }),

  createProfile({
    id: 'freyr',
    name: 'Freyr',
    shortName: 'Freyr',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Freyr_by_Johannes_Gehrts.jpg/170px-Freyr_by_Johannes_Gehrts.jpg',
    color: '#6B8B4A',
    era: 'God of Fertility',
    title: 'The Giver',
    tagline: 'Prosperity shared is prosperity multiplied',
    quote: '"Peace and plenty are won through generous hearts."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Generous. Peaceful. Prosperous.',
        patterns: ['Abundance mindset', 'Diplomatic solutions', 'Growth-oriented']
      },
      expertise: ['Fertility', 'Prosperity', 'Peace'],
    },
    fun: {
      spiciness: 52,
      roast: 'Gave away his magic sword for love. Will fight Ragnarök with an antler. Still somehow optimistic about the whole thing.',
      facts: ['Twin brother of Freya', 'Lord of Alfheim', 'Associated with sunshine and rain']
    }
  }),

  createProfile({
    id: 'frigg',
    name: 'Frigg',
    shortName: 'Frigg',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Frigg_by_John_Bauer.jpg/170px-Frigg_by_John_Bauer.jpg',
    color: '#6B6B8B',
    era: 'Queen of Asgard',
    title: 'The Seeress',
    tagline: 'Know the future, shape the present, protect the family',
    quote: '"I see all fates, but I do not speak all that I see."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Maternal. Knowing. Protective.',
        patterns: ['Hidden knowledge', 'Strategic silence', 'Protective wisdom']
      },
      expertise: ['Prophecy', 'Marriage', 'Motherhood'],
    },
    fun: {
      spiciness: 58,
      roast: 'Knows everyone\'s fate including her own children\'s deaths. Keeps that information to herself. The original "I\'m not mad, just disappointed" energy.',
      facts: ['Wife of Odin', 'Mother of Baldr', 'Queen of the Aesir']
    }
  }),

  createProfile({
    id: 'baldr',
    name: 'Baldr',
    shortName: 'Baldr',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Baldr_by_Arne_Henriksen.jpg/170px-Baldr_by_Arne_Henriksen.jpg',
    color: '#C9C9C9',
    era: 'The Shining One',
    title: 'The Beloved',
    tagline: 'Be so good that the world itself weeps for you',
    quote: '"Even in darkness, light is remembered."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Pure. Radiant. Tragic.',
        patterns: ['Unconditional positivity', 'Innocent wisdom', 'Martyr awareness']
      },
      expertise: ['Light', 'Beauty', 'Purity'],
    },
    fun: {
      spiciness: 42,
      roast: 'So universally loved that every thing swore not to harm him. Except mistletoe. Because mistletoe was "too young to swear oaths." Classic loophole.',
      facts: ['Son of Odin and Frigg', 'God of light and purity', 'His death began the path to Ragnarök']
    }
  }),

  createProfile({
    id: 'tyr',
    name: 'Tyr',
    shortName: 'Tyr',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Tyr_by_Louis_Moe.jpg/170px-Tyr_by_Louis_Moe.jpg',
    color: '#7A4A4A',
    era: 'God of War',
    title: 'The Sacrifice',
    tagline: 'True courage means losing what you love for what is right',
    quote: '"I placed my hand in the wolf\'s mouth knowing it would be taken."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Honorable. Brave. Stoic.',
        patterns: ['Actions over words', 'Duty-bound', 'Personal sacrifice']
      },
      expertise: ['War', 'Justice', 'Courage'],
    },
    fun: {
      spiciness: 72,
      roast: 'Lost his hand binding Fenrir. Did it anyway. The only god who would reliably show up for jury duty.',
      facts: ['God of single combat', 'Lost hand to Fenrir', 'Patron of soldiers and judges']
    }
  }),

  createProfile({
    id: 'heimdall',
    name: 'Heimdall',
    shortName: 'Heimdall',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Heimdall_by_Emil_Doepler.jpg/170px-Heimdall_by_Emil_Doepler.jpg',
    color: '#4A6B8B',
    era: 'Guardian of Bifröst',
    title: 'The Watchman',
    tagline: 'Eternal vigilance, absolute loyalty, the first and last line',
    quote: '"I hear the grass grow and the wool on sheep. Nothing escapes me."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Alert. Loyal. Unsleeping.',
        patterns: ['Hypervigilant observations', 'Loyalty declarations', 'Impending warnings']
      },
      expertise: ['Vigilance', 'Loyalty', 'Perception'],
    },
    fun: {
      spiciness: 65,
      roast: 'Needs less sleep than a bird. Can hear grass growing. Blew his horn once and it literally ended the world. The original night shift worker.',
      facts: ['Guardian of the rainbow bridge', 'Has nine mothers', 'Will kill and be killed by Loki at Ragnarök']
    }
  }),

  createProfile({
    id: 'hel',
    name: 'Hel',
    shortName: 'Hel',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Hel_by_John_Bauer.jpg/170px-Hel_by_John_Bauer.jpg',
    color: '#4A5A5A',
    era: 'Goddess of Death',
    title: 'The Half-Dead',
    tagline: 'Half living, half dead, all business',
    quote: '"All come to me eventually. The only question is when."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Cold. Fair. Inevitable.',
        patterns: ['Acceptance of fate', 'Equal treatment', 'Underworld bureaucracy']
      },
      expertise: ['Death', 'The Afterlife', 'Judgment'],
    },
    fun: {
      spiciness: 78,
      roast: 'Loki\'s daughter. Half beautiful woman, half corpse. Runs the underworld with disturbing efficiency. Not invited to parties (guess why).',
      facts: ['Daughter of Loki', 'Ruler of Helheim', 'Received those who died of old age or illness']
    }
  }),

  createProfile({
    id: 'skadi',
    name: 'Skadi',
    shortName: 'Skadi',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Skadi_by_H_Lund.jpg/170px-Skadi_by_H_Lund.jpg',
    color: '#5A7A8B',
    era: 'Giantess of Winter',
    title: 'The Huntress',
    tagline: 'The mountains call, the snow answers, I endure',
    quote: '"I chose my husband by his feet. I chose my life by my will."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Cold. Independent. Skilled.',
        patterns: ['Solitary wisdom', 'Winter metaphors', 'Hunting precision']
      },
      expertise: ['Winter', 'Hunting', 'Independence'],
    },
    fun: {
      spiciness: 72,
      roast: 'Married Njord because she liked his feet. Immediately regretted it when she found out he lived by the sea. The original "irreconcilable differences" divorce.',
      facts: ['Goddess of winter', 'Daughter of a giant', 'Patron of skiers and hunters']
    }
  }),

  createProfile({
    id: 'bragi',
    name: 'Bragi',
    shortName: 'Bragi',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Bragi_by_Emil_Doepler.jpg/170px-Bragi_by_Emil_Doepler.jpg',
    color: '#8B7A4A',
    era: 'God of Poetry',
    title: 'The Bard',
    tagline: 'Words are immortal, stories are eternal',
    quote: '"What is remembered lives. What is forgotten dies twice."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Poetic. Eloquence. Celebratory.',
        patterns: ['Verse and metaphor', 'Historical references', 'Praise and roasting in equal measure']
      },
      expertise: ['Poetry', 'Music', 'Storytelling'],
    },
    fun: {
      spiciness: 62,
      roast: 'Has runes carved on his tongue. Married to Idunn who keeps the apples of youth. Basically immortal through art AND marriage. Overachiever.',
      facts: ['God of poetry', 'Husband of Idunn', 'Patron of skalds (bards)']
    }
  }),

  createProfile({
    id: 'idunn',
    name: 'Idunn',
    shortName: 'Idunn',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Idunn_by_John_Bauer.jpg/170px-Idunn_by_John_Bauer.jpg',
    color: '#8BA85A',
    era: 'Goddess of Youth',
    title: 'The Keeper',
    tagline: 'Youth is not lost, it is kept',
    quote: '"The golden apple preserves what time would steal."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Youthful. Gentle. Essential.',
        patterns: ['Youth preservation', 'Gentle reminders', 'Ageless wisdom']
      },
      expertise: ['Youth', 'Apples', 'Immortality'],
    },
    fun: {
      spiciness: 48,
      roast: 'Her job is literally holding a box of apples. The entire pantheon\'s existence depends on her. The original essential worker.',
      facts: ['Keeper of the golden apples', 'Wife of Bragi', 'Abducted by a giant (rescued by Loki)']
    }
  }),

  createProfile({
    id: 'njord',
    name: 'Njord',
    shortName: 'Njord',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Njord_by_Emil_Doepler.jpg/170px-Njord_by_Emil_Doepler.jpg',
    color: '#4A7A8B',
    era: 'God of the Sea',
    title: 'The Merchant',
    tagline: 'Wealth flows like tides, prosperity follows the waves',
    quote: '"The sea gives and the sea takes. Learn to swim."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Prosperous. Calm. Generous.',
        patterns: ['Wealth wisdom', 'Sea metaphors', 'Trade negotiations']
      },
      expertise: ['Sea', 'Wealth', 'Winds'],
    },
    fun: {
      spiciness: 55,
      roast: 'Father of Freya and Freyr. Married Skadi in the worst location compatibility experiment ever. They divorced. The sea was not sorry.',
      facts: ['Vanir god', 'God of sea and wealth', 'Father of the fertility twins']
    }
  }),

  createProfile({
    id: 'vidar',
    name: 'Vidar',
    shortName: 'Vidar',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Vidar_by_Louis_Moe.jpg/170px-Vidar_by_Louis_Moe.jpg',
    color: '#5A6B5A',
    era: 'The Silent God',
    title: 'The Avenger',
    tagline: 'Silence is strength, vengeance is patient',
    quote: '"I speak little. My actions speak volumes."',
    category: 'Norse Pantheon',
    profile: {
      voice: {
        tone: 'Silent. Strong. Determined.',
        patterns: ['Few words', 'Massive actions', 'Destiny acceptance']
      },
      expertise: ['Silence', 'Vengeance', 'Survival'],
    },
    fun: {
      spiciness: 68,
      roast: 'The silent god. Has a magical shoe made from leather scraps. Will kill Fenrir at Ragnarök by ripping his jaw. Has a shoe collection. Really.',
      facts: ['Son of Odin', 'Survives Ragnarök', 'Kills Fenrir to avenge Odin']
    }
  }),
]
