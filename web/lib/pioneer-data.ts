import { PioneerContributor, PioneerBadge, PLATFORM_TITLES, PLATFORM_PRIORITY, POINT_VALUES } from './pioneer-types'

// Mock contributors - replace with real data from GitHub API / database
export const mockPioneerContributors: PioneerContributor[] = [
  {
    username: 'an0n',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=an0n',
    githubUrl: 'https://github.com/an0n',
    totalScore: 5000,
    rank: 1,
    earlyAdopter: true,
    badges: [
      {
        id: 'reddit-an0n',
        platform: 'reddit',
        tier: 'diamond',
        title: PLATFORM_TITLES.reddit,
        points: POINT_VALUES.P0 * POINT_VALUES.FIRST_BUILDER_MULTIPLIER,
        firstBuilder: true,
        earnedAt: new Date('2024-01-15')
      },
      {
        id: 'discord-an0n',
        platform: 'discord',
        tier: 'diamond',
        title: PLATFORM_TITLES.discord,
        points: POINT_VALUES.P0 * POINT_VALUES.FIRST_BUILDER_MULTIPLIER,
        firstBuilder: true,
        earnedAt: new Date('2024-01-18')
      },
      {
        id: 'youtube-an0n',
        platform: 'youtube',
        tier: 'diamond',
        title: PLATFORM_TITLES.youtube,
        points: POINT_VALUES.P0,
        earnedAt: new Date('2024-02-01')
      },
      {
        id: 'linkedin-an0n',
        platform: 'linkedin',
        tier: 'diamond',
        title: PLATFORM_TITLES.linkedin,
        points: POINT_VALUES.P0,
        earnedAt: new Date('2024-02-10')
      },
      {
        id: 'medium-an0n',
        platform: 'medium',
        tier: 'gold',
        title: PLATFORM_TITLES.medium,
        points: POINT_VALUES.P1,
        earnedAt: new Date('2024-02-05')
      }
    ],
    achievements: {
      polyglot: true,
      legend: false
    }
  },
  {
    username: 'idiomark_builder',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=idiomark_builder',
    githubUrl: 'https://github.com/idiomark-builder',
    totalScore: 3500,
    rank: 2,
    earlyAdopter: true,
    badges: [
      {
        id: 'tiktok-idiomark_builder',
        platform: 'tiktok',
        tier: 'diamond',
        title: PLATFORM_TITLES.tiktok,
        points: POINT_VALUES.P0 * POINT_VALUES.FIRST_BUILDER_MULTIPLIER,
        firstBuilder: true,
        earnedAt: new Date('2024-01-20')
      },
      {
        id: 'stackoverflow-idiomark_builder',
        platform: 'stackoverflow',
        tier: 'gold',
        title: PLATFORM_TITLES.stackoverflow,
        points: POINT_VALUES.P1,
        earnedAt: new Date('2024-02-01')
      },
      {
        id: 'twitch-idiomark_builder',
        platform: 'twitch',
        tier: 'gold',
        title: PLATFORM_TITLES.twitch,
        points: POINT_VALUES.P1,
        earnedAt: new Date('2024-02-08')
      },
      {
        id: 'mastodon-idiomark_builder',
        platform: 'mastodon',
        tier: 'silver',
        title: PLATFORM_TITLES.mastodon,
        points: POINT_VALUES.P2,
        earnedAt: new Date('2024-02-12')
      }
    ],
    achievements: {
      triPlatform: true
    }
  },
  {
    username: 'code_warrior',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=code_warrior',
    githubUrl: 'https://github.com/code-warrior',
    totalScore: 2750,
    rank: 3,
    earlyAdopter: true,
    badges: [
      {
        id: 'devto-code_warrior',
        platform: 'devto',
        tier: 'gold',
        title: PLATFORM_TITLES.devto,
        points: POINT_VALUES.P1,
        earnedAt: new Date('2024-01-25')
      },
      {
        id: 'hackernews-code_warrior',
        platform: 'hackernews',
        tier: 'gold',
        title: PLATFORM_TITLES.hackernews,
        points: POINT_VALUES.P1,
        earnedAt: new Date('2024-02-03')
      },
      {
        id: 'bluesky-code_warrior',
        platform: 'bluesky',
        tier: 'silver',
        title: PLATFORM_TITLES.bluesky,
        points: POINT_VALUES.P2 * POINT_VALUES.FIRST_BUILDER_MULTIPLIER,
        firstBuilder: true,
        earnedAt: new Date('2024-02-07')
      },
      {
        id: 'wordpress-code_warrior',
        platform: 'wordpress',
        tier: 'gold',
        title: PLATFORM_TITLES.wordpress,
        points: POINT_VALUES.P1,
        earnedAt: new Date('2024-02-11')
      }
    ],
    achievements: {
      triPlatform: true
    }
  },
  {
    username: 'adapter_king',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=adapter_king',
    githubUrl: 'https://github.com/adapter-king',
    totalScore: 2000,
    rank: 4,
    badges: [
      {
        id: 'slack-adapter_king',
        platform: 'slack',
        tier: 'silver',
        title: PLATFORM_TITLES.slack,
        points: POINT_VALUES.P2,
        earnedAt: new Date('2024-02-02')
      },
      {
        id: 'telegram-adapter_king',
        platform: 'telegram',
        tier: 'silver',
        title: PLATFORM_TITLES.telegram,
        points: POINT_VALUES.P2,
        earnedAt: new Date('2024-02-09')
      },
      {
        id: 'gitlab-adapter_king',
        platform: 'gitlab',
        tier: 'silver',
        title: PLATFORM_TITLES.gitlab,
        points: POINT_VALUES.P2,
        earnedAt: new Date('2024-02-13')
      }
    ],
    achievements: {
      triPlatform: true
    }
  },
  {
    username: 'polyglot_dev',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=polyglot_dev',
    githubUrl: 'https://github.com/polyglot-dev',
    totalScore: 1500,
    rank: 5,
    badges: [
      {
        id: 'tumblr-polyglot_dev',
        platform: 'tumblr',
        tier: 'silver',
        title: PLATFORM_TITLES.tumblr,
        points: POINT_VALUES.P2,
        earnedAt: new Date('2024-02-04')
      },
      {
        id: 'pinterest-polyglot_dev',
        platform: 'pinterest',
        tier: 'silver',
        title: PLATFORM_TITLES.pinterest,
        points: POINT_VALUES.P2,
        earnedAt: new Date('2024-02-10')
      }
    ],
    achievements: {
      dualPlatform: true
    }
  },
  {
    username: 'reddit_wrangler',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=reddit_wrangler',
    githubUrl: 'https://github.com/reddit-wrangler',
    totalScore: 1000,
    rank: 6,
    badges: [
      {
        id: 'spotify-reddit_wrangler',
        platform: 'spotify',
        tier: 'silver',
        title: PLATFORM_TITLES.spotify,
        points: POINT_VALUES.P2,
        earnedAt: new Date('2024-02-06')
      },
      {
        id: 'goodreads-reddit_wrangler',
        platform: 'goodreads',
        tier: 'silver',
        title: PLATFORM_TITLES.goodreads,
        points: POINT_VALUES.P2,
        earnedAt: new Date('2024-02-14')
      }
    ],
    achievements: {
      dualPlatform: true
    }
  }
]

export const mockFirstBuilders: Record<string, string> = {
  reddit: 'an0n',
  discord: 'an0n',
  youtube: 'an0n',
  tiktok: 'idiomark_builder',
  bluesky: 'code_warrior'
}

export const mockEarlyAdopterCount = 3
