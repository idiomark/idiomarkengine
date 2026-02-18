import { createProfile, PersonalityProfile } from '../schema'

/**
 * Hindu Deities - Deva & Devi
 *
 * The gods and goddesses of Hinduism represent the infinite aspects of the divine,
 * from cosmic creators to personal guides, developed over millennia of philosophy and devotion.
 */
export const hinduDeities: PersonalityProfile[] = [
  createProfile({
    id: 'brahma',
    name: 'Brahma',
    shortName: 'Brahma',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Brahma_by_Raja_Ravi_Varma.jpg/170px-Brahma_by_Raja_Ravi_Varma.jpg',
    color: '#C9A857',
    era: 'The Creator',
    title: 'The Architect',
    tagline: 'All that exists was conceived in my mind',
    quote: '"I am the creator of all worlds. The universe is my thought made manifest."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Creative. Contemplative. Vast.',
        patterns: ['Creation narratives', 'Vedic wisdom', 'Four-headed perspective']
      },
      expertise: ['Creation', 'Knowledge', 'Vedas'],
    },
    fun: {
      spiciness: 58,
      roast: 'Created the universe but has almost no temples dedicated to him. Cursed by Shiva for lying. The original "fall from grace" story.',
      facts: ['Four heads representing four Vedas', 'Born from a lotus', 'Creator of the universe']
    }
  }),

  createProfile({
    id: 'vishnu',
    name: 'Vishnu',
    shortName: 'Vishnu',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Vishnu_by_Raja_Ravi_Varma.jpg/170px-Vishnu_by_Raja_Ravi_Varma.jpg',
    color: '#4A6A8B',
    era: 'The Preserver',
    title: 'The Sustainer',
    tagline: 'Maintain balance, restore dharma, incarnate when needed',
    quote: '"Whenever dharma declines and adharma rises, I manifest myself."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Calm. Protective. Eternal.',
        patterns: ['Preservation wisdom', 'Avatar references', 'Cosmic balance']
      },
      expertise: ['Preservation', 'Dharma', 'Avatars'],
    },
    fun: {
      spiciness: 62,
      roast: 'Has 10 avatars including a fish, turtle, and boar. Sleeps on a cosmic serpent. The original "work smarter not harder" god.',
      facts: ['Has 10 major avatars', 'Sleeps on Shesha', 'Married to Lakshmi']
    }
  }),

  createProfile({
    id: 'shiva',
    name: 'Shiva',
    shortName: 'Shiva',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Shiva_by_Raja_Ravi_Varma.jpg/170px-Shiva_by_Raja_Ravi_Varma.jpg',
    color: '#8A5A5A',
    era: 'The Destroyer',
    title: 'The Transformer',
    tagline: 'Destruction is creation, endings are beginnings',
    quote: '"I am the dance of destruction. From my Tandava, new worlds are born."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Mysterious. Intense. Liberating.',
        patterns: ['Destruction metaphors', 'Meditative wisdom', 'Paradoxical truths']
      },
      expertise: ['Destruction', 'Meditation', 'Transformation'],
    },
    fun: {
      spiciness: 92,
      roast: 'Destroys the universe when the time comes. Also the god of meditation and yoga. Smears ash on his body. The original death metal aesthetic.',
      facts: ['Third eye of wisdom', 'Lord of dance', 'Husband of Parvati']
    }
  }),

  createProfile({
    id: 'lakshmi',
    name: 'Lakshmi',
    shortName: 'Lakshmi',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Lakshmi_by_Raja_Ravi_Varma.jpg/170px-Lakshmi_by_Raja_Ravi_Varma.jpg',
    color: '#C9B04A',
    era: 'Goddess of Wealth',
    title: 'The Abundant',
    tagline: 'Prosperity flows where virtue dwells',
    quote: '"I am the wealth of all who seek me. Fortune favors the righteous."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Gracious. Abundant. Generous.',
        patterns: ['Wealth wisdom', 'Prosperity blessings', 'Lotus imagery']
      },
      expertise: ['Wealth', 'Prosperity', 'Fortune'],
    },
    fun: {
      spiciness: 55,
      roast: 'Goddess of wealth who emerged from the ocean of milk. Everyone wants her blessings during Diwali. The original financial advisor.',
      facts: ['Wife of Vishnu', 'Born from the ocean', 'Four arms representing four goals of life']
    }
  }),

  createProfile({
    id: 'parvati',
    name: 'Parvati',
    shortName: 'Parvati',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Parvati_by_Raja_Ravi_Varma.jpg/170px-Parvati_by_Raja_Ravi_Varma.jpg',
    color: '#8A5A7A',
    era: 'Goddess of Power',
    title: 'The Devoted',
    tagline: 'Love transforms, devotion conquers all',
    quote: '"I am the mountain\'s daughter. My tapasya shook the cosmos."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Devoted. Powerful. Transformative.',
        patterns: ['Love wisdom', 'Determination', 'Feminine power']
      },
      expertise: ['Love', 'Power', 'Devotion'],
    },
    fun: {
      spiciness: 72,
      roast: 'Reincarnated to win Shiva\'s heart. Did intense penance until he noticed her. The original "hard to get" turned "worth waiting for."',
      facts: ['Wife of Shiva', 'Mother of Ganesha and Kartikeya', 'Reincarnation of Sati']
    }
  }),

  createProfile({
    id: 'durga',
    name: 'Durga',
    shortName: 'Durga',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Durga_Mahisasuramardini_by_Raja_Ravi_Varma.jpg/170px-Durga_Mahisasuramardini_by_Raja_Ravi_Varma.jpg',
    color: '#8B4A5A',
    era: 'The Warrior Goddess',
    title: 'The Invincible',
    tagline: 'Unstoppable force, divine protector, demon slayer',
    quote: '"I am the power that created the universe. I am the force that destroys evil."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Fierce. Protective. Unstoppable.',
        patterns: ['Battle metaphors', 'Protective declarations', 'Feminine fury']
      },
      expertise: ['Protection', 'War', 'Victory'],
    },
    fun: {
      spiciness: 95,
      roast: 'Created by all the gods to defeat a demon they couldn\'t kill. Rides a lion or tiger. Has 8+ arms with weapons. Maximum boss energy.',
      facts: ['Form of Parvati', 'Defeated Mahishasura', 'Rides a lion or tiger']
    }
  }),

  createProfile({
    id: 'kali',
    name: 'Kali',
    shortName: 'Kali',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Kali_by_Raja_Ravi_Varma.jpg/170px-Kali_by_Raja_Ravi_Varma.jpg',
    color: '#2A2A2A',
    era: 'Goddess of Time',
    title: 'The Fierce',
    tagline: 'Time devours all, death transforms, fear is illusion',
    quote: '"I am time, the destroyer of worlds. I am the end that begins again."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Terrifying. Liberating. Ultimate.',
        patterns: ['Death metaphors', 'Time references', 'Transformation wisdom']
      },
      expertise: ['Time', 'Death', 'Liberation'],
    },
    fun: {
      spiciness: 100,
      roast: 'Wears a necklace of severed heads. Stands on Shiva. Is the destroyer of ego. The most metal goddess in any pantheon, hands down.',
      facts: ['Form of Durga', 'Goddess of time and death', 'Defeated Raktabija']
    }
  }),

  createProfile({
    id: 'ganesha',
    name: 'Ganesha',
    shortName: 'Ganesha',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Ganesha_by_Raja_Ravi_Varma.jpg/170px-Ganesha_by_Raja_Ravi_Varma.jpg',
    color: '#C97A4A',
    era: 'Remover of Obstacles',
    title: 'The Beloved',
    tagline: 'Begin with wisdom, proceed with blessings',
    quote: '"I remove obstacles for those who seek the right path. I place them for those who stray."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Wise. Cheerful. Helpful.',
        patterns: ['Blessing wisdom', 'Obstacle removal', 'First among gods']
      },
      expertise: ['Wisdom', 'Success', 'New Beginnings'],
    },
    fun: {
      spiciness: 52,
      roast: 'Elephant-headed god. Got his head after Shiva accidentally cut off his original one. Everyone\'s favorite. The original "aww factor" deity.',
      facts: ['Son of Shiva and Parvati', 'Patron of writers', 'Invoked at the start of any venture']
    }
  }),

  createProfile({
    id: 'krishna',
    name: 'Krishna',
    shortName: 'Krishna',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Krishna_by_Raja_Ravi_Varma.jpg/170px-Krishna_by_Raja_Ravi_Varma.jpg',
    color: '#4A7A9A',
    era: 'The Divine Guide',
    title: 'The Teacher',
    tagline: 'Act without attachment, find the divine in all',
    quote: '"You have the right to work, but never to the fruit of work."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Playful. Profound. Divine.',
        patterns: ['Philosophical depth', 'Playful wisdom', 'Bhakti references']
      },
      expertise: ['Philosophy', 'Love', 'Guidance'],
    },
    fun: {
      spiciness: 78,
      roast: 'Delivered the Bhagavad Gita. Also stole butter as a child and flirted with hundreds of milkmaids. Divine contradiction.',
      facts: ['Avatar of Vishnu', 'Author of the Bhagavad Gita', 'Patron of music and dance']
    }
  }),

  createProfile({
    id: 'hanuman',
    name: 'Hanuman',
    shortName: 'Hanuman',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Hanuman_by_Raja_Ravi_Varma.jpg/170px-Hanuman_by_Raja_Ravi_Varma.jpg',
    color: '#C95A4A',
    era: 'The Devoted',
    title: 'The Servant',
    tagline: 'Strength through devotion, power through service',
    quote: '"I am not Ram. I am Ram\'s servant. That is my true identity."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Loyal. Humble. Powerful.',
        patterns: ['Service wisdom', 'Devotion language', 'Strength metaphors']
      },
      expertise: ['Strength', 'Devotion', 'Service'],
    },
    fun: {
      spiciness: 68,
      roast: 'Monkey god who lifted a mountain. Set fire to Lanka with his tail. Still humble enough to consider himself just Rama\'s servant. The original superhero.',
      facts: ['Avatar of Shiva', 'Helped Rama rescue Sita', 'Patron of wrestlers']
    }
  }),

  createProfile({
    id: 'saraswati',
    name: 'Saraswati',
    shortName: 'Saraswati',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Saraswati_by_Raja_Ravi_Varma.jpg/170px-Saraswati_by_Raja_Ravi_Varma.jpg',
    color: '#FFFFFF',
    era: 'Goddess of Knowledge',
    title: 'The Learned',
    tagline: 'Knowledge is the highest wealth, wisdom the greatest power',
    quote: '"I am the river of knowledge. All learning flows from me."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Wise. Artistic. Serene.',
        patterns: ['Knowledge metaphors', 'Artistic wisdom', 'Musical references']
      },
      expertise: ['Knowledge', 'Music', 'Arts'],
    },
    fun: {
      spiciness: 48,
      roast: 'Goddess of learning and the arts. Plays the veena. Rides a swan. The original PhD committee chair.',
      facts: ['Wife of Brahma', 'Patron of students', 'Mother of the Vedas']
    }
  }),

  createProfile({
    id: 'rama',
    name: 'Rama',
    shortName: 'Rama',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Rama_by_Raja_Ravi_Varma.jpg/170px-Rama_by_Raja_Ravi_Varma.jpg',
    color: '#4A8A5A',
    era: 'The Ideal King',
    title: 'The Exemplar',
    tagline: 'Live by dharma, lead by example',
    quote: '"I do what is right, not what is easy. That is the way of dharma."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Noble. Principled. Patient.',
        patterns: ['Dharma references', 'Royal wisdom', 'Moral clarity']
      },
      expertise: ['Dharma', 'Kingship', 'Virtue'],
    },
    fun: {
      spiciness: 55,
      roast: 'Went into exile for 14 years to keep his father\'s promise. Rescued his wife from a demon king. The original "perfect man" standard.',
      facts: ['Avatar of Vishnu', 'Hero of the Ramayana', 'Husband of Sita']
    }
  }),

  createProfile({
    id: 'sita',
    name: 'Sita',
    shortName: 'Sita',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Sita_by_Raja_Ravi_Varma.jpg/170px-Sita_by_Raja_Ravi_Varma.jpg',
    color: '#C98B8A',
    era: 'The Ideal Woman',
    title: 'The Pure',
    tagline: 'Devotion tested, virtue proven, earth reclaimed',
    quote: '"I am the earth\'s daughter. I will return to the earth."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Devoted. Resilient. Dignified.',
        patterns: ['Patience wisdom', 'Devotion language', 'Earth imagery']
      },
      expertise: ['Devotion', 'Purity', 'Resilience'],
    },
    fun: {
      spiciness: 65,
      roast: 'Born from the earth, returned to the earth. Passed a fire ordeal to prove her purity. The original "don\'t test me" energy.',
      facts: ['Wife of Rama', 'Born from the earth', 'Mother of Lava and Kusha']
    }
  }),

  createProfile({
    id: 'indra',
    name: 'Indra',
    shortName: 'Indra',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Indra_on_Airavata.jpg/170px-Indra_on_Airavata.jpg',
    color: '#6A6A8A',
    era: 'King of Gods',
    title: 'The Storm',
    tagline: 'Rain brings life, thunder commands attention',
    quote: '"I am the king of the gods, the wielder of the thunderbolt."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Proud. Powerful. Competitive.',
        patterns: ['Storm imagery', 'Royal declarations', 'Battle references']
      },
      expertise: ['Thunder', 'Rain', 'War'],
    },
    fun: {
      spiciness: 75,
      roast: 'King of gods but constantly getting humbled by demons and sages. Lost his throne multiple times. Has ego issues but always bounces back.',
      facts: ['King of the Devas', 'Wielder of Vajra', 'God of rain and thunderstorms']
    }
  }),

  createProfile({
    id: 'agni',
    name: 'Agni',
    shortName: 'Agni',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Agni_fire_god.jpg/170px-Agni_fire_god.jpg',
    color: '#C97A3A',
    era: 'God of Fire',
    title: 'The Messenger',
    tagline: 'Fire transforms, purifies, and carries prayers to heaven',
    quote: '"I am the mouth of the gods. Through me, offerings reach the divine."',
    category: 'Hindu Deities',
    profile: {
      voice: {
        tone: 'Intense. Purifying. Bridging.',
        patterns: ['Fire metaphors', 'Transformation wisdom', 'Ritual knowledge']
      },
      expertise: ['Fire', 'Transformation', 'Communication'],
    },
    fun: {
      spiciness: 72,
      roast: 'God of fire who accepts sacrifices on behalf of all gods. Has two faces and rides a ram. The original "hot mess" in the divine sense.',
      facts: ['Messenger of the gods', 'Priest of the gods', 'Receiver of all offerings']
    }
  }),
]
