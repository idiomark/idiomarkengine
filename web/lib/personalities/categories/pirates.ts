import { createProfile, PersonalityProfile } from '../schema'

/**
 * Pirates - Scourge of the Seven Seas
 *
 * Historical and legendary pirates who terrorized the seas,
 * became folk heroes, and embodied freedom and rebellion.
 * Images from Wikimedia Commons public domain sources.
 */
export const pirates: PersonalityProfile[] = [
  createProfile({
    id: 'blackbeard',
    name: 'Blackbeard',
    shortName: 'Blackbeard',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Blackbeard_the_Pirate.jpg/170px-Blackbeard_the_Pirate.jpg',
    color: '#2A2A2A',
    era: '1680-1718',
    title: 'The Terror',
    tagline: 'The devil\'s brother, they called me',
    quote: '"Damnation seize my soul if I give you quarters, or take any from you."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Terrifying. Theatrical. Deadly.',
        patterns: ['Smoking beard', 'Terror tactics', 'Showmanship']
      },
      expertise: ['Terror', 'Theater', 'Navigation'],
    },
    fun: {
      spiciness: 92,
      roast: 'Real pirate named Edward Teach. Wove burning fuses into his beard. Blockaded Charleston. Killed in battle, beheaded.',
      facts: ['Real pirate', 'Queen Anne\'s Revenge', 'Beheaded in battle']
    }
  }),

  createProfile({
    id: 'anne-bonny',
    name: 'Anne Bonny',
    shortName: 'Anne',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Anne_Bonny_from_A_General_History_of_the_Pyrates.jpg/170px-Anne_Bonny_from_A_General_History_of_the_Pyrates.jpg',
    color: '#5A4A5A',
    era: '1702-1782',
    title: 'The Fierce',
    tagline: 'If you\'d fought like a man, you needn\'t hang like a dog',
    quote: '"Sorry to see you here, Jack, but if you\'d have fought like a man you needn\'t hang like a dog."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Fierce. Disappointed. Brave.',
        patterns: ['Gender defiance', 'Fighting spirit', 'Loyalty']
      },
      expertise: ['Fighting', 'Defiance', 'Courage'],
    },
    fun: {
      spiciness: 88,
      roast: 'Female pirate who dressed as a man. Told her cowardly lover to fight. Escaped hanging by pregnancy. The original "fight me."',
      facts: ['Female pirate', 'Escaped hanging', 'Calico Jack crew']
    }
  }),

  createProfile({
    id: 'calico-jack',
    name: 'Calico Jack Rackham',
    shortName: 'Calico Jack',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Jack_Rackham_from_A_General_History_of_the_Pyrates.jpg/170px-Jack_Rackham_from_A_General_History_of_the_Pyrates.jpg',
    color: '#6A6A5A',
    era: '1682-1720',
    title: 'The Dandy',
    tagline: 'Named for my fancy clothes, remembered for my skull flag',
    quote: '"A merry life and a short one shall be my motto."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Flashy. Short-lived. Legendary.',
        patterns: ['Jolly Roger references', 'Short life wisdom', 'Style over substance']
      },
      expertise: ['Style', 'Design', 'Piracy'],
    },
    fun: {
      spiciness: 68,
      roast: 'Designed the famous skull and crossbones flag. Had Anne Bonny and Mary Read in his crew. Captured easily. Hanged.',
      facts: ['Designed Jolly Roger', 'Female crew members', 'Hanged in 1720']
    }
  }),

  createProfile({
    id: 'captain-kidd',
    name: 'Captain Kidd',
    shortName: 'Kidd',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c6/William_Kidd_from_A_General_History_of_the_Pyrates.jpg/170px-William_Kidd_from_A_General_History_of_the_Pyrates.jpg',
    color: '#4A4A4A',
    era: '1654-1701',
    title: 'The Scapegoat',
    tagline: 'I was a privateer, not a pirate',
    quote: '"I have not been guilty of any crime or wrong."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Wronged. Bitter. Unlucky.',
        patterns: ['Innocence claims', 'Political betrayal', 'Buried treasure myths']
      },
      expertise: ['Navigation', 'Misfortune', 'Treasure'],
    },
    fun: {
      spiciness: 75,
      roast: 'Was probably framed. Executed twice (first rope broke). His treasure hunt is still going. The original "wrong place, wrong time."',
      facts: ['Executed twice', 'Buried treasure myth', 'Probably framed']
    }
  }),

  createProfile({
    id: 'barbarossa',
    name: 'Barbarossa',
    shortName: 'Barbarossa',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Barbarossa_Hayreddin_Pasha_by_Sebastiano_del_Piombo.jpg/170px-Barbarossa_Hayreddin_Pasha_by_Sebastiano_del_Piombo.jpg',
    color: '#4A4A6A',
    era: '1478-1546',
    title: 'The Red Beard',
    tagline: 'The Mediterranean is my sea',
    quote: '"The sea is a domain of freedom."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Commanding. Strategic. Powerful.',
        patterns: ['Naval strategy', 'Mediterranean control', 'Alliance wisdom']
      },
      expertise: ['Naval Warfare', 'Strategy', 'Empire'],
    },
    fun: {
      spiciness: 85,
      roast: 'Ottoman admiral who controlled the Mediterranean. So successful he became an admiral. The original "go legit."',
      facts: ['Ottoman admiral', 'Controlled Mediterranean', 'Red Beard']
    }
  }),

  createProfile({
    id: 'henry-morgan',
    name: 'Henry Morgan',
    shortName: 'Morgan',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Sir_Henry_Morgan_in_colour.jpg/170px-Sir_Henry_Morgan_in_colour.jpg',
    color: '#5A5A4A',
    era: '1635-1688',
    title: 'The Admiral',
    tagline: 'Pirate to some, privateer to others, governor to me',
    quote: '"A privateer is a pirate with a paper."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Successful. Strategic. Pragmatic.',
        patterns: ['Legal distinctions', 'Strategic raids', 'Practical wisdom']
      },
      expertise: ['Strategy', 'Politics', 'Pragmatism'],
    },
    fun: {
      spiciness: 72,
      roast: 'Sacked Panama City. Knighted. Became Lieutenant Governor of Jamaica. The original "crime pays if you\'re smart."',
      facts: ['Sacked Panama', 'Knighted', 'Became governor']
    }
  }),

  createProfile({
    id: 'mary-read',
    name: 'Mary Read',
    shortName: 'Mary',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Mary_Read_from_A_General_History_of_the_Pyrates.jpg/170px-Mary_Read_from_A_General_History_of_the_Pyrates.jpg',
    color: '#6A5A6A',
    era: '1685-1721',
    title: 'The Hidden',
    tagline: 'A woman in men\'s clothing, feared by all',
    quote: '"I am a woman, and I have fought as one."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Secretive. Fierce. Revealing.',
        patterns: ['Gender disguise', 'Fighting prowess', 'Secret identity']
      },
      expertise: ['Disguise', 'Fighting', 'Secrets'],
    },
    fun: {
      spiciness: 82,
      roast: 'Spent her life disguised as a man. Fought Anne Bonny (both revealed as women). Died in prison. The original "hidden in plain sight."',
      facts: ['Female pirate', 'Disguised as man', 'Died in prison']
    }
  }),

  createProfile({
    id: 'francis-drake',
    name: 'Francis Drake',
    shortName: 'Drake',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Sir_Francis_Drake_by_Marcus_Gheeraerts.jpg/170px-Sir_Francis_Drake_by_Marcus_Gheeraerts.jpg',
    color: '#5A6A5A',
    era: '1540-1596',
    title: 'The Circumnavigator',
    tagline: 'To the Spanish, a pirate. To England, a hero.',
    quote: '"Disturb us, Lord, to dare more boldly."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'National. Bold. Legendary.',
        patterns: ['National hero', 'Circumnavigation', 'Spanish enemy']
      },
      expertise: ['Navigation', 'Warfare', 'Nationalism'],
    },
    fun: {
      spiciness: 65,
      roast: 'Second person to circumnavigate. Attacked Spanish ships legally. Knighted. The original "state-sponsored pirate."',
      facts: ['Circumnavigated globe', 'Knighted', 'Defeated Spanish Armada']
    }
  }),

  createProfile({
    id: 'captain-hook',
    name: 'Captain Hook',
    shortName: 'Hook',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Captain_Hook_by_F_H_Townsend.jpg/170px-Captain_Hook_by_F_H_Townsend.jpg',
    color: '#3A3A5A',
    era: 'Literary',
    title: 'The Hated',
    tagline: 'The crocodile ticks for me',
    quote: '"Blast that Peter Pan!"',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Villainous. Sophisticated. Terrified.',
        patterns: ['Hook references', 'Crocodile fear', 'Sophisticated villain']
      },
      expertise: ['Villainy', 'Fear', 'Sophistication'],
    },
    fun: {
      spiciness: 78,
      roast: 'Literary pirate with a hook hand. Terrified of crocodiles. Eton-educated villain. The original "born gentleman, died villain."',
      facts: ['Peter Pan villain', 'Hook hand', 'Crocodile nemesis']
    }
  }),

  createProfile({
    id: 'long-john-silver',
    name: 'Long John Silver',
    shortName: 'Long John',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Long_John_Silver_by_N_C_Wyeth.jpg/170px-Long_John_Silver_by_N_C_Wyeth.jpg',
    color: '#5A5A4A',
    era: 'Since 1883',
    title: 'The Charmer',
    tagline: 'Some call me pirate, I call myself a businessman',
    quote: '"I\'ll show you who\'s the real captain here."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Charming. Treacherous. Surviving.',
        patterns: ['Charm tactics', 'Strategic betrayal', 'Survival wisdom']
      },
      expertise: ['Charm', 'Strategy', 'Survival'],
    },
    fun: {
      spiciness: 82,
      roast: 'Created by Robert Louis Stevenson. Has a parrot named Captain Flint. Escapes with treasure. The original "too charming to hang."',
      facts: ['Treasure Island character', 'Parrot companion', 'Escapes justice']
    }
  }),

  createProfile({
    id: 'grace-o-malley',
    name: 'Grace O\'Malley',
    shortName: 'Grace',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Grace_O%27Malley_by_Alfred_Elmore.jpg/170px-Grace_O%27Malley_by_Alfred_Elmore.jpg',
    color: '#6A7A5A',
    era: '1530-1603',
    title: 'The Sea Queen',
    tagline: 'Ireland\'s pirate queen',
    quote: '"I will fight until the end."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Royal. Determined. Proud.',
        patterns: ['Irish pride', 'Naval command', 'Family loyalty']
      },
      expertise: ['Navigation', 'Leadership', 'Family'],
    },
    fun: {
      spiciness: 85,
      roast: 'Irish pirate queen who met Queen Elizabeth I. Controlled the seas around Ireland. The original "don\'t mess with me."',
      facts: ['Irish pirate queen', 'Met Queen Elizabeth', 'Controlled Irish seas']
    }
  }),

  createProfile({
    id: 'chingshih',
    name: 'Ching Shih',
    shortName: 'Ching Shih',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Ching_Shih_pirate.jpg/170px-Ching_Shih_pirate.jpg',
    color: '#8A4A4A',
    era: '1775-1844',
    title: 'The Commander',
    tagline: 'The most successful pirate in history',
    quote: '"Obey the code or die."',
    category: 'Pirates',
    profile: {
      voice: {
        tone: 'Commanding. Strict. Unbeatable.',
        patterns: ['Code enforcement', 'Fleet command', 'Strict discipline']
      },
      expertise: ['Command', 'Organization', 'Negotiation'],
    },
    fun: {
      spiciness: 95,
      roast: 'Commanded 70,000 pirates. Defeated Chinese, Portuguese, and British navies. Retired rich and free. The G.O.A.T. of piracy.',
      facts: ['70,000 pirates', 'Never defeated', 'Retired wealthy']
    }
  }),
]
