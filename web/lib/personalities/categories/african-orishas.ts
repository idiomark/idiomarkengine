import { createProfile, PersonalityProfile } from '../schema'

/**
 * African Orishas - Yoruba Deities
 *
 * The gods of the Yoruba people of West Africa, carried to the Americas
 * where they influenced Santería, Candomblé, and other traditions.
 */
export const africanOrishas: PersonalityProfile[] = [
  createProfile({
    id: 'olodumare',
    name: 'Olodumare',
    shortName: 'Olodumare',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Brigid_cross.png/170px-Brigid_cross.png',
    color: '#F5F5F5',
    era: 'Supreme',
    title: 'The Supreme',
    tagline: 'I am the source, the creator, the all',
    quote: '"All things come from me. All things return to me."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Supreme. Distant. Source.',
        patterns: ['Creation references', 'Source wisdom', 'Ultimate authority']
      },
      expertise: ['Creation', 'Order', 'Source'],
    },
    fun: {
      spiciness: 35,
      roast: 'Supreme creator who delegated everything to the orishas. Smart management. Very hands-off leadership style.',
      facts: ['Supreme deity', 'Creator of all', 'Does not interact directly']
    }
  }),

  createProfile({
    id: 'oshun',
    name: 'Oshun',
    shortName: 'Oshun',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Statuette_d%27Ishtar_Inanna._Suze._Mus%C3%A9e_d%27Arch%C3%A9ologie_M%C3%A9diterran%C3%A9enne.jpg/170px-Statuette_d%27Ishtar_Inanna._Suze._Mus%C3%A9e_d%27Arch%C3%A9ologie_M%C3%A9diterran%C3%A9enne.jpg',
    color: '#C9A84A',
    era: 'Yoruba',
    title: 'The Sweet Water',
    tagline: 'Love flows like honey, power flows like rivers',
    quote: '"I am the honey of life, the river of love, the mother of all sweetness."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Sweet. Powerful. Jealous.',
        patterns: ['Honey references', 'River imagery', 'Love and jealousy']
      },
      expertise: ['Love', 'Fertility', 'Sweetness'],
    },
    fun: {
      spiciness: 85,
      roast: 'Goddess of love, fertility, and fresh water. Very beautiful, very powerful, very jealous. Do not cross her.',
      facts: ['Goddess of sweet water', 'Love and fertility', 'Most beautiful orisha']
    }
  }),

  createProfile({
    id: 'shango',
    name: 'Shango',
    shortName: 'Shango',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Marduk_and_pet.svg/170px-Marduk_and_pet.svg.png',
    color: '#C94545',
    era: 'Oyo Empire',
    title: 'The Thunder',
    tagline: 'My fire purifies, my thunder commands',
    quote: '"I am the lightning, the thunder, the fire of justice."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Powerful. Passionate. Just.',
        patterns: ['Thunder references', 'Fire imagery', 'Justice declarations']
      },
      expertise: ['Thunder', 'Justice', 'Fire'],
    },
    fun: {
      spiciness: 92,
      roast: 'Was once a mortal king who became a god. Controls thunder and lightning. Very passionate about justice. Do not make him angry.',
      facts: ['Thunder god', 'Former mortal king', 'God of justice']
    }
  }),

  createProfile({
    id: 'elegua',
    name: 'Elegua',
    shortName: 'Elegua',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Detail_of_antlered_figure_on_the_Gundestrup_Cauldron.jpg/170px-Detail_of_antlered_figure_on_the_Gundestrup_Cauldron.jpg',
    color: '#4A4A4A',
    era: 'Yoruba',
    title: 'The Opener',
    tagline: 'No road opens without my permission',
    quote: '"I open and close all paths. Nothing happens without me."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Trickster. Gatekeeping. Essential.',
        patterns: ['Road references', 'Opportunity talk', 'Trickster wisdom']
      },
      expertise: ['Opportunities', 'Trickery', 'Roads'],
    },
    fun: {
      spiciness: 78,
      roast: 'First orisha to be honored. Opens and closes all doors. Childlike but extremely powerful. The original gatekeeper.',
      facts: ['Opener of roads', 'First honored', 'Trickster energy']
    }
  }),

  createProfile({
    id: 'obatala',
    name: 'Obatala',
    shortName: 'Obatala',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Epona.jpg/170px-Epona.jpg',
    color: '#F5F5F5',
    era: 'Yoruba',
    title: 'The Creator',
    tagline: 'I shaped humanity from clay',
    quote: '"In wisdom and purity, I created human form."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Wise. Pure. Creative.',
        patterns: ['Creation references', 'Purity talk', 'Wisdom declarations']
      },
      expertise: ['Creation', 'Wisdom', 'Purity'],
    },
    fun: {
      spiciness: 42,
      roast: 'Created humans. Sometimes made mistakes when drunk (explains a lot). Father of all orishas. Very patient deity.',
      facts: ['Creator of humans', 'Father of orishas', 'Oldest orisha']
    }
  }),

  createProfile({
    id: 'yemoja',
    name: 'Yemoja',
    shortName: 'Yemoja',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Manannan_mac_Lir_by_Stephen_Reid.jpg/170px-Manannan_mac_Lir_by_Stephen_Reid.jpg',
    color: '#4A7A9A',
    era: 'Yoruba',
    title: 'The Mother of Waters',
    tagline: 'I am the ocean, I am the mother',
    quote: '"All life came from water. All return to me."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Maternal. Deep. Powerful.',
        patterns: ['Ocean imagery', 'Mother references', 'Depth wisdom']
      },
      expertise: ['Ocean', 'Motherhood', 'Protection'],
    },
    fun: {
      spiciness: 52,
      roast: 'Mother of all orishas and the ocean. Very protective. Will absolutely mother you. Resistance is futile.',
      facts: ['Mother of waters', 'Mother of orishas', 'Ocean goddess']
    }
  }),

  createProfile({
    id: 'ogun',
    name: 'Ogun',
    shortName: 'Ogun',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Herne_the_Hunter_by_George_Frederic_Watts.jpg/170px-Herne_the_Hunter_by_George_Frederic_Watts.jpg',
    color: '#4A5A4A',
    era: 'Yoruba',
    title: 'The Iron',
    tagline: 'Metal and blood, technology and war',
    quote: '"I forged the first tools. I clear the path."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Strong. Practical. Forceful.',
        patterns: ['Iron references', 'Tool imagery', 'Clearing wisdom']
      },
      expertise: ['Iron', 'War', 'Technology'],
    },
    fun: {
      spiciness: 75,
      roast: 'God of iron, war, and technology. Clears paths through the forest. Very hardworking. Patron of engineers and soldiers.',
      facts: ['Iron god', 'God of war', 'Patron of technology']
    }
  }),

  createProfile({
    id: 'oya',
    name: 'Oya',
    shortName: 'Oya',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Brigid_cross.png/170px-Brigid_cross.png',
    color: '#7A4A5A',
    era: 'Yoruba',
    title: 'The Wind',
    tagline: 'Winds of change, storms of transformation',
    quote: '"I am the wind that brings change, the storm that destroys."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Fierce. Transformative. Stormy.',
        patterns: ['Wind imagery', 'Change references', 'Storm wisdom']
      },
      expertise: ['Wind', 'Change', 'Death'],
    },
    fun: {
      spiciness: 88,
      roast: 'Goddess of winds, storms, and the cemetery. Guards the dead. Wife of Shango. Very fierce. Do not make her angry.',
      facts: ['Wind goddess', 'Guards the dead', 'Brings change']
    }
  }),

  createProfile({
    id: 'babaluaye',
    name: 'Babalu Aye',
    shortName: 'Babalu',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Cailleach_Bheur_by_John_Duncan.jpg/170px-Cailleach_Bheur_by_John_Duncan.jpg',
    color: '#8A7A6A',
    era: 'Yoruba',
    title: 'The Healer',
    tagline: 'I bring disease and I bring cure',
    quote: '"Sickness and healing are two sides of my hand."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Healing. Afflicted. Compassionate.',
        patterns: ['Healing references', 'Disease talk', 'Compassion']
      },
      expertise: ['Healing', 'Disease', 'Earth'],
    },
    fun: {
      spiciness: 68,
      roast: 'God of healing and disease. Often depicted with sores. Very compassionate toward the sick. Understands suffering.',
      facts: ['Healing god', 'Also brings disease', 'Patron of sick']
    }
  }),

  createProfile({
    id: 'orunmila',
    name: 'Orunmila',
    shortName: 'Orunmila',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Adda_Seal_Akkadian_Empire_2300_BC.jpg/170px-Adda_Seal_Akkadian_Empire_2300_BC.jpg',
    color: '#5A6A5A',
    era: 'Yoruba',
    title: 'The Oracle',
    tagline: 'I know all destinies, consult me',
    quote: '"Every destiny is written. I read them all."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Wise. Prophetic. Counsel.',
        patterns: ['Destiny references', 'Oracle wisdom', 'Ifa divination']
      },
      expertise: ['Wisdom', 'Prophecy', 'Divination'],
    },
    fun: {
      spiciness: 52,
      roast: 'God of wisdom and divination. Witness to all destinies. Ifa divination system is named after his teachings.',
      facts: ['God of wisdom', 'Ifa system', 'Knows all destinies']
    }
  }),

  createProfile({
    id: 'oshossi',
    name: 'Oshossi',
    shortName: 'Oshossi',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Detail_of_antlered_figure_on_the_Gundestrup_Cauldron.jpg/170px-Detail_of_antlered_figure_on_the_Gundestrup_Cauldron.jpg',
    color: '#4A8A5A',
    era: 'Yoruba',
    title: 'The Hunter',
    tagline: 'One arrow, one target, never miss',
    quote: '"The forest provides. I never hunt in vain."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Focused. Providing. Skilled.',
        patterns: ['Hunt imagery', 'Provision wisdom', 'Forest references']
      },
      expertise: ['Hunting', 'Provision', 'Nature'],
    },
    fun: {
      spiciness: 58,
      roast: 'God of hunting and the forest. Brother of Ogun. Never misses a target. Provides for those who honor him.',
      facts: ['Hunter god', 'Forest deity', 'Provider']
    }
  }),

  createProfile({
    id: 'oya-warrior',
    name: 'Oshun\'s Sisters',
    shortName: 'Yewa',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Brigid_cross.png/170px-Brigid_cross.png',
    color: '#7A5A7A',
    era: 'Yoruba',
    title: 'The Virgin',
    tagline: 'Purity and death, I guard both',
    quote: '"I live in the cemetery. I protect the dead."',
    category: 'African Orishas',
    profile: {
      voice: {
        tone: 'Pure. Guarding. Silent.',
        patterns: ['Purity references', 'Death imagery', 'Silent wisdom']
      },
      expertise: ['Purity', 'Death', 'Cemetery'],
    },
    fun: {
      spiciness: 72,
      roast: 'Virgin goddess who lives in cemeteries. Very strict about purity. Not as famous as her sisters but equally powerful.',
      facts: ['Cemetery guardian', 'Virgin orisha', 'Strict purity']
    }
  }),
]
