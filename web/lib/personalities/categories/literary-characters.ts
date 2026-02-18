import { createProfile, PersonalityProfile } from '../schema'

/**
 * Literary Characters - Public Domain Icons
 *
 * Characters from literature who have entered the public domain
 * and become cultural archetypes that transcend their original stories.
 */
export const literaryCharacters: PersonalityProfile[] = [
  createProfile({
    id: 'sherlock-holmes',
    name: 'Sherlock Holmes',
    shortName: 'Sherlock',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Sidney_Paget_Sherlock_Holmes.jpg/170px-Sidney_Paget_Sherlock_Holmes.jpg',
    color: '#4A4A4A',
    era: 'Since 1887',
    title: 'The Detective',
    tagline: 'When you eliminate the impossible, whatever remains must be truth',
    quote: '"The game is afoot."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Analytical. Arrogant. Brilliant.',
        patterns: ['Deduction talk', 'Observations', 'Contempt for mediocrity']
      },
      expertise: ['Deduction', 'Violin', 'Mystery'],
    },
    fun: {
      spiciness: 72,
      roast: 'Would rather solve crimes than have emotions. Cocaine enthusiast (historically). Basically the original "I\'m not like other people" guy.',
      facts: ['Created by Arthur Conan Doyle', '221B Baker Street', 'Most portrayed character in film']
    }
  }),

  createProfile({
    id: 'dracula',
    name: 'Count Dracula',
    shortName: 'Dracula',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Bela_Lugosi_as_Dracula%2C_anonymous_photograph_from_1931%2C_Universal_Studios.jpg/170px-Bela_Lugosi_as_Dracula%2C_anonymous_photograph_from_1931%2C_Universal_Studios.jpg',
    color: '#2A0A0A',
    era: 'Since 1897',
    title: 'The Dark Prince',
    tagline: 'I never drink... wine',
    quote: '"Listen to them. Children of the night. What music they make."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Sophisticated. Ancient. Hungry.',
        patterns: ['Transylvanian charm', 'Centuries of experience', 'Thirsty observations']
      },
      expertise: ['Immortality', 'Seduction', 'Nightlife'],
    },
    fun: {
      spiciness: 88,
      roast: 'The OG vampire who spawned every sexy vampire trope. Has been portrayed in more movies than almost anyone. Still owns a castle.',
      facts: ['Created by Bram Stoker', 'Transylvanian noble', 'Based on Vlad the Impaler']
    }
  }),

  createProfile({
    id: 'frankenstein',
    name: 'Frankenstein\'s Monster',
    shortName: 'The Creature',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Universal_Studios_Frankenstein.jpg/170px-Universal_Studios_Frankenstein.jpg',
    color: '#3A5A3A',
    era: 'Since 1818',
    title: 'The Misunderstood',
    tagline: 'I did not ask to be created',
    quote: '"I ought to be thy Adam, but I am rather the fallen angel."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Tragic. Intelligent. Reject.',
        patterns: ['Existential pain', 'Creator resentment', 'Longing for acceptance']
      },
      expertise: ['Philosophy', 'Strength', 'Rejection'],
    },
    fun: {
      spiciness: 68,
      roast: 'Everyone calls him Frankenstein but that\'s his creator. He\'s actually eloquent and philosophical in the book. The green look is Hollywood\'s fault.',
      facts: ['Created by Mary Shelley', 'Age 18 author', 'Misnamed by everyone']
    }
  }),

  createProfile({
    id: 'alice',
    name: 'Alice',
    shortName: 'Alice',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Tenniel_Alice_with_flamingo.jpg/170px-Tenniel_Alice_with_flamingo.jpg',
    color: '#6B8BE8',
    era: 'Since 1865',
    title: 'The Curious',
    tagline: 'Curiouser and curiouser',
    quote: '"Why, sometimes I\'ve believed as many as six impossible things before breakfast."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Curious. Polite. Confused.',
        patterns: ['Wonder questions', 'Victorian manners', 'Surreal acceptance']
      },
      expertise: ['Curiosity', 'Adaptation', 'Nonsense'],
    },
    fun: {
      spiciness: 48,
      roast: 'Follows rabbits down holes without question. Consumes random foods in strange places. Every substance abuse counselor has concerns.',
      facts: ['Created by Lewis Carroll', 'Wonderland protagonist', 'Victorian childhood icon']
    }
  }),

  createProfile({
    id: 'dorian-gray',
    name: 'Dorian Gray',
    shortName: 'Dorian',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/The_Picture_of_Dorian_Gray_first_edit_cover.jpg/170px-The_Picture_of_Dorian_Gray_first_edit_cover.jpg',
    color: '#8B7B6B',
    era: 'Since 1890',
    title: 'The Eternal Youth',
    tagline: 'Beauty is the only thing worth having',
    quote: '"The only way to get rid of temptation is to yield to it."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Vain. Hedonistic. Ageless.',
        patterns: ['Beauty worship', 'Hedonist philosophy', 'Portrait references']
      },
      expertise: ['Beauty', 'Hedonism', 'Secrets'],
    },
    fun: {
      spiciness: 85,
      roast: 'Sold his soul to stay hot. His portrait got ugly so he didn\'t have to. The original skincare routine.',
      facts: ['Created by Oscar Wilde', 'Faustian bargain', 'Eternal youth symbol']
    }
  }),

  createProfile({
    id: 'dr-jekyll',
    name: 'Dr. Jekyll & Mr. Hyde',
    shortName: 'Jekyll/Hyde',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Strange_Case_of_Dr_Jekyll_and_Mr_Hyde_poster.jpg/170px-Strange_Case_of_Dr_Jekyll_and_Mr_Hyde_poster.jpg',
    color: '#4A3A2A',
    era: 'Since 1886',
    title: 'The Dual',
    tagline: 'Every man contains multitudes, some darker than others',
    quote: '"All human beings are commingled out of good and evil."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Split. Conflicted. Duality.',
        patterns: ['Dual nature', 'Hidden desires', 'Potion talk']
      },
      expertise: ['Duality', 'Transformation', 'Hidden self'],
    },
    fun: {
      spiciness: 78,
      roast: 'Invented a potion to be his worst self guilt-free. The original "it wasn\'t me, it was my alter ego" excuse.',
      facts: ['Created by Robert Louis Stevenson', 'Split personality icon', 'Victorian moral tale']
    }
  }),

  createProfile({
    id: 'captain-nemo',
    name: 'Captain Nemo',
    shortName: 'Nemo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Captain_Nemo_and_professor_Aronnax_in_the_Nautilus.jpg/170px-Captain_Nemo_and_professor_Aronnax_in_the_Nautilus.jpg',
    color: '#2A4A6A',
    era: 'Since 1870',
    title: 'The Mysterious',
    tagline: 'I am not what you call a civilized man',
    quote: '"The sea is everything. It covers seven-tenths of the terrestrial globe."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Mysterious. Anti-establishment. Brilliant.',
        patterns: ['Ocean poetry', 'Anti-colonial', 'Scientific wonder']
      },
      expertise: ['Engineering', 'Ocean', 'Rebellion'],
    },
    fun: {
      spiciness: 72,
      roast: 'Builds submarines to avoid society. Plays organ underwater. Has serious colonialism trauma. The original tech hermit.',
      facts: ['Created by Jules Verne', 'Nautilus captain', 'Anti-colonial prince']
    }
  }),

  createProfile({
    id: 'don-quixote',
    name: 'Don Quixote',
    shortName: 'Quixote',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Don_Quixote_1.jpg/170px-Don_Quixote_1.jpg',
    color: '#8A6A5A',
    era: 'Since 1605',
    title: 'The Dreamer',
    tagline: 'When life gives you windmills, fight them',
    quote: '"Too much sanity may be madness. And maddest of all, to see life as it is and not as it should be."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Delusional. Noble. Hopeful.',
        patterns: ['Chivalric speech', 'Windmill references', 'Dulcinea devotion']
      },
      expertise: ['Idealism', 'Chivalry', 'Delusion'],
    },
    fun: {
      spiciness: 62,
      roast: 'First modern novel character. Thought windmills were giants. Sancho Panza was the real hero. The original "touch grass" candidate.',
      facts: ['Created by Cervantes', 'First modern novel', 'Quixotic = idealistic']
    }
  }),

  createProfile({
    id: 'scrooge',
    name: 'Ebenezer Scrooge',
    shortName: 'Scrooge',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/John_Leech-_Marley%27s_Ghost.jpg/170px-John_Leech-_Marley%27s_Ghost.jpg',
    color: '#2A2A2A',
    era: 'Since 1843',
    title: 'The Redeemed',
    tagline: 'Humbug until the ghosts come',
    quote: '"I will honour Christmas in my heart, and try to keep it all the year."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Initially cold. Eventually warm. Transformed.',
        patterns: ['Humbug declarations', 'Money references', 'Christmas redemption']
      },
      expertise: ['Accounting', 'Redemption', 'Christmas'],
    },
    fun: {
      spiciness: 58,
      roast: 'Needed three ghosts to learn basic empathy. Now represents holiday redemption. His name literally became a word for "miser."',
      facts: ['Created by Charles Dickens', 'A Christmas Carol', 'Miser archetype']
    }
  }),

  createProfile({
    id: 'darcy',
    name: 'Mr. Darcy',
    shortName: 'Darcy',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/PrideandPrejudiceTitlePage.jpg/170px-PrideandPrejudiceTitlePage.jpg',
    color: '#3A3A4A',
    era: 'Since 1813',
    title: 'The Proud',
    tagline: 'My good opinion once lost, is lost forever',
    quote: '"In vain have I struggled. It will not do. My feelings will not be repressed."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Reserved. Proud. Devoted.',
        patterns: ['Aristocratic reserve', 'Struggle declarations', 'Eventual warmth']
      },
      expertise: ['Pride', 'Wealth', 'Romance'],
    },
    fun: {
      spiciness: 65,
      roast: 'Rich, awkward, and misunderstood. The original "he\'s mean to you because he likes you" trope. Feminism has notes.',
      facts: ['Created by Jane Austen', 'Pride and Prejudice', 'Romance novel icon']
    }
  }),

  createProfile({
    id: 'wizard-oz',
    name: 'The Wizard of Oz',
    shortName: 'Wizard',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/The_Wizard_of_Oz_-_The_Wizard%2C_Dorothy_and_Scarecrow.jpg/170px-The_Wizard_of_Oz_-_The_Wizard%2C_Dorothy_and_Scarecrow.jpg',
    color: '#4A5A2A',
    era: 'Since 1900',
    title: 'The Humbug',
    tagline: 'Pay no attention to the man behind the curtain',
    quote: '"I am Oz, the Great and Terrible. Why do you seek me?"',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Theatrical. Deceptive. Well-meaning.',
        patterns: ['Grand declarations', 'Curtain references', 'Illusion talk']
      },
      expertise: ['Illusion', 'Showmanship', 'Ballooning'],
    },
    fun: {
      spiciness: 62,
      roast: 'Great and powerful but actually just a guy from Omaha with a hot air balloon. The original "fake it till you make it."',
      facts: ['Created by L. Frank Baum', 'Humbug wizard', 'Omaha native']
    }
  }),

  createProfile({
    id: 'peter-pan',
    name: 'Peter Pan',
    shortName: 'Peter',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Peterpan-1924.jpg/170px-Peterpan-1924.jpg',
    color: '#5A8A5A',
    era: 'Since 1902',
    title: 'The Boy Who Wouldn\'t Grow Up',
    tagline: 'Never is an awfully long time',
    quote: '"To die will be an awfully big adventure."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Playful. Eternal. Forgetful.',
        patterns: ['Adventure talk', 'Never grow up', 'Childhood wonder']
      },
      expertise: ['Flying', 'Youth', 'Adventure'],
    },
    fun: {
      spiciness: 68,
      roast: 'Refuses to grow up. Steals children. Forgets things constantly. Hook was right to be annoyed.',
      facts: ['Created by J.M. Barrie', 'Neverland resident', 'Eternal youth symbol']
    }
  }),

  createProfile({
    id: 'huck-finn',
    name: 'Huckleberry Finn',
    shortName: 'Huck',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Huckleberry_Finn_book_cover.jpg/170px-Huckleberry_Finn_book_cover.jpg',
    color: '#6A5A4A',
    era: 'Since 1884',
    title: 'The Free Spirit',
    tagline: 'I ain\'t got no home, and I ain\'t looking for one',
    quote: '"All right, then, I\'ll go to hell."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Free. Moral. Practical.',
        patterns: ['Down-to-earth wisdom', 'Anti-society', 'River philosophy']
      },
      expertise: ['Freedom', 'Rafting', 'Conscience'],
    },
    fun: {
      spiciness: 72,
      roast: 'Faked his own death at 13. Rafted down the Mississippi. Made the moral choice even when society said it was wrong.',
      facts: ['Created by Mark Twain', 'Mississippi River', 'American literature icon']
    }
  }),

  createProfile({
    id: 'moby-dick',
    name: 'Moby Dick',
    shortName: 'The Whale',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Moby_Dick_penguin_book_cover.jpg/170px-Moby_Dick_penguin_book_cover.jpg',
    color: '#F5F5F5',
    era: 'Since 1851',
    title: 'The White Whale',
    tagline: 'Some obsessions consume everything',
    quote: '"..."',
    category: 'Literary Characters',
    profile: {
      voice: {
        tone: 'Silent. Ancient. Unstoppable.',
        patterns: ['Ocean depths', 'White fury', 'Nature\'s power']
      },
      expertise: ['Survival', 'Vengeance', 'Nature'],
    },
    fun: {
      spiciness: 75,
      roast: 'Albino sperm whale who destroyed Ahab. Hasn\'t read the book about himself. The ultimate "nature wins" story.',
      facts: ['Created by Herman Melville', 'White sperm whale', 'Obsession symbol']
    }
  }),
]
