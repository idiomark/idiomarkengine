# PCP Adapter Data Access Limitations

## Critical Reality Check

**PCP adapters cannot magically access anyone's private data.** This document explains what each adapter can actually access, given platform constraints.

---

## The Fundamental Truth

Most social platforms do **NOT** provide public APIs that allow fetching arbitrary user data. OAuth tokens only grant access to **the authenticated user's own data** (and sometimes their friends/followers).

**What this means:**
- You cannot simply enter "@elonmusk" and get their Twitter data
- You cannot enter "@defunkt" and get their GitHub private repos
- PCP is **NOT a surveillance tool**
- PCP is **NOT a background check service**

---

## Adapter Access Patterns

### Pattern 1: OAuth - "My Data Only"

These adapters use OAuth tokens that grant access to **the authenticated user's own data only**.

| Adapter | What You Can Access | What You CANNOT Access |
|---------|---------------------|----------------------|
| **GitHub** | Your public profile, commits, issues, PRs, comments. Your private repos IF token has repo scope. | Anyone else's private data. Anyone's data without their token. |
| **Twitter/X** | Your own tweets, replies, likes, retweets. Profile info. | Anyone else's private tweets or DMs. Arbitrary user data via API. |
| **Reddit** | Your posts, comments, upvotes, subscribed subreddits. | Anyone else's private subreddits, saved posts, or hidden activity. |
| **Mastodon** | Your own toots, boosts, favorites. | Other users' private/follower-only toots. |
| **Bluesky** | Your own posts, likes, follows. | Other users' private posts. |
| **LinkedIn** | Your own profile, posts, comments (limited by API). | Others' private messages or profile data. |
| **Instagram** | Your own posts, stories, comments (limited). | Others' private messages or close friends list. |
| **Threads** | Your own posts and replies. | Others' private interactions. |
| **Pinterest** | Your own pins, boards, likes. | Others' private boards. |
| **Medium** | Your own public posts (RSS/API). | Others' member-only content. |
| **Flickr** | Your own public photos, favorites. | Others' private photosets. |
| **Tumblr** | Your own blog posts, likes. | Others' private blog posts. |
| **SoundCloud** | Your own tracks, playlists, likes. | Others' private tracks. |
| **Spotify** | Your own playlists, saved tracks (limited). | Others' private listening history. |
| **Vimeo** | Your own videos, comments, likes. | Others' private videos. |
| **YouTube** | Your own public videos, comments. | Others' private/unlisted videos or watch history. |
| **Twitch** | Your own streams, clips, channel info. | Others' private streams or subscriber counts. |
| **Stack Exchange** | Your own questions, answers, comments. | Others' private activity or voting patterns. |
| **GitLab** | Your own projects, issues, MRs (with token). | Others' private projects without their token. |
| **Bitbucket** | Your own repos, PRs, issues (with auth). | Others' private data. |
| **Codeberg** | Your own public repositories and activity. | Others' private data. |

**Authentication Required:** OAuth 2.0 flow - user must authorize your app.

---

### Pattern 2: Bot Token - "Where Bot Has Access"

These adapters use bot tokens that grant access to **servers/channels where the bot is installed**.

| Adapter | What You Can Access | What You CANNOT Access |
|---------|---------------------|----------------------|
| **Discord** | Messages from servers where YOUR bot is invited. User's profile data from those servers. | Servers without your bot. DMs with users who haven't interacted with bot. |
| **Slack** | Messages from workspaces where YOUR bot is installed. Channels bot has access to. | Other workspaces. Private DMs. |
| **Telegram** | Messages from groups where YOUR bot is added. | Private chats without bot. Groups without bot. |

**Authentication Required:** Bot token created via developer portal.

**Limitation:** Users must invite YOUR bot to their servers. You cannot use YOUR bot to access THEIR servers without invitation.

---

### Pattern 3: Local File Import - "Private Data, Manual Export"

These adapters read **locally exported data files**. This is the ONLY way to access truly private communications.

| Adapter | What You Can Access | Source |
|---------|---------------------|---------|
| **Signal** | ALL messages (direct + group), reactions, attachments, contacts. Conversation metadata. | Local SQLite database from Signal Desktop. |
| **WhatsApp** | ALL messages, group chats, media metadata. | Exported WhatsApp chat archive (.txt or .zip). |
| **Minecraft** | Chat logs, player stats, achievements from local server logs. | Server log files (must be server admin or have access). |

**Authentication Required:** Local file path or uploaded file.

**Honesty:** This requires users to manually export/import files. PCP cannot magically pull this data.

---

### Pattern 4: Web Scraping - "Public Only, Fragile"

These adapters attempt to scrape publicly available data. They are fragile, may violate ToS, and can only access public profiles.

| Adapter | What You Can Access | Reliability |
|---------|---------------------|--------------|
| **TikTok** | Public videos, comments, likes (via scraping). | Low - TikTok actively blocks scrapers. |
| **Behance** | Public projects, comments, followers (via scraping). | Low - No official public API. |
| **Roblox** | Public profile, games, friends. | Medium - Limited public data. |
| **VRChat** | Public profile info, friends list, join dates. | Medium - Limited API. |
| **Fortnite** | Public player stats (via third-party trackers). | Low - No official API. |
| **Snapchat** | Public stories + memories (via mobile app scraping). | Very Low - Requires active session. |

**Authentication Required:** Session cookies, API keys, or scrapers.

**Risk:** These methods may violate platform Terms of Service. Use at your own risk.

---

### Pattern 5: API Key - "Public or Limited Private"

| Adapter | What You Can Access | Notes |
|---------|---------------------|-------|
| **Steam** | Public profile, games, achievements, playtime. | No private messages or friend list. |
| **Xbox** | Public profile, achievements, clips, activity. | Limited by Xbox Live API. |
| **Gmail** | YOUR emails (with OAuth scope). | Cannot access others' email. |
| **Outlook** | YOUR emails and calendar (with OAuth scope). | Cannot access others' email. |

---

## What This Means for the Web UI

### Current Workflow Issues

The current `/extract` page flow is **misleading**:

1. **Step 1 - Platforms:** User selects platforms ✅ (honest)
2. **Step 2 - Handles:** UI asks for "username" ⚠️ **MISLEADING**
3. **Step 3 - Options:** Configure extraction ✅ (honest)

### Why "Handles" Step is Misleading

For OAuth adapters (GitHub, Twitter, etc.), entering someone else's username won't work. The OAuth token is tied to **YOUR account**, not theirs.

**What actually happens:**
1. User enters "elonmusk" for Twitter
2. Adapter uses THEIR OWN OAuth token
3. Adapter fetches THEIR OWN tweets, not Elon's
4. Result: Personality profile is wrong, but processed anyway

### Honest UI Behavior Should Be

Instead of asking for "handles," the UI should:

1. **For OAuth adapters:** Show "Connect [Platform]" button → Opens OAuth → Token stored → Fetch YOUR data
2. **For local import adapters:** Show file upload input for exported data
3. **For bot token adapters:** Show bot token input + instructions to invite bot
4. **For public-only adapters:** Show username input + disclaimer "Only public data available"

---

## Platform-Specific Limitations

### GitHub
- ✅ Can access: Your commits, issues, PRs, comments, discussions (with proper OAuth scopes)
- ❌ Cannot access: Private repos without explicit `repo` scope, others' private data
- ⚠️ Rate limits: 5,000 requests/hour authenticated, 60/hour unauthenticated

### Twitter/X
- ✅ Can access: Your tweets, replies, likes (last 3200 tweets)
- ❌ Cannot access: DMs, protected tweets, others' private data
- ⚠️ Rate limits: Varies by tier (Free: 15 req/15min, Basic: 100/day, Pro: 300/3hr)

### Discord
- ✅ Can access: Messages from servers YOUR bot is in
- ❌ Cannot access: Servers without your bot, others' DMs
- ⚠️ Bot must be invited to servers first

### Signal
- ✅ Can access: ALL messages, groups, contacts (from local DB)
- ⚠️ Requires: User to manually locate/point to Signal Desktop SQLite database
- ⚠️ No API access - this is the only way

### Reddit
- ✅ Can access: Your posts, comments, upvotes, subscribed subreddits
- ❌ Cannot access: Others' private subreddits, saved posts, hidden activity
- ⚠️ Rate limits: 60 requests/minute

### Instagram
- ✅ Can access: Your posts, stories, comments (limited)
- ❌ Cannot access: Others' private messages, close friends lists
- ⚠️ Instagram API is heavily restricted

---

## Privacy & Ethics Statement

### What PCP Is Designed For

PCP is designed for **self-sovereignty** - enabling individuals to:
1. Extract THEIR OWN digital footprint
2. Create portable personality profiles
3. Use that profile across different AI systems

### What PCP Is NOT Designed For

- ❌ Stalking or surveillance
- ❌ Background checks on individuals
- ❌ Competitive intelligence gathering
- ❌ Harassment or doxxing
- ❌ Accessing others' private data without consent

### Ethical Use

Users should only extract data from:
- ✅ Their own accounts (via OAuth)
- ✅ Accounts they have explicit permission to access
- ✅ Publicly available information only

### Legal Considerations

- Respect platform Terms of Service
- Comply with data protection laws (GDPR, CCPA)
- Obtain consent before accessing others' data (if applicable)
- Respect rate limits and API guidelines

---

## Frequently Asked Questions

### Q: Can I extract someone else's personality without their permission?
**A:** No. OAuth tokens only grant access to your own data. Public scraping is limited and may violate ToS.

### Q: Why does the UI ask for "handles" if OAuth is required?
**A:** This is a known issue. The UI should be updated to be clearer about authentication requirements.

### Q: What if I want to analyze my child's/family member's digital footprint?
**A:** They would need to authorize your app themselves (OAuth) or provide you with their exported data files (for platforms like Signal/WhatsApp).

### Q: Can PCP access private messages?
**A:** Only for local-import adapters (Signal, WhatsApp) where the user provides the exported data. OAuth APIs do not grant access to private messages.

### Q: Is this legal?
**A:** Using your own data via authorized OAuth is legal and within platform ToS. Scraping public data exists in a gray area. Always respect ToS and privacy laws.

---

## Recommendations

### For Users

1. **Understand what you're extracting:** OAuth = your data. Local import = private data (yours or provided).
2. **Check permissions:** Only grant necessary OAuth scopes.
3. **Respect privacy:** Don't attempt to access others' data without consent.
4. **Verify platform ToS:** Some extraction methods (scraping) may violate terms.

### For Developers

1. **Fix the UI:** Update `/extract` to match authentication reality.
2. **Document per adapter:** Each adapter should clearly state what it can/cannot access.
3. **Add warnings:** Warn users when scraping methods may violate ToS.
4. **Provide alternatives:** Prioritize official APIs over scraping.

---

## Conclusion

PCP is a tool for **digital self-sovereignty**, not surveillance. Be honest about what data can be accessed and from where it comes.

**The current UI misleads users** into thinking they can extract anyone's public personality by simply entering a username. This is fundamentally false for most platforms.

**Fix it.**

---

*Last Updated: 2025-02-12*
