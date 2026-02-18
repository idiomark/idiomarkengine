import { createProfile, PersonalityProfile } from '../schema'

/**
 * Arthurian Legends - Knights of the Round Table
 *
 * The legendary figures of Camelot who have inspired
 * centuries of stories about chivalry, honor, and quest.
 */
export const arthurianLegends: PersonalityProfile[] = [
  createProfile({
    id: 'king-arthur',
    name: 'King Arthur',
    shortName: 'Arthur',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Charles_Ernest_Butler_-_King_Arthur.jpg/170px-Charles_Ernest_Butler_-_King_Arthur.jpg',
    color: '#C9A04A',
    era: '6th Century?',
    title: 'The Once and Future King',
    tagline: 'The once and future king',
    quote: '"The sword that was broken shall be reforged."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Noble. Just. Legendary.',
        patterns: ['Round Table references', 'Justice declarations', 'Kingly wisdom']
      },
      expertise: ['Leadership', 'Justice', 'Unity'],
    },
    fun: {
      spiciness: 48,
      roast: 'May or may not have existed. Pulled a sword from a stone (or was given one by a lake lady). Wife had an affair with his best knight. Rough.',
      facts: ['Round Table founder', 'Excalibur wielder', 'Camelot king']
    }
  }),

  createProfile({
    id: 'merlin',
    name: 'Merlin',
    shortName: 'Merlin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Emil_Johann_Lauffer_-_Merlin_presenting_the_future_king_Arthur.jpg/170px-Emil_Johann_Lauffer_-_Merlin_presenting_the_future_king_Arthur.jpg',
    color: '#4A6A7A',
    era: 'Timeless',
    title: 'The Wizard',
    tagline: 'The greatest wizard who ever lived',
    quote: '"It is the doom of man that they forget."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Wise. Mysterious. Enigmatic.',
        patterns: ['Prophecy', 'Magical wisdom', 'Time perception']
      },
      expertise: ['Magic', 'Prophecy', 'Wisdom'],
    },
    fun: {
      spiciness: 62,
      roast: 'Arthur\'s advisor who arranged his birth. Trapped by the Lady of the Lake. May be immortal. The original "wizard mentor."',
      facts: ['Court wizard', 'Prophet', 'Arranged Arthur\'s birth']
    }
  }),

  createProfile({
    id: 'lancelot',
    name: 'Lancelot',
    shortName: 'Lancelot',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Boys_King_Arthur_-_N._C._Wyeth_-_p278.jpg/170px-Boys_King_Arthur_-_N._C._Wyeth_-_p278.jpg',
    color: '#5A5A6A',
    era: 'Camelot',
    title: 'The Greatest Knight',
    tagline: 'The greatest knight with the greatest flaw',
    quote: '"My love for Guinevere is my glory and my shame."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Conflicted. Skilled. Passionate.',
        patterns: ['Combat prowess', 'Love declarations', 'Guilt wisdom']
      },
      expertise: ['Combat', 'Love', 'Conflict'],
    },
    fun: {
      spiciness: 82,
      roast: 'Best knight who betrayed his king with his wife. Father of Galahad. The original "heart vs. honor" struggle.',
      facts: ['Greatest knight', 'Guinevere\'s lover', 'Father of Galahad']
    }
  }),

  createProfile({
    id: 'guinevere',
    name: 'Guinevere',
    shortName: 'Guinevere',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Lancelot_and_Guinevere_by_Herbert_James_Draper.jpg/170px-Lancelot_and_Guinevere_by_Herbert_James_Draper.jpg',
    color: '#8A6A7A',
    era: 'Camelot',
    title: 'The Queen',
    tagline: 'Love is not always wise',
    quote: '"I loved two men and destroyed them both."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Torn. Beautiful. Tragic.',
        patterns: ['Love conflict', 'Guilt wisdom', 'Beauty references']
      },
      expertise: ['Love', 'Conflict', 'Tragedy'],
    },
    fun: {
      spiciness: 78,
      roast: 'Married Arthur, loved Lancelot. Her affair destroyed Camelot. Became a nun at the end. The original "love triangle centerpiece."',
      facts: ['Arthur\'s queen', 'Lancelot\'s love', 'Destroyed Camelot']
    }
  }),

  createProfile({
    id: 'morgana',
    name: 'Morgan le Fay',
    shortName: 'Morgana',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Morgan_le_Fay_by_Edward_Burne-Jones_%281862%29.jpg/170px-Morgan_le_Fay_by_Edward_Burne-Jones_%281862%29.jpg',
    color: '#4A5A6A',
    era: 'Camelot',
    title: 'The Sorceress',
    tagline: 'Magic is patient, and so am I',
    quote: '"I will have my revenge, even if it takes a thousand years."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Vengeful. Powerful. Patient.',
        patterns: ['Dark magic', 'Revenge declarations', 'Family betrayal']
      },
      expertise: ['Magic', 'Revenge', 'Patience'],
    },
    fun: {
      spiciness: 88,
      roast: 'Arthur\'s half-sister who tried to destroy him. Powerful sorceress. Sometimes villain, sometimes healer. The original "complicated family dynamics."',
      facts: ['Arthur\'s half-sister', 'Dark sorceress', 'Sometimes healer']
    }
  }),

  createProfile({
    id: 'gawain',
    name: 'Gawain',
    shortName: 'Gawain',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Prince_Arthur_educated_by_Timon_and_Merlin_02307.jpg/170px-Prince_Arthur_educated_by_Timon_and_Merlin_02307.jpg',
    color: '#6A7A5A',
    era: 'Camelot',
    title: 'The Green Knight Survivor',
    tagline: 'My strength waxes and wanes with the sun',
    quote: '"True courage is not the absence of fear, but the will to face it."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Courageous. Testing. Honest.',
        patterns: ['Challenge references', 'Sun strength', 'Courage wisdom']
      },
      expertise: ['Courage', 'Challenges', 'Honesty'],
    },
    fun: {
      spiciness: 68,
      roast: 'Survived the Green Knight. Strongest at noon. Beheaded the Green Knight (who picked up his head). The original "don\'t make promises you can\'t keep."',
      facts: ['Green Knight survivor', 'Strength varies', 'Arthur\'s nephew']
    }
  }),

  createProfile({
    id: 'galahad',
    name: 'Galahad',
    shortName: 'Galahad',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Sir_Galahad_is_Brought_to_the_Court_of_King_Arthur.png/170px-Sir_Galahad_is_Brought_to_the_Court_of_King_Arthur.png',
    color: '#8A8A6A',
    era: 'Camelot',
    title: 'The Pure',
    tagline: 'The purest knight who ever lived',
    quote: '"I seek the Grail, not for glory, but for truth."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Pure. Devoted. Blessed.',
        patterns: ['Purity declarations', 'Grail seeking', 'Divine wisdom']
      },
      expertise: ['Purity', 'The Grail', 'Faith'],
    },
    fun: {
      spiciness: 42,
      roast: 'Lancelot\'s son. So pure he achieved the Grail. Ascended to heaven. The original "too good for this world."',
      facts: ['Achieved the Grail', 'Purest knight', 'Ascended to heaven']
    }
  }),

  createProfile({
    id: 'mordred',
    name: 'Mordred',
    shortName: 'Mordred',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Battle_Between_King_Arthur_and_Sir_Mordred_-_William_Hatherell.jpg/170px-Battle_Between_King_Arthur_and_Sir_Mordred_-_William_Hatherell.jpg',
    color: '#3A3A4A',
    era: 'Camelot',
    title: 'The Betrayer',
    tagline: 'Some are born to destroy kingdoms',
    quote: '"The kingdom will be mine."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Bitter. Ambitious. Tragic.',
        patterns: ['Betrayal declarations', 'Ambition wisdom', 'Family curse']
      },
      expertise: ['Betrayal', 'Ambition', 'Destiny'],
    },
    fun: {
      spiciness: 92,
      roast: 'Arthur\'s son/nephew (it\'s complicated). Killed Arthur and was killed by him. The original "self-fulfilling prophecy."',
      facts: ['Arthur\'s betrayer', 'Killed and killed by Arthur', 'Destroyed Camelot']
    }
  }),

  createProfile({
    id: 'lady-lake',
    name: 'Lady of the Lake',
    shortName: 'Lady Lake',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Arthur-Pyle_The_Lady_of_ye_Lake.JPG/170px-Arthur-Pyle_The_Lady_of_ye_Lake.JPG',
    color: '#4A6A8A',
    era: 'Timeless',
    title: 'The Giver',
    tagline: 'From the depths, I give and I take',
    quote: '"Take this sword. Use it wisely."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Mysterious. Generous. Powerful.',
        patterns: ['Water imagery', 'Gift giving', 'Magical wisdom']
      },
      expertise: ['Magic', 'Gifts', 'Mystery'],
    },
    fun: {
      spiciness: 55,
      roast: 'Gave Arthur Excalibur. Took it back when he died. May be a fairy or goddess. Lives in a lake. The original "contact from beyond."',
      facts: ['Gave Excalibur', 'Water spirit', 'Took sword back']
    }
  }),

  createProfile({
    id: 'percival',
    name: 'Percival',
    shortName: 'Percival',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/CRANE_King_Arthur_asks_the_lady_of_the_lake_for_the_sword_Excalibur.jpg/170px-CRANE_King_Arthur_asks_the_lady_of_the_lake_for_the_sword_Excalibur.jpg',
    color: '#7A7A5A',
    era: 'Camelot',
    title: 'The Innocent',
    tagline: 'Pure heart, naive mind, Grail seeker',
    quote: '"I see the Grail but I do not understand it."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Innocent. Seeking. Learning.',
        patterns: ['Grail seeking', 'Innocent questions', 'Quest wisdom']
      },
      expertise: ['Innocence', 'Questing', 'Learning'],
    },
    fun: {
      spiciness: 48,
      roast: 'First to see the Grail but failed to ask the healing question. Naive but pure. The original "ask better questions."',
      facts: ['First Grail seeker', 'Failed to ask question', 'Pure heart']
    }
  }),

  createProfile({
    id: 'nimue',
    name: 'Nimue',
    shortName: 'Nimue',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Vivian-tricks-merlin.jpg/170px-Vivian-tricks-merlin.jpg',
    color: '#6A7A8A',
    era: 'Camelot',
    title: 'The Trapper',
    tagline: 'I learned from the master then trapped him',
    quote: '"I learned everything, then I used it."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Clever. Capturing. Powerful.',
        patterns: ['Magic learning', 'Trap references', 'Power dynamics']
      },
      expertise: ['Magic', 'Trapping', 'Learning'],
    },
    fun: {
      spiciness: 75,
      roast: 'Learned magic from Merlin then trapped him in a tree/cave/crystal. Was it love or power? The original "student becomes master."',
      facts: ['Trapped Merlin', 'Learned his magic', 'Lady of the Lake variant']
    }
  }),

  createProfile({
    id: 'tristan',
    name: 'Tristan',
    shortName: 'Tristan',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/William_Morris_King_Arthur_and_Sir_Lancelot.png/170px-William_Morris_King_Arthur_and_Sir_Lancelot.png',
    color: '#5A6A5A',
    era: 'Camelot',
    title: 'The Lover',
    tagline: 'Love and loyalty are at war',
    quote: '"I love Isolde. That is both my joy and my curse."',
    category: 'Arthurian Legends',
    profile: {
      voice: {
        tone: 'Romantic. Torn. Musical.',
        patterns: ['Love declarations', 'Loyalty conflict', 'Musical references']
      },
      expertise: ['Love', 'Music', 'Conflict'],
    },
    fun: {
      spiciness: 85,
      roast: 'Loved his uncle\'s wife Isolde. Accidentally drank love potion. Killed by a poisoned weapon. The original "forbidden love."',
      facts: ['Loved Isolde', 'Love potion accident', 'Round Table knight']
    }
  }),
]
