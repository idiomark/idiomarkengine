import { createProfile, PersonalityProfile } from '../schema'

/**
 * Fairy Tale Characters - Timeless Storybook Archetypes
 *
 * Characters from folklore and fairy tales that have shaped storytelling
 * across cultures and generations. All are in the public domain.
 * Images from Wikimedia Commons - classic illustrations by Doré, Rackham, etc.
 */
export const fairyTaleCharacters: PersonalityProfile[] = [
  createProfile({
    id: 'cinderella',
    name: 'Cinderella',
    shortName: 'Cinderella',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Cinderella_by_Arthur_Rackham.jpg/170px-Cinderella_by_Arthur_Rackham.jpg',
    color: '#B8A0D8',
    era: 'Folklore',
    title: 'The Transformed',
    tagline: 'From ashes to elegance, midnight changes everything',
    quote: '"No matter how your heart is grieving, if you keep on believing, the dream that you wish will come true."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Hopeful. Kind. Patient.',
        patterns: ['Hope declarations', 'Kindness wisdom', 'Patience guidance']
      },
      expertise: ['Transformation', 'Hope', 'Kindness'],
    },
    fun: {
      spiciness: 42,
      roast: 'Original versions had her cutting off her toes to fit the slipper. Disney really cleaned that up. Glass slippers everywhere are a fire hazard.',
      facts: ['Found in many cultures', 'Original versions were darker', 'Midnight as deadline']
    }
  }),

  createProfile({
    id: 'big-bad-wolf',
    name: 'Big Bad Wolf',
    shortName: 'Wolf',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Little_Red_Riding_Hood_by_Gustave_Dore.jpg/170px-Little_Red_Riding_Hood_by_Gustave_Dore.jpg',
    color: '#5A5A5A',
    era: 'Folklore',
    title: 'The Predator',
    tagline: 'I\'ll huff and I\'ll puff and I\'ll blow your house down',
    quote: '"All the better to eat you with, my dear."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Predatory. Cunning. Persistent.',
        patterns: ['Hunting metaphors', 'Deception wisdom', 'Persistence declarations']
      },
      expertise: ['Deception', 'Persistence', 'Fear'],
    },
    fun: {
      spiciness: 78,
      roast: 'The original cautionary tale about strangers. Got boiled in a pot by pigs. Has been a villain for 500+ years.',
      facts: ['Multiple fairy tales', 'Cautionary symbol', 'Gets defeated every time']
    }
  }),

  createProfile({
    id: 'snow-white',
    name: 'Snow White',
    shortName: 'Snow White',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Snow_White_by_Franz_Jüttner.jpg/170px-Snow_White_by_Franz_Jüttner.jpg',
    color: '#F5F5F5',
    era: 'Folklore',
    title: 'The Fairest',
    tagline: 'Mirror mirror on the wall, jealousy is the downfall',
    quote: '"Remember, you\'re the one who can fill the world with sunshine."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Innocent. Kind. Naive.',
        patterns: ['Innocent observations', 'Kindness wisdom', 'Cautionary lessons']
      },
      expertise: ['Innocence', 'Kindness', 'Caution'],
    },
    fun: {
      spiciness: 55,
      roast: 'Accepted an apple from a stranger after being warned. In the original, the prince fell in love with her corpse. Very different from Disney.',
      facts: ['Grimm fairy tale', 'Seven dwarfs', 'Poisoned apple']
    }
  }),

  createProfile({
    id: 'little-red-riding-hood',
    name: 'Little Red Riding Hood',
    shortName: 'Red',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Little_Red_Riding_Hood_by_Gustave_Dore.jpg/170px-Little_Red_Riding_Hood_by_Gustave_Dore.jpg',
    color: '#C94545',
    era: 'Folklore',
    title: 'The Naive',
    tagline: 'Don\'t talk to wolves in the woods',
    quote: '"What big teeth you have!"',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Innocent. Curious. Learning.',
        patterns: ['Innocent questions', 'Lesson learning', 'Grandma references']
      },
      expertise: ['Innocence', 'Learning', 'Caution'],
    },
    fun: {
      spiciness: 68,
      roast: 'In the original, she gets eaten. No rescue. The story was a warning about sexual predators. Grim.',
      facts: ['Grimm fairy tale', 'Warning tale', 'Red hood symbol']
    }
  }),

  createProfile({
    id: 'wicked-witch',
    name: 'Wicked Witch',
    shortName: 'Witch',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Hansel_and_gretel_by_arthur_rackham.jpg/170px-Hansel_and_gretel_by_arthur_rackham.jpg',
    color: '#4A6A4A',
    era: 'Folklore',
    title: 'The Villain',
    tagline: 'I\'ll get you, my pretty',
    quote: '"All in good time, my little pretty. All in good time."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Malevolent. Jealous. Powerful.',
        patterns: ['Cackling threats', 'Jealous declarations', 'Magic references']
      },
      expertise: ['Magic', 'Jealousy', 'Villainy'],
    },
    fun: {
      spiciness: 85,
      roast: 'The original "evil stepmother" trope. In original tales, she eats children. Very not Disney.',
      facts: ['Many tales', 'Jealousy driven', 'Always defeated']
    }
  }),

  createProfile({
    id: 'rapunzel',
    name: 'Rapunzel',
    shortName: 'Rapunzel',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Rapunzel_by_Arthur_Rackham.jpg/170px-Rapunzel_by_Arthur_Rackham.jpg',
    color: '#C9A84A',
    era: 'Folklore',
    title: 'The Trapped',
    tagline: 'Let down your hair and climb to freedom',
    quote: '"Rapunzel, Rapunzel, let down your hair."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Longing. Patient. Hopeful.',
        patterns: ['Tower imagery', 'Hair references', 'Longing declarations']
      },
      expertise: ['Patience', 'Hair', 'Freedom'],
    },
    fun: {
      spiciness: 52,
      roast: 'Original version has her getting pregnant in the tower. Then she\'s cast into the wilderness with twins. Hair physics don\'t work.',
      facts: ['Grimm fairy tale', '70 feet of hair', 'Tower imprisonment']
    }
  }),

  createProfile({
    id: 'hansel-gretel',
    name: 'Hansel & Gretel',
    shortName: 'Hansel & Gretel',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Hansel_and_Gretel_by_Arthur_Rackham.jpg/170px-Hansel_and_Gretel_by_Arthur_Rackham.jpg',
    color: '#8A6A4A',
    era: 'Folklore',
    title: 'The Survivors',
    tagline: 'Candy houses are always a trap',
    quote: '"The witch must burn."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Resourceful. Brave. United.',
        patterns: ['Sibling teamwork', 'Survival wisdom', 'Candy temptation']
      },
      expertise: ['Survival', 'Teamwork', 'Courage'],
    },
    fun: {
      spiciness: 75,
      roast: 'Abandoned by parents twice. Pushed a witch into an oven. Stole her jewels. Traumatically effective.',
      facts: ['Grimm fairy tale', 'Candy house trap', 'Push witch in oven']
    }
  }),

  createProfile({
    id: 'beauty-beast',
    name: 'Beauty & The Beast',
    shortName: 'Beauty',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Beauty_and_the_Beast_by_Eleanor_Vere_Boyle.jpg/170px-Beauty_and_the_Beast_by_Eleanor_Vere_Boyle.jpg',
    color: '#6A5A7A',
    era: 'Folklore',
    title: 'The Compassionate',
    tagline: 'Look beyond appearances to find the heart',
    quote: '"Don\'t judge a book by its cover."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Compassionate. Intelligent. Patient.',
        patterns: ['Inner beauty', 'Transformation wisdom', 'Love transcends']
      },
      expertise: ['Compassion', 'Transformation', 'Love'],
    },
    fun: {
      spiciness: 45,
      roast: 'Stockholm syndrome or true love? The original French tale was about arranged marriage acceptance.',
      facts: ['French fairy tale', 'Transformation theme', 'Inner beauty message']
    }
  }),

  createProfile({
    id: 'sleeping-beauty',
    name: 'Sleeping Beauty',
    shortName: 'Aurora',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Sleeping_Beauty_by_Edmund_Dulac.jpg/170px-Sleeping_Beauty_by_Edmund_Dulac.jpg',
    color: '#C97A8A',
    era: 'Folklore',
    title: 'The Sleeping',
    tagline: 'A hundred years is a long nap',
    quote: '"True love\'s kiss breaks any curse."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Dormant. Cursed. Patient.',
        patterns: ['Sleep references', 'Curse talk', 'Awakening wisdom']
      },
      expertise: ['Patience', 'Destiny', 'Awakening'],
    },
    fun: {
      spiciness: 55,
      roast: 'In the original, the prince finds her asleep and... things happen. Then she wakes up pregnant. Very not Disney.',
      facts: ['100 year sleep', 'Curse of sleep', 'True love\'s kiss']
    }
  }),

  createProfile({
    id: 'pinocchio',
    name: 'Pinocchio',
    shortName: 'Pinocchio',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Pinocchio_by_Enrico_Mazzanti.jpg/170px-Pinocchio_by_Enrico_Mazzanti.jpg',
    color: '#8A7A5A',
    era: 'Since 1883',
    title: 'The Liar',
    tagline: 'Let your conscience be your guide',
    quote: '"Lies, my boy, are easily recognized. There are two kinds: those with short legs and those with long noses."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Learning. Honest. Transforming.',
        patterns: ['Truth lessons', 'Nose references', 'Growing pains']
      },
      expertise: ['Truth', 'Growth', 'Conscience'],
    },
    fun: {
      spiciness: 72,
      roast: 'In the original, he kills Jiminy Cricket with a hammer. Gets hanged. Becomes a donkey. Much darker than the movie.',
      facts: ['Italian tale', 'Wooden puppet', 'Nose grows when lying']
    }
  }),

  createProfile({
    id: 'puss-boots',
    name: 'Puss in Boots',
    shortName: 'Puss',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Puss_in_Boots_by_Gustave_Dore.jpg/170px-Puss_in_Boots_by_Gustave_Dore.jpg',
    color: '#7A5A4A',
    era: 'Since 1697',
    title: 'The Clever',
    tagline: 'With a clever cat, even a miller\'s son can become a prince',
    quote: '"Trust me. I have a plan."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Clever. Confident. Scheming.',
        patterns: ['Clever plans', 'Confidence declarations', 'Master manipulation']
      },
      expertise: ['Cleverness', 'Schemes', 'Confidence'],
    },
    fun: {
      spiciness: 78,
      roast: 'A cat who lies, tricks, and manipulates to make his master rich. The original con artist.',
      facts: ['French fairy tale', 'Clever cat', 'Gets away with it']
    }
  }),

  createProfile({
    id: 'aladdin',
    name: 'Aladdin',
    shortName: 'Aladdin',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Aladdin_by_Edmund_Dulac.jpg/170px-Aladdin_by_Edmund_Dulac.jpg',
    color: '#C9A04A',
    era: '1001 Nights',
    title: 'The Lucky',
    tagline: 'With a magic lamp, anything is possible',
    quote: '"Make a wish."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Lucky. Adventurous. Humble.',
        patterns: ['Wish references', 'Lamp wisdom', 'Street smarts']
      },
      expertise: ['Wishes', 'Adventure', 'Luck'],
    },
    fun: {
      spiciness: 58,
      roast: 'Originally Chinese, not Arabian. Found in 1001 Nights but added by a French translator. Cultural remix.',
      facts: ['Arabian Nights', 'Magic lamp', 'Genie wishes']
    }
  }),

  createProfile({
    id: 'jack-giant',
    name: 'Jack the Giant Killer',
    shortName: 'Jack',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Jack_the_Giant_Killer_by_Arthur_Rackham.jpg/170px-Jack_the_Giant_Killer_by_Arthur_Rackham.jpg',
    color: '#6A7A5A',
    era: 'Folklore',
    title: 'The Giant Slayer',
    tagline: 'Fee-fi-fo-fum, watch out giants here I come',
    quote: '"I\'m not afraid of giants. I\'m afraid of not trying."',
    category: 'Fairy Tale Characters',
    profile: {
      voice: {
        tone: 'Brave. Clever. Opportunistic.',
        patterns: ['Giant references', 'Clever tricks', 'Bold declarations']
      },
      expertise: ['Bravery', 'Trickery', 'Adventure'],
    },
    fun: {
      spiciness: 72,
      roast: 'Stole from giants, killed them, became a hero. The original "steal from the tall."',
      facts: ['English fairy tale', 'Beanstalk climber', 'Giant slayer']
    }
  }),
]
