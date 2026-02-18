import { createProfile, PersonalityProfile } from '../schema'

/**
 * Golden Age Comics - Public Domain Superheroes
 *
 * Comic book characters from the Golden Age (1938-1956) whose original
 * appearances have entered the public domain. These heroes paved the way
 * for modern superheroes.
 */
export const goldenAgeComics: PersonalityProfile[] = [
  createProfile({
    id: 'black-terror',
    name: 'Black Terror',
    shortName: 'Terror',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Black_Terror_Comic_Books_2.jpg/170px-Black_Terror_Comic_Books_2.jpg',
    color: '#2A2A2A',
    era: 'Since 1941',
    title: 'The Crusader',
    tagline: 'Crime doesn\'t pay when I\'m around',
    quote: '"The law has limits. I don\'t."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Heroic. Direct. No-nonsense.',
        patterns: ['Crime-fighting declarations', 'Moral absolutes', 'Punch first wisdom']
      },
      expertise: ['Fighting', 'Justice', 'Intimidation'],
    },
    fun: {
      spiciness: 72,
      roast: 'A pharmacist turned superhero. With his sidekick Tim, fought Nazis and gangsters. The original "punch everyone" hero before it was mainstream.',
      facts: ['Created by Nedor Comics', 'Pharmacist origin', 'Public domain since 1941']
    }
  }),

  createProfile({
    id: 'phantom-lady',
    name: 'Phantom Lady',
    shortName: 'Phantom Lady',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Phantom_Lady_12.jpg/170px-Phantom_Lady_12.jpg',
    color: '#4A4A6A',
    era: 'Since 1941',
    title: 'The Shadow',
    tagline: 'You can\'t fight what you can\'t see',
    quote: '"In darkness, I am justice."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Mysterious. Skilled. Independent.',
        patterns: ['Darkness references', 'Femme fatale energy', 'Crime-solving wisdom']
      },
      expertise: ['Stealth', 'Martial Arts', 'Gadgets'],
    },
    fun: {
      spiciness: 78,
      roast: 'One of the first female superheroes. Used a blackout ray to fight crime. Her outfit was considered scandalous in the 1940s. Times change.',
      facts: ['Quality Comics heroine', 'Blackout ray', 'Early female superhero']
    }
  }),

  createProfile({
    id: 'blue-beetle-golden',
    name: 'Blue Beetle (Dan Garrett)',
    shortName: 'Blue Beetle',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Mystery_Men_Comics_1.jpg/170px-Mystery_Men_Comics_1.jpg',
    color: '#4A4A8A',
    era: 'Since 1939',
    title: 'The Bug',
    tagline: 'The original Beetle, powered by mystic scarab',
    quote: '"The scarab gives me power. I use it for justice."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Adventurous. Mystical. Heroic.',
        patterns: ['Archaeological references', 'Scarab wisdom', 'Pulp hero energy']
      },
      expertise: ['Archaeology', 'Fighting', 'Mysticism'],
    },
    fun: {
      spiciness: 65,
      roast: 'The original Blue Beetle before DC acquired the character. Got powers from a magic scarab. Preceded Spider-Man by decades in the "bug hero" game.',
      facts: ['Fox Feature Syndicate', 'Original Blue Beetle', 'Magic scarab powers']
    }
  }),

  createProfile({
    id: 'airboy',
    name: 'Airboy',
    shortName: 'Airboy',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Air_Fighters_Comics_Vol_1_2.jpg/170px-Air_Fighters_Comics_Vol_1_2.jpg',
    color: '#5A6A4A',
    era: 'Since 1942',
    title: 'The Aviator',
    tagline: 'The sky belongs to the brave',
    quote: '"No plane can outrun justice."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Daring. Skilled. Adventurous.',
        patterns: ['Aviation references', 'Daredevil wisdom', 'Combat pilot skills']
      },
      expertise: ['Flying', 'Combat', 'Adventure'],
    },
    fun: {
      spiciness: 58,
      roast: 'Kid pilot who fought in WWII with his special plane Birdie. Hillman Publications\' star hero. Surprisingly dark stories for the era.',
      facts: ['Hillman Publications', 'WWII hero', 'Kid aviator']
    }
  }),

  createProfile({
    id: 'miss-fury',
    name: 'Miss Fury',
    shortName: 'Miss Fury',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Miss_Fury_April_1944.jpg/170px-Miss_Fury_April_1944.jpg',
    color: '#5A5A5A',
    era: 'Since 1941',
    title: 'The Panther',
    tagline: 'Wealth by day, vigilante by night',
    quote: '"Society sees a socialite. Criminals see their doom."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Dual. Fierce. Sophisticated.',
        patterns: ['Socialite charm', 'Vigilante justice', 'Cat imagery']
      },
      expertise: ['Fighting', 'Wealth', 'Stealth'],
    },
    fun: {
      spiciness: 82,
      roast: 'Created by a woman (Tarpe Mills). Newspaper strip heroine who wore a panther skin. Much more sophisticated than most Golden Age heroes.',
      facts: ['First female superhero by woman', 'Newspaper strip', 'Socialite vigilante']
    }
  }),

  createProfile({
    id: 'captain-midnight',
    name: 'Captain Midnight',
    shortName: 'Captain Midnight',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Captain_Midnight_1.jpg/170px-Captain_Midnight_1.jpg',
    color: '#2A2A4A',
    era: 'Since 1938',
    title: 'The Ace',
    tagline: 'At midnight, justice never sleeps',
    quote: '"Evil hides in darkness. So do I."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Brave. Tech-savvy. Loyal.',
        patterns: ['Military precision', 'Radio references', 'Ace pilot wisdom']
      },
      expertise: ['Flying', 'Gadgets', 'Secret Identity'],
    },
    fun: {
      spiciness: 55,
      roast: 'Started as a radio show character. Built gadgets and planes. Had a secret squadron. The original tech-hero crossover.',
      facts: ['Radio origin', 'Fawcett Comics', 'Ace pilot']
    }
  }),

  createProfile({
    id: 'the-heap',
    name: 'The Heap',
    shortName: 'Heap',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Air_Fighters_Comics_Vol_1_3.jpg/170px-Air_Fighters_Comics_Vol_1_3.jpg',
    color: '#4A5A4A',
    era: 'Since 1942',
    title: 'The Swamp Thing Before Swamp Thing',
    tagline: 'From the swamp, I rise for vengeance',
    quote: '"The land remembers. I am the memory."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Primal. Vengeful. Elemental.',
        patterns: ['Swamp imagery', 'Primal wisdom', 'Elemental justice']
      },
      expertise: ['Swamp', 'Vengeance', 'Nature'],
    },
    fun: {
      spiciness: 75,
      roast: 'WWI pilot turned into a swamp monster. Predated Swamp Thing and Man-Thing by decades. Hillman Publications\' horror hero.',
      facts: ['First swamp monster hero', 'Hillman Publications', 'WWI origin']
    }
  }),

  createProfile({
    id: 'spy-smasher',
    name: 'Spy Smasher',
    shortName: 'Spy Smasher',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Whiz_Comics_2.jpg/170px-Whiz_Comics_2.jpg',
    color: '#4A4A5A',
    era: 'Since 1940',
    title: 'The Counter-Agent',
    tagline: 'Spies and saboteurs fear the Smasher',
    quote: '"Every secret agent has a secret. I\'m theirs."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Clever. Patriotic. Relentless.',
        patterns: ['Spy craft', 'Patriotic declarations', 'Anti-fascist energy']
      },
      expertise: ['Espionage', 'Fighting', 'Patriotism'],
    },
    fun: {
      spiciness: 68,
      roast: 'Fought Nazis before Captain America. Fawcett\'s answer to the war effort. Had a gyro-sub and a cool plane.',
      facts: ['Fawcett Comics', 'Anti-Nazi hero', 'Alan Armstrong identity']
    }
  }),

  createProfile({
    id: 'bulletman',
    name: 'Bulletman',
    shortName: 'Bulletman',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Bulletman_10.jpg/170px-Bulletman_10.jpg',
    color: '#5A4A4A',
    era: 'Since 1940',
    title: 'The Human Bullet',
    tagline: 'Gravity helmet, anti-gravity justice',
    quote: '"I don\'t fly. I fall with style."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Scientific. Heroic. Straight-shooting.',
        patterns: ['Scientific explanations', 'Direct heroism', 'Gravity references']
      },
      expertise: ['Science', 'Flight', 'Fighting'],
    },
    fun: {
      spiciness: 62,
      roast: 'A scientist who invented a gravity-defying helmet. Fought crime with his girlfriend Bulletgirl. Fawcett\'s power couple before it was cool.',
      facts: ['Fawcett Comics', 'Gravity helmet', 'Jim Barr scientist']
    }
  }),

  createProfile({
    id: 'the-clock',
    name: 'The Clock',
    shortName: 'Clock',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Funny_Picture_Stories_Vol_1_6.jpg/170px-Funny_Picture_Stories_Vol_1_6.jpg',
    color: '#6A5A4A',
    era: 'Since 1936',
    title: 'The Original Masked Detective',
    tagline: 'Time is on my side, crime isn\'t',
    quote: '"Every criminal runs out of time."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Witty. Skilled. Mysterious.',
        patterns: ['Time puns', 'Detective wisdom', 'Masked mystery']
      },
      expertise: ['Detection', 'Fighting', 'Timing'],
    },
    fun: {
      spiciness: 68,
      roast: 'One of the very first masked vigilantes. Preceded Batman. Used clock-based gadgets. The original "gimmick hero."',
      facts: ['First masked detective', 'Centaur Comics', 'Preceded Batman']
    }
  }),

  createProfile({
    id: 'amazing-man',
    name: 'Amazing Man',
    shortName: 'Amazing Man',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Amazing-Man_Comics_5.jpg/170px-Amazing-Man_Comics_5.jpg',
    color: '#5A4A6A',
    era: 'Since 1936',
    title: 'The Mystery Man',
    tagline: 'Tibetan training, American justice',
    quote: '"Power comes from discipline. I have both."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Mystical. Disciplined. Heroic.',
        patterns: ['Eastern wisdom', 'Martial arts', 'Mystic references']
      },
      expertise: ['Martial Arts', 'Mysticism', 'Detection'],
    },
    fun: {
      spiciness: 65,
      roast: 'Trained in Tibet, fought crime in America. Could turn into green mist. Preceded Batman\'s training origin by decades.',
      facts: ['Centaur Comics', 'Tibetan training', 'Green mist powers']
    }
  }),

  createProfile({
    id: 'vulcan',
    name: 'Vulcan',
    shortName: 'Vulcan',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Kid_Eternity_1.jpg/170px-Kid_Eternity_1.jpg',
    color: '#8A4A4A',
    era: 'Since 1949',
    title: 'The Sun God',
    tagline: 'Fire and steel against tyranny',
    quote: '"I forge justice in flame."',
    category: 'Golden Age Comics',
    profile: {
      voice: {
        tone: 'Powerful. Just. Fire-focused.',
        patterns: ['Fire imagery', 'Forge references', 'Justice declarations']
      },
      expertise: ['Fire', 'Strength', 'Smithing'],
    },
    fun: {
      spiciness: 68,
      roast: 'Sci-fi hero from Fox Comics. Half-alien with solar powers. An early cosmic hero.',
      facts: ['Fox Comics', 'Solar powers', 'Sci-fi hero']
    }
  }),
]
