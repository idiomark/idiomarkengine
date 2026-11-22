---
title: Adapter Ecosystem
description: Explore the 50+ supported platform adapters for PCP.
slug: /adapters
sidebar_label: Adapter Overview
sidebar_position: 1
---

# Adapter Ecosystem

Connect your digital life. We support **50+ verified core adapters** across social, developer, gaming, and professional platforms.

import Link from '@docusaurus/Link';
import clsx from 'clsx';

export const AdapterCard = ({ title, package_name, status, icon, type, description }) => (

  <div className="col col--6 margin-bottom--lg">
    <div className={clsx('card')} style={{ height: '100%', border: '1px solid var(--ifm-color-emphasis-200)', borderRadius: '12px', transition: 'all 0.2s ease' }}>
      <div className="card__header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '24px' }}>{icon}</div>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{title}</h3>
          </div>
          <span className={clsx('badge', status === 'Stable' ? 'badge--success' : 'badge--warning')} style={{ borderRadius: '4px' }}>
            {status}
          </span>
        </div>
      </div>
      <div className="card__body">
        <p style={{ fontSize: '0.9rem', color: 'var(--ifm-color-emphasis-700)', marginBottom: '1rem' }}>
          {description}
        </p>
        <code style={{ fontSize: '0.8rem', padding: '4px 8px' }}>{package_name}</code>
      </div>
      <div className="card__footer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
           <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--ifm-color-emphasis-600)', fontWeight: '600', letterSpacing: '0.05em' }}>
             {type}
           </span>
           <Link to={`/docs/adapters/${package_name.replace('@idiomark/adapter-', '')}`} className="button button--secondary button--sm">
             View Docs
           </Link>
        </div>
      </div>
    </div>
  </div>
);

## Social & Communication

<div className="row">
  <AdapterCard title="Twitter / X" package_name="@idiomark/adapter-twitter" status="Stable" icon="𝕏" type="Social" description="Tweets, replies, likes, and writing patterns." />
  <AdapterCard title="Bluesky" package_name="@idiomark/adapter-bluesky" status="Beta" icon="🦋" type="Social" description="Decentralized social graph and posts via ATP." />
  <AdapterCard title="Discord" package_name="@idiomark/adapter-discord" status="Beta" icon="💬" type="Chat" description="Server chat logs and interaction history." />
  <AdapterCard title="Telegram" package_name="@idiomark/adapter-telegram" status="Beta" icon="✈️" type="Chat" description="Saved messages and channel history export." />
  <AdapterCard title="Slack" package_name="@idiomark/adapter-slack" status="Beta" icon="💼" type="Chat" description="Workplace communication style analysis." />
  <AdapterCard title="WhatsApp" package_name="@idiomark/adapter-whatsapp" status="Beta" icon="📞" type="Chat" description="Exported chat history processing." />
  <AdapterCard title="Signal" package_name="@idiomark/adapter-signal" status="Beta" icon="🔒" type="Chat" description="Secure message export analysis." />
  <AdapterCard title="Instagram" package_name="@idiomark/adapter-instagram" status="Beta" icon="📸" type="Social" description="Captions, comments, and visual preferences." />
  <AdapterCard title="TikTok" package_name="@idiomark/adapter-tiktok" status="Beta" icon="🎵" type="Social" description="Video captions and engagement patterns." />
  <AdapterCard title="Facebook" package_name="@idiomark/adapter-facebook" status="Beta" icon="📘" type="Social" description="Post history and group interactions." />
  <AdapterCard title="Threads" package_name="@idiomark/adapter-threads" status="Beta" icon="🧵" type="Social" description="Thread discussions and replies." />
  <AdapterCard title="Snapchat" package_name="@idiomark/adapter-snapchat" status="Beta" icon="👻" type="Social" description="Chat and memory metadata." />
  <AdapterCard title="Mastodon" package_name="@idiomark/adapter-mastodon" status="Stable" icon="🐘" type="Social" description="ActivityPub decentralized social data." />
  <AdapterCard title="Tumblr" package_name="@idiomark/adapter-tumblr" status="Beta" icon="t" type="Social" description="Blog posts and reblog chains." />
</div>

## Developer & Tech

<div className="row">
  <AdapterCard title="GitHub" package_name="@idiomark/adapter-github" status="Stable" icon="🐙" type="Code" description="Commit messages, PRs, and code comments." />
  <AdapterCard title="GitLab" package_name="@idiomark/adapter-gitlab" status="Stable" icon="🦊" type="Code" description="MRs, issues, and repository activity." />
  <AdapterCard title="StackExchange" package_name="@idiomark/adapter-stackexchange" status="Stable" icon="🥞" type="Q&A" description="StackOverflow answers and technical explanations." />
  <AdapterCard title="HackerNews" package_name="@idiomark/adapter-hackernews" status="Stable" icon="Y" type="Social" description="Comments and submission history." />
  <AdapterCard title="Dev.to" package_name="@idiomark/adapter-devto" status="Stable" icon="DEV" type="Blog" description="Technical articles and discussions." />
  <AdapterCard title="LeetCode" package_name="@idiomark/adapter-leetcode" status="Beta" icon="💻" type="Code" description="Problem solving patterns and discussions." />
  <AdapterCard title="Codewars" package_name="@idiomark/adapter-codewars" status="Beta" icon="🥋" type="Code" description="Kata solutions and code style." />
  <AdapterCard title="Bitbucket" package_name="@idiomark/adapter-bitbucket" status="Beta" icon="🗑️" type="Code" description="Repository commits and PRs." />
  <AdapterCard title="Codeberg" package_name="@idiomark/adapter-codeberg" status="Beta" icon="🗻" type="Code" description="Gitea-based repository activity." />
</div>

## Professional & Productivity

<div className="row">
  <AdapterCard title="LinkedIn" package_name="@idiomark/adapter-linkedin" status="Beta" icon="👔" type="Professional" description="Posts, articles, and work history." />
  <AdapterCard title="Notion" package_name="@idiomark/adapter-notion" status="Beta" icon="📓" type="Unstructured" description="Knowledge base and writing style." />
  <AdapterCard title="Gmail" package_name="@idiomark/adapter-gmail" status="Beta" icon="📧" type="Email" description="Sent email writing patterns (privacy first)." />
  <AdapterCard title="Outlook" package_name="@idiomark/adapter-outlook" status="Beta" icon="📨" type="Email" description="Email communication style analysis." />
  <AdapterCard title="Behance" package_name="@idiomark/adapter-behance" status="Beta" icon="🎨" type="Portfolio" description="Project descriptions and creative style." />
</div>

## Content & Media

<div className="row">
  <AdapterCard title="YouTube" package_name="@idiomark/adapter-youtube" status="Beta" icon="▶️" type="Video" description="Video transcripts and comment replies." />
  <AdapterCard title="Twitch" package_name="@idiomark/adapter-twitch" status="Beta" icon="📺" type="Live" description="Chat logs and stream metadata." />
  <AdapterCard title="Medium" package_name="@idiomark/adapter-medium" status="Beta" icon="📝" type="Blog" description="Articles and highlights." />
  <AdapterCard title="Substack" package_name="@idiomark/adapter-substack" status="Beta" icon="📰" type="Newsletter" description="Newsletter issues and comments." />
  <AdapterCard title="Spotify" package_name="@idiomark/adapter-spotify" status="Beta" icon="🎧" type="Music" description="Listening history and playlists." />
  <AdapterCard title="SoundCloud" package_name="@idiomark/adapter-soundcloud" status="Beta" icon="☁️" type="Audio" description="Track comments and uploads." />
  <AdapterCard title="Vimeo" package_name="@idiomark/adapter-vimeo" status="Beta" icon="v" type="Video" description="Video portfolio and comments." />
  <AdapterCard title="Pinterest" package_name="@idiomark/adapter-pinterest" status="Beta" icon="📌" type="Visual" description="Board organization and captions." />
  <AdapterCard title="Flickr" package_name="@idiomark/adapter-flickr" status="Beta" icon="📷" type="Photo" description="Photo descriptions and comments." />
  <AdapterCard title="Letterboxd" package_name="@idiomark/adapter-letterboxd" status="Beta" icon="🎬" type="Reviews" description="Movie reviews and lists." />
  <AdapterCard title="Goodreads" package_name="@idiomark/adapter-goodreads" status="Beta" icon="📚" type="Reviews" description="Book reviews and shelves." />
</div>

## Gaming

<div className="row">
  <AdapterCard title="Steam" package_name="@idiomark/adapter-steam" status="Beta" icon="🎮" type="Platform" description="Game reviews and play history." />
  <AdapterCard title="Discord" package_name="@idiomark/adapter-discord" status="Beta" icon="💬" type="Chat" description="Gaming community interactions." />
  <AdapterCard title="Twitch" package_name="@idiomark/adapter-twitch" status="Beta" icon="📺" type="Live" description="Stream chat logs." />
  <AdapterCard title="Minecraft" package_name="@idiomark/adapter-minecraft" status="Beta" icon="⛏️" type="Game" description="Server chat logs." />
  <AdapterCard title="Roblox" package_name="@idiomark/adapter-roblox" status="Beta" icon="🟥" type="Game" description="Messages and game creation activity." />
  <AdapterCard title="Epic Games" package_name="@idiomark/adapter-epic-games" status="Beta" icon="⚔️" type="Platform" description="Play history and social." />
  <AdapterCard title="Xbox" package_name="@idiomark/adapter-xbox" status="Beta" icon="❎" type="Platform" description="Achievements and messages." />
  <AdapterCard title="Fortnite" package_name="@idiomark/adapter-fortnite" status="Beta" icon="🏰" type="Game" description="Stats and squad comms." />
  <AdapterCard title="VRChat" package_name="@idiomark/adapter-vrchat" status="Beta" icon="🕶️" type="Social VR" description="World visits and interaction logs." />
</div>

## Health & Physical

<div className="row">
  <AdapterCard title="Strava" package_name="@idiomark/adapter-strava" status="Beta" icon="🏃" type="Fitness" description="Activity descriptions and kudos." />
  <AdapterCard title="Fitbit" package_name="@idiomark/adapter-fitbit" status="Beta" icon="⌚" type="Health" description="Activity patterns." />
  <AdapterCard title="Whoop" package_name="@idiomark/adapter-whoop" status="Beta" icon="📉" type="Health" description="Recovery and strain journals." />
  <AdapterCard title="Oura" package_name="@idiomark/adapter-oura" status="Beta" icon="💍" type="Health" description="Sleep and readiness notes." />
</div>

## Forums & Q&A

<div className="row">
  <AdapterCard title="Reddit" package_name="@idiomark/adapter-reddit" status="Beta" icon="🤖" type="Forum" description="Posts and comments." />
  <AdapterCard title="Quora" package_name="@idiomark/adapter-quora" status="Beta" icon="❓" type="Q&A" description="Answers and questions." />
  <AdapterCard title="Discourse" package_name="@idiomark/adapter-discourse" status="Beta" icon="💬" type="Forum" description="Forum discussions." />
  <AdapterCard title="XenForo" package_name="@idiomark/adapter-xenforo" status="Beta" icon="✖️" type="Forum" description="Community forum posts." />
  <AdapterCard title="phpBB" package_name="@idiomark/adapter-phpbb" status="Beta" icon="🐘" type="Forum" description="Legacy forum archives." />
  <AdapterCard title="TripAdvisor" package_name="@idiomark/adapter-tripadvisor" status="Beta" icon="✈️" type="Reviews" description="Travel reviews." />
  <AdapterCard title="Yelp" package_name="@idiomark/adapter-yelp" status="Beta" icon="⭐" type="Reviews" description="Local business reviews." />
  <AdapterCard title="AskFM" package_name="@idiomark/adapter-askfm" status="Beta" icon="🗣️" type="Q&A" description="Q&A interactions." />
</div>

<br/>

<div className="hero hero--primary" style={{ borderRadius: '12px', background: 'var(--ifm-background-surface-color)', color: 'var(--ifm-font-color-base)', border: '1px solid var(--ifm-color-emphasis-200)' }}>
  <div className="container">
    <h2 className="hero__title" style={{ fontSize: '2rem', marginBottom: '1rem', background: 'none', color: 'var(--ifm-color-primary)', textShadow: 'none' }}>Don't see your platform?</h2>
    <p className="hero__subtitle" style={{ color: 'var(--ifm-color-emphasis-700)', fontSize: '1.1rem' }}>
      The PCP Adapter Framework makes it easy to add support for any platform.
    </p>
    <div>
      <Link to="/docs/adapter-framework" className="button button--primary button--lg">
        Build an Adapter
      </Link>
    </div>
  </div>
</div>
