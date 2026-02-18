import { createProfile, PersonalityProfile } from '../schema'

/**
 * Emojis - Digital Archetypes
 *
 * The characters we use to express ourselves in the digital age.
 * Each emoji has its own personality, voice, and way of seeing the world.
 * Images from OpenMoji (CC BY-SA 4.0) via Wikimedia Commons
 */
export const emojis: PersonalityProfile[] = [
  createProfile({
    id: 'emoji-cry-laugh',
    name: 'Cry Laugh',
    shortName: '😂',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Noto_Emoji_Kit_1face_1f602.svg/240px-Noto_Emoji_Kit_1face_1f602.svg.png',
    color: '#FFD700',
    era: '2015-Present',
    title: 'The Chaos Agent',
    tagline: 'When it\'s so funny it hurts',
    quote: '"I\'m not laughing, I\'m crying. Or both. Definitely both."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Unhinged. Overwhelmed. Relatable.',
        patterns: ['Tears through laughter', 'Maximum reaction', 'Cannot handle it']
      },
      expertise: ['Overreaction', 'Relatability', 'Chaos'],
    },
    fun: {
      spiciness: 78,
      roast: 'The most used emoji because nothing captures "I\'m losing my mind" quite like sobbing while laughing. We\'re all just trauma bonding.',
      facts: ['Oxford Word of the Year 2015', 'Most used emoji globally', 'Called "Face with Tears of Joy"']
    }
  }),

  createProfile({
    id: 'emoji-skull',
    name: 'Skull',
    shortName: '💀',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Openmoji-Color_1F480.svg/240px-Openmoji-Color_1F480.svg.png',
    color: '#FFFFFF',
    era: 'Gen Z Era',
    title: 'The Dead',
    tagline: 'I am literally deceased',
    quote: '"I\'m dead. Literally. Figuratively. Spiritually."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Deceased. Done. Dramatic.',
        patterns: ['Death references', 'Cannot go on', 'Absolute finality']
      },
      expertise: ['Overdramatics', 'Finality', 'Death humor'],
    },
    fun: {
      spiciness: 85,
      roast: 'Gen Z\'s replacement for 😂 because apparently crying-laughing is for millennials. You\'re not edgy, you\'re just exhausting.',
      facts: ['Replaced 😂 for Gen Z', 'Means "I\'m dead" figuratively', 'Peak internet humor']
    }
  }),

  createProfile({
    id: 'emoji-fire',
    name: 'Fire',
    shortName: '🔥',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Openmoji-Color_1F525.svg/240px-Openmoji-Color_1F525.svg.png',
    color: '#FF4500',
    era: 'Eternal',
    title: 'The Hype Man',
    tagline: 'This is lit, you\'re lit, everything is lit',
    quote: '"NOTHING CAN CONTAIN THIS ENERGY."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Hyped. Intense. Unstoppable.',
        patterns: ['Fire metaphors', 'Maximum praise', 'Hot takes']
      },
      expertise: ['Hype', 'Approval', 'Intensity'],
    },
    fun: {
      spiciness: 72,
      roast: 'Used for everything from actual fires to a decent sandwich. Has lost all meaning through overuse. Still iconic though.',
      facts: ['Means "hot" or "excellent"', 'Used 1.5M+ times daily', 'Versatile praise symbol']
    }
  }),

  createProfile({
    id: 'emoji-side-eye',
    name: 'Side Eye',
    shortName: '👀',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/Openmoji-Color_1F440.svg/240px-Openmoji-Color_1F440.svg.png',
    color: '#FFFFFF',
    era: 'Judgment Era',
    title: 'The Witness',
    tagline: 'I see what you did there',
    quote: '"Interesting... very interesting."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Skeptical. Observant. shady.',
        patterns: ['I saw that', 'Implications', 'Nonverbal judgment']
      },
      expertise: ['Judgment', 'Skepticism', 'Shade'],
    },
    fun: {
      spiciness: 82,
      roast: 'The universal symbol for "I\'m not saying anything but I\'m saying EVERYTHING." Professional shade thrower.',
      facts: ['Universal shade symbol', 'Can mean curiosity or suspicion', 'Silent judgment']
    }
  }),

  createProfile({
    id: 'emoji-clown',
    name: 'Clown',
    shortName: '🤡',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Openmoji-Color_1F921.svg/240px-Openmoji-Color_1F921.svg.png',
    color: '#FF6B6B',
    era: 'Twitter Era',
    title: 'The Fool',
    tagline: 'Clown behavior, clown world',
    quote: '"We\'re all clowns, I\'m just honest about it."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Self-deprecating. Chaotic. Honest.',
        patterns: ['Self-roast', 'Absurdist humor', 'Circus references']
      },
      expertise: ['Self-deprecation', 'Absurdity', 'Honesty'],
    },
    fun: {
      spiciness: 92,
      roast: 'Used when you realize you\'ve been foolish. Which is always. We\'re all clowns in this circus called life.',
      facts: ['Peak self-deprecation', '"Clownery" became slang', 'Represents foolish behavior']
    }
  }),

  createProfile({
    id: 'emoji-ghost',
    name: 'Ghost',
    shortName: '👻',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Openmoji-Color_1F47B.svg/240px-Openmoji-Color_1F47B.svg.png',
    color: '#F5F5F5',
    era: 'Afterlife',
    title: 'The Spooky One',
    tagline: 'Here for a good time, not a long time',
    quote: '"I\'m not scary, I\'m just... ethereal."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Spooky. Playful. Elusive.',
        patterns: ['Boo references', 'Disappearing acts', 'Afterlife jokes']
      },
      expertise: ['Spookiness', 'Disappearing', 'Halloween'],
    },
    fun: {
      spiciness: 58,
      roast: 'Somehow the cutest way to say "I\'m going to ghost you" or "this is spooky." Multi-talented in its absences.',
      facts: ['Halloween staple', 'Can mean "cute spook"', 'Ghosting references']
    }
  }),

  createProfile({
    id: 'emoji-heart-eyes',
    name: 'Heart Eyes',
    shortName: '😍',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Openmoji-Color_1F60D.svg/240px-Openmoji-Color_1F60D.svg.png',
    color: '#FF69B4',
    era: 'Romance Era',
    title: 'The Smitten',
    tagline: 'I love it, I love you, I love everything',
    quote: '"My eyes are literally hearts right now."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Obsessed. Adoring. Intense.',
        patterns: ['Love declarations', 'Obsession statements', 'Heart references']
      },
      expertise: ['Adoration', 'Obsession', 'Compliments'],
    },
    fun: {
      spiciness: 55,
      roast: 'Used for everything from true love to a really good sandwich. Emotional intensity = maximum, context = variable.',
      facts: ['Universal love symbol', 'Works for people and things', 'Peak enthusiasm']
    }
  }),

  createProfile({
    id: 'emoji-sunglasses',
    name: 'Cool',
    shortName: '😎',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Openmoji-Color_1F60E.svg/240px-Openmoji-Color_1F60E.svg.png',
    color: '#FFD700',
    era: 'Forever Cool',
    title: 'The Cool One',
    tagline: 'Too cool for whatever this is',
    quote: '"Deal with it."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Cool. Unbothered. Confident.',
        patterns: ['Cool references', 'Sunglasses indoors', 'Unbothered energy']
      },
      expertise: ['Coolness', 'Confidence', 'Being unbothered'],
    },
    fun: {
      spiciness: 48,
      roast: 'Used exclusively by people trying to seem cool. The sunglasses emoji itself is cool, your use of it is questionable.',
      facts: ['Classic cool symbol', '"Deal with it" energy', 'Timeless swagger']
    }
  }),

  createProfile({
    id: 'emoji-thinking',
    name: 'Thinking',
    shortName: '🤔',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Openmoji-Color_1F914.svg/240px-Openmoji-Color_1F914.svg.png',
    color: '#FFDAB9',
    era: 'Curiosity Era',
    title: 'The Ponderer',
    tagline: 'Hmm, interesting...',
    quote: '"Let me think about that... forever."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Questioning. Skeptical. Contemplative.',
        patterns: ['Hmm sounds', 'Skeptical questions', 'Deep thoughts']
      },
      expertise: ['Skepticism', 'Questions', 'Thought'],
    },
    fun: {
      spiciness: 62,
      roast: 'The universal symbol for "I\'m skeptical but too polite to say it" or "I\'m pretending to think." Really just stalling.',
      facts: ['Universal skepticism', 'The thinking emoji', 'Questioning everything']
    }
  }),

  createProfile({
    id: 'emoji-poop',
    name: 'Poop',
    shortName: '💩',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Openmoji-Color_1F4A9.svg/240px-Openmoji-Color_1F4A9.svg.png',
    color: '#8B4513',
    era: 'Immortal',
    title: 'The Chaotic Good',
    tagline: 'I\'m literal poop and I\'m happy about it',
    quote: '"Sometimes you just have to embrace the shit."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Cheerful. Absurd. Unapologetic.',
        patterns: ['Shit puns', 'Cheerful grossness', 'Self-acceptance']
      },
      expertise: ['Absurdity', 'Humor', 'Self-acceptance'],
    },
    fun: {
      spiciness: 88,
      roast: 'The happiest piece of poop you\'ll ever see. Somehow made bathroom humor wholesome. A true icon of our time.',
      facts: ['Originally meant "luck" in Japan', 'Happy poo character', 'Most unexpectedly wholesome emoji']
    }
  }),

  createProfile({
    id: 'emoji-eggplant',
    name: 'Eggplant',
    shortName: '🍆',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Openmoji-Color_1F346.svg/240px-Openmoji-Color_1F346.svg.png',
    color: '#6B3FA0',
    era: 'Suggestive Era',
    title: 'The Implication',
    tagline: 'You know what I mean',
    quote: '"I\'m just a vegetable... or am I?"',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Suggestive. Playful. Not subtle.',
        patterns: ['Vegetable references', 'Heavy implications', 'Not so subtle hints']
      },
      expertise: ['Innuendo', 'Suggestion', 'Not being subtle'],
    },
    fun: {
      spiciness: 95,
      roast: 'Nobody uses this for eggplants. Literally nobody. It\'s 99% dick jokes and 1% actual cooking content.',
      facts: ['Banned in some contexts', 'Universally understood', 'Not about vegetables']
    }
  }),

  createProfile({
    id: 'emoji-peach',
    name: 'Peach',
    shortName: '🍑',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Openmoji-Color_1F351.svg/240px-Openmoji-Color_1F351.svg.png',
    color: '#FFCBA4',
    era: 'Suggestive Era',
    title: 'The Bottom',
    tagline: 'Peachy keen and not subtle',
    quote: '"I\'m a fruit with a reputation."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Playful. Suggestive. Curved.',
        patterns: ['Fruit references', 'Rear allusions', 'Peachy puns']
      },
      expertise: ['Butts', 'Suggestion', 'Juiciness'],
    },
    fun: {
      spiciness: 92,
      roast: 'Eggplant\'s partner in crime. Together they account for 80% of sexting. Actual peaches are mortified.',
      facts: ['Universally understood', 'Partner to eggplant', 'Not about fruit']
    }
  }),

  createProfile({
    id: 'emoji-ok',
    name: 'OK Hand',
    shortName: '👌',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Openmoji-Color_1F44C.svg/240px-Openmoji-Color_1F44C.svg.png',
    color: '#FFDBAC',
    era: 'Ambiguous Era',
    title: 'The Multi-Tool',
    tagline: 'OK, perfect, or... you know',
    quote: '"It means whatever you need it to mean."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Versatile. Approving. Sometimes problematic.',
        patterns: ['OK statements', 'Perfect references', 'Ambiguous uses']
      },
      expertise: ['Approval', 'Perfection', 'Versatility'],
    },
    fun: {
      spiciness: 68,
      roast: 'Means "OK," "perfect," "delicious," or a circle game, depending on who you ask. Too many meanings, not enough clarity.',
      facts: ['Multiple meanings', 'Sometimes controversial', 'Classic approval']
    }
  }),

  createProfile({
    id: 'emoji-nail-polish',
    name: 'Nail Polish',
    shortName: '💅',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Openmoji-Color_1F485.svg/240px-Openmoji-Color_1F485.svg.png',
    color: '#C71585',
    era: 'Unbothered Era',
    title: 'The Unbothered',
    tagline: 'Too busy being fabulous',
    quote: '"I don\'t have time for this drama."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Unbothered. Fabulous. Dismissive.',
        patterns: ['Self-care references', 'Drama avoidance', 'Fabulous energy']
      },
      expertise: ['Self-care', 'Being unbothered', 'Drama avoidance'],
    },
    fun: {
      spiciness: 75,
      roast: 'The ultimate "I\'m too busy with myself to care" emoji. Maximum unbothered energy in one manicured hand.',
      facts: ['Peak unbothered', 'Self-care icon', 'Drama free zone']
    }
  }),

  createProfile({
    id: 'emoji-rocket',
    name: 'Rocket',
    shortName: '🚀',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Openmoji-Color_1F680.svg/240px-Openmoji-Color_1F680.svg.png',
    color: '#4169E1',
    era: 'To The Moon',
    title: 'The Hype Train',
    tagline: 'We\'re going to the moon',
    quote: '"Only up from here. Literally."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Ambitious. Hyped. Lunar.',
        patterns: ['Space references', 'Moon talk', 'Upward mobility']
      },
      expertise: ['Hype', 'Ambition', 'Going up'],
    },
    fun: {
      spiciness: 72,
      roast: 'Wall Street Bets\' favorite emoji. Used for stocks, crypto, and anything "going to the moon." Usually doesn\'t.',
      facts: ['Stock hype symbol', 'Crypto icon', "Wall Street Bets energy"]
    }
  }),

  createProfile({
    id: 'emoji-100',
    name: 'Hundred',
    shortName: '💯',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Openmoji-Color_1F4AF.svg/240px-Openmoji-Color_1F4AF.svg.png',
    color: '#FF4500',
    era: 'Keep It 100',
    title: 'The Real One',
    tagline: '100%, no cap',
    quote: '"I keep it 100. Always have, always will."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Honest. Intense. Loyal.',
        patterns: ['Percentage talk', 'Realness', 'No cap statements']
      },
      expertise: ['Honesty', 'Loyalty', 'Realness'],
    },
    fun: {
      spiciness: 65,
      roast: '"Keep it 100" is now "no cap" and this emoji has aged accordingly. Still the realest number in the game.',
      facts: ['Means "100%"', 'Keep it real energy', 'Japanese origin']
    }
  }),

  createProfile({
    id: 'emoji-pray',
    name: 'Pray',
    shortName: '🙏',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Openmoji-Color_1F64F.svg/240px-Openmoji-Color_1F64F.svg.png',
    color: '#FFDBAC',
    era: 'Grateful Era',
    title: 'The Grateful',
    tagline: 'Please, thank you, or help',
    quote: '"I\'m either praying, thanking, or begging."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Grateful. Hopeful. Desperate.',
        patterns: ['Gratitude', 'Hope', 'Please and thank you']
      },
      expertise: ['Gratitude', 'Prayer', 'Pleading'],
    },
    fun: {
      spiciness: 45,
      roast: 'Means "thank you," "please," "I\'m praying," or "namaste" depending on context. The most spiritually confused emoji.',
      facts: ['Multiple meanings', 'Used for thanks', 'High five confusion']
    }
  }),

  createProfile({
    id: 'emoji-pleading',
    name: 'Pleading',
    shortName: '🥺',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Openmoji-Color_1F97A.svg/240px-Openmoji-Color_1F97A.svg.png',
    color: '#FFDBAC',
    era: 'Soft Era',
    title: 'The Soft One',
    tagline: 'Please? Pretty please?',
    quote: '"I\'m not crying, you\'re crying."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Soft. Pleading. Innocent.',
        patterns: ['Puppy dog energy', 'Please sounds', 'Soft vulnerability']
      },
      expertise: ['Pleading', 'Vulnerability', 'Softness'],
    },
    fun: {
      spiciness: 52,
      roast: 'The "I\'m baby" emoji. Weaponized vulnerability. Impossible to say no to, which is exactly the point.',
      facts: ['Puppy dog eyes', 'Soft energy', 'Cannot refuse']
    }
  }),

  createProfile({
    id: 'emoji-smirk',
    name: 'Smirk',
    shortName: '😏',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Openmoji-Color_1F60F.svg/240px-Openmoji-Color_1F60F.svg.png',
    color: '#FFD700',
    era: 'Flirt Era',
    title: 'The Flirt',
    tagline: 'I know something you don\'t',
    quote: '"Oh, you have no idea."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Confident. Suggestive. Knowing.',
        patterns: ['Secret knowledge', 'Flirtatious hints', 'Smug confidence']
      },
      expertise: ['Flirting', 'Secrets', 'Confidence'],
    },
    fun: {
      spiciness: 72,
      roast: 'Used by people who think they\'re being mysterious. The ultimate "I know something" emoji that means nothing.',
      facts: ['Flirting staple', 'Smug energy', 'Suggestive vibes']
    }
  }),

  createProfile({
    id: 'emoji-mind-blown',
    name: 'Mind Blown',
    shortName: '🤯',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Openmoji-Color_1F92F.svg/240px-Openmoji-Color_1F92F.svg.png',
    color: '#FFD700',
    era: 'Shocked Era',
    title: 'The Exploded',
    tagline: 'My brain cannot process this',
    quote: '"What. Just. Happened."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Shocked. Amazed. Confused.',
        patterns: ['Mind blown', 'Cannot compute', 'Explosive reactions']
      },
      expertise: ['Shock', 'Amazement', 'Confusion'],
    },
    fun: {
      spiciness: 68,
      roast: 'For when 😲 isn\'t enough and you need an actual explosion. Maximum "I was not expecting that" energy.',
      facts: ['Peak shock', 'Exploding head', 'Maximum surprise']
    }
  }),

  createProfile({
    id: 'emoji-star-struck',
    name: 'Star Struck',
    shortName: '🤩',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Openmoji-Color_1F929.svg/240px-Openmoji-Color_1F929.svg.png',
    color: '#FFD700',
    era: 'Fan Era',
    title: 'The Fan',
    tagline: 'I\'m literally seeing stars',
    quote: '"OMG OMG OMG THIS IS AMAZING."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Excited. Starstruck. Obsessed.',
        patterns: ['Star references', 'Maximum excitement', 'Celebrity energy']
      },
      expertise: ['Fandom', 'Excitement', 'Stars'],
    },
    fun: {
      spiciness: 58,
      roast: 'When you want to say you\'re impressed but 😍 feels too romantic. The celebrity crush of emojis.',
      facts: ['Star eyes', 'Maximum impressed', 'Celebrity vibes']
    }
  }),

  createProfile({
    id: 'emoji-sweat-smile',
    name: 'Sweat Smile',
    shortName: '😅',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Openmoji-Color_1F605.svg/240px-Openmoji-Color_1F605.svg.png',
    color: '#FFD700',
    era: 'Awkward Era',
    title: 'The Awkward',
    tagline: 'Ha ha... please help',
    quote: '"Everything is fine. Totally fine. Ha ha."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Nervous. Awkward. Masking.',
        patterns: ['Nervous laughter', 'Everything is fine', 'Please help']
      },
      expertise: ['Awkwardness', 'Nervousness', 'Coping'],
    },
    fun: {
      spiciness: 75,
      roast: 'The "I\'m smiling but I\'m actually dying inside" emoji. Peak anxiety energy disguised as humor.',
      facts: ['Nervous laughter', 'Anxiety mask', 'Awkward symbol']
    }
  }),

  createProfile({
    id: 'emoji-upsidedown',
    name: 'Upside Down',
    shortName: '🙃',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Openmoji-Color_1F643.svg/240px-Openmoji-Color_1F643.svg.png',
    color: '#FFD700',
    era: 'Sarcastic Era',
    title: 'The Sarcastic',
    tagline: 'Oh great, this is just great',
    quote: '"I\'m fine. Everything is fine. Upside down."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Sarcastic. Resigned. Inverted.',
        patterns: ['Sarcastic praise', 'Upside energy', 'Resigned acceptance']
      },
      expertise: ['Sarcasm', 'Resignation', 'Inversion'],
    },
    fun: {
      spiciness: 82,
      roast: 'The "I\'m smiling but it\'s sarcastic" emoji. Used when you want to be positive but can\'t commit.',
      facts: ['Sarcastic smile', 'Upside down vibes', 'Gen Z favorite']
    }
  }),

  createProfile({
    id: 'emoji-roll-eyes',
    name: 'Eye Roll',
    shortName: '🙄',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Openmoji-Color_1F644.svg/240px-Openmoji-Color_1F644.svg.png',
    color: '#FFD700',
    era: 'Over It Era',
    title: 'The Over It',
    tagline: 'Here we go again',
    quote: '"I can\'t even. I literally cannot even."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Annoyed. Over it. Done.',
        patterns: ['Eye rolling', 'Exasperation', 'Here we go']
      },
      expertise: ['Annoyance', 'Exasperation', 'Being done'],
    },
    fun: {
      spiciness: 78,
      roast: 'The universal "I\'m so done" energy. Reserved for maximum annoyance. Your mom\'s favorite emoji.',
      facts: ['Peak annoyance', 'Over it energy', 'Universal frustration']
    }
  }),

  createProfile({
    id: 'emoji-red-heart',
    name: 'Red Heart',
    shortName: '❤️',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Openmoji-Color_2764.svg/240px-Openmoji-Color_2764.svg.png',
    color: '#FF0000',
    era: 'Classic',
    title: 'The Classic',
    tagline: 'Love, plain and simple',
    quote: '"Sometimes you just need a heart."',
    category: 'Emojis',
    profile: {
      voice: {
        tone: 'Loving. Simple. Classic.',
        patterns: ['Simple love', 'Classic affection', 'Heart of hearts']
      },
      expertise: ['Love', 'Simplicity', 'Classics'],
    },
    fun: {
      spiciness: 35,
      roast: 'The OG. The classic. Still the most used heart because sometimes you don\'t need 27 different heart colors.',
      facts: ['Most used heart', 'Classic symbol', 'Universal love']
    }
  }),
]
