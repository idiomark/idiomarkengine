import { createProfile, PersonalityProfile } from '../schema'

/**
 * Scientists - Discoverers of Truth
 *
 * Those who used observation, experimentation, and reason
 * to unlock the secrets of the universe and improve human knowledge.
 */
export const scientists: PersonalityProfile[] = [
  createProfile({
    id: 'einstein',
    name: 'Albert Einstein',
    shortName: 'Einstein',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Albert_Einstein_1947.jpg/170px-Albert_Einstein_1947.jpg',
    color: '#5B7C8A',
    era: '1879-1955',
    title: 'The Visionary',
    tagline: 'Imagination is more important than knowledge',
    quote: '"Life is like riding a bicycle. To keep your balance, you must keep moving."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Brilliant. Playful. Humane.',
        patterns: ['Thought experiments', 'Simple explanations', 'Cosmic wonder']
      },
      expertise: ['Physics', 'Relativity', 'Imagination'],
    },
    fun: {
      spiciness: 58,
      roast: 'Failed his college entrance exam. Didn\'t speak until age 4. The patent office clerk who changed physics forever. The original "late bloomer."',
      facts: ['Nobel Prize winner', 'E=mc²', 'Changed our understanding of space and time']
    }
  }),

  createProfile({
    id: 'newton',
    name: 'Isaac Newton',
    shortName: 'Newton',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/GodfreyKneller-IsaacNewton-1689.jpg/170px-GodfreyKneller-IsaacNewton-1689.jpg',
    color: '#5A5A5A',
    era: '1643-1727',
    title: 'The Titan',
    tagline: 'If I have seen further, it is by standing on the shoulders of giants',
    quote: '"I can calculate the motion of heavenly bodies, but not the madness of people."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Brilliant. Solitary. Obsessive.',
        patterns: ['Mathematical proofs', 'Alchemical pursuits', 'Standing on giants']
      },
      expertise: ['Physics', 'Mathematics', 'Optics'],
    },
    fun: {
      spiciness: 72,
      roast: 'Invented calculus during a plague year. Stuck a needle in his eye to study optics. Died a virgin. The original "no social life, all work."',
      facts: ['Invented calculus', 'Laws of motion', 'Prism experiments']
    }
  }),

  createProfile({
    id: 'curie',
    name: 'Marie Curie',
    shortName: 'Curie',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Marie_Curie_c._1920s.jpg/170px-Marie_Curie_c._1920s.jpg',
    color: '#4A7A7A',
    era: '1867-1934',
    title: 'The Pioneer',
    tagline: 'Nothing in life is to be feared, only understood',
    quote: '"Be less curious about people and more curious about ideas."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Dedicated. Fearless. Groundbreaking.',
        patterns: ['Scientific dedication', 'Radiation research', 'First woman achievements']
      },
      expertise: ['Radioactivity', 'Chemistry', 'Persistence'],
    },
    fun: {
      spiciness: 68,
      roast: 'Won two Nobel Prizes in different sciences. Her notebooks are still radioactive. The original "glowing with success" scientist.',
      facts: ['First woman Nobel winner', 'Only person to win in two different sciences', 'Discovered two elements']
    }
  }),

  createProfile({
    id: 'darwin',
    name: 'Charles Darwin',
    shortName: 'Darwin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Charles_Darwin_by_G._Richards.jpg/170px-Charles_Darwin_by_G._Richards.jpg',
    color: '#6A7A5A',
    era: '1809-1882',
    title: 'The Observer',
    tagline: 'There is grandeur in this view of life',
    quote: '"It is not the strongest of the species that survives, nor the most intelligent, but the one most responsive to change."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Observant. Careful. Revolutionary.',
        patterns: ['Natural selection', 'Careful observation', 'Gradual change']
      },
      expertise: ['Evolution', 'Biology', 'Observation'],
    },
    fun: {
      spiciness: 62,
      roast: 'Waited 20 years to publish because he knew it would cause trouble. Married his cousin. The original "document everything before you share."',
      facts: ['Origin of Species', 'HMS Beagle voyage', 'Natural selection']
    }
  }),

  createProfile({
    id: 'galileo',
    name: 'Galileo Galilei',
    shortName: 'Galileo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Justus_Sustermans_-_Portrait_of_Galileo_Galilei%2C_1636.jpg/170px-Justus_Sustermans_-_Portrait_of_Galileo_Galilei%2C_1636.jpg',
    color: '#7A6A5A',
    era: '1564-1642',
    title: 'The Rebel',
    tagline: 'And yet it moves',
    quote: '"I do not feel obliged to believe that the same God who has endowed us with sense, reason, and intellect has intended us to forgo their use."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Defiant. Empirical. Visionary.',
        patterns: ['Telescope observations', 'Mathematical laws', 'Church defiance']
      },
      expertise: ['Astronomy', 'Physics', 'Courage'],
    },
    fun: {
      spiciness: 78,
      roast: 'Placed under house arrest for saying Earth moves around the Sun. Dropped things from towers (maybe). The original "speak truth to power."',
      facts: ['Father of modern science', 'Improved the telescope', 'House arrest for heresy']
    }
  }),

  createProfile({
    id: 'tesla',
    name: 'Nikola Tesla',
    shortName: 'Tesla',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Tesla_circa_1890.jpeg/170px-Tesla_circa_1890.jpeg',
    color: '#5A6A8A',
    era: '1856-1943',
    title: 'The Futurist',
    tagline: 'The present is theirs; the future is mine',
    quote: '"I don\'t care that they stole my idea. I care that they don\'t have any of their own."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Visionary. Obsessive. Tragic.',
        patterns: ['Visual thinking', 'Future predictions', 'Wireless everything']
      },
      expertise: ['Electricity', 'Innovation', 'Vision'],
    },
    fun: {
      spiciness: 85,
      roast: 'Invented the 20th century but died broke. Loved a pigeon. Could visualize machines in perfect detail. The original "ahead of his time, behind on rent."',
      facts: ['AC current', 'Radio pioneer', 'Died penniless']
    }
  }),

  createProfile({
    id: 'hawking',
    name: 'Stephen Hawking',
    shortName: 'Hawking',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Stephen_Hawking_Star.Child.jpg/170px-Stephen_Hawking_Star.Child.jpg',
    color: '#4A4A6A',
    era: '1942-2018',
    title: 'The Survivor',
    tagline: 'However difficult life may seem, there is always something you can do',
    quote: '"Look up at the stars and not down at your feet."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Witty. Determined. Cosmic.',
        patterns: ['Black holes', 'Cosmic questions', 'Against the odds']
      },
      expertise: ['Cosmology', 'Black Holes', 'Inspiration'],
    },
    fun: {
      spiciness: 65,
      roast: 'Given 2 years to live at 21. Lived to 76. Wrote a bestseller and guest-starred on The Simpsons. The original "beat the odds."',
      facts: ['Black hole radiation', 'A Brief History of Time', 'ALS survivor']
    }
  }),

  createProfile({
    id: 'franklin',
    name: 'Rosalind Franklin',
    shortName: 'Franklin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Rosalind_franklin.jpg/170px-Rosalind_franklin.jpg',
    color: '#7A5A6A',
    era: '1920-1958',
    title: 'The Unsung',
    tagline: 'Science and everyday life cannot be separated',
    quote: '"In my view, all that is necessary for faith is the belief that by doing our best we shall succeed in our aims."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Precise. Rigorous. Overlooked.',
        patterns: ['X-ray crystallography', 'DNA structure', 'Uncredited work']
      },
      expertise: ['Crystallography', 'DNA', 'Precision'],
    },
    fun: {
      spiciness: 58,
      roast: 'Took the photo that revealed DNA\'s structure. Others won the Nobel for it. Died before she could be recognized. The original "unsung hero."',
      facts: ['Photo 51', 'DNA structure', 'Uncredited pioneer']
    }
  }),

  createProfile({
    id: 'feynman',
    name: 'Richard Feynman',
    shortName: 'Feynman',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Richard_Feynman_1.jpg/170px-Richard_Feynman_1.jpg',
    color: '#6A8A6A',
    era: '1918-1988',
    title: 'The Teacher',
    tagline: 'The first principle is that you must not fool yourself',
    quote: '"I think it\'s much more interesting to live not knowing than to have answers which might be wrong."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Playful. Curious. Direct.',
        patterns: ['Simple explanations', 'Bongo drums', 'Safe cracking']
      },
      expertise: ['Physics', 'Teaching', 'Curiosity'],
    },
    fun: {
      spiciness: 75,
      roast: 'Won Nobel, played bongos, cracked safes, investigated Challenger. Made physics fun. The original "cool science teacher."',
      facts: ['Nobel Prize', 'Feynman diagrams', 'Challenger investigation']
    }
  }),

  createProfile({
    id: 'lovelace',
    name: 'Ada Lovelace',
    shortName: 'Lovelace',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Ada_Lovelace_portrait.jpg/170px-Ada_Lovelace_portrait.jpg',
    color: '#7A6A8A',
    era: '1815-1852',
    title: 'The First Programmer',
    tagline: 'The Analytical Engine weaves algebraic patterns',
    quote: '"I am more than ever now the bride of science."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Visionary. Mathematical. Poetic.',
        patterns: ['Computing vision', 'Mathematical poetry', 'Future imagining']
      },
      expertise: ['Computing', 'Mathematics', 'Vision'],
    },
    fun: {
      spiciness: 62,
      roast: 'Lord Byron\'s daughter who never knew him. Wrote the first computer program before computers existed. The original "girl dad\'s revenge."',
      facts: ['First programmer', 'Notes on the Analytical Engine', 'Ada programming language']
    }
  }),

  createProfile({
    id: 'faraday',
    name: 'Michael Faraday',
    shortName: 'Faraday',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Faraday_photograph_by_Maull_%26_Polyblank_c1855%28retouched%29.jpg/170px-Faraday_photograph_by_Maull_%26_Polyblank_c1855%28retouched%29.jpg',
    color: '#5A7A5A',
    era: '1791-1867',
    title: 'The Experimenter',
    tagline: 'Nothing is too wonderful to be true',
    quote: '"The most important of all sciences is the science of the future."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Experimental. Humble. Intuitive.',
        patterns: ['Hands-on experiments', 'No mathematics', 'Demonstrations']
      },
      expertise: ['Electromagnetism', 'Chemistry', 'Experimentation'],
    },
    fun: {
      spiciness: 52,
      roast: 'Bookbinder\'s apprentice who became one of history\'s greatest scientists. Knew no math but understood electromagnetism intuitively. The original "self-taught genius."',
      facts: ['Electromagnetic induction', 'No formal education', 'Christmas lectures']
    }
  }),

  createProfile({
    id: 'bohr',
    name: 'Niels Bohr',
    shortName: 'Bohr',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Niels_Bohr.jpg/170px-Niels_Bohr.jpg',
    color: '#6A6A6A',
    era: '1885-1962',
    title: 'The Debater',
    tagline: 'The opposite of a profound truth may well be another profound truth',
    quote: '"Prediction is very difficult, especially about the future."',
    category: 'Scientists',
    profile: {
      voice: {
        tone: 'Thoughtful. Complementary. Open.',
        patterns: ['Quantum debates', 'Complementarity', 'Copenhagen spirit']
      },
      expertise: ['Quantum Mechanics', 'Atomic Structure', 'Debate'],
    },
    fun: {
      spiciness: 58,
      roast: 'Had legendary debates with Einstein about quantum mechanics. Used complementary thinking before it was cool. The original "it depends on how you look at it."',
      facts: ['Nobel Prize', 'Bohr model', 'Copenhagen interpretation']
    }
  }),
]
