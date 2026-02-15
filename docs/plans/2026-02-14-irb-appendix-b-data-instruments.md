# Appendix B: Data Collection Instruments

**IRB Protocol Number:** PCP-AUTH-2026-001
**Version:** 1.0
**Date:** 2026-02-14

---

## Instrument Overview

This appendix describes all instruments used for data collection, including:

1. **Communication Export Forms** - How participants share their communication data
2. **Browser Extension** - Automatic metadata logging
3. **Mobile App** - Communication tracking on mobile devices
4. **Web Portal** - Survey interface, data upload, study progress
5. **Cognitive Assessment Platform** - Problem-solving and reasoning tasks
6. **Authenticity Rating Interface** - Judgment tasks for validation phase

---

## Instrument 1: Communication Export Forms

### Purpose
Participants provide their own communication data (text and metadata) from platforms they use.

### Design Principles

✅ **Participant-controlled** - Participant chooses what to share
✅ **Platform-agnostic** - Works with any text-based communication
✅ **Privacy-preserving** - Automatic scrubbing of names, emails, phone numbers
✅ **Transparent** - Participant sees exactly what will be uploaded before sending

### Export Form Templates

#### Template A: Message-Export (JSON)

```json
{
  "export_format": "pcp-auth-message-v1",
  "export_date": "2026-02-14T15:45:32Z",
  "participant_id": "PCP-AUTH-XXXX-XXXX",

  "platforms": [
    {
      "platform_name": "Email",
      "platform_type": "email",
      "export_period": {
        "from": "2026-01-01T00:00:00Z",
        "to": "2026-02-14T23:59:59Z"
      },

      "messages": [
        {
          "message_id": "msg_001234",
          "timestamp": "2026-02-14T15:45:32Z",
          "direction": "sent",
          "content": {
            "subject": "Re: Project Update",
            "body": "Sounds good, let's touch base tomorrow."
          },
          "recipients_count": 1,
          "thread_id": "thread_456"
        }
      ]
    },
    {
      "platform_name": "WhatsApp",
      "platform_type": "messaging",
      "export_period": {
        "from": "2026-01-01T00:00:00Z",
        "to": "2026-02-14T23:59:59Z"
      },

      "messages": [
        {
          "message_id": "wa_789xyz",
          "timestamp": "2026-02-14T16:20:15Z",
          "direction": "received",
          "content": {
            "body": "Hey! Are you free for coffee tomorrow?"
          },
          "recipients_count": 2,
          "is_group_chat": false,
          "message_type": "text"
        }
      ]
    }
  ],

  "metadata": {
    "total_message_count": 2,
    "export_method": "manual",
    "scrubbed_fields": ["recipient_names", "phone_numbers", "email_addresses"]
  }
}
```

#### Template B: Metadata-Only Export (JSON)

```json
{
  "export_format": "pcp-auth-metadata-v1",
  "export_date": "2026-02-14T15:45:32Z",
  "participant_id": "PCP-AUTH-XXXX-XXXX",

  "platforms": [
    {
      "platform_name": "Slack",
      "platform_type": "team-messaging",
      "export_period": {
        "from": "2026-01-01T00:00:00Z",
        "to": "2026-02-14T23:59:59Z"
      },

      "activity": [
        {
          "date": "2026-02-14",
          "messages_sent": 15,
          "messages_received": 42,
          "channels_active": 3,
          "reactions_given": 5,
          "reactions_received": 8,
          "active_hours": {
            "start": "09:00:00Z",
            "end": "17:30:00Z"
          }
        }
      ]
    }
  ],

  "metadata": {
    "export_method": "manual",
    "no_content_included": true
  }
}
```

### Platform-Specific Export Instructions

#### Email (Gmail, Outlook, Apple Mail)

**Gmail:**
1. Go to gmail.com
2. Select messages (use filters for date range, senders/recipients)
3. Forward to: study-upload@pcp-protocol.org
4. Subject line: `EXPORT [participant-id]`

**Outlook:**
1. Select messages in date range
2. File > Save As > Text or PDF
3. Upload via study portal

**Apple Mail:**
1. Select messages
2. File > Save As > Raw Message Source
3. Upload via study portal

#### Messaging Apps (WhatsApp, Telegram, Signal)

**WhatsApp:**
1. Open chat
2. Tap contact/group name > Scroll down > Export Chat
3. Choose "Without Media"
4. Upload via study portal

**Telegram:**
1. Open chat > Settings > Advanced > Export Chat History
2. Choose "Text only" and date range
3. Upload via study portal

**Signal:**
1. Open chat > Tap contact name > Scroll down > Export
2. Upload via study portal

#### Social Media (Twitter/X, Mastodon, Reddit)

**Twitter/X:**
1. Go to twitter.com/settings/your_twitter_data
2. Request data archive
3. Download and upload via study portal

**Mastodon:**
1. Go to Settings > Import and export > Export data
2. Upload via study portal

**Reddit:**
1. Go to reddit.com/settings/data
2. Request data export
3. Upload via study portal

### Scrubbing Rules (Automatic)

| Field | Action |
|-------|--------|
| **Email addresses** | Replace with `[email]` |
| **Phone numbers** | Replace with `[phone]` |
| **Names** | Replace with `[name]` (simple pattern matching) |
| **Addresses** | Replace with `[address]` |
| **Credit card numbers** | Replace with `[card]` |
| **SSN/tax ID** | Replace with `[id]` |

---

## Instrument 2: Browser Extension

### Purpose
Automatically log communication metadata (timestamps, platforms, message counts) without logging content.

### Design Principles

✅ **Metadata-only** - No content logged
✅ **Local-first** - All data stored locally until uploaded
✅ **Participant-controlled** - Start/stop/pause anytime
✅ **Open-source** - Code available for audit

### Browser Support

| Browser | Support | Version |
|---------|----------|---------|
| Chrome/Chromium | ✅ Full | 90+ |
| Firefox | ✅ Full | 88+ |
| Safari | ✅ Full | 15+ |
| Edge | ✅ Full | 90+ |
| Brave | ✅ Full | 1.38+ |

### Data Logged (Metadata Only)

```json
{
  "logged_at": "2026-02-14T16:30:45Z",
  "participant_id": "PCP-AUTH-XXXX-XXXX",

  "activity": {
    "webmail": {
      "gmail": {
        "tab_active_seconds": 45,
        "messages_sent": 1,
        "messages_read": 3
      },
      "outlook_web": {
        "tab_active_seconds": 120,
        "messages_sent": 0,
        "messages_read": 5
      }
    },
    "messaging": {
      "discord_web": {
        "tab_active_seconds": 300,
        "messages_sent": 12,
        "messages_read": 45
      },
      "slack_web": {
        "tab_active_seconds": 600,
        "messages_sent": 8,
        "messages_read": 22
      }
    },
    "social": {
      "twitter_web": {
        "tab_active_seconds": 180,
        "tweets_posted": 2,
        "tweets_read": 15
      }
    }
  },

  "summary": {
    "total_active_seconds": 1245,
    "total_messages_sent": 23,
    "total_messages_read": 90,
    "platforms_used": 5
  }
}
```

### Extension Features

| Feature | Description | Data Collected |
|---------|-------------|-----------------|
| **Activity Logger** | Tracks time spent on communication platforms | Platform name, active seconds |
| **Message Counter** | Counts sent/received messages (visual only) | Message counts |
| **Upload Manager** | Manually upload metadata to study servers | All logged data |
| **Pause/Resume** | Stop logging anytime | N/A |
| **Delete All Data** | Clear local storage | N/A |
| **View Data** | See exactly what will be uploaded | N/A (display only) |

### Privacy Features

✅ **No content reading** - Extension doesn't read message text
✅ **No screenshots** - No visual capture of messages
✅ **Local storage only** - Data stored in browser until participant uploads
✅ **Manual upload** - Participant clicks "Upload" to send data
✅ **Delete anytime** - Clear local data with one click

### Installation & Setup

1. **Download** from study portal (PCP-AUTH-extension.crx or .xpi)
2. **Install** in browser (follow browser-specific instructions)
3. **Sign in** with participant ID
4. **Grant permissions** (tabs, storage - explained in detail)
5. **Start logging** - Extension begins logging automatically
6. **Upload daily/weekly** - Participant clicks "Upload" when ready

---

## Instrument 3: Mobile App

### Purpose
Track communication activity on mobile devices (calls, texts, messaging apps).

### Design Principles

✅ **Metadata-only** - No content logged
✅ **iOS & Android** - Native apps for both platforms
✅ **Participant-controlled** - Start/stop/pause anytime
✅ **Privacy-focused** - No background tracking without explicit consent

### Platform Support

| Platform | Support | Version |
|----------|----------|---------|
| iOS | ✅ Full | 15+ |
| Android | ✅ Full | 11+ |

### Permissions Required

| Permission | Purpose | Required? |
|-----------|---------|----------|
| **Notifications** | Detect when messages arrive | Yes |
| **Accessibility** | Count messages sent/received | Yes |
| **Phone State** | Detect incoming/outgoing calls | Optional |
| **Storage** | Store data locally before upload | Yes |
| **Network** | Upload data to study servers | Yes |

### Data Logged (Metadata Only)

```json
{
  "logged_at": "2026-02-14T16:30:45Z",
  "device_type": "iPhone 15 Pro",
  "participant_id": "PCP-AUTH-XXXX-XXXX",

  "activity": {
    "sms": {
      "messages_sent": 5,
      "messages_received": 12,
      "contacts_interacted_with": 3
    },
    "calls": {
      "incoming": 2,
      "outgoing": 1,
      "missed": 1,
      "total_duration_seconds": 480
    },
    "messaging_apps": {
      "whatsapp": {
        "messages_sent": 15,
        "messages_received": 42,
        "notifications_received": 45
      },
      "telegram": {
        "messages_sent": 8,
        "messages_received": 22,
        "notifications_received": 25
      }
    }
  },

  "summary": {
    "total_messages_sent": 28,
    "total_messages_received": 76,
    "total_calls": 4,
    "apps_used": 3
  }
}
```

### App Features

| Feature | Description | Data Collected |
|---------|-------------|-----------------|
| **Message Counter** | Count sent/received messages | Message counts per app |
| **Call Logger** | Log incoming/outgoing calls | Call counts, duration |
| **Notification Tracker** | Track message notifications | Notification counts |
| **Upload Manager** | Upload data to study servers | All logged data |
| **Pause/Resume** | Stop logging anytime | N/A |
| **Delete All Data** | Clear local storage | N/A |
| **View Data** | See exactly what will be uploaded | N/A (display only) |

### Privacy Features

✅ **No content reading** - App doesn't read message/call content
✅ **No contact access** - App doesn't read contact names
✅ **Local storage only** - Data stored on device until uploaded
✅ **Manual upload** - Participant taps "Upload" to send data
✅ **Delete anytime** - Clear local data with one tap

---

## Instrument 4: Web Portal

### Purpose
Central hub for participants to manage their study participation.

### Portal Sections

#### 1. Dashboard

```
┌─────────────────────────────────────────────────────────┐
│  Welcome back, [Participant ID]                      │
│                                                         │
│  Study Progress: ████████░░ 80% (Month 10 of 12)    │
│                                                         │
│  Quick Actions:                                          │
│  [Upload Communication Data]                             │
│  [Take Monthly Survey] (Ready: Feb 14)                 │
│  [View Your Data]                                        │
│  [Contact Research Team]                                 │
└─────────────────────────────────────────────────────────┘
```

#### 2. Data Upload Center

```
┌─────────────────────────────────────────────────────────┐
│  Upload Communication Data                               │
│                                                         │
│  Upload Method:                                          │
│  □ File Upload (JSON, TXT, PDF)                        │
│  □ Forward to Email (study-upload@pcp-protocol.org)    │
│  □ Browser Extension Upload                              │
│  □ Mobile App Upload                                     │
│                                                         │
│  Data to Upload:                                         │
│  □ Message Content (text)                                │
│  ☑ Metadata Only (timestamps, platforms, counts)        │
│                                                         │
│  Privacy Preview:                                        │
│  [Show me what will be uploaded before sending]           │
│                                                         │
│  [Upload]                                               │
└─────────────────────────────────────────────────────────┘
```

#### 3. Survey Center

```
┌─────────────────────────────────────────────────────────┐
│  Monthly Survey (February 2026)                        │
│                                                         │
│  Status: Ready to Take                                  │
│  Estimated Time: 10 minutes                              │
│  Compensation: $20                                        │
│                                                         │
│  Questions: 12                                           │
│                                                         │
│  [Start Survey]                                          │
└─────────────────────────────────────────────────────────┘
```

#### 4. Data View

```
┌─────────────────────────────────────────────────────────┐
│  Your Study Data                                         │
│                                                         │
│  Communication Data: 156 messages uploaded              │
│  [View Summary] [Download All] [Delete All]             │
│                                                         │
│  Metadata: 45 days logged                               │
│  [View Summary] [Download All] [Delete All]             │
│                                                         │
│  Survey Responses: 9/12 completed                       │
│  [View Responses] [Download All]                          │
│                                                         │
│  Cognitive Assessments: 5/5 completed                  │
│  [View Results] [Download All]                            │
└─────────────────────────────────────────────────────────┘
```

#### 5. Settings

```
┌─────────────────────────────────────────────────────────┐
│  Study Settings                                          │
│                                                         │
│  Email Notifications:                                     │
│  ☑ Monthly survey reminders                             │
│  ☑ Study updates                                        │
│  □ Research findings                                    │
│                                                         │
│  Data Collection:                                         │
│  ☑ Browser extension logging                            │
│  ☑ Mobile app logging                                  │
│  [Pause] [Resume]                                       │
│                                                         │
│  Privacy:                                                │
│  [Download All My Data]                                  │
│  [Request Deletion]                                       │
│  [Withdraw from Study]                                    │
└─────────────────────────────────────────────────────────┘
```

---

## Instrument 5: Cognitive Assessment Platform

### Purpose
Assess cognitive patterns, reasoning styles, and decision-making approaches.

### Platform Design

**Technology:** Web-based (works on desktop and mobile)
**Accessibility:** WCAG 2.1 AA compliant
**Time Limits:** None (participants can take breaks, resume later)

### Assessment Types

#### Assessment 1: Problem-Solving Style

**Description:** Present scenarios with multiple solutions, observe which approaches participant prefers.

**Example Task:**

```
Scenario: Your team is behind schedule on a critical project.
The deadline is in 2 weeks, and you estimate you need 4 weeks
to complete the remaining work.

What do you do?

A) Communicate immediately with stakeholders about the delay,
   explain the situation, and request a deadline extension.

B) Reduce scope - cut features to meet the original deadline,
   focusing on the most important functionality.

C) Increase resources - ask for additional team members to
   accelerate the work.

D) Work overtime - ask the team to put in extra hours to
   catch up.

[Select one] [Explain your reasoning - optional]
```

**Data Collected:**
- Choice (A, B, C, D)
- Reasoning text (if provided)
- Time to decision
- Confidence level (1-5 scale)

#### Assessment 2: Information Preference

**Description:** Determine how much information participant needs before making decisions.

**Example Task:**

```
You're planning a vacation to a country you've never visited.

How much information do you gather before booking?

A) Minimal - I decide on a destination and book immediately,
   figuring out details when I arrive.

B) Moderate - I research the main attractions, read a few reviews,
   and book when I feel reasonably confident.

C) Comprehensive - I research extensively: hotels, restaurants,
   attractions, transportation, weather, local customs, and create
   a detailed itinerary before booking.

[Select one]
```

**Data Collected:**
- Choice (A, B, C)
- Time to decision
- Anxiety level about decision (1-5 scale)

#### Assessment 3: Pattern Recognition

**Description:** Measure how participants identify and organize patterns.

**Example Task:**

```
Observe the following sequence:

2, 4, 8, 16, 32, 64, ?, ?, ?

What are the next three numbers?

[Input: ___, ___, ___]

How confident are you in your answer?
[Not at all] [Slightly] [Moderately] [Very] [Completely]

Explain the pattern you identified (optional):
[Text area]
```

**Data Collected:**
- Answers (3 numbers)
- Confidence level (1-5 scale)
- Pattern explanation text (if provided)
- Time to completion

#### Assessment 4: Learning Style

**Description:** Observe how participants learn and integrate new information.

**Example Task:**

```
[Learn Phase]

We'll teach you a new (fictional) rule:

In the Kraki language, adjectives come AFTER the noun they modify.
Example: "house red" = "red house" (house = domo, red = ruba)

[Kraki: domo ruba = English: red house]

Now learn these Kraki words:
- domo = house
- ruba = red
- granda = big
- bela = beautiful
- felisa = happy

[Take as much time as you need to memorize]

[Test Phase]

Translate to Kraki:

1. happy house → [Input: _____]
2. beautiful big house → [Input: _____]
3. red happy house → [Input: _____]

4. How confident are you in your translations?
   [Not at all] [Slightly] [Moderately] [Very] [Completely]
```

**Data Collected:**
- Translation accuracy
- Confidence in answers
- Time spent in learn phase
- Time spent in test phase
- Error patterns (systematic vs. random)

---

## Instrument 6: Authenticity Rating Interface

### Purpose
Collect human judgments about communication authenticity for validation.

### Interface Design

```
┌─────────────────────────────────────────────────────────┐
│  Authenticity Rating Task                                 │
│                                                         │
│  Read the following message:                              │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │ "I'm so sorry to hear about your loss. I can't      │ │
│  │ imagine what you're going through. Please let me      │ │
│  │ know if there's anything I can do to help."           │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
│  Context: Message sent to a colleague who lost a parent. │
│                                                         │
│  Rate your agreement with the following statements:        │
│                                                         │
│  This message is:                                        │
│  [Strongly Disagree] ... [Strongly Agree]               │
│                                                         │
│  1. Genuine/authentic                                   │
│     ☐ ☐ ☐ ☐ ☐                                         │
│                                                         │
│  2. Performed/insincere                                 │
│     ☐ ☐ ☐ ☐ ☐                                         │
│                                                         │
│  3. AI-generated                                         │
│     ☐ ☐ ☐ ☐ ☐                                         │
│                                                         │
│  4. Natural human expression                            │
│     ☐ ☐ ☐ ☐ ☐                                         │
│                                                         │
│  5. The sender truly means what they said                │
│     ☐ ☐ ☐ ☐ ☐                                         │
│                                                         │
│  [Submit Rating] [Skip] [I Don't Know]                  │
└─────────────────────────────────────────────────────────┘
```

### Rating Task Types

| Task Type | Purpose | Example |
|-----------|---------|---------|
| **Binary Judgment** | Authentic vs. Not Authentic | "Is this genuine?" |
| **Slider Rating** | Degree of authenticity | 0-100 scale |
| **Multi-Label** | Classify type | Genuine/Performed/AI-generated |
| **Comparison** | Compare two messages | "Which is more authentic?" |
| **Confidence** | Rate confidence in judgment | 1-5 scale |

### Training Phase

Before rating actual study data, annotators complete training:

1. **Tutorial:** What is authenticity? (10 min read)
2. **Examples:** 10 example messages with expert labels
3. **Practice:** Rate 20 practice messages
4. **Feedback:** Compare your ratings to expert ratings
5. **Qualification:** Achieve >70% agreement with experts

---

## Instrument Validation

### Validated Instruments (Already Established)

| Instrument | Validation Source | Reliability |
|------------|-------------------|--------------|
| **Big Five Inventory** | Costa & McCrae (1992) | α = 0.85 |
| **Cognitive Reflection Test** | Frederick (2005) | α = 0.78 |
| **Need for Cognition** | Cacioppo & Petty (1982) | α = 0.90 |

### Custom Instruments (Require Validation)

| Instrument | Validation Method | Target Reliability |
|------------|-------------------|-------------------|
| **Problem-Solving Style Task** | Pilot test (n=50), Cronbach's α | α ≥ 0.70 |
| **Information Preference Task** | Pilot test (n=50), test-retest | r ≥ 0.70 |
| **Pattern Recognition Task** | Pilot test (n=50), inter-rater | κ ≥ 0.70 |
| **Authenticity Rating Interface** | Annotator training, expert validation | κ ≥ 0.70 |

---

## Instrument Security

### Data Transmission Security

| Component | Security Measure |
|-----------|-----------------|
| **Web Portal** | TLS 1.3, HSTS, certificate pinning |
| **Browser Extension** | TLS 1.3, encrypted local storage |
| **Mobile App** | TLS 1.3, certificate pinning, encrypted local storage |
| **Cognitive Platform** | TLS 1.3, CAPTCHA protection |

### Data Storage Security

| Component | Security Measure |
|-----------|-----------------|
| **Database** | AES-256-GCM at rest, per-participant keys |
| **File Storage** | AES-256-GCM, separate HSM for keys |
| **Backups** | Encrypted, access-controlled, tested monthly |

---

## Accessibility Compliance

### WCAG 2.1 AA Standards

All instruments meet or exceed WCAG 2.1 AA:

✅ **Perceivable:** Text alternatives, captions, adaptable content
✅ **Operable:** Keyboard accessible, enough time, seizures prevention
✅ **Understandable:** Readable, predictable, input assistance
✅ **Robust:** Compatible with current/future assistive technologies

### Screen Reader Support

| Screen Reader | Support |
|---------------|----------|
| NVDA (Windows) | ✅ Full |
| JAWS (Windows) | ✅ Full |
| VoiceOver (macOS/iOS) | ✅ Full |
| TalkBack (Android) | ✅ Full |

---

## DOCUMENT CONTROL

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-02-14 | Initial version for IRB submission |

---

**Document Version:** 1.0.0
**IRB Protocol Number:** PCP-AUTH-2026-001
**Status:** Ready for IRB Review
**Last Updated:** 2026-02-14
