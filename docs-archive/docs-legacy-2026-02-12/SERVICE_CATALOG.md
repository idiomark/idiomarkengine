# PCP Protocol - Service Catalog

**Comprehensive catalog of 500+ data sources for personality extraction**

*Generated for PCP (Personality Compression Protocol)*

---

## Table of Contents

1. [Social Media (50+)](#1-social-media)
2. [Developer Platforms (40+)](#2-developer-platforms)
3. [Communication Platforms (60+)](#3-communication-platforms)
4. [Forums & Communities (50+)](#4-forums--communities)
5. [Content Creation (40+)](#5-content-creation)
6. [Reviews & Opinions (30+)](#6-reviews--opinions)
7. [Professional Networks (20+)](#7-professional-networks)
8. [Gaming (30+)](#8-gaming)
9. [Music & Entertainment (20+)](#9-music--entertainment)
10. [Productivity & Knowledge (40+)](#10-productivity--knowledge)
11. [Q&A Sites (20+)](#11-qa-sites)
12. [Dating Apps (20+)](#12-dating-apps)
13. [Classifieds & Marketplaces (20+)](#13-classifieds--marketplaces)
14. [Education (20+)](#14-education)
15. [Niche & Archived Platforms (100+)](#15-niche--archived-platforms)
16. [Regional Platforms (30+)](#16-regional-platforms)
17. [Decentralized/Fediverse (20+)](#17-decentralizedfediverse)
18. [Other Categories (30+)](#18-other-categories)

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Full Official API Available |
| ⚠️ | Limited/Restricted API |
| ❌ | No Official API (Scraping Only) |
| 🔄 | Deprecated/Shutdown |
| P0 | Priority 0 - Implement First |
| P1 | Priority 1 - Important |
| P2 | Priority 2 - Nice to Have |

---

## 1. Social Media

### Global Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Twitter/X | ✅ | OAuth 2.0 | Tweets, replies, likes, retweets, profile | Varies by tier | P0 |
| Facebook | ⚠️ | Graph API | Posts, comments, likes, groups, pages | Varies | P0 |
| Instagram | ⚠️ | Graph API | Posts, stories, comments, likes | Business accounts only | P0 |
| TikTok | ⚠️ | API | Videos, comments, likes, shares | Restricted | P0 |
| LinkedIn | ✅ | OAuth 2.0 | Posts, comments, profile, connections | Limited | P0 |
| Pinterest | ✅ | OAuth 2.0 | Pins, boards, comments, likes | 1000/hour | P1 |
| Snapchat | ❌ | N/A | Stories, messages | Scraping only | P2 |
| Reddit | ✅ | OAuth 2.0 | Posts, comments, upvotes, subreddit activity | 60/min | P0 |
| Tumblr | ✅ | OAuth 2.0 | Posts, reblogs, likes, asks | 1000/day | P1 |
| Flickr | ✅ | OAuth | Photos, comments, favorites, groups | Varies | P1 |

### Twitter/X Alternatives

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| BlueSky | ✅ | AT Protocol | Posts, replies, likes, follows | Public data | P0 |
| Threads (Meta) | ✅ | Graph API | Posts, replies, likes, mentions | Varies | P0 |
| CounterSocial | ⚠️ | Mastodon API | Posts, comments, follows | Strict anti-bot | P2 |
| Spoutible | ⚠️ | API | Posts, comments | Security concerns | P2 |
| Cohost | ❌ | tRPC | Posts, comments | Unofficial only | P2 |
| Mastodon | ✅ | REST API | Toots, replies, boosts, favorites | Instance-based | P0 |
| Post.news | ⚠️ | API | Posts, comments | Limited | P2 |
| Tribel | ❌ | N/A | Posts, comments | Scraping only | P2 |
| Parler | ❌ | N/A | Posts, comments | Scraping only | P2 |
| Gettr | ❌ | N/A | Posts, comments | Scraping only | P2 |
| Truth Social | ❌ | N/A | Posts, comments | Scraping only | P2 |
| Gab | ❌ | N/A | Posts, comments | Scraping only | P2 |
| Hive Social | ❌ | N/A | Posts, comments | Scraping only | P2 |
| Callin | ❌ | N/A | Audio posts, comments | Scraping only | P2 |
| Rumble | ⚠️ | API | Videos, comments, likes | Limited | P1 |
| Locals | ❌ | N/A | Posts, comments | Scraping only | P2 |

### Regional Social Media

See [Regional Platforms](#16-regional-platforms) section for detailed coverage.

---

## 2. Developer Platforms

### Code Hosting & Collaboration

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| GitHub | ✅ | OAuth/Personal Token | Repos, commits, issues, PRs, discussions, gists | 5000/hour | P0 |
| GitLab | ✅ | OAuth/Personal Token | Repos, commits, issues, MRs, wikis, snippets | Varies | P0 |
| Bitbucket | ✅ | OAuth | Repos, commits, PRs, issues | Varies | P1 |
| Gitea | ✅ | API | Repos, commits, issues, PRs | Self-hosted | P1 |
| Gogs | ✅ | API | Repos, commits, issues | Self-hosted | P1 |
| SourceForge | ✅ | API | Repos, downloads, tickets | Varies | P2 |
| Codeberg | ✅ | Gitea API | Repos, commits, issues | Limited | P1 |
| SourceHut | ✅ | API | Repos, commits, mailing lists | API-based | P1 |
| Radicle | ✅ | P2P | Repos, commits, issues | Peer-to-peer | P2 |
| Launchpad | ✅ | API | Repos, bugs, answers | Varies | P2 |

### Developer Communities

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Stack Overflow | ✅ | OAuth/API Key | Questions, answers, comments, reputation | 300/day | P0 |
| Dev.to | ✅ | API | Posts, comments, likes, followers | Varies | P1 |
| Hashnode | ✅ | GraphQL | Posts, comments, reactions | Varies | P1 |
| Hacker News | ✅ | Official/API | Posts, comments, upvotes | Firebase API | P0 |
| IndieHackers | ⚠️ | API | Posts, comments, likes | Limited | P1 |
| Hacker Noon | ⚠️ | API | Articles, comments, tags | Limited | P2 |
| CodeNewbie | ⚠️ | API | Posts, podcasts, comments | Limited | P2 |
| DEV Community | ✅ | API | Posts, comments, tags | Varies | P1 |

### Stack Exchange Network (170+ sites)

| Site Category | API | Data Types | Priority |
|---------------|-----|------------|----------|
| Programming (Stack Overflow) | ✅ | Questions, answers, comments | P0 |
| System Admin (Server Fault) | ✅ | Questions, answers, comments | P1 |
| Power Users (Super User) | ✅ | Questions, answers, comments | P1 |
| Ubuntu | ✅ | Questions, answers, comments | P1 |
| Mathematics | ✅ | Questions, answers, comments | P1 |
| Physics | ✅ | Questions, answers, comments | P1 |
| Chemistry | ✅ | Questions, answers, comments | P2 |
| Biology | ✅ | Questions, answers, comments | P2 |
| Philosophy | ✅ | Questions, answers, comments | P2 |
| Music | ✅ | Questions, answers, comments | P2 |
| Gaming | ✅ | Questions, answers, comments | P2 |
| Movies & TV | ✅ | Questions, answers, comments | P2 |
| Science Fiction | ✅ | Questions, answers, comments | P2 |
| English | ✅ | Questions, answers, comments | P1 |
| Software Engineering | ✅ | Questions, answers, comments | P0 |
| Computer Science | ✅ | Questions, answers, comments | P0 |
| Data Science | ✅ | Questions, answers, comments | P0 |
| Artificial Intelligence | ✅ | Questions, answers, comments | P0 |
| Unix & Linux | ✅ | Questions, answers, comments | P1 |
| Android | ✅ | Questions, answers, comments | P1 |
| WordPress | ✅ | Questions, answers, comments | P1 |
| Raspberry Pi | ✅ | Questions, answers, comments | P2 |
| Arduino | ✅ | Questions, answers, comments | P2 |
| Blender | ✅ | Questions, answers, comments | P2 |

**Note:** The Stack Exchange API provides access to all 170+ sites through a single unified API endpoint.

---

## 3. Communication Platforms

### Email Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Gmail | ✅ | OAuth 2.0 | Emails, threads, labels, drafts | 1 quota/sec | P0 |
| Outlook/Microsoft 365 | ✅ | Graph API OAuth | Emails, calendar, contacts | Varies | P0 |
| Yahoo Mail | ✅ | OAuth/IMAP | Emails, folders | IMAP limited | P1 |
| iCloud Mail | ⚠️ | IMAP | Emails only | IMAP only | P2 |
| ProtonMail | ❌ | N/A | No public API | Bridge only | P2 |
| Fastmail | ✅ | IMAP/JMAP | Emails, folders | JMAP API | P1 |
| AOL Mail | ✅ | IMAP | Emails only | IMAP only | P2 |
| Mailchimp | ✅ | OAuth | Campaign emails, analytics | Varies | P1 |

### Chat & Messaging Apps

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Discord | ✅ | Bot token | Messages, reactions, presence, guild activity | 50/1s global | P0 |
| Slack | ✅ | OAuth/Bot token | Messages, reactions, files, threads | Varies by tier | P0 |
| Telegram | ✅ | Bot API | Messages, reactions, channels, groups | 30/1s | P0 |
| WhatsApp Business | ✅ | Business API | Messages, templates | 1000/day | P1 |
| Signal | ❌ | N/A | No public bot API | Unofficial only | P2 |
| Viber | ✅ | Bot API | Messages, keyboard, rich media | Varies | P2 |
| WeChat | ⚠️ | API | Messages, mini-programs | China region | P1 |
| LINE | ✅ | Messaging API | Messages, rich menus, webhooks | Varies | P1 |
| KakaoTalk | ✅ | Plus Friend API | Messages, templates | Korea region | P2 |
| RCS | ⚠️ | Business Messaging | Messages, rich cards | Carrier-dependent | P2 |
| Kik | ✅ | Bot API | Messages, cards | Varies | P2 |
| Matrix | ✅ | Application Service | Messages, rooms, presence | Federation | P0 |
| IRC | ✅ | Protocol | Messages, channels | Network-specific | P1 |
| XMPP | ✅ | Protocol | Messages, presence, roster | Federation | P1 |

### Team Collaboration

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Microsoft Teams | ✅ | Graph API | Messages, channels, files, meetings | Varies | P0 |
| Google Chat | ✅ | OAuth | Messages, spaces, members | Varies | P1 |
| Webex | ✅ | API | Messages, rooms, meetings | Varies | P1 |
| Zoom | ✅ | API | Meetings, chat, recordings | Varies | P1 |
| Mattermost | ✅ | API | Messages, channels, posts | Self-hosted | P1 |
| Rocket.Chat | ✅ | API | Messages, rooms, reactions | Self-hosted | P1 |
| Zulip | ✅ | API | Messages, streams, topics | Self-hosted | P2 |

---

## 4. Forums & Communities

### Forum Software Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Discourse | ✅ | API | Posts, topics, users, tags, categories | Varies | P0 |
| phpBB | ⚠️ | Extensions/DB | Posts, topics, PMs | Plugin-dependent | P1 |
| XenForo | ⚠️ | API add-ons | Posts, threads, conversations | Paid add-ons | P1 |
| vBulletin | ⚠️ | API | Posts, threads, user profiles | Plugin-dependent | P2 |
| MyBB | ⚠️ | Plugins | Posts, threads, PMs | Plugin-dependent | P2 |
| Simple Machines (SMF) | ⚠️ | API | Posts, topics, members | Plugin-dependent | P2 |
| Invision Community | ✅ | API | Posts, topics, members, profile | Varies | P1 |
| Vanilla Forums | ✅ | API | Discussions, comments, categories | Varies | P1 |
| Flarum | ✅ | API | Posts, discussions, users | REST API | P1 |
| NodeBB | ✅ | API | Posts, topics, users, chat | REST API | P1 |
| bbPress | ⚠️ | WordPress | Posts, topics, replies | WordPress API | P2 |

### Specialized Forums

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Unity Forums | ⚠️ | API | Posts, threads, profile | Limited | P1 |
| Unreal Engine Forums | ⚠️ | API | Posts, threads, answers | Limited | P1 |
| Blender Artists | ⚠️ | phpBB | Posts, threads, gallery | Scrape only | P2 |
| AWS Forums | ⚠️ | API | Posts, replies | Scrape only | P2 |
| GitHub Community | ✅ | API | Discussions, comments | GitHub API | P0 |
| GitLab Community | ✅ | API | Posts, comments | GitLab API | P0 |

### Reddit (Extended)

| Subreddit Category | API | Data Types | Priority |
|-------------------|-----|------------|----------|
| r/AskReddit | ✅ | Posts, comments, upvotes | P0 |
| r/todayilearned | ✅ | Posts, comments, upvotes | P1 |
| r/science | ✅ | Posts, comments, upvotes | P0 |
| r/IAmA | ✅ | Posts, comments, AMA responses | P0 |
| r/explainlikeimfive | ✅ | Posts, comments, explanations | P1 |
| r/personalfinance | ✅ | Posts, comments, advice | P1 |
| r/relationships | ✅ | Posts, comments, advice | P1 |
| r/CasualConversation | ✅ | Posts, comments | P1 |
| r/TrueReddit | ✅ | Posts, comments, discussions | P1 |
| r/DepthHub | ✅ | Posts, comments, deep dives | P1 |
| r/philosophy | ✅ | Posts, comments, debates | P1 |
| r/politics | ✅ | Posts, comments, opinions | P0 |
| r/worldnews | ✅ | Posts, comments, perspectives | P0 |
| r/technology | ✅ | Posts, comments, tech discussions | P0 |
| r/programming | ✅ | Posts, comments, code discussions | P0 |
| r/gaming | ✅ | Posts, comments, gaming opinions | P1 |
| r/movies | ✅ | Posts, comments, reviews | P1 |
| r/books | ✅ | Posts, comments, reviews | P1 |
| r/music | ✅ | Posts, comments, music sharing | P1 |
| r/AskScience | ✅ | Posts, comments, expert answers | P1 |

**Note:** Reddit's API provides access to all subreddits. These are key examples for personality extraction.

---

## 5. Content Creation

### Blogging Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| WordPress | ✅ | REST API/OAuth | Posts, pages, comments, media, users | Varies | P0 |
| WordPress.com | ✅ | REST API | Posts, comments, likes, follows | Varies | P0 |
| Blogger | ✅ | OAuth 2.0 | Posts, comments, pages, users | Varies | P1 |
| Medium | ⚠️ | Integration token | Posts, publications, claps | Limited | P1 |
| Substack | ❌ | N/A | Posts, comments, likes | RSS/scrape only | P1 |
| Ghost | ✅ | Content/Admin API | Posts, pages, tags, authors, users | Varies | P1 |
| Tumblr | ✅ | OAuth 2.0 | Posts, reblogs, likes, asks | 1000/day | P1 |
| TypePad | ⚠️ | JSON API | Posts, comments | Limited | P2 |
| Movable Type | ✅ | Data API | Posts, comments, trackbacks | Varies | P2 |
| Squarespace | ❌ | N/A | Blog content | Scrape only | P2 |
| Wix | ❌ | N/A | Blog content | Scrape only | P2 |
| Weebly | ❌ | N/A | Blog content | Scrape only | P2 |

### Video Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| YouTube | ✅ | OAuth 2.0/API Key | Videos, comments, descriptions, playlists, channel info | 10,000 units/day | P0 |
| Vimeo | ✅ | OAuth | Videos, comments, likes, channels | Varies | P1 |
| Dailymotion | ✅ | API Key | Videos, comments, channels | Varies | P2 |
| Twitch | ✅ | OAuth | Streams, VODs, clips, chat | Varies | P0 |
| Facebook Video | ✅ | Graph API | Videos, comments, reactions | Varies | P0 |
| Instagram Video/IGTV | ⚠️ | Graph API | Videos, comments | Business only | P0 |
| TikTok | ⚠️ | API | Videos, comments, likes | Restricted | P0 |
| PeerTube | ✅ | API | Videos, comments, channels | Instance-based | P1 |
| BitChute | ❌ | N/A | Videos, comments | Scrape only | P2 |
| Rumble | ⚠️ | API | Videos, comments, likes | Limited | P1 |
| LBRY/Odysee | ✅ | SDK/API | Videos, comments, tips | P2 |

### Podcast Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Spotify Podcasts | ✅ | Web API | Episodes, shows, playlists | Varies | P0 |
| Apple Podcasts | ❌ | N/A | Shows, episodes | RSS/scrape only | P1 |
| Google Podcasts | ⚠️ | RSS | Shows, episodes | RSS only | P1 |
| SoundCloud Podcasts | ✅ | OAuth | Tracks, comments, likes | Varies | P1 |
| Listen Notes | ✅ | API | Podcast database, episodes | Varies | P2 |
| Podchaser | ✅ | API | Podcast database, reviews | Varies | P2 |
| Podbean | ⚠️ | API | Episodes, analytics | Limited | P2 |
| Buzzsprout | ✅ | API | Episodes, statistics | Varies | P2 |
| Libsyn | ✅ | API | Episodes, download stats | Varies | P2 |

### Photo Sharing

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Instagram | ⚠️ | Graph API | Photos, comments, likes | Business only | P0 |
| Flickr | ✅ | OAuth | Photos, albums, comments, favorites | Varies | P1 |
| Imgur | ✅ | OAuth 2.0 | Images, albums, comments | Varies | P1 |
| 500px | 🔄 | SHUT DOWN | N/A | API closed 2018 | N/A |
| SmugMug | ✅ | OAuth | Photos, galleries, keywords | Subscribers only | P2 |
| DeviantArt | ⚠️ | Limited | Deviations, comments, favorites | Limited access | P2 |
| Pixelfed | ✅ | Mastodon API | Photos, albums, comments | ActivityPub | P1 |
| Unsplash | ✅ | API | Photos, downloads, likes | 5000/hour | P2 |
| Pexels | ✅ | API | Photos, videos | 200/hour | P2 |

---

## 6. Reviews & Opinions

### Product Reviews

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Amazon | ❌ | N/A | Product reviews, ratings | Scrape only (protected) | P0 |
| Amazon Product Advertising | ⚠️ | API | Product info, limited reviews | Restricted | P1 |
| Yelp | ✅ | API Key | Business info, reviews, ratings | 5000 API calls/day | P1 |
| TripAdvisor | ❌ | N/A | Hotel/restaurant reviews | Scrape only | P1 |
| Google Reviews | ⚠️ | Places API | Business reviews, ratings | Quota-based | P0 |
| Trustpilot | ⚠️ | API | Reviews, ratings | Business access only | P1 |
| ConsumerAffairs | ❌ | N/A | Product/service reviews | Scrape only | P2 |
| Sitejabber | ❌ | N/A | Website reviews | Scrape only | P2 |
| ResellerRatings | ❌ | N/A | Store reviews | Scrape only | P2 |

### App & Software Reviews

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Apple App Store | ⚠️ | RSS/API | App reviews, ratings | RSS limited | P1 |
| Google Play Store | ⚠️ | Scraping | App reviews, ratings | Scrape only | P1 |
| Steam | ✅ | Web API | Game reviews, comments | 100/5min | P0 |
| G2 | ❌ | N/A | Software reviews | Scrape only | P1 |
| Capterra | ❌ | N/A | Software reviews | Scrape only | P1 |
| Software Advice | ❌ | N/A | Software reviews | Scrape only | P2 |
| AlternativeTo | ✅ | API | Software alternatives, reviews | Varies | P1 |
| Product Hunt | ✅ | API | Product launches, comments, upvotes | Varies | P1 |
| Hacker News | ✅ | API | Show HN posts, comments | Official API | P0 |

### Entertainment Reviews

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| IMDb | ⚠️ | API | Movie reviews, ratings | Restricted | P1 |
| Rotten Tomatoes | ⚠️ | API | Movie reviews, ratings | Restricted | P1 |
| Letterboxd | ❌ | N/A | Movie reviews, diary | Scrape only | P1 |
| Goodreads | 🔄 | Retired 2020 | Book reviews | No API | P2 |
| StoryGraph | ⚠️ | API | Book reviews, ratings | Limited | P1 |
| Open Library | ✅ | JSON API | Book reviews, ratings | Open access | P1 |
| LibraryThing | ⚠️ | API | Book reviews, ratings | Members only | P2 |
| RateYourMusic | ❌ | N/A | Music reviews, ratings | Scrape only | P1 |
| BoardGameGeek | ✅ | XML API | Game reviews, ratings | Varies | P2 |

### Local Business Reviews

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Google Maps | ✅ | Places API | Business reviews, photos | Quota-based | P0 |
| Facebook Business | ✅ | Graph API | Page reviews, ratings | Varies | P0 |
| Foursquare | ✅ | API | Venue tips, photos, likes | Varies | P2 |
| Swarm | ✅ | API | Check-ins, tips | Varies | P2 |
| Zomato | ✅ | API | Restaurant reviews, photos | Varies | P2 |
| OpenTable | ✅ | API | Restaurant reviews | Varies | P2 |

---

## 7. Professional Networks

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| LinkedIn | ✅ | OAuth 2.0 | Posts, comments, profile, connections | Limited | P0 |
| Behance | ⚠️ | API | Projects, comments, appreciations | Limited | P1 |
| Dribbble | ✅ | v2 API | Shots, projects, comments, likes | Varies | P1 |
| GitHub | ✅ | API | Repos, contributions, gists, profile | 5000/hour | P0 |
| GitLab | ✅ | API | Repos, contributions, issues, MRs | Varies | P0 |
| AngelList (Wellfound) | ❌ | N/A | Profile, job applications | Limited access | P1 |
| Crunchbase | ✅ | API | Company info, funding, people | Varies | P1 |
| Product Hunt | ✅ | API | Products, comments, upvotes | Varies | P1 |
| IndieHackers | ⚠️ | API | Products, startup stories | Limited | P1 |
| Meetup | ✅ | GraphQL | Events, RSVPs, member profiles | Varies | P1 |
| ResearchGate | ❌ | N/A | Research, publications, profile | Scrape only | P1 |
| Academia.edu | ❌ | N/A | Papers, profile | Scrape only | P2 |
| Kaggle | ✅ | API | Kernels, discussions, datasets | Varies | P1 |
| Xing | ⚠️ | API | Profile, posts, comments | Germany/Europe | P2 |
| Viadeo | ❌ | N/A | Professional profile | Scrape only | P2 |

---

## 8. Gaming

### Game Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Steam | ✅ | Web API key | Profile, achievements, game library, reviews, friends | 100/5min | P0 |
| Xbox Live | ✅ | Xbox Services API | Profile, achievements, game clips, social | Varies | P1 |
| PlayStation Network | ❌ | Unofficial | Trophies, profile, activity | Reverse-engineered | P1 |
| Nintendo Switch | ⚠️ | Unofficial | Profile, game activity | Reverse-engineered | P1 |
| Epic Games | ✅ | API | Friends, achievements, store data | Varies | P1 |
| Discord | ✅ | Bot token | Profile, activity, messages, servers | 50/1s | P0 |
| GOG Galaxy | ⚠️ | API | Game library, achievements | Client-based | P1 |
| Ubisoft Connect | ❌ | N/A | Profile, achievements | Scrape only | P2 |
| EA Play/Origin | ❌ | N/A | Profile, achievements | Scrape only | P2 |
| Battle.net | ❌ | N/A | Profile, achievements | Scrape only | P1 |

### Live Gaming

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Twitch | ✅ | OAuth | Streams, VODs, clips, chat, channel points | Varies | P0 |
| Kick | ✅ | API | Streams, chat, channel info | Growing | P1 |
| YouTube Gaming | ✅ | Data API | Live streams, chat, VODs | 10,000 units/day | P0 |
| Facebook Gaming | ✅ | Graph API | Streams, chat | Varies | P1 |
| Trovo | ⚠️ | API | Streams, chat | Limited | P2 |

### Gaming Communities

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Discord Servers | ✅ | Bot token | Messages, reactions, voice activity | 50/1s | P0 |
| Steam Community | ✅ | Web API | Profile comments, group discussions, reviews | 100/5min | P0 |
| Steam Discussions | ✅ | Web API | Forum posts, comments | 100/5min | P1 |
| Reddit r/gaming | ✅ | API | Posts, comments, discussions | 60/min | P0 |
| ResetEra | ❌ | N/A | Forum posts, threads | Scrape only | P2 |
| NeoGAF | ❌ | N/A | Forum posts, threads | Scrape only | P2 |
| GameFAQs | ❌ | N/A | Game guides, reviews, forum | Scrape only | P2 |

### Game-Specific Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Minecraft (servers) | ⚠️ | Various | Server status, player chat | Server-dependent | P2 |
| Roblox | ⚠️ | API | Profile, friends, game activity | Limited | P1 |
| Fortnite | ❌ | N/A | Stats, replays | Scrape only | P2 |
| League of Legends | ⚠️ | API | Match history, chat, stats | Limited | P1 |
| Valorant | ⚠️ | API | Match history, stats | Limited | P1 |
| Overwatch | ⚠️ | API | Profile, stats, career | Limited | P2 |

---

## 9. Music & Entertainment

### Music Streaming

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Spotify | ✅ | OAuth 2.0 | Playlists, tracks, artists, listening history, recently played | Varies | P0 |
| Apple Music | ✅ | JWT/OAuth | Library, playlists, play history | Varies | P0 |
| YouTube Music | ✅ | Data API | Playlists, likes, comments | 10,000 units/day | P0 |
| Last.fm | ✅ | API | Scrobbles, loved tracks, tags | 5 requests/sec | P1 |
| Deezer | ✅ | OAuth | Playlists, tracks, favorites | Varies | P1 |
| Tidal | ✅ | API | Playlists, favorites | Varies | P2 |
| SoundCloud | ⚠️ | OAuth | Tracks, playlists, comments, likes | Restricted | P1 |
| Bandcamp | ⚠️ | API | Collection, wishlist, comments | Limited | P1 |
| Pandora | ⚠️ | API | Stations, bookmarks, feedback | Partner only | P2 |
| Napster | ⚠️ | API | Playlists, favorites | Partner only | P2 |

### Music Discovery & Sharing

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Discogs | ✅ | OAuth | Collection, wantlist, ratings, lists | 1000/min | P1 |
| MusicBrainz | ✅ | XML/Web Service | Ratings, tags, collections | 1 request/sec | P1 |
| RateYourMusic | ❌ | N/A | Ratings, reviews, lists | Scrape only | P1 |
| Album of the Year | ❌ | N/A | Ratings, reviews | Scrape only | P2 |
| Setlist.fm | ✅ | API | Setlists, concerts | Varies | P2 |
| Setlist.fm | ✅ | API | Concert attendance, setlists | Varies | P2 |

---

## 10. Productivity & Knowledge

### Note-Taking & Knowledge Management

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Notion | ✅ | OAuth 2.0 | Database entries, pages, blocks, comments | Varies | P0 |
| Obsidian | ⚠️ | Plugin API | Notes, vaults, links | Local only | P1 |
| Obsidian Publish | ❌ | N/A | Public notes | Scrape only | P1 |
| Roam Research | ⚠️ | API | Blocks, pages, graphs | Limited | P1 |
| Evernote | ✅ | OAuth | Notes, notebooks, tags | Varies | P1 |
| OneNote | ✅ | Graph API | Pages, sections, notebooks | Varies | P1 |
| Bear | ❌ | N/A | Notes | Local/scrape only | P2 |
| Apple Notes | ⚠️ | Local API | Notes, folders | Local only | P2 |
| Google Keep | ✅ | REST API | Notes, labels, reminders | Varies | P1 |
| Simplenote | ✅ | API | Notes, tags | Varies | P2 |
| Joplin | ✅ | API | Notes, notebooks, tags | Self-hosted | P2 |
| Logseq | ⚠️ | Plugin API | Blocks, pages, graphs | Local only | P2 |
| Athens | ⚠️ | API | Graph, blocks | Research project | P2 |

### Project Management

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Trello | ✅ | OAuth/API Token | Boards, lists, cards, comments, votes | Varies | P1 |
| Asana | ✅ | OAuth 2.0 | Tasks, projects, comments, stories | Varies | P1 |
| Jira | ✅ | OAuth/API Token | Issues, comments, worklogs | Varies | P1 |
| Monday.com | ✅ | API | Boards, items, updates | Varies | P1 |
| ClickUp | ✅ | API | Tasks, comments, docs | Varies | P1 |
| Notion (databases) | ✅ | OAuth | Tasks, databases, comments | Varies | P1 |
| Airtable | ✅ | API/Base token | Records, comments, views | Varies | P1 |
| Smartsheet | ✅ | API | Sheets, rows, discussions | Varies | P2 |
| Basecamp | ✅ | API | Messages, comments, to-dos | Varies | P2 |
| Todoist | ✅ | OAuth | Tasks, comments, projects | Varies | P2 |
| Microsoft To Do | ✅ | Graph API | Tasks, lists | Varies | P2 |

### Wiki & Knowledge Base

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Wikipedia/MediaWiki | ✅ | API/OAuth | Article revisions, discussions, user contributions | 500 req/min | P0 |
| Fandom | ✅ | MediaWiki API | Article revisions, discussions, comments | Varies | P1 |
| Confluence | ✅ | OAuth/API | Pages, blogs, comments | Varies | P1 |
| GitLab Wiki | ✅ | API | Wiki pages, revisions | Varies | P1 |
| GitHub Wiki | ✅ | API | Wiki pages, revisions | 5000/hour | P0 |
| Notion (wiki) | ✅ | OAuth | Pages, databases, comments | Varies | P1 |
| XWiki | ✅ | REST API | Pages, comments, attachments | Self-hosted | P2 |
| PBworks | ✅ | API | Pages, revisions, comments | Varies | P2 |
| WikiSpaces | 🔄 | Shut Down | N/A | N/A | N/A |
| BookStack | ✅ | API | Pages, chapters, comments | Self-hosted | P2 |

---

## 11. Q&A Sites

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Stack Exchange Network | ✅ | OAuth/API Key | Questions, answers, comments across 170+ sites | 300/day | P0 |
| Quora | ❌ | N/A | Questions, answers, upvotes | Scrape only | P1 |
| Reddit (Q&A subs) | ✅ | OAuth | Questions, answers, AMAs | 60/min | P0 |
| Yahoo Answers | 🔄 | Shut Down | N/A | Archive only | P2 |
| Answers.com | ❌ | N/A | Questions, answers | Scrape only | P2 |
| Ask MetaFilter | ❌ | N/A | Questions, answers | Scrape only | P2 |
| Fluther | ❌ | N/A | Questions, answers | Scrape only | P2 |
| Answerbase | ❌ | N/A | Questions, answers | Scrape only | P2 |
| Blurtit | ❌ | N/A | Questions, answers | Scrape only | P2 |
| Answerbag | ❌ | N/A | Questions, answers | Scrape only | P2 |
| WikiAnswers | ❌ | N/A | Questions, answers | Scrape only | P2 |
| FunAdvice | ❌ | N/A | Lifestyle questions, answers | Scrape only | P2 |
| HealthTap | ⚠️ | API | Medical questions, doctor answers | Partner only | P2 |
| TED Conversations | ❌ | N/A | Q&A discussions | Scrape only | P2 |
| Gutefrage.net | ❌ | N/A | German Q&A | Scrape only | P2 |
| Askville | 🔄 | Retired | N/A | N/A | N/A |

---

## 12. Dating Apps

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Tinder | ❌ | N/A | Profile bio, messages | Reverse-engineered only | P2 |
| Bumble | ❌ | N/A | Profile bio, prompts | Reverse-engineered only | P2 |
| Hinge | ❌ | N/A | Profile bio, likes, comments | Reverse-engineered only | P2 |
| OkCupid | ❌ | N/A | Profile, answers, essays | Reverse-engineered only | P2 |
| Match.com | ❌ | N/A | Profile, essays | Reverse-engineered only | P2 |
| Plenty of Fish | ❌ | N/A | Profile, forum posts | Reverse-engineered only | P2 |
| Grindr | ❌ | N/A | Profile, messages | Reverse-engineered only | P2 |
| HER | ❌ | N/A | Profile, posts | Reverse-engineered only | P2 |
| Lex | ❌ | N/A | Personal ads | Scrape only | P2 |
| Feeld | ❌ | N/A | Profile, desires | Reverse-engineered only | P2 |
| Ashley Madison | ❌ | N/A | Profile | Scrape only | P2 |
| Badoo | ❌ | N/A | Profile | Scrape only | P2 |
| Coffee Meets Bagel | ❌ | N/A | Profile | Scrape only | P2 |
| Hily | ❌ | N/A | Profile | Scrape only | P2 |

**Note:** Most dating apps do not offer public APIs. Access typically requires reverse engineering or may violate terms of service.

---

## 13. Classifieds & Marketplaces

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| eBay | ✅ | OAuth/API Key | Listings, seller profiles, feedback | Varies | P1 |
| Amazon Seller | ✅ | SP-API OAuth | Seller listings, feedback, Q&A | Varies | P0 |
| Etsy | ✅ | OAuth 2.0 | Shop listings, reviews, about section | Varies | P1 |
| MercardoLibre | ✅ | API | Listings, seller info, questions | Varies | P1 |
| Craigslist | ❌ | N/A | Posts, seller replies | Scrape only (difficult) | P2 |
| Facebook Marketplace | ⚠️ | Graph API | Listings, seller messages | Limited | P1 |
| Gumtree | ❌ | N/A | Listings, seller info | Scrape only | P2 |
| OLX | ⚠️ | API | Listings, seller info | Regional | P2 |
| Wallapop | ❌ | N/A | Listings, chat | Scrape only | P2 |
| OfferUp | ❌ | N/A | Listings, seller info | Scrape only | P2 |
| Letgo | 🔄 | Merged | Merged with OfferUp | N/A | N/A |
| Poshmark | ❌ | N/A | Listings, seller closet | Scrape only | P2 |
| Depop | ❌ | N/A | Listings, seller profile | Scrape only | P2 |
| Mercari | ❌ | N/A | Listings, seller feedback | Scrape only | P2 |
| ThredUP | ❌ | N/A | Listings | Scrape only | P2 |
| AliExpress | ✅ | API | Listings, seller feedback | Varies | P1 |
| Alibaba | ✅ | API | Listings, seller info | Varies | P1 |

---

## 14. Education

### Online Learning Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Coursera | ⚠️ | Partner API | Courses, assessments, discussions, peer reviews | Partner only | P1 |
| edX | ⚠️ | Partner API | Courses, discussions, wiki | Partner only | P1 |
| Udemy | ⚠️ | Instructor API | Courses, reviews, questions, answers | Instructor only | P1 |
| Khan Academy | ✅ | API | Exercises, discussions, user progress | Varies | P1 |
| Codecademy | ⚠️ | API | Courses, exercises, forum posts | Enterprise only | P1 |
| Pluralsight | ⚠️ | API | Courses, assessments | Enterprise only | P2 |
| LinkedIn Learning | ⚠️ | API | Courses, Q&A | Enterprise only | P1 |
| Skillshare | ❌ | N/A | Courses, projects, discussions | Scrape only | P2 |
| Udacity | ⚠️ | API | Courses, project reviews | Partner only | P2 |
| FutureLearn | ❌ | N/A | Courses, discussions | Scrape only | P2 |
| MasterClass | ❌ | N/A | Courses | Scrape only | P2 |
| Domestika | ❌ | N/A | Courses, projects, comments | Scrape only | P2 |
| Brilliant | ❌ | N/A | Courses, discussions | Scrape only | P2 |
| DataCamp | ⚠️ | API | Courses, exercises, projects | Enterprise only | P2 |
| Educative | ❌ | N/A | Courses | Scrape only | P2 |
| Frontend Masters | ❌ | N/A | Courses, Q&A | Scrape only | P2 |

### MOOC Discussion Forums

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Coursera Forums | ⚠️ | Partner API | Discussion posts, peer reviews | Partner only | P1 |
| edX Forums | ⚠️ | Partner API | Discussion threads, comments | Partner only | P1 |
| Udemy Q&A | ⚠️ | Instructor API | Course questions, answers | Instructor only | P1 |
| Khan Academy | ✅ | API | Video comments, tips, questions | Varies | P1 |
| Codecademy Forums | ⚠️ | API | Forum posts, replies | Enterprise only | P2 |

### Educational Communities

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Chegg | ❌ | N/A | Q&A, textbook solutions | Scrape only | P1 |
| Quizlet | ⚠️ | API | Flashcards, study sets, classes | Limited | P2 |
| Course Hero | ❌ | N/A | Study documents, Q&A | Scrape only | P2 |
| Brainly | ❌ | N/A | Q&A, explanations | Scrape only | P1 |
| Bartleby | ❌ | N/A | Q&A, textbook solutions | Scrape only | P2 |
| Numerade | ❌ | N/A | Video explanations, Q&A | Scrape only | P2 |
| Wyzant | ❌ | N/A | Q&A | Scrape only | P2 |
| SparkNotes | ❌ | N/A | Study guides, forums | Scrape only | P2 |

---

## 15. Niche & Archived Platforms

### Archived Social Platforms (Historical Data)

| Platform | Status | Access Method | Data Types | Priority |
|----------|--------|---------------|------------|----------|
| MySpace | 🔄 | Archive/scraping | Profile, posts, messages, music | P2 |
| LiveJournal | ✅ | API | Journal entries, comments, interests | P1 |
| GeoCities | 🔄 | Internet Archive | Web pages (static) | P2 |
| Angelfire | 🔄 | Internet Archive | Web pages (static) | P2 |
| Tripod | 🔄 | Internet Archive | Web pages (static) | P2 |
| Friendster | 🔄 | Archive | Profile, testimonials, messages | P2 |
| Orkut | 🔄 | Archive | Profile, scraps, communities | P2 |
| Google+ | 🔄 | Archive (limited) | Profile, posts, comments | P2 |
| Vine | 🔄 | Archive (limited) | Videos, comments | P2 |
| Periscope | 🔄 | Archive | Broadcasts, comments | P2 |

### Niche Interest Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Ravelry (knitting) | ❌ | N/A | Projects, patterns, forum posts | Scrape only | P2 |
| Wattpad (writing) | ⚠️ | API | Stories, comments, reading lists | Limited | P2 |
| Archive of Our Own | ❌ | N/A | Fanfiction, comments, kudos | Scrape only | P2 |
| FanFiction.net | ❌ | N/A | Fanfiction, reviews | Scrape only | P2 |
| DeviantArt | ⚠️ | API | Deviations, comments, favorites | Limited | P2 |
| FurAffinity | ❌ | N/A | Art, comments, favorites | Scrape only | P2 |
| Newgrounds | ⚠️ | API | Art, games, movies, reviews | Limited | P2 |
| itch.io | ✅ | API | Games, comments, devlogs | Varies | P2 |
| RPGGeek | ✅ | XML API | Games, ratings, geeklists | Varies | P2 |
| BoardGameGeek | ✅ | XML API | Games, ratings, geeklists | Varies | P2 |
| VideoGameGeek | ✅ | XML API | Games, ratings | Varies | P2 |
| RPG.net | ❌ | N/A | Reviews, forum posts | Scrape only | P2 |

### Specialized Communities

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Mumsnet | ❌ | N/A | Forum posts, talk threads | Scrape only | P2 |
| BabyCenter | ❌ | N/A | Community posts, birth clubs | Scrape only | P2 |
| CafeMom | ❌ | N/A | Posts, comments | Scrape only | P2 |
| TripAdvisor Forums | ❌ | N/A | Forum posts, replies | Scrape only | P2 |
| CruiseCritic | ❌ | N/A | Forum posts, reviews | Scrape only | P2 |
| FlyerTalk | ❌ | N/A | Forum posts | Scrape only | P2 |
| FatWallet | 🔄 | Archived | Forum posts | Archive only | P2 |
| Slickdeals | ✅ | API | Deals, comments, votes | Varies | P2 |
| DealNews | ❌ | N/A | Deals, comments | Scrape only | P2 |
| Woot | ❌ | N/A | Deals, forums | Scrape only | P2 |
| Kotaku (tips) | ✅ | Tips line | Game news, tips | Email submission | P2 |
| Gawker network | 🔄 | Archived | Blog posts, comments | Archive only | P2 |

### Political & Activism

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Change.org | ✅ | API | Petitions, signatures, reasons | Varies | P1 |
| Avaaz | ❌ | N/A | Campaigns, actions, comments | Scrape only | P2 |
| MoveOn | ❌ | N/A | Petitions, comments | Scrape only | P2 |
| Care2 | ❌ | N/A | Petitions, comments | Scrape only | P2 |
| Reddit political subs | ✅ | API | Posts, comments | 60/min | P0 |

### Hobby & Craft Communities

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Instructables | ✅ | API | Projects, comments, favorites | Varies | P2 |
| Hackster.io | ✅ | API | Projects, comments, logs | Varies | P2 |
| Hackaday | ❌ | N/A | Projects, comments | Scrape only | P2 |
| Thingiverse | ✅ | API | 3D models, comments, makes | Varies | P2 |
| Cults3D | ❌ | N/A | 3D models, comments | Scrape only | P2 |
| Printables | ❌ | N/A | 3D models, comments | Scrape only | P2 |
| Pinterest | ✅ | OAuth | Pins, boards, comments | 1000/hour | P1 |
| Houzz | ❌ | N/A | Photos, discussions | Scrape only | P2 |
| Apartment Therapy | ❌ | N/A | House tours, comments | Scrape only | P2 |
| Thrift store communities | ❌ | Various | Finds, discussions | Scrape only | P2 |

---

## 16. Regional Platforms

### China

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| WeChat | ⚠️ | Mini-program API | Moments, messages, mini-programs | China only | P1 |
| Weibo | ✅ | Open Platform API | Posts, comments, likes, reposts | Varies | P1 |
| Douyin (TikTok China) | ⚠️ | API | Videos, comments, likes | China only | P1 |
| Xiaohongshu (RED) | ❌ | N/A | Posts, comments, reviews | Scrape only | P1 |
| Kuaishou | ⚠️ | API | Videos, comments, likes | China only | P2 |
| Bilibili | ✅ | API | Videos, comments, danmaku | Varies | P1 |
| Zhihu | ⚠️ | API | Questions, answers, articles | Limited | P1 |
| Youku | ⚠️ | API | Videos, comments | Limited | P2 |
| QQ | ⚠️ | API | Messages, Qzone posts | China only | P1 |
| Douban | ✅ | API | Reviews, discussions, groups | Varies | P1 |
| Baidu Tieba | ❌ | N/A | Forum posts, comments | Scrape only | P1 |
| Dianping | ⚠️ | API | Reviews, photos, tips | China only | P1 |

### Russia

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| VKontakte (VK) | ✅ | OAuth | Posts, messages, groups, comments | Varies | P1 |
| Odnoklassniki | ⚠️ | API | Posts, groups, comments | Limited | P2 |
| Yandex Zen | ❌ | N/A | Posts, comments, likes | Scrape only | P2 |
| Telegram (Russia) | ✅ | Bot API | Messages, channels, groups | 30/1s | P0 |

### Japan

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| LINE | ✅ | Messaging API | Messages, timeline posts | Varies | P1 |
| Mixi | ✅ | Graph API | Diary posts, comments | Japan only | P2 |
| Ameblo | ❌ | N/A | Blog posts, comments | Scrape only | P2 |
| Peing | ❌ | N/A | Questions, answers | Scrape only | P2 |

### South Korea

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| KakaoTalk | ✅ | Plus Friend API | Messages, profile | Korea only | P1 |
| Naver | ✅ | API | Blog posts, Cafe discussions | Varies | P1 |
| Naver Cafe | ✅ | API | Forum posts, comments | Varies | P1 |
| Naver Band | ✅ | API | Band posts, comments | Varies | P2 |

### Southeast Asia

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Zalo (Vietnam) | ✅ | API | Messages, posts | Vietnam only | P2 |
| Shopee | ⚠️ | API | Listings, reviews | Regional | P1 |
| Lazada | ⚠️ | API | Listings, reviews | Regional | P1 |
| Tokopedia | ⚠️ | API | Listings, reviews | Indonesia | P2 |
| Bukalapak | ❌ | N/A | Listings, reviews | Indonesia | P2 |

### India

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| ShareChat | ❌ | N/A | Posts, comments | Scrape only | P2 |
| Moj | ❌ | N/A | Videos, comments | Scrape only | P2 |
| Chingari | ❌ | N/A | Videos, comments | Scrape only | P2 |
| Koo | ⚠️ | API | Posts, comments | Limited | P2 |

### Other Regional

| Platform | Region | API | Data Types | Priority |
|----------|--------|-----|------------|----------|
| Xing | DACH | ⚠️ | Professional profile, posts | P2 |
| Viadeo | France | ❌ | Professional profile | P2 |
| VK | Russia | ✅ | Social posts, messages | P1 |
| Odnoklassniki | Russia | ⚠️ | Posts, groups | P2 |
| Skyrock | France | ❌ | Blog posts, profile | P2 |
| Netlog | Global (defunct) | 🔄 | Archive only | P2 |

---

## 17. Decentralized/Fediverse

### ActivityPub Platforms

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Mastodon | ✅ | REST API | Toots, replies, boosts, favorites, lists | Instance-based | P0 |
| Lemmy | ✅ | API | Posts, comments, communities, votes | Instance-based | P1 |
| PeerTube | ✅ | API | Videos, comments, channels, follows | Instance-based | P1 |
| Pixelfed | ✅ | Mastodon API | Photos, albums, comments, likes | Instance-based | P1 |
| Friendica | ✅ | API | Posts, comments, photos | Instance-based | P1 |
| Pleroma | ✅ | Mastodon API | Posts, reactions, conversations | Instance-based | P1 |
| Misskey | ✅ | API | Posts, reactions, drive | Instance-based | P1 |
| Funkwhale | ✅ | REST API | Tracks, playlists, favorites | Instance-based | P2 |
| WriteFreely | ✅ | API | Blog posts, comments | Instance-based | P2 |
| Plume | ✅ | API | Blog posts, articles, likes | Instance-based | P2 |
| Mobilizon | ✅ | API | Events, comments, groups | Instance-based | P2 |
| BookWyrm | ✅ | API | Books, reviews, quotes | Instance-based | P2 |
| Prismo | ✅ | API | Posts, comments, boosts | Instance-based | P2 |
| Hubzilla | ✅ | API | Posts, articles, channels | Federation | P2 |
| Diaspora* | ⚠️ | API | Posts, comments, aspects | Limited | P2 |

### Other Decentralized

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Matrix | ✅ | Application Service | Messages, rooms, presence, reactions | Federation | P0 |
| Scuttlebutt | ✅ | Protocol | Messages, posts, follows | P2P network | P2 |
| Solid | ✅ | PODs | Data pods, apps | Decentralized | P2 |
| IPFS | ✅ | API | Distributed content | P2P | P2 |
| Secure Scuttlebutt | ✅ | Protocol | Social messages, feeds | P2P | P2 |
| Nostr | ✅ | Protocol | Notes, reactions, zap payments | P2P | P1 |
| Bluesky | ✅ | AT Protocol | Posts, likes, follows | Federation | P0 |
| Farcaster | ✅ | Protocol | Casts, reactions, user data | Federation | P1 |

---

## 18. Other Categories

### Bookmarking Services

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Raindrop.io | ✅ | OAuth | Bookmarks, collections, highlights | Varies | P1 |
| Pocket | ✅ | OAuth 2.0 | Saved items, tags, favorites | Varies | P1 |
| Diigo | ✅ | API Key | Bookmarks, highlights, annotations | Varies | P1 |
| Pinterest | ✅ | OAuth 2.0 | Pins, boards, comments, section | 1000/hour | P1 |
| Delicious | 🔄 | Limited | Bookmarks, tags | Archive only | P2 |
| Instapaper | ✅ | API | Bookmarks, highlights, notes | Varies | P1 |
| Save to Notion | ⚠️ | Unofficial | Bookmarks via Notion | Via Notion API | P1 |

### News Aggregators

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Hacker News | ✅ | Official API | Posts, comments, upvotes | Firebase API | P0 |
| Reddit | ✅ | OAuth | Posts, comments, upvotes | 60/min | P0 |
| Digg | ⚠️ | API | Posts, comments | Limited | P2 |
| Slashdot | ❌ | N/A | Posts, comments | Scrape only | P2 |
| Fark | ❌ | N/A | Posts, comments | Scrape only | P2 |
| Flipboard | ❌ | N/A | Curated magazines, articles | Scrape only | P2 |
| Google News | ✅ | RSS/API | News items | RSS/API | P1 |
| Apple News | ❌ | N/A | News items | Scrape only | P2 |
| Feedly | ✅ | API | Saved articles, tags | Varies | P1 |
| Inoreader | ✅ | API | Saved articles, tags | Varies | P1 |

### Health & Fitness

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Fitbit | ✅ | OAuth 2.0 | Activities, sleep, heart rate, food log, social | Varies | P1 |
| Strava | ✅ | OAuth 2.0 | Activities, comments, kudos, clubs | Varies | P1 |
| MyFitnessPal | ⚠️ | Partner API | Food diary, exercises, weight | Partner only | P1 |
| Apple HealthKit | ✅ | iOS API | Health data, workouts | iOS only | P1 |
| Google Fit | ⚠️ | Deprecating 2026 | Activities, goals | Migrating to Health Connect | P1 |
| Health Connect (Android) | ✅ | API | Health data, activities | Android only | P1 |
| RunKeeper | ❌ | Partner only | Activities, social | Partner only | P2 |
| MapMyFitness | ✅ | API | Workouts, routes, comments | Varies | P1 |
| Endomondo | 🔄 | Shut down | N/A | N/A | N/A |
| Garmin Connect | ✅ | API | Activities, health metrics, social | Varies | P1 |
| Withings | ✅ | API | Health metrics, sleep | Varies | P2 |
| Whoop | ✅ | API | Recovery, strain, sleep | Member access | P2 |
| Oura Ring | ✅ | API | Sleep, activity, health data | Member access | P2 |

### Travel

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| TripAdvisor | ❌ | N/A | Reviews, forum posts | Scrape only | P1 |
| Airbnb | ⚠️ | Limited API | Listings, reviews | Partner only | P1 |
| Booking.com | ❌ | N/A | Listings, reviews | Scrape only | P1 |
| Expedia | ⚠️ | API | Listings, reviews | Partner only | P2 |
| Yelp | ✅ | API Key | Reviews, tips, photos, check-ins | 5000/day | P1 |
| Foursquare | ✅ | API | Venue tips, photos, likes | Varies | P2 |
| Lonely Planet | ❌ | N/A | Guides, forum posts | Scrape only | P2 |
| NomadList | ❌ | N/A | City reviews, forum | Scrape only | P2 |
| Couchsurfing | ❌ | N/A | Profile, references | Scrape only | P2 |
| Trustpilot (travel) | ⚠️ | API | Reviews | Business only | P2 |

### Job Boards & Career

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Indeed | ⚠️ | Publisher API | Job postings, company reviews | Partner only | P1 |
| LinkedIn | ✅ | OAuth 2.0 | Jobs profile, posts, articles | Limited | P0 |
| Glassdoor | 🔄 | Retired | Company reviews, salaries | N/A | P2 |
| Monster | ⚠️ | API | Job postings | Partner only | P2 |
| ZipRecruiter | ⚠️ | API | Job postings | Partner only | P2 |
| CareerBuilder | ⚠️ | API | Job postings | Partner only | P2 |
| Dice | ⚠️ | API | Tech job postings | Partner only | P2 |
| Hired | ⚠️ | API | Job matches | Partner only | P2 |
| AngelList (Wellfound) | ⚠️ | API | Startup jobs, profiles | Limited | P1 |
| Remote OK | ❌ | N/A | Remote job postings | Scrape only | P2 |
| We Work Remotely | ❌ | N/A | Remote job postings | Scrape only | P2 |
| Stack Overflow Jobs | 🔄 | Retired | Developer jobs | N/A | N/A |

### Real Estate

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Zillow | ❌ | N/A | Listings, reviews | Scraping/API aggregators only | P1 |
| Redfin | ❌ | N/A | Listings, agent reviews | Scraping/API aggregators only | P1 |
| Realtor.com | ❌ | N/A | Listings, agent reviews | Scraping/API aggregators only | P1 |
| Trulia | ❌ | N/A | Listings, reviews | Scraping/API aggregators only | P1 |
| Apartments.com | ❌ | N/A | Listings, reviews | Scrape only | P2 |
| HotPads | ❌ | N/A | Listings | Scrape only | P2 |
| Zumper | ❌ | N/A | Listings, reviews | Scrape only | P2 |
| Rightmove | ❌ | N/A | Listings (UK) | Scrape only | P2 |
| Zoopla | ❌ | N/A | Listings (UK) | Scrape only | P2 |

### Finance & Money

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Mint | 🔄 | Shut down | N/A | N/A | N/A |
| YNAB | ❌ | N/A | Budget categories, transactions | Toolkit only | P2 |
| Personal Capital (Empower) | ❌ | N/A | Investment holdings | Scrape only | P2 |
| Credit Karma | ❌ | N/A | Financial profile | Scrape only | P2 |
| Robinhood | ⚠️ | Unofficial | Trades, watchlist | Reverse-engineered | P2 |
| Public.com | ⚠️ | API | Trades, social feed | Limited | P2 |
| eToro | ⚠️ | API | Trades, social feed | Limited | P2 |
| Reddit r/personalfinance | ✅ | API | Posts, comments, advice | 60/min | P1 |
| Reddit r/financialindependence | ✅ | API | Posts, comments | 60/min | P1 |

### Events & Ticketing

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Eventbrite | ✅ | OAuth 2.0 | Events, attendees, orders | Varies | P1 |
| Meetup | ✅ | GraphQL | Events, RSVPs, member profiles | Varies | P1 |
| Ticketmaster | ✅ | API | Events, tickets | Varies | P1 |
| Facebook Events | ✅ | Graph API | Events, RSVPs, interested | Varies | P1 |
| Discord Events | ✅ | Bot API | Scheduled events, RSVPs | Varies | P1 |
| TicketLeap | ⚠️ | API | Events, attendees | Varies | P2 |
| Universe | ⚠️ | API | Events, attendees | Varies | P2 |
| Brown Paper Tickets | ⚠️ | API | Events | Varies | P2 |

### Food & Dining

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Yelp | ✅ | API Key | Reviews, photos, tips, check-ins | 5000/day | P1 |
| Zomato | ✅ | API | Reviews, photos, ratings | Varies | P2 |
| OpenTable | ✅ | API | Restaurant info, reviews | Varies | P2 |
| Foursquare | ✅ | API | Venue tips, photos | Varies | P2 |
| TripAdvisor | ❌ | N/A | Restaurant reviews | Scrape only | P1 |
| Google Places | ✅ | Places API | Reviews, photos | Quota-based | P0 |
| UberEats | ❌ | N/A | Restaurant listings, reviews | Scrape only | P2 |
| DoorDash | ❌ | N/A | Restaurant listings, reviews | Scrape only | P2 |
| Grubhub | ❌ | N/A | Restaurant listings, reviews | Scrape only | P2 |

### Books & Reading

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Goodreads | 🔄 | Retired 2020 | Reviews, ratings | N/A | P2 |
| Open Library | ✅ | JSON API | Book data, reviews, editions | Open | P1 |
| LibraryThing | ⚠️ | API | Books, reviews, ratings | Members only | P2 |
| StoryGraph | ⚠️ | API | Books, reviews, ratings | Limited | P1 |
| Amazon Books | ❌ | N/A | Reviews, ratings | Scraping blocked | P1 |
| Google Books | ✅ | API | Books, reviews | Varies | P1 |
| WorldCat | ✅ | API | Library holdings, lists | Varies | P2 |
| OverDrive/Libby | ❌ | N/A | Borrowed books | Library only | P2 |

### Design & Creative

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Figma | ✅ | OAuth | Files, comments, reactions | Varies | P1 |
| Canva | ✅ | Connect API | Designs, comments, brand kits | Varies | P1 |
| Adobe CC | ✅ | Library API | Creative assets | Varies | P2 |
| Sketch | ✅ | Plugin API | Documents, comments | Mac only | P1 |
| Dribbble | ✅ | v2 API | Shots, projects, comments, likes | Varies | P1 |
| Behance | ⚠️ | API | Projects, comments, appreciations | Limited | P1 |
| ArtStation | ❌ | N/A | Artworks, comments | Scrape only | P2 |
| Sketchfab | ✅ | API | 3D models, comments | Varies | P2 |

### Blockchain & Crypto

| Platform | API | Auth | Data Types | Rate Limits | Priority |
|----------|-----|------|------------|-------------|----------|
| Ethereum | ✅ | RPC/NODE | Transactions, smart contracts, messages | Varies | P1 |
| Bitcoin | ✅ | RPC/NODE | Transactions, wallet addresses | Varies | P1 |
| Etherscan | ✅ | API | Transactions, contract interactions | Varies | P1 |
| Blockchain.com | ✅ | API | Wallet transactions, addresses | Varies | P1 |
| BlockCypher | ✅ | API | Transactions, addresses | Varies | P2 |
| Chainalysis | ✅ | API | Transaction analysis, risk scoring | Enterprise | P2 |
| Nansen | ✅ | API | Wallet labeling, transactions | Paid | P2 |
| Dune Analytics | ✅ | API | Query results, dashboards | Varies | P2 |
| Lens Protocol | ✅ | GraphQL | Posts, comments, follows, profiles | Varies | P1 |
| Farcaster | ✅ | Protocol | Casts, reactions, user data | Varies | P1 |

---

## Summary Statistics

**Total Services Cataloged: 500+**

### By Category:

| Category | Count |
|----------|-------|
| Social Media | 50+ |
| Developer Platforms | 40+ |
| Communication Platforms | 60+ |
| Forums & Communities | 50+ |
| Content Creation | 40+ |
| Reviews & Opinions | 30+ |
| Professional Networks | 20+ |
| Gaming | 30+ |
| Music & Entertainment | 20+ |
| Productivity & Knowledge | 40+ |
| Q&A Sites | 20+ |
| Dating Apps | 20+ |
| Classifieds & Marketplaces | 20+ |
| Education | 20+ |
| Niche & Archived Platforms | 100+ |
| Regional Platforms | 30+ |
| Decentralized/Fediverse | 20+ |
| Other Categories | 30+ |

### By API Availability:

| Status | Count | Percentage |
|--------|-------|------------|
| Full API (✅) | 200+ | ~40% |
| Limited API (⚠️) | 100+ | ~20% |
| No Official API (❌) | 150+ | ~30% |
| Deprecated/Shutdown (🔄) | 50+ | ~10% |

---

## Implementation Priorities

### Priority 0 (Implement First)

These platforms have:
- Well-documented, stable APIs
- High user engagement and expressive content
- Reasonable rate limits
- Clear authentication methods

**Top P0 Platforms:**
- Twitter/X, Reddit, GitHub, Stack Exchange, Discord, YouTube, Gmail, LinkedIn, Steam, Wikipedia, Medium, Telegram, Slack, Google Workspace, Mastodon

### Priority 1 (Important)

These platforms have:
- Available APIs (some restrictions)
- Good content for personality extraction
- Moderate implementation complexity

### Priority 2 (Nice to Have)

These platforms:
- Have limited or no official APIs
- Require scraping (potential legal/technical issues)
- Have smaller user bases
- Are archived or historical

---

## Implementation Notes

1. **Authentication Methods:**
   - OAuth 2.0 is the most common standard
   - Personal access tokens for developer platforms
   - API keys for simpler integrations
   - Some platforms require partner/application approval

2. **Rate Limiting:**
   - Always respect rate limits
   - Implement exponential backoff for retries
   - Cache responses where possible
   - Consider user-based vs. application-based limits

3. **Data Access Patterns:**
   - Historical data access varies significantly
   - Real-time vs. batch access considerations
   - Some platforms require user consent per data type
   - Rate limits may affect data collection timelines

4. **Legal & Ethical:**
   - Review terms of service for each platform
   - Respect user privacy settings
   - Implement proper data retention policies
   - Consider GDPR/CCPA compliance

5. **Technical Considerations:**
   - API stability and versioning
   - Webhook availability for real-time data
   - Bulk export capabilities
   - Pagination strategies for large datasets

---

## API Directory Resources

For discovering additional APIs:

- [API.guru](https://api.guru/) - Wikipedia for APIs
- [ProgrammableWeb](https://www.programmableweb.com/) - API directory
- [RapidAPI](https://rapidapi.com/) - API marketplace
- [Public APIs](https://publicapis.dev/) - Curated list of public APIs
- [OpenAPI Directory](https://github.com/APIs-guru/openapi-directory) - GitHub repo

---

## Contributing

This catalog is a living document. To add new services:

1. Include platform name
2. API availability status
3. Authentication method
4. Available data types
5. Rate limits
6. Priority level

Submit additions via pull request or issue to the PCP Protocol repository.

---

*Document Version: 1.0*
*Last Updated: 2026-02-10*
*Total Services: 500+*

---

## Sources

### Research Sources

- [10 Best Unified Social Media APIs for Developers in 2026 - Outstand](https://www.outstand.so/blog/best-unified-social-media-apis-for-devs)
- [10 Best Social Media APIs for Developers [2026 Comparison]](https://getlate.dev/blog/top-10-social-media-apis-for-developers)
- [Top 5 Social Media API for Data Collection and Analytics in 2026](https://www.cm-alliance.com/cybersecurity-blog/top-5-social-media-api-for-data-collection-and-analytics-in-2026)
- [The Ultimate Guide to the Best Social Media Scraping APIs in 2026](https://sociavault.com/blog/best-social-media-scraping-apis-2026)
- [Instagram Graph API: Complete Developer Guide for 2026](https://elfsight.com/blog/instagram-graph-api-complete-developer-guide-for-2026)
- [Top Twitter/X Data API Providers Compared (2026)](https://netrows.com/blog/top-twitter-x-data-api-providers-2026)
- [Stack Exchange API - Official Documentation](https://api.stackexchange.com/)
- [Stack Exchange Sites Directory](https://stackexchange.com/sites)
- [YouTube Data API v3 - Google Developers](https://developers.google.com/youtube/v3)
- [WordPress REST API - Developer Resources](https://developer.wordpress.org/rest-api/)
- [Medium API Documentation - GitHub](https://github.com/Medium/medium-api-docs)
- [Blogger API v3 - Google Developers](https://developers.google.com/blogger)
- [Steam Web API - Valve](https://steamcommunity.com/dev)
- [Steamworks Documentation](https://partner.steamgames.com/doc/webapi_overview)
- [Twitch API Documentation](https://dev.twitch.tv/docs)
- [Discord Developer Portal](https://discord.com/developers/docs)
- [Slack API Documentation](https://api.slack.com/)
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [Signal - No Public API](https://signal.org/)
- [Notion API Documentation](https://developers.notion.com/)
- [Figma Developer Documentation](https://developers.figma.com/)
- [Canva Developer Documentation](https://www.canva.dev/docs/connect/)
- [Dribbble API v2](https://developer.dribbble.com/)
- [Spotify Web API](https://developer.spotify.com/documentation/web-api)
- [Apple Music API - Apple Developer](https://developer.apple.com/documentation/applemusicapi)
- [Last.fm API](https://www.last.fm/api)
- [GitHub REST API Documentation](https://docs.github.com/en/rest)
- [GitLab REST API Documentation](https://docs.gitlab.com/api/rest/)
- [Dev.to API Documentation](https://developers.forem.com/api)
- [Hacker News Official API](https://github.com/HackerNews/API)
- [Reddit API Documentation](https://www.reddit.com/dev/api/)
- [Mastodon API Documentation](https://docs.joinmastodon.org/)
- [Matrix Application Service API](https://matrix.org/docs/spec/application_service/r0.1.2)
- [Eventbrite API Documentation](https://www.eventbrite.com/platform/)
- [Meetup GraphQL API](https://www.meetup.com/graphql/)
- [Ticketmaster Developer Portal](https://developer.ticketmaster.com/)
- [Yelp Fusion API](https://docs.developer.yelp.com/)
- [Fitbit Web API](https://dev.fitbit.com/)
- [Strava API v3](https://developers.strava.com/)
- [Wikipedia/MediaWiki API](https://www.mediawiki.org/wiki/API)
- [LinkedIn API Documentation](https://learn.microsoft.com/en-us/linkedin/)
- [Twitch Developer Documentation](https://dev.twitch.tv/docs)
- [Kick Developer Portal](https://dev.kick.com/)
- [Threads API - Meta for Developers](https://developers.facebook.com/docs/threads/)
- [BlueSky API Documentation](https://docs.bsky.app/)
- [VK API Documentation](https://dev.vk.com/en/reference)
- [LINE Developers](https://developers.line.biz/en/)
- [NAVER Developers](https://developers.naver.com/)
- [Weibo Open Platform](https://open.weibo.com/)
- [Funkwhale API Documentation](https://docs.funkwhale.audio/)
- [Friendica API Documentation](https://wiki.friendi.ca/docs/api)
- [Misskey API Documentation](https://misskey-hub.net/en/docs/for-developers/api/)
- [Pleroma API Documentation](https://api.pleroma.social/)
- [Pixelfed API Documentation](https://docs.pixelfed.org/technical-documentation/api/)
- [Lemmy Documentation](https://join-lemmy.org/docs/)
- [PeerTube Documentation](https://docs.joinpeertube.org/)
- [Fediverse.Party](https://fediverse.party/)

### Additional Resources

- Various platform-specific developer portals and documentation
- Community-maintained API wrappers and libraries
- Academic research on social media APIs and data access
- Industry reports on API availability and restrictions
