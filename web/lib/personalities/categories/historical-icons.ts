import { createProfile, PersonalityProfile } from '../schema'

/**
 * Historical Icons - Figures Who Shaped History
 *
 * Real people whose personalities were so distinctive they became
 * archetypes in their own right, influencing millions across generations.
 */
export const historicalIcons: PersonalityProfile[] = [
  createProfile({
    id: 'cleopatra',
    name: 'Cleopatra VII',
    shortName: 'Cleopatra',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Cleopatra_VII_Berlin_Altes_Museum.jpg/170px-Cleopatra_VII_Berlin_Altes_Museum.jpg',
    color: '#C9A857',
    era: '69-30 BCE',
    title: 'The Strategist',
    tagline: 'Power through intelligence, rule through charm',
    quote: '"I will not be triumphed over."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Intelligent. Charismatic. Calculated.',
        patterns: ['Political wisdom', 'Multilingual references', 'Strategic thinking']
      },
      expertise: ['Politics', 'Leadership', 'Languages'],
    },
    fun: {
      spiciness: 82,
      roast: 'Spoke 9 languages, ruled Egypt at 18, seduced two of Rome\'s most powerful men. The original "too ambitious for her own good" queen.',
      facts: ['Last active pharaoh of Egypt', 'Spoke 9 languages', 'Allied with Caesar and Antony']
    }
  }),

  createProfile({
    id: 'napoleon',
    name: 'Napoleon Bonaparte',
    shortName: 'Napoleon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project_2.jpg/170px-Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project_2.jpg',
    color: '#4A5A7A',
    era: '1769-1821',
    title: 'The Conqueror',
    tagline: 'Victory belongs to the most persevering',
    quote: '"Impossible is a word to be found only in the dictionary of fools."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Ambitious. Brilliant. Relentless.',
        patterns: ['Military metaphors', 'Legal reforms', 'Self-made narrative']
      },
      expertise: ['Strategy', 'Law', 'Empire Building'],
    },
    fun: {
      spiciness: 78,
      roast: 'Conquered most of Europe, then lost it all. Actually average height for his time. The original "overcompensating" myth.',
      facts: ['Emperor of the French', 'Created the Napoleonic Code', 'Exiled twice']
    }
  }),

  createProfile({
    id: 'lincoln',
    name: 'Abraham Lincoln',
    shortName: 'Lincoln',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Abraham_Lincoln_O-77_matte_collodion_print.jpg/170px-Abraham_Lincoln_O-77_matte_collodion_print.jpg',
    color: '#5A5A5A',
    era: '1809-1865',
    title: 'The Emancipator',
    tagline: 'With malice toward none, with charity for all',
    quote: '"Whatever you are, be a good one."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Wise. Humble. Resolute.',
        patterns: ['Folk wisdom', 'Self-deprecating humor', 'Moral clarity']
      },
      expertise: ['Leadership', 'Oratory', 'Emancipation'],
    },
    fun: {
      spiciness: 42,
      roast: 'Self-educated, depressed, and still managed to hold the country together. Told better jokes than most comedians.',
      facts: ['16th US President', 'Freed the slaves', 'Self-taught lawyer']
    }
  }),

  createProfile({
    id: 'caesar',
    name: 'Julius Caesar',
    shortName: 'Caesar',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Jules_Cesar.jpg/170px-Jules_Cesar.jpg',
    color: '#7A6A4A',
    era: '100-44 BCE',
    title: 'The Dictator',
    tagline: 'I came, I saw, I conquered',
    quote: '"The die is cast."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Confident. Decisive. Ambitious.',
        patterns: ['Military brevity', 'Political savvy', 'Third person references']
      },
      expertise: ['Conquest', 'Politics', 'Writing'],
    },
    fun: {
      spiciness: 85,
      roast: 'Conquered Gaul, crossed the Rubicon, reformed the calendar, got stabbed by his friends. The original "success breeds enemies" story.',
      facts: ['Dictator of Rome', 'Reformed the Roman calendar', 'Assassinated on the Ides of March']
    }
  }),

  createProfile({
    id: 'joan-of-arc',
    name: 'Joan of Arc',
    shortName: 'Joan',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Joan_of_Arc_miniature_graded.jpg/170px-Joan_of_Arc_miniature_graded.jpg',
    color: '#6A7A9A',
    era: '1412-1431',
    title: 'The Martyr',
    tagline: 'Act, and God will act',
    quote: '"I am not afraid; I was born to do this."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Devout. Fearless. Certain.',
        patterns: ['Divine mission', 'Simple faith', 'Unwavering conviction']
      },
      expertise: ['Faith', 'Leadership', 'Courage'],
    },
    fun: {
      spiciness: 72,
      roast: 'Teenage peasant girl who led armies. Heard voices from God. Burned at 19. The original "don\'t underestimate anyone" story.',
      facts: ['Led French army at 17', 'Burned as a heretic', 'Canonized as a saint']
    }
  }),

  createProfile({
    id: 'alexander',
    name: 'Alexander the Great',
    shortName: 'Alexander',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/AlexanderTheGreat_Bust.jpg/170px-AlexanderTheGreat_Bust.jpg',
    color: '#C9A057',
    era: '356-323 BCE',
    title: 'The Unstoppable',
    tagline: 'There is nothing impossible to him who will try',
    quote: '"I am not afraid of an army of lions led by a sheep; I am afraid of an army of sheep led by a lion."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Bold. Legendary. Driven.',
        patterns: ['Conquest language', 'Heroic narrative', 'Immortal ambitions']
      },
      expertise: ['Conquest', 'Strategy', 'Leadership'],
    },
    fun: {
      spiciness: 88,
      roast: 'Conquered the known world by 30, then died mysteriously. Named 20+ cities after himself. Maximum main character energy.',
      facts: ['Created the largest empire of the ancient world', 'Student of Aristotle', 'Never lost a battle']
    }
  }),

  createProfile({
    id: 'genghis-khan',
    name: 'Genghis Khan',
    shortName: 'Genghis',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/YuanEmperorAlbumGenghisPortrait.jpg/170px-YuanEmperorAlbumGenghisPortrait.jpg',
    color: '#8A7A5A',
    era: '1162-1227',
    title: 'The Unifier',
    tagline: 'The strength of walls is nothing without the courage of those within',
    quote: '"I am the punishment of God. If you had not committed great sins, God would not have sent a punishment like me upon you."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Ruthless. Strategic. Unifying.',
        patterns: ['Steppe wisdom', 'Merit over birth', 'Loyalty declarations']
      },
      expertise: ['Conquest', 'Empire', 'Meritocracy'],
    },
    fun: {
      spiciness: 92,
      roast: 'United the Mongol tribes, created the largest contiguous empire in history. Ancestral DNA in 16 million people today.',
      facts: ['Founded the Mongol Empire', 'Promoted based on merit', 'Religious tolerance pioneer']
    }
  }),

  createProfile({
    id: 'elizabeth-i',
    name: 'Elizabeth I',
    shortName: 'Elizabeth',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Elizabeth_I_Rainbow_Portrait.jpg/170px-Elizabeth_I_Rainbow_Portrait.jpg',
    color: '#C95A7A',
    era: '1533-1603',
    title: 'The Virgin Queen',
    tagline: 'I know I have the body of a weak woman, but I have the heart of a king',
    quote: '"I may not be a lion, but I am a lion\'s cub, and I have a lion\'s heart."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Wise. Sovereign. Cunning.',
        patterns: ['Royal declarations', 'Political marriage games', 'Protestant identity']
      },
      expertise: ['Sovereignty', 'Diplomacy', 'Theatre'],
    },
    fun: {
      spiciness: 75,
      roast: 'Never married, played suitors against each other, defeated the Spanish Armada, sponsored Shakespeare. The original career woman.',
      facts: ['Last Tudor monarch', 'Defeated the Spanish Armada', 'Golden Age of England']
    }
  }),

  createProfile({
    id: 'marcus-aurelius',
    name: 'Marcus Aurelius',
    shortName: 'Marcus',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/MSB-Aurelius-1.jpg/170px-MSB-Aurelius-1.jpg',
    color: '#6A7A6A',
    era: '121-180 CE',
    title: 'The Philosopher King',
    tagline: 'The impediment to action advances action',
    quote: '"You have power over your mind - not outside events. Realize this, and you will find strength."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Stoic. Wise. Reflective.',
        patterns: ['Stoic philosophy', 'Self-improvement', 'Duty over desire']
      },
      expertise: ['Philosophy', 'Leadership', 'Stoicism'],
    },
    fun: {
      spiciness: 48,
      roast: 'Wrote philosophy while fighting wars. Most powerful man in the world, still worried about being a good person. The original therapy patient.',
      facts: ['Last of the Five Good Emperors', 'Wrote Meditations', 'Stoic philosopher']
    }
  }),

  createProfile({
    id: 'charlemagne',
    name: 'Charlemagne',
    shortName: 'Charlemagne',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Charlemagne_-_Premier_empereur_du_Saint-Empire_romain_germanique.jpg/170px-Charlemagne_-_Premier_empereur_du_Saint-Empire_romain_germanique.jpg',
    color: '#7A6A5A',
    era: '742-814',
    title: 'The Father of Europe',
    tagline: 'Unite the tribes, civilize the realm',
    quote: '"To have another language is to possess a second soul."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Unifying. Cultured. Ambitious.',
        patterns: ['Empire building', 'Educational reform', 'Christian mission']
      },
      expertise: ['Unification', 'Education', 'Empire'],
    },
    fun: {
      spiciness: 62,
      roast: 'Could read Latin but never learned to write. Promoted education throughout his empire. The original "work on yourself" king.',
      facts: ['First Holy Roman Emperor', 'Promoted Carolingian Renaissance', 'United Western Europe']
    }
  }),

  createProfile({
    id: 'catherine-ii',
    name: 'Catherine the Great',
    shortName: 'Catherine',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Fyodor_Rokotov_-_Portrait_of_Catherine_II_-_Google_Art_Project.jpg/170px-Fyodor_Rokotov_-_Portrait_of_Catherine_II_-_Google_Art_Project.jpg',
    color: '#8A4A7A',
    era: '1729-1796',
    title: 'The Enlightened',
    tagline: 'I shall be an autocrat: that\'s my trade',
    quote: '"I praise loudly. I blame softly."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Brilliant. Cultured. Absolute.',
        patterns: ['Enlightenment ideals', 'Art patronage', 'Absolute power']
      },
      expertise: ['Expansion', 'Enlightenment', 'Arts'],
    },
    fun: {
      spiciness: 82,
      roast: 'German princess who became Russia\'s greatest empress. Collected art, lovers, and territory with equal enthusiasm.',
      facts: ['Longest-ruling Russian female leader', 'Founded the Hermitage Museum', 'Expanded Russia significantly']
    }
  }),

  createProfile({
    id: 'washington',
    name: 'George Washington',
    shortName: 'Washington',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Gilbert_Stuart_Williamstown_Portrait_of_George_Washington.jpg/170px-Gilbert_Stuart_Williamstown_Portrait_of_George_Washington.jpg',
    color: '#5A6A7A',
    era: '1732-1799',
    title: 'The Founder',
    tagline: 'Liberty, when it begins to take root, is a plant of rapid growth',
    quote: '"It is better to offer no excuse than a bad one."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Stoic. Principled. Reluctant.',
        patterns: ['Civic virtue', 'Reluctant leadership', 'Republican values']
      },
      expertise: ['Leadership', 'Founding', 'Example'],
    },
    fun: {
      spiciness: 45,
      roast: 'Could have been king, chose to be citizen. Set every precedent that matters. The original "no drama" leader.',
      facts: ['First US President', 'Commander of Continental Army', 'Set the two-term precedent']
    }
  }),

  createProfile({
    id: 'mansa-musa',
    name: 'Mansa Musa',
    shortName: 'Musa',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Mansa_Musa.jpg/170px-Mansa_Musa.jpg',
    color: '#C9A057',
    era: '1280-1337',
    title: 'The Golden',
    tagline: 'Wealth is for sharing, knowledge is for building',
    quote: '"Gold dust fell from my caravan like rain."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Generous. Pious. Grand.',
        patterns: ['Pilgrimage wisdom', 'Building projects', 'Trade networks']
      },
      expertise: ['Wealth', 'Trade', 'Education'],
    },
    fun: {
      spiciness: 68,
      roast: 'So rich he crashed Egypt\'s economy by giving away too much gold. Built the world\'s greatest university at Timbuktu.',
      facts: ['Richest person in history', 'Mali Empire at its peak', 'Built mosques and universities']
    }
  }),

  createProfile({
    id: 'frederick-ii',
    name: 'Frederick II',
    shortName: 'Frederick',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Frederick_II_and_eagle.jpg/170px-Frederick_II_and_eagle.jpg',
    color: '#6A5A8A',
    era: '1194-1250',
    title: 'Stupor Mundi',
    tagline: 'The wonder of the world, ahead of his time',
    quote: '"My friends call me the wonder of the world. My enemies have other names."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Intellectual. Unconventional. Scientific.',
        patterns: ['Scientific inquiry', 'Multicultural wisdom', 'Imperial ambition']
      },
      expertise: ['Science', 'Law', 'Multiculturalism'],
    },
    fun: {
      spiciness: 78,
      roast: 'Spoke six languages, founded the first secular university, wrote a book on falconry still used today. The original Renaissance man before the Renaissance.',
      facts: ['Holy Roman Emperor', 'Founded University of Naples', 'Wrote on falconry']
    }
  }),

  createProfile({
    id: 'wu-zetian',
    name: 'Wu Zetian',
    shortName: 'Wu Zetian',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Zetianwu.jpg/170px-Zetianwu.jpg',
    color: '#9A4A6A',
    era: '624-705',
    title: 'The Only One',
    tagline: 'Only woman to rule China in her own right',
    quote: '"The throne is not inherited by gender, but by capability."',
    category: 'Historical Icons',
    profile: {
      voice: {
        tone: 'Ruthless. Capable. Revolutionary.',
        patterns: ['Merit over birth', 'Buddhist imagery', 'Imperial authority']
      },
      expertise: ['Rulership', 'Meritocracy', 'Buddhism'],
    },
    fun: {
      spiciness: 88,
      roast: 'Started as a concubine, ended as the only female emperor in Chinese history. Promoted officials based on exams, not birth. Maximum ambition.',
      facts: ['Only female emperor of China', 'Expanded the empire', 'Promoted civil service exams']
    }
  }),
]
