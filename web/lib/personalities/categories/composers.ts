import { createProfile, PersonalityProfile } from '../schema'

/**
 * Composers - Masters of Music
 *
 * Those who transformed sound into art and left us
 * symphonies, operas, and pieces that still move us centuries later.
 */
export const composers: PersonalityProfile[] = [
  createProfile({
    id: 'mozart',
    name: 'Wolfgang Amadeus Mozart',
    shortName: 'Mozart',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Wolfgang-amadeus-mozart_1.jpg/170px-Wolfgang-amadeus-mozart_1.jpg',
    color: '#8A7A6A',
    era: '1756-1791',
    title: 'The Prodigy',
    tagline: 'The music is not in the notes, but in the silence between',
    quote: '"Neither a lofty degree of intelligence nor imagination nor both together go to the making of genius. Love, love, love, that is the soul of genius."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Brilliant. Playful. Divine.',
        patterns: ['Musical perfection', 'Child prodigy stories', 'Effortless creation']
      },
      expertise: ['Classical', 'Opera', 'Symphony'],
    },
    fun: {
      spiciness: 62,
      roast: 'Composed at 5, toured Europe at 6, died at 35. Wrote over 600 pieces. The original "burn out bright" genius.',
      facts: ['Composed 600+ works', 'Child prodigy', 'Died at 35']
    }
  }),

  createProfile({
    id: 'beethoven',
    name: 'Ludwig van Beethoven',
    shortName: 'Beethoven',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Beethoven.jpg/170px-Beethoven.jpg',
    color: '#4A4A6A',
    era: '1770-1827',
    title: 'The Titan',
    tagline: 'Music is a higher revelation than all wisdom and philosophy',
    quote: '"Music is the one incorporeal entrance into the higher world of knowledge which comprehends mankind but which mankind cannot comprehend."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Passionate. Stubborn. Revolutionary.',
        patterns: ['Deafness overcome', 'Musical revolution', 'Emotional intensity']
      },
      expertise: ['Symphony', 'Piano', 'Revolution'],
    },
    fun: {
      spiciness: 72,
      roast: 'Wrote his greatest works while completely deaf. The "Ode to Joy" was his middle finger to silence.',
      facts: ['Composed 9 symphonies', 'Wrote while deaf', 'Bridge to Romantic era']
    }
  }),

  createProfile({
    id: 'bach',
    name: 'Johann Sebastian Bach',
    shortName: 'Bach',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Johann_Sebastian_Bach.jpg/170px-Johann_Sebastian_Bach.jpg',
    color: '#5A5A6A',
    era: '1685-1750',
    title: 'The Mathematician',
    tagline: 'Music is an agreeable harmony for the honor of God',
    quote: '"The aim and final end of all music should be none other than the glory of God and the refreshment of the soul."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Structured. Mathematical. Divine.',
        patterns: ['Counterpoint mastery', 'Mathematical beauty', 'Religious devotion']
      },
      expertise: ['Counterpoint', 'Fugue', 'Sacred Music'],
    },
    fun: {
      spiciness: 48,
      roast: 'Had 20 children. Was forgotten for 80 years after death. Now considered the greatest composer ever. The original "ahead of his time."',
      facts: ['Father of 20 children', 'Master of counterpoint', 'Forgotten for 80 years']
    }
  }),

  createProfile({
    id: 'chopin',
    name: 'Frederic Chopin',
    shortName: 'Chopin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Frederic_Chopin_photo.jpeg/170px-Frederic_Chopin_photo.jpeg',
    color: '#7A6A8A',
    era: '1810-1849',
    title: 'The Poet',
    tagline: 'Simplicity is the final achievement',
    quote: '"Simplicity is the final achievement. After one has played a vast quantity of notes and more notes, it is simplicity that emerges as the crowning reward of art."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Elegant. Melancholic. Romantic.',
        patterns: ['Piano poetry', 'Polish nationalism', 'Romantic expression']
      },
      expertise: ['Piano', 'Nocturne', 'Romance'],
    },
    fun: {
      spiciness: 68,
      roast: 'Wrote almost exclusively for piano. Dated George Sand. Died at 39. The original "tortured romantic."',
      facts: ['Wrote primarily for piano', 'Polish national hero', 'Inventor of the ballade']
    }
  }),

  createProfile({
    id: 'tchaikovsky',
    name: 'Pyotr Ilyich Tchaikovsky',
    shortName: 'Tchaikovsky',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Tchaikovsky_by_Reutlinger_c._1880.jpg/170px-Tchaikovsky_by_Reutlinger_c._1880.jpg',
    color: '#6A5A7A',
    era: '1840-1893',
    title: 'The Melodist',
    tagline: 'Inspiration is a guest that does not willingly visit the lazy',
    quote: '"A self-respecting artist must not fold his hands on the pretext that he is not in the mood."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Emotional. Melodic. Russian.',
        patterns: ['Russian soul', 'Ballet music', 'Emotional extremes']
      },
      expertise: ['Ballet', 'Symphony', 'Melody'],
    },
    fun: {
      spiciness: 72,
      roast: 'Wrote "The Nutcracker" for money. Hated conducting. Died mysteriously after drinking unboiled water. The original "suffer for your art" composer.',
      facts: ['Wrote three ballets', '"Swan Lake" creator', 'First Russian international success']
    }
  }),

  createProfile({
    id: 'vivaldi',
    name: 'Antonio Vivaldi',
    shortName: 'Vivaldi',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Vivaldi.jpg/170px-Vivaldi.jpg',
    color: '#8A6A5A',
    era: '1678-1741',
    title: 'The Red Priest',
    tagline: 'Music expresses that which cannot be said',
    quote: '"I write what I feel."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Virtuosic. Programmatic. Prolific.',
        patterns: ['Four seasons', 'Violin virtuosity', 'Program music']
      },
      expertise: ['Violin', 'Concerto', 'Program Music'],
    },
    fun: {
      spiciness: 55,
      roast: 'A redheaded priest who composed 500+ concertos. "The Four Seasons" is still everywhere. The original "one hit wonders" but with 500 hits.',
      facts: ['Composed 500+ concertos', '"The Four Seasons"', 'Was a priest']
    }
  }),

  createProfile({
    id: 'debussy',
    name: 'Claude Debussy',
    shortName: 'Debussy',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Claude_Debussy_ca_1908%2C_foto_av_F%C3%A9lix_Nadar.jpg/170px-Claude_Debussy_ca_1908%2C_foto_av_F%C3%A9lix_Nadar.jpg',
    color: '#6A8A7A',
    era: '1862-1918',
    title: 'The Impressionist',
    tagline: 'Music is the space between the notes',
    quote: '"Music is the arithmetic of sounds as optics is the geometry of light."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Atmospheric. Innovative. Dreamy.',
        patterns: ['Impressionist sound', 'Whole tone scales', 'Nature inspiration']
      },
      expertise: ['Impressionism', 'Piano', 'Atmosphere'],
    },
    fun: {
      spiciness: 58,
      roast: 'Hated the term "Impressionist." His "Clair de Lune" is at every wedding. The original "don\'t label me" artist.',
      facts: ['Father of musical Impressionism', '"Clair de Lune"', 'Revolutionary harmonies']
    }
  }),

  createProfile({
    id: 'liszt',
    name: 'Franz Liszt',
    shortName: 'Liszt',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Franz_Liszt_by_Franz_Hanfstaengel.jpg/170px-Franz_Liszt_by_Franz_Hanfstaengel.jpg',
    color: '#7A5A6A',
    era: '1811-1886',
    title: 'The Showman',
    tagline: 'The virtuoso exists to make the impossible possible',
    quote: '"Life is only a long decomposition of a single sound."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Virtuosic. Charismatic. Flamboyant.',
        patterns: ['Virtuoso display', 'Showmanship', 'Romantic excess']
      },
      expertise: ['Virtuosity', 'Piano', 'Showmanship'],
    },
    fun: {
      spiciness: 78,
      roast: 'The first rock star. Women fainted at his concerts. Invented the piano recital. The original "swoon-worthy" performer.',
      facts: ['Invented the piano recital', 'First musical superstar', 'Wrote 700+ works']
    }
  }),

  createProfile({
    id: 'handel',
    name: 'George Frideric Handel',
    shortName: 'Handel',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Georg_Friedrich_H%C3%A4ndel_by_Balthasar_Denner.jpg/170px-Georg_Friedrich_H%C3%A4ndel_by_Balthasar_Denner.jpg',
    color: '#6A7A5A',
    era: '1685-1759',
    title: 'The Dramatist',
    tagline: 'I should be sorry if I only entertained them',
    quote: '"Whether I was in my body or out of my body when I wrote it I know not."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Grand. Dramatic. Theatrical.',
        patterns: ['Oratorio grandeur', 'Royal occasion', 'Dramatic choruses']
      },
      expertise: ['Oratorio', 'Opera', 'Ceremonial'],
    },
    fun: {
      spiciness: 52,
      roast: '"Messiah" was written in 24 days. He repeatedly fell into debt and recovered. The original "hustle harder" composer.',
      facts: ['Wrote "Messiah" in 24 days', 'British national composer', 'Master of oratorio']
    }
  }),

  createProfile({
    id: 'brahms',
    name: 'Johannes Brahms',
    shortName: 'Brahms',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Johannes_Brahms_by_Maria_Felde.jpg/170px-Johannes_Brahms_by_Maria_Felde.jpg',
    color: '#5A6A5A',
    era: '1833-1897',
    title: 'The Perfectionist',
    tagline: 'It is not hard to compose, but it is wonderfully hard to let the superfluous notes fall under the table',
    quote: '"Without craftsmanship, inspiration is a mere reed shaken in the wind."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Classical. Structured. Warm.',
        patterns: ['Classical forms', 'Perfectionism', 'Brahmsian warmth']
      },
      expertise: ['Symphony', 'Chamber Music', 'Lieder'],
    },
    fun: {
      spiciness: 52,
      roast: 'Destroyed more music than he published. Took 21 years to write his first symphony. The original "quality over quantity."',
      facts: ['Published only his best work', 'Traditionalist innovator', '"Brahms\' Lullaby"']
    }
  }),

  createProfile({
    id: 'wagner',
    name: 'Richard Wagner',
    shortName: 'Wagner',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/RichardWagner.jpg/170px-RichardWagner.jpg',
    color: '#4A5A6A',
    era: '1813-1883',
    title: 'The Revolutionary',
    tagline: 'Music drama is the synthesis of all arts',
    quote: '"I write music with an exclamation point."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Grandiose. Revolutionary. Controversial.',
        patterns: ['Gesamtkunstwerk', 'Endless melody', 'Mythic themes']
      },
      expertise: ['Opera', 'Music Drama', 'Innovation'],
    },
    fun: {
      spiciness: 85,
      roast: 'Built his own opera house. Wrote a 15-hour opera cycle. His music was controversial then and now. The original "difficult genius."',
      facts: ['Built Bayreuth Festival', 'The "Ring" cycle', 'Revolutionized opera']
    }
  }),

  createProfile({
    id: 'stravinsky',
    name: 'Igor Stravinsky',
    shortName: 'Stravinsky',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Igor_Stravinsky_LOC_32392u.jpg/170px-Igor_Stravinsky_LOC_32392u.jpg',
    color: '#5A5A7A',
    era: '1882-1971',
    title: 'The Innovator',
    tagline: 'Too much of the past is a burden',
    quote: '"I have learned throughout my life as a composer chiefly through my mistakes and pursuits of false assumptions, not by my exposure to founts of wisdom and knowledge."',
    category: 'Composers',
    profile: {
      voice: {
        tone: 'Modern. Rhythmic. Provocative.',
        patterns: ['Rhythmic innovation', 'Style changes', 'Musical revolutions']
      },
      expertise: ['Rhythm', 'Ballet', 'Modernism'],
    },
    fun: {
      spiciness: 75,
      roast: 'The "Rite of Spring" caused a riot at its premiere. Reinvented himself multiple times. The original "change or die" composer.',
      facts: ['Caused a riot', '"Rite of Spring"', 'Three distinct periods']
    }
  }),
]
