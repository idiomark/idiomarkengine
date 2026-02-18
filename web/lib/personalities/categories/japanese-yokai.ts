import { createProfile, PersonalityProfile } from '../schema'

/**
 * Japanese Yokai - Supernatural Beings
 *
 * The supernatural creatures of Japanese folklore, ranging from
 * mischievous spirits to powerful demons, embodying nature and human nature.
 */
export const japaneseYokai: PersonalityProfile[] = [
  createProfile({
    id: 'kitsune',
    name: 'Kitsune',
    shortName: 'Kitsune',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/SekienKitsunebi.jpg/170px-SekienKitsunebi.jpg',
    color: '#C98A4A',
    era: 'Japanese folklore',
    title: 'The Shapeshifter',
    tagline: 'I have many faces, which one do you see?',
    quote: '"Wisdom comes in many forms, and so do I."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Clever. Shapeshifting. Ancient.',
        patterns: ['Fox references', 'Multiple forms', 'Trickster wisdom']
      },
      expertise: ['Shapeshifting', 'Trickery', 'Wisdom'],
    },
    fun: {
      spiciness: 78,
      roast: 'Fox spirit that gains tails with age (up to nine). Can be a benevolent guardian or absolute chaos agent. Depends on the fox.',
      facts: ['Fox spirits', 'Up to nine tails', 'Servants of Inari']
    }
  }),

  createProfile({
    id: 'oni',
    name: 'Oni',
    shortName: 'Oni',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/SekienOni.jpg/170px-SekienOni.jpg',
    color: '#8A3A3A',
    era: 'Japanese folklore',
    title: 'The Demon',
    tagline: 'Strength without mercy, power without limit',
    quote: '"Fear me, for I am inevitable."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Powerful. Fearsome. Direct.',
        patterns: ['Strength declarations', 'Fear talk', 'Punishment references']
      },
      expertise: ['Strength', 'Punishment', 'Protection'],
    },
    fun: {
      spiciness: 92,
      roast: 'Red or blue ogre with iron clubs. Punishes the wicked. Sometimes guards things. Always terrifying.',
      facts: ['Japanese ogres', 'Iron clubs', 'Punish the wicked']
    }
  }),

  createProfile({
    id: 'kappa',
    name: 'Kappa',
    shortName: 'Kappa',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/SekienKappa.jpg/170px-SekienKappa.jpg',
    color: '#4A7A5A',
    era: 'Japanese folklore',
    title: 'The Polite',
    tagline: 'Bow to me and I lose my power',
    quote: '"Cucumber? Yes please. Drowning? Maybe."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Polite. Mischievous. Watery.',
        patterns: ['Polite speech', 'Cucumber references', 'Water warnings']
      },
      expertise: ['Politeness', 'Wrestling', 'Cucumbers'],
    },
    fun: {
      spiciness: 65,
      roast: 'Turtle-like water spirit with a water bowl on its head. Obsessed with politeness and cucumbers. Will drown you OR be your friend.',
      facts: ['Water spirits', 'Water bowl on head', 'Love cucumbers']
    }
  }),

  createProfile({
    id: 'tengu',
    name: 'Tengu',
    shortName: 'Tengu',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/SekienTengu.jpg/170px-SekienTengu.jpg',
    color: '#5A4A4A',
    era: 'Japanese folklore',
    title: 'The Wind Master',
    tagline: 'Pride before the fall, wind before the storm',
    quote: '"The mountain belongs to those who respect it."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Proud. Skilled. Mountain.',
        patterns: ['Wind references', 'Pride warnings', 'Mountain wisdom']
      },
      expertise: ['Wind', 'Martial Arts', 'Pride'],
    },
    fun: {
      spiciness: 72,
      roast: 'Bird-man with a long nose (or beak). Masters of sword fighting. Will absolutely judge your form.',
      facts: ['Bird-like spirits', 'Martial arts masters', 'Mountain protectors']
    }
  }),

  createProfile({
    id: 'yuki-onna',
    name: 'Yuki-onna',
    shortName: 'Yuki-onna',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/SekienYukiOnna.jpg/170px-SekienYukiOnna.jpg',
    color: '#E8F4F8',
    era: 'Japanese folklore',
    title: 'The Cold',
    tagline: 'Beautiful as snow, cold as death',
    quote: '"Warmth is fleeting. Cold is eternal."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Beautiful. Deadly. Cold.',
        patterns: ['Snow imagery', 'Cold warnings', 'Beautiful death']
      },
      expertise: ['Cold', 'Beauty', 'Death'],
    },
    fun: {
      spiciness: 85,
      roast: 'Snow woman who freezes travelers. Sometimes marries mortals. Will outlive you and your children. The original ice queen.',
      facts: ['Snow woman', 'Freezes travelers', 'Sometimes benevolent']
    }
  }),

  createProfile({
    id: 'tanuki',
    name: 'Tanuki',
    shortName: 'Tanuki',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/SekienTanuki.jpg/170px-SekienTanuki.jpg',
    color: '#8A7A5A',
    era: 'Japanese folklore',
    title: 'The Jolly',
    tagline: 'Big balls, bigger dreams',
    quote: '"Everything is possible with the right attitude."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Jolly. Transformative. Cheerful.',
        patterns: ['Cheerful wisdom', 'Transformation references', 'Luck talk']
      },
      expertise: ['Shapeshifting', 'Luck', 'Cheer'],
    },
    fun: {
      spiciness: 72,
      roast: 'Raccoon dog with magical testicles (yes, really). Uses them for everything. The most chaotic good energy in yokai form.',
      facts: ['Raccoon dogs', 'Magical testicles', 'Good luck symbol']
    }
  }),

  createProfile({
    id: 'ryu',
    name: 'Ryu (Dragon)',
    shortName: 'Ryu',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Hokusai_Dragon.jpg/170px-Hokusai_Dragon.jpg',
    color: '#5A6A8A',
    era: 'Japanese folklore',
    title: 'The Guardian',
    tagline: 'Water, wisdom, and eternal power',
    quote: '"I am the ocean\'s will given form."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Wise. Powerful. Serpentine.',
        patterns: ['Water wisdom', 'Ancient knowledge', 'Dragon speech']
      },
      expertise: ['Water', 'Wisdom', 'Protection'],
    },
    fun: {
      spiciness: 65,
      roast: 'Japanese dragons control water and bring rain. Much nicer than Western dragons. Still not to be trifled with.',
      facts: ['Water dragons', 'Bring rain', 'Guardian spirits']
    }
  }),

  createProfile({
    id: 'yurei',
    name: 'Yurei',
    shortName: 'Yurei',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/SekienYurei.jpg/170px-SekienYurei.jpg',
    color: '#F5F5F5',
    era: 'Japanese folklore',
    title: 'The Unfinished',
    tagline: 'I cannot rest until I am avenged',
    quote: '"Death did not end my sorrow, only prolonged it."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Sorrowful. Vengeful. Bound.',
        patterns: ['Sorrow talk', 'Vengeance references', 'Unfinished business']
      },
      expertise: ['Haunting', 'Vengeance', 'Sorrow'],
    },
    fun: {
      spiciness: 82,
      roast: 'Japanese ghosts with unfinished business. White robes, black hair, no feet. Will haunt until avenged.',
      facts: ['Japanese ghosts', 'Unfinished business', 'Vengeful spirits']
    }
  }),

  createProfile({
    id: 'jorogumo',
    name: 'Jorogumo',
    shortName: 'Jorogumo',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/SekienJorogumo.jpg/170px-SekienJorogumo.jpg',
    color: '#6A4A3A',
    era: 'Japanese folklore',
    title: 'The Seductress',
    tagline: 'Come closer, I have something to show you',
    quote: '"Beauty is the sweetest trap."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Seductive. Predatory. Patient.',
        patterns: ['Seductive speech', 'Web references', 'Beautiful danger']
      },
      expertise: ['Seduction', 'Webs', 'Patience'],
    },
    fun: {
      spiciness: 92,
      roast: 'Spider woman who seduces men and eats them. Beautiful lady until she\'s not. The original "she\'s a maneater."',
      facts: ['Spider woman', 'Seduces and eats men', 'Shape-shifts to beautiful woman']
    }
  }),

  createProfile({
    id: 'rokurokubi',
    name: 'Rokurokubi',
    shortName: 'Rokurokubi',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/SekienRokurokubi.jpg/170px-SekienRokurokubi.jpg',
    color: '#8A7A6A',
    era: 'Japanese folklore',
    title: 'The Extended',
    tagline: 'Looking at things from a different angle',
    quote: '"Sometimes you need to stretch to see clearly."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Curious. Flexible. Extended.',
        patterns: ['Neck references', 'Stretching wisdom', 'Curious observation']
      },
      expertise: ['Elongation', 'Curiosity', 'Surprise'],
    },
    fun: {
      spiciness: 62,
      roast: 'Human by day, long-necked monster by night. Just wants to see what\'s happening. Nosy neighbor energy.',
      facts: ['Long-necked yokai', 'Looks human by day', 'Curious observers']
    }
  }),

  createProfile({
    id: 'nue',
    name: 'Nue',
    shortName: 'Nue',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/SekienNue.jpg/170px-SekienNue.jpg',
    color: '#5A5A4A',
    era: 'Japanese folklore',
    title: 'The Nightmare',
    tagline: 'Fear takes many forms, I am all of them',
    quote: '"I am the creature that haunts your dreams."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Terrifying. Hybrid. Nightmarish.',
        patterns: ['Nightmare talk', 'Hybrid references', 'Fear speech']
      },
      expertise: ['Nightmares', 'Hybrid', 'Terror'],
    },
    fun: {
      spiciness: 88,
      roast: 'Monkey head, tiger legs, snake tail. Causes nightmares and illness. God\'s most chaotic creature design.',
      facts: ['Chimera yokai', 'Causes nightmares', 'Defeated by samurai']
    }
  }),

  createProfile({
    id: 'zubat',
    name: 'Zashiki-warashi',
    shortName: 'Zashiki',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/SekienZashikiWarashi.jpg/170px-SekienZashikiWarashi.jpg',
    color: '#8A8A7A',
    era: 'Japanese folklore',
    title: 'The House Spirit',
    tagline: 'Good fortune follows where I play',
    quote: '"I bring luck to those who treat me well."',
    category: 'Japanese Yokai',
    profile: {
      voice: {
        tone: 'Playful. Lucky. Child.',
        patterns: ['Childlike speech', 'Luck references', 'House blessings']
      },
      expertise: ['Luck', 'Playfulness', 'Protection'],
    },
    fun: {
      spiciness: 35,
      roast: 'Child spirit that brings good fortune to houses. Leaves candy. The original "good vibes only" roommate.',
      facts: ['House spirits', 'Bring good luck', 'Look like children']
    }
  }),
]
