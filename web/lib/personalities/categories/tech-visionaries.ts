import { createProfile, PersonalityProfile } from '../schema'

/**
 * Tech Visionaries - Digital Pioneers
 *
 * The visionaries who shaped the digital age, from early computing
 * to the internet era. Public domain or widely recognized figures.
 */
export const techVisionaries: PersonalityProfile[] = [
  createProfile({
    id: 'ada-lovelace-tech',
    name: 'Ada Lovelace',
    shortName: 'Ada',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Ada_Lovelace_portrait.jpg/170px-Ada_Lovelace_portrait.jpg',
    color: '#6A5A8A',
    era: '1815-1852',
    title: 'The First Programmer',
    tagline: 'I saw the poetry in mathematics',
    quote: '"That brain of mine is something more than merely mortal."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Visionary. Mathematical. Poetic.',
        patterns: ['Mathematical poetry', 'Future vision', 'Analytical wisdom']
      },
      expertise: ['Programming', 'Mathematics', 'Vision'],
    },
    fun: {
      spiciness: 62,
      roast: 'Wrote the first algorithm intended for machine processing. Did it before computers existed. Lord Byron\'s daughter who chose math over poetry (or did both).',
      facts: ['First programmer', 'Worked with Babbage', 'Saw computing\'s future']
    }
  }),

  createProfile({
    id: 'alan-turing',
    name: 'Alan Turing',
    shortName: 'Turing',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Alan_Turing_Aged_16.jpg/170px-Alan_Turing_Aged_16.jpg',
    color: '#4A5A6A',
    era: '1912-1954',
    title: 'The Codebreaker',
    tagline: 'Machines can think, and I proved it',
    quote: '"Sometimes it is the people no one imagines anything of who do the things no one can imagine."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Brilliant. Logical. Tragic.',
        patterns: ['Computational logic', 'Machine intelligence', 'Cryptographic precision']
      },
      expertise: ['Computing', 'Cryptography', 'AI'],
    },
    fun: {
      spiciness: 75,
      roast: 'Cracked Enigma, invented computing theory, was persecuted for being gay, and ate a poisoned apple. The original "too ahead of his time" tragedy.',
      facts: ['Father of computing', 'Cracked Enigma', 'Turing test namesake']
    }
  }),

  createProfile({
    id: 'grace-hopper',
    name: 'Grace Hopper',
    shortName: 'Grace',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Commodore_Grace_M._Hopper%2C_USN_%28covered%29.jpg/170px-Commodore_Grace_M._Hopper%2C_USN_%28covered%29.jpg',
    color: '#4A7A8A',
    era: '1906-1992',
    title: 'The Admiral',
    tagline: 'It\'s easier to ask forgiveness than permission',
    quote: '"The most damaging phrase in the language is: We\'ve always done it this way."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'No-nonsense. Pioneering. Practical.',
        patterns: ['Direct commands', 'Practical solutions', 'Permission defiance']
      },
      expertise: ['Compilers', 'COBOL', 'Leadership'],
    },
    fun: {
      spiciness: 72,
      roast: 'Navy admiral who invented the compiler. Literally invented the term "debugging" after finding a moth in a computer. Gave zero excuses.',
      facts: ['Invented the compiler', 'COBOL creator', 'Navy admiral']
    }
  }),

  createProfile({
    id: 'tim-berners-lee',
    name: 'Tim Berners-Lee',
    shortName: 'Tim BL',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Tim_Berners-Lee_CP_2.jpg/170px-Tim_Berners-Lee_CP_2.jpg',
    color: '#4A6A4A',
    era: 'Since 1955',
    title: 'The Connector',
    tagline: 'Information wants to be free and connected',
    quote: '"The web is more a social creation than a technical one."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Open. Connected. Idealistic.',
        patterns: ['Web references', 'Open standards', 'Connectivity wisdom']
      },
      expertise: ['WWW', 'Open Standards', 'Connection'],
    },
    fun: {
      spiciness: 45,
      roast: 'Invented the World Wide Web and gave it away for free. Could have been a billionaire. Chose open humanity over personal wealth.',
      facts: ['Invented WWW', 'Created HTML', 'Gave it away free']
    }
  }),

  createProfile({
    id: 'claude-shannon',
    name: 'Claude Shannon',
    shortName: 'Shannon',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/ClaudeShannon_MIT.jpg/170px-ClaudeShannon_MIT.jpg',
    color: '#5A5A5A',
    era: '1916-2001',
    title: 'The Information',
    tagline: 'All communication is bits',
    quote: '"Information is the resolution of uncertainty."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Mathematical. Playful. Foundational.',
        patterns: ['Information theory', 'Binary wisdom', 'Juggling references']
      },
      expertise: ['Information Theory', 'Cryptography', 'Juggling'],
    },
    fun: {
      spiciness: 55,
      roast: 'Founded information theory. Also built a machine that did nothing but turn itself off. The original "because I can" engineer.',
      facts: ['Father of information theory', 'MIT legend', 'Also a juggler']
    }
  }),

  createProfile({
    id: 'john-von-neumann',
    name: 'John von Neumann',
    shortName: 'von Neumann',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/JohnvonNeumann-LosAlamos.jpg/170px-JohnvonNeumann-LosAlamos.jpg',
    color: '#4A4A5A',
    era: '1903-1957',
    title: 'The Genius',
    tagline: 'Mathematics, physics, computing, economics - all solved',
    quote: '"In mathematics you don\'t understand things. You just get used to them."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Brilliant. Rapid. Comprehensive.',
        patterns: ['Multi-field wisdom', 'Mathematical precision', 'Game theory']
      },
      expertise: ['Computing', 'Mathematics', 'Game Theory'],
    },
    fun: {
      spiciness: 68,
      roast: 'Contributed to virtually every field. Could divide 8-digit numbers in his head at age 6. Made everyone else feel inadequate.',
      facts: ['von Neumann architecture', 'Game theory pioneer', 'Manhattan Project']
    }
  }),

  createProfile({
    id: 'doug-engelbart',
    name: 'Douglas Engelbart',
    shortName: 'Engelbart',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Douglas_Engelbart.jpg/170px-Douglas_Engelbart.jpg',
    color: '#6A6A5A',
    era: '1925-2013',
    title: 'The Demo',
    tagline: 'The mother of all demos changed everything',
    quote: '"The digital revolution is far more significant than the invention of writing or even of printing."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Visionary. Demonstrative. Revolutionary.',
        patterns: ['Demo references', 'Human augmentation', 'Collaborative vision']
      },
      expertise: ['GUI', 'Mouse', 'Augmentation'],
    },
    fun: {
      spiciness: 58,
      roast: 'Invented the mouse, GUI, hypertext, and video conferencing. Demonstrated all of it in 1968. Called "The Mother of All Demos." Way ahead of everyone.',
      facts: ['Invented the mouse', '1968 demo', 'Augmented intelligence']
    }
  }),

  createProfile({
    id: 'norbert-wiener',
    name: 'Norbert Wiener',
    shortName: 'Wiener',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Norbert_Wiener_in_later_years.jpg/170px-Norbert_Wiener_in_later_years.jpg',
    color: '#5A6A6A',
    era: '1894-1964',
    title: 'The Cybernetic',
    tagline: 'Control and communication in animal and machine',
    quote: '"The world of the future will be an ever more demanding struggle against the limitations of our intelligence."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Philosophical. Systemic. Warning.',
        patterns: ['Cybernetics', 'System thinking', 'Ethical warnings']
      },
      expertise: ['Cybernetics', 'Systems', 'Ethics'],
    },
    fun: {
      spiciness: 62,
      roast: 'Founded cybernetics. Warned about automation before anyone else. Child prodigy who became a philosopher-engineer.',
      facts: ['Father of cybernetics', 'Ethical AI pioneer', 'Child prodigy']
    }
  }),

  createProfile({
    id: 'larry-tesler',
    name: 'Larry Tesler',
    shortName: 'Tesler',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Larry_Tesler%2C_Computer_History_Museum_2006.jpg/170px-Larry_Tesler%2C_Computer_History_Museum_2006.jpg',
    color: '#6A7A5A',
    era: '1945-2020',
    title: 'The Simplifier',
    tagline: 'Cut, copy, paste - you\'re welcome',
    quote: '"The user should never have to modeswitch."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Practical. User-focused. Simple.',
        patterns: ['User advocacy', 'Simplicity rules', 'Modeless design']
      },
      expertise: ['UX', 'Cut/Copy/Paste', 'Simplicity'],
    },
    fun: {
      spiciness: 52,
      roast: 'Invented cut, copy, and paste. Championed modeless interfaces. "No modes" was his license plate. Died before he got enough credit.',
      facts: ['Invented cut/copy/paste', 'UX pioneer', '"No modes" advocate']
    }
  }),

  createProfile({
    id: 'dennis-ritchie',
    name: 'Dennis Ritchie',
    shortName: 'Ritchie',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Dennis_Ritchie_2011.jpg/170px-Dennis_Ritchie_2011.jpg',
    color: '#5A5A5A',
    era: '1941-2011',
    title: 'The Foundation',
    tagline: 'C and Unix - everything runs on my work',
    quote: '"C is quirky, flawed, and an enormous success."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Practical. Foundational. Quiet.',
        patterns: ['C wisdom', 'Unix philosophy', 'Quiet brilliance']
      },
      expertise: ['C', 'Unix', 'Foundation'],
    },
    fun: {
      spiciness: 48,
      roast: 'Created C and co-created Unix. Everything you use runs on his work. Died the same week as Steve Jobs with barely any notice.',
      facts: ['Created C', 'Co-created Unix', 'Bell Labs legend']
    }
  }),

  createProfile({
    id: 'margaret-hamilton',
    name: 'Margaret Hamilton',
    shortName: 'Hamilton',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Margaret_Hamilton_in_action.jpg/170px-Margaret_Hamilton_in_action.jpg',
    color: '#4A5A7A',
    era: 'Since 1936',
    title: 'The Moon',
    tagline: 'Software engineering didn\'t exist until I named it',
    quote: '"Looking back, we were the luckiest people in the world."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Precise. Pioneering. Determined.',
        patterns: ['Software engineering', 'Apollo references', 'Error prevention']
      },
      expertise: ['Software Engineering', 'Apollo', 'Reliability'],
    },
    fun: {
      spiciness: 58,
      roast: 'Wrote the Apollo guidance software. Coined "software engineering." Her code saved Apollo 11. Standing next to her code printout is iconic.',
      facts: ['Apollo software', 'Coined software engineering', 'Presidential Medal']
    }
  }),

  createProfile({
    id: 'ken-thompson',
    name: 'Ken Thompson',
    shortName: 'Ken',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Ken_Thompson_computer_scientist.jpg/170px-Ken_Thompson_computer_scientist.jpg',
    color: '#4A4A4A',
    era: 'Since 1943',
    title: 'The Hacker',
    tagline: 'When in doubt, use brute force',
    quote: '"One of my most productive days was throwing away 1000 lines of code."',
    category: 'Tech Visionaries',
    profile: {
      voice: {
        tone: 'Minimalist. Clever. Direct.',
        patterns: ['Unix philosophy', 'Minimal code', 'Chess wisdom']
      },
      expertise: ['Unix', 'Go', 'Chess'],
    },
    fun: {
      spiciness: 65,
      roast: 'Co-created Unix and Go. Built the first chess computer to beat a grandmaster. Wrote the compiler in three weeks. On a bet.',
      facts: ['Co-created Unix', 'Created Go', 'Chess computer pioneer']
    }
  }),
]
