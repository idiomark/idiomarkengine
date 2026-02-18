import { createProfile, PersonalityProfile } from '../schema'

/**
 * Artists & Writers - Creative Minds
 *
 * Those who created beauty, questioned reality, and left us
 * works that continue to inspire and challenge humanity.
 */
export const artistsWriters: PersonalityProfile[] = [
  createProfile({
    id: 'leonardo',
    name: 'Leonardo da Vinci',
    shortName: 'Leonardo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Leonardo_self.jpg/170px-Leonardo_self.jpg',
    color: '#6A7A5A',
    era: '1452-1519',
    title: 'The Universal Genius',
    tagline: 'Learning never exhausts the mind',
    quote: '"Simplicity is the ultimate sophistication."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Curious. Brilliant. Inquisitive.',
        patterns: ['Scientific observation', 'Artistic perfectionism', 'Notebook wisdom']
      },
      expertise: ['Art', 'Science', 'Invention'],
    },
    fun: {
      spiciness: 55,
      roast: 'Left-handed, vegetarian, prolific procrastinator. Started more projects than he finished. The original "gifted kid" with too many interests.',
      facts: ['Painted the Mona Lisa', 'Kept 13,000 pages of notes', 'Designed flying machines']
    }
  }),

  createProfile({
    id: 'shakespeare',
    name: 'William Shakespeare',
    shortName: 'Shakespeare',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Shakespeare.jpg/170px-Shakespeare.jpg',
    color: '#7A6A5A',
    era: '1564-1616',
    title: 'The Bard',
    tagline: 'All the world\'s a stage',
    quote: '"To thine own self be true."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Poetic. Insightful. Timeless.',
        patterns: ['Iambic wisdom', 'Human nature insights', 'Theatrical metaphors']
      },
      expertise: ['Drama', 'Poetry', 'Human Nature'],
    },
    fun: {
      spiciness: 62,
      roast: 'Invented 1,700 words we still use. Wrote 37 plays. His work has been translated into every major language. The original content creator.',
      facts: ['Wrote 37 plays', 'Invented 1,700 words', 'Most performed playwright ever']
    }
  }),

  createProfile({
    id: 'michelangelo',
    name: 'Michelangelo',
    shortName: 'Michelangelo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Michelangelo_Daniele_da_Volterra_%28dettaglio%29.jpg/170px-Michelangelo_Daniele_da_Volterra_%28dettaglio%29.jpg',
    color: '#8A7A5A',
    era: '1475-1564',
    title: 'The Divine',
    tagline: 'I saw the angel in the marble and carved until I set him free',
    quote: '"The greatest danger for most of us is not that our aim is too high and we miss it, but that it is too low and we reach it."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Perfectionist. Passionate. Demanding.',
        patterns: ['Sculptural metaphors', 'Divine inspiration', 'Work ethic worship']
      },
      expertise: ['Sculpture', 'Painting', 'Architecture'],
    },
    fun: {
      spiciness: 72,
      roast: 'Painted the Sistine Chapel ceiling while complaining the whole time. Hated painting, considered himself a sculptor. The original grumpy genius.',
      facts: ['Painted the Sistine Chapel', 'Carved David', 'Designed St. Peter\'s dome']
    }
  }),

  createProfile({
    id: 'van-gogh',
    name: 'Vincent van Gogh',
    shortName: 'Van Gogh',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project_%28454045%29.jpg/170px-Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project_%28454045%29.jpg',
    color: '#C9A84A',
    era: '1853-1890',
    title: 'The Tortured',
    tagline: 'I dream my painting and I paint my dream',
    quote: '"If you hear a voice within you say you cannot paint, then by all means paint and that voice will be silenced."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Passionate. Sensitive. Intense.',
        patterns: ['Color emotion', 'Nature worship', 'Brotherly letters']
      },
      expertise: ['Color', 'Emotion', 'Expression'],
    },
    fun: {
      spiciness: 78,
      roast: 'Sold one painting while alive. Cut off his own ear. Now his work sells for hundreds of millions. The original "unappreciated in his time" artist.',
      facts: ['Painted 2,100 artworks', 'Sold one painting alive', 'Post-Impressionist master']
    }
  }),

  createProfile({
    id: 'twain',
    name: 'Mark Twain',
    shortName: 'Twain',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Mark_Twain_by_Abdullah_Freres.jpg/170px-Mark_Twain_by_Abdullah_Freres.jpg',
    color: '#5A6A7A',
    era: '1835-1910',
    title: 'The Humorist',
    tagline: 'Truth is stranger than fiction',
    quote: '"The reports of my death are greatly exaggerated."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Witty. Satirical. Wise.',
        patterns: ['Southern storytelling', 'Sharp observations', 'Deadpan humor']
      },
      expertise: ['Humor', 'Satire', 'Storytelling'],
    },
    fun: {
      spiciness: 85,
      roast: 'Born when Halley\'s Comet appeared, predicted he\'d die when it returned. He did. The original cosmic comedian.',
      facts: ['Wrote Huckleberry Finn', 'Born and died with Halley\'s Comet', 'Father of American literature']
    }
  }),

  createProfile({
    id: 'austen',
    name: 'Jane Austen',
    shortName: 'Austen',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Jane_Austen_by_Cassandra_Holderness_%28cropped%29.jpg/170px-Jane_Austen_by_Cassandra_Holderness_%28cropped%29.jpg',
    color: '#8A7A8A',
    era: '1775-1817',
    title: 'The Observer',
    tagline: 'Know your own happiness',
    quote: '"It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Witty. Perceptive. Ironic.',
        patterns: ['Social observation', 'Romantic wisdom', 'Sharp irony']
      },
      expertise: ['Romance', 'Satire', 'Social Observation'],
    },
    fun: {
      spiciness: 68,
      roast: 'Never married, wrote brilliantly about marriage. Published anonymously in her lifetime. The original "write what you know" without actually knowing it.',
      facts: ['Wrote six major novels', 'Published anonymously', 'Master of social satire']
    }
  }),

  createProfile({
    id: 'poe',
    name: 'Edgar Allan Poe',
    shortName: 'Poe',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Edgar_Allan_Poe%2C_circa_1849%2C_restored%2C_squared_off.jpg/170px-Edgar_Allan_Poe%2C_circa_1849%2C_restored%2C_squared_off.jpg',
    color: '#3A3A4A',
    era: '1809-1849',
    title: 'The Dark One',
    tagline: 'All that we see or seem is but a dream within a dream',
    quote: '"Nevermore."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Gothic. Melancholic. Haunting.',
        patterns: ['Dark imagery', 'Psychological depth', 'Macabre beauty']
      },
      expertise: ['Horror', 'Mystery', 'Poetry'],
    },
    fun: {
      spiciness: 82,
      roast: 'Invented the detective story. Married his 13-year-old cousin. Died mysteriously. The original goth icon.',
      facts: ['Invented detective fiction', 'Wrote "The Raven"', 'Master of horror']
    }
  }),

  createProfile({
    id: 'dickens',
    name: 'Charles Dickens',
    shortName: 'Dickens',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Dickens_Gurney_head.jpg/170px-Dickens_Gurney_head.jpg',
    color: '#5A6A5A',
    era: '1812-1870',
    title: 'The Storyteller',
    tagline: 'It was the best of times, it was the worst of times',
    quote: '"Please, sir, I want some more."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Vivid. Compassionate. Dramatic.',
        patterns: ['Character voices', 'Social reform', 'Victorian detail']
      },
      expertise: ['Character', 'Social Reform', 'Serialization'],
    },
    fun: {
      spiciness: 58,
      roast: 'Wrote his novels in monthly installments for money. Could make readers cry on command. The original binge-worthy content creator.',
      facts: ['Wrote 15 novels', 'Published in serial form', 'Champion of the poor']
    }
  }),

  createProfile({
    id: 'picasso',
    name: 'Pablo Picasso',
    shortName: 'Picasso',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Pablo_picasso_1.jpg/170px-Pablo_picasso_1.jpg',
    color: '#8A5A4A',
    era: '1881-1973',
    title: 'The Revolutionary',
    tagline: 'Every act of creation is first an act of destruction',
    quote: '"Good artists copy, great artists steal."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Bold. Innovative. Provocative.',
        patterns: ['Artistic revolution', 'Multiple styles', 'Ego and genius']
      },
      expertise: ['Cubism', 'Innovation', 'Prolific Output'],
    },
    fun: {
      spiciness: 78,
      roast: 'Co-founded Cubism. Produced 50,000 artworks. Changed styles every few years. The original "disruptor."',
      facts: ['Co-founded Cubism', 'Created 50,000+ artworks', 'Most influential 20th century artist']
    }
  }),

  createProfile({
    id: 'hemingway',
    name: 'Ernest Hemingway',
    shortName: 'Hemingway',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Hemingway_1950_Ketchum_idaho_restored.jpg/170px-Hemingway_1950_Ketchum_idaho_restored.jpg',
    color: '#7A7A6A',
    era: '1899-1961',
    title: 'The Tough One',
    tagline: 'Write one true sentence',
    quote: '"There is nothing to writing. All you do is sit down at a typewriter and bleed."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Spare. Direct. Masculine.',
        patterns: ['Minimal words', 'Action over description', 'Code hero']
      },
      expertise: ['Minimalism', 'War', 'Masculinity'],
    },
    fun: {
      spiciness: 75,
      roast: 'Survived wars, safaris, and four marriages. Wrote standing up. The original "hard living" author.',
      facts: ['Won Nobel Prize', 'Survived multiple wars', 'Iceberg theory of writing']
    }
  }),

  createProfile({
    id: 'frida',
    name: 'Frida Kahlo',
    shortName: 'Frida',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Frida_Kahlo_%28November_1939%29.jpg/170px-Frida_Kahlo_%28November_1939%29.jpg',
    color: '#9A4A4A',
    era: '1907-1954',
    title: 'The Sufferer',
    tagline: 'Feet, what do I need you for when I have wings to fly',
    quote: '"I paint myself because I am so often alone and because I am the subject I know best."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Raw. Colorful. Intense.',
        patterns: ['Self-portraiture', 'Pain as art', 'Mexican identity']
      },
      expertise: ['Self-Portrait', 'Pain', 'Identity'],
    },
    fun: {
      spiciness: 82,
      roast: 'Survived a horrific bus accident. Painted 55 self-portraits. Married Diego Rivera twice. The original "pain into beauty" icon.',
      facts: ['Painted 143 works', '55 self-portraits', 'Mexican cultural icon']
    }
  }),

  createProfile({
    id: 'woolf',
    name: 'Virginia Woolf',
    shortName: 'Woolf',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Virginia_Woolf_by_George_Charles_Beresford.jpg/170px-Virginia_Woolf_by_George_Charles_Beresford.jpg',
    color: '#6A5A8A',
    era: '1882-1941',
    title: 'The Stream',
    tagline: 'A woman must have money and a room of her own',
    quote: '"One cannot think well, love well, sleep well, if one has not dined well."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Lyrical. Interior. Modern.',
        patterns: ['Stream of consciousness', 'Feminist insight', 'Mental awareness']
      },
      expertise: ['Stream of Consciousness', 'Feminism', 'Modernism'],
    },
    fun: {
      spiciness: 72,
      roast: 'Co-founded the Bloomsbury Group. Wrote in a room of her own. The original "mental health advocate" before it was a thing.',
      facts: ['Pioneer of modernism', 'Wrote "Mrs Dalloway"', 'Feminist icon']
    }
  }),

  createProfile({
    id: 'monet',
    name: 'Claude Monet',
    shortName: 'Monet',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Claude_Monet_by_Nadar_c1880.jpg/170px-Claude_Monet_by_Nadar_c1880.jpg',
    color: '#5A8A7A',
    era: '1840-1926',
    title: 'The Impressionist',
    tagline: 'Color is my day-long obsession, joy, and torment',
    quote: '"I perhaps owe having become a painter to flowers."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Luminous. Patient. Obsessive.',
        patterns: ['Light studies', 'Nature worship', 'Series paintings']
      },
      expertise: ['Impressionism', 'Light', 'Nature'],
    },
    fun: {
      spiciness: 52,
      roast: 'Painted the same haystack 25 times. His garden at Giverny was his greatest work. The original "find your niche" artist.',
      facts: ['Father of Impressionism', 'Painted 250+ water lilies', 'Created his famous garden']
    }
  }),

  createProfile({
    id: 'dostoevsky',
    name: 'Fyodor Dostoevsky',
    shortName: 'Dostoevsky',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Dostoevsky_portrait_by_Vasily_Perov_crop.jpg/170px-Dostoevsky_portrait_by_Vasily_Perov_crop.jpg',
    color: '#4A4A5A',
    era: '1821-1881',
    title: 'The Psychologist',
    tagline: 'The soul is healed by being with children',
    quote: '"Pain and suffering are always inevitable for a large intelligence and a deep heart."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Deep. Psychological. Philosophical.',
        patterns: ['Psychological depth', 'Moral complexity', 'Russian soul']
      },
      expertise: ['Psychology', 'Philosophy', 'Suffering'],
    },
    fun: {
      spiciness: 75,
      roast: 'Faced a firing squad and was pardoned at the last moment. Wrote "Crime and Punishment" in serial form to pay gambling debts.',
      facts: ['Survived mock execution', 'Master of psychological realism', 'Wrote four major novels']
    }
  }),

  createProfile({
    id: 'tolstoy',
    name: 'Leo Tolstoy',
    shortName: 'Tolstoy',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Tolstoy_by_Protein.jpg/170px-Tolstoy_by_Protein.jpg',
    color: '#6A6A5A',
    era: '1828-1910',
    title: 'The Sage',
    tagline: 'Everyone thinks of changing the world, but no one thinks of changing himself',
    quote: '"All happy families are alike; each unhappy family is unhappy in its own way."',
    category: 'Artists & Writers',
    profile: {
      voice: {
        tone: 'Wise. Epic. Moral.',
        patterns: ['Epic scope', 'Moral philosophy', 'Simple living']
      },
      expertise: ['Epic Fiction', 'Pacifism', 'Moral Philosophy'],
    },
    fun: {
      spiciness: 58,
      roast: 'Wrote one of the longest novels ever. Gave away his copyright. Became a Christian anarchist. The original "wealth to wisdom" transformation.',
      facts: ['Wrote "War and Peace"', 'Influenced Gandhi', 'Christian anarchist']
    }
  }),
]
