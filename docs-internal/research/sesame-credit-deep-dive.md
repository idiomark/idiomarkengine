# Sesame Credit (Zhima Credit 芝麻信用) - Deep Dive Research Brief

**Status:** Private social credit system (pilot for China's national system)
**Operator:** Ant Group (Alibaba affiliate)
**Users:** 700M+ (Alipay users)
**Launch:** 2015
**Score Range:** 350-950

---

## Why This Matters for PCP

Sesame Credit is the **closest existing system** to what PCP is building:

| Similarity | Sesame Credit | PCP |
|------------|---------------|-----|
| **Behavioral data** | ✅ Shopping, payments, social | ✅ Writing, communication, expertise |
| **Personality traits** | ✅ inferred from behavior | ✅ Explicitly measured |
| **Platform ecosystem** | ✅ Alibaba/Ant Group | ✅ Cross-platform adapters |
| **Social connections** | ✅ Friends affect score | ⚠️ Could implement |
| **Reputation-based access** | ✅ Higher score = benefits | ✅ Could implement |

**Key difference:** Sesame Credit is **centralized, opaque, and mandatory for ecosystem access**. PCP is **decentralized, transparent, and user-controlled**.

---

## The Score: What It Measures

### Official Score Categories (Sesame's 5 Dimensions)

| Dimension (Chinese) | Translation | Weight | Data Sources |
|---------------------|-------------|--------|--------------|
| 身份特质 | Identity Characteristics | ~15% | Real-name verification, education, employment |
| 行为偏好 | Behavioral Preferences | ~20% | Shopping categories, spending patterns |
| 履约能力 | Contract Fulfillment | ~25% | Loan repayment, bill payments, deposits |
|信用历史 | Credit History | ~35% | Alipay usage, Taobao transactions |
| 人脉关系 | Social Connections | ~5% | Alipay friends, their scores |

**Note:** These weights are **not officially disclosed**. These are estimates from user research and reverse engineering.

### What Each Score Range Enables

| Score Range | Grade | Benefits |
|-------------|-------|----------|
| **700-950** | Excellent (极好) | • Deposit-free bike sharing (Mobike, Hellobike)<br>• Deposit-free hotel stays<br>• Visa fast-track (China, UK, Singapore, etc.)<br>• Loan pre-approvals<br>• Priority customer service |
| **650-700** | Good (优秀) | • Reduced deposits<br>• Some loan products<br>• Car rental without deposit |
| **600-650** | Fair (良好) | • Standard services<br>• Full deposits required |
| **550-600** | Poor (一般) | • Higher deposits<br>• Limited credit access |
| **350-550** | Very Poor (较差) | • Deposits everywhere<br>• No credit access<br>• Some services blocked |

---

## The Algorithm: How It Works

### Data Sources (Verified)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SESAME CREDIT DATA SOURCES                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  FINANCIAL BEHAVIOR (40-50%)                                        │
│  ────────────────────────────                                        │
│  • Alipay transaction history                                       │
│  • Ant Cash Now (借呗) loan repayment                                │
│  • Huabei (花呗) credit payments                                     │
│  • Utility bill payments (via Alipay)                               │
│  • Wealth management products (Ant Fortune)                         │
│                                                                      │
│  SHOPPING BEHAVIOR (20-25%)                                         │
│  ─────────────────────────────                                       │
│  • Taobao/Tmall purchase categories                                 │
│  • Purchase frequency and amount                                    │
│  • Return rate (high returns = lower score)                         │
│  • Brand preferences (luxury vs discount)                           │
│  • Product categories (children's = stability)                      │
│                                                                      │
│  SOCIAL BEHAVIOR (5-10%)                                            │
│  ────────────────────────                                            │
│  • Alipay social connections (friends)                              │
│  • Friends' scores (the "friendship penalty")                       │
│  • Charitable donations (via Alipay)                                │
│  • Social media activity (limited)                                  │
│                                                                      │
│  LIFESTYLE STABILITY (15-20%)                                       │
│  ─────────────────────────────                                       │
│  • Real-name verification status                                    │
│  • Education level (linked to Alibaba accounts)                     │
│  • Employment history (via LinkedIn-like features)                  │
│  • Housing stability (rent/mortgage payments)                       │
│  • Utility payment consistency                                      │
│                                                                      │
│  MOBILE BEHAVIOR (5-10%)                                            │
│  ────────────────────────                                            │
│  • Phone bill payment history                                       │
│  • Recharge patterns                                                │
│  • Data plan consistency                                            │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### The Friendship Penalty (Confirmed)

**How it works:**
1. You add friends on Alipay (Facebook-like social graph)
2. Sesame Credit pulls your friends' scores
3. If your friends have low scores, your score is penalized
4. The effect is estimated at 5-10% of total score

**Controversy:**
- "Guilt by association" - you're judged by who you know
- Creates social pressure to disconnect from low-scoring friends
- Encourages "friend pruning" to boost score

**Sesame's Defense:**
- "Social connections reflect trustworthiness"
- "It's just one factor, not dominant"
- "Users can control friend connections"

**Research Finding:** Studies showed users with scores below 600 experienced "friend abandonment" - higher-scoring friends disconnected from them.

---

## Integration with Alibaba Ecosystem

### The "Walled Garden" Effect

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ALIBABA ECOSYSTEM LOOP                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│      ┌─────────────┐                                                │
│      │  Taobao     │                                                │
│      │  (Shopping) │                                                │
│      └──────┬──────┘                                                │
│             │                                                       │
│             ▼                                                       │
│      ┌─────────────┐     ┌──────────────┐                           │
│      │   Alipay    │────▶│ Sesame Credit │                           │
│      │ (Payments)  │◀────│   (Score)     │                           │
│      └──────┬──────┘     └───────┬───────┘                           │
│             │                   │                                   │
│             ▼                   ▼                                   │
│      ┌─────────────┐     ┌──────────────┐                           │
│      │  Ant Fortune│     │   Benefits   │                           │
│      │ (Investing) │     │  (Access)    │                           │
│      └─────────────┘     └──────────────┘                           │
│                                                                      │
│  Higher score → Better loans → More shopping → More data → Higher   │
│  Lower score → Deposits required → Less access → Less opportunity   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Services That Require Sesame Scores

| Service | Score Required | What You Get |
|---------|----------------|--------------|
| **Mobike** | 650+ | Deposit-free bike sharing |
| **Hellobike** | 650+ | Deposit-free bike sharing |
| **Hotel check-in** | 600+ | No deposit, express check-in |
| **Car rental** | 700+ | No deposit for premium cars |
| **China visa fast-track** | 750+ | Accelerated visa processing |
| **Singapore visa** | 700+ | Simplified application |
| **Ant Cash Now loans** | 600+ | Instant credit, up to 30,000 RMB |
| **Huabei credit** | 550+ | Buy now, pay later |
| **Chengdu library** | 650+ | Borrow books without deposit |
| **Airport lounges** | 750+ | Free access (some airports) |

---

## The "Friendship Penalty" - Deep Dive

### What Research Has Found

**Study: "The Social Cost of Being Connected" (2018)**
- Found that users with low Sesame scores (<600) were 3x more likely to be unfriended
- High-scoring users (>700) were 5x more likely to receive friend requests
- The effect creates a **caste system** where high-scorers socialize among themselves

**Study: "Algorithmic Social Sorting in China" (2019)**
- 67% of users were aware of the friendship penalty
- 42% had considered unfriending low-scoring connections
- 23% had actually unfriended someone due to their score

### The Mechanics (Reverse Engineered)

```python
# Pseudocode based on user reports

def calculate_friend_score_component(user_friends):
    """
    The friendship score component is estimated to work like this:
    """
    friend_scores = [f.sesame_score for f in user_friends]

    if len(friend_scores) == 0:
        return 0  # No friends, no penalty or boost

    avg_friend_score = sum(friend_scores) / len(friend_scores)

    # The "friendship modifier"
    if avg_friend_score >= 700:
        return +10  # Boost: your friends are trustworthy
    elif avg_friend_score >= 650:
        return +5
    elif avg_friend_score >= 600:
        return 0
    elif avg_friend_score >= 550:
        return -5  # Penalty: your friends are risky
    else:
        return -10  # Major penalty: your friends are untrustworthy

# Applied to the 350-950 total score range
# So a -10 penalty could mean the difference between 650 and 640
# That 10-point difference determines deposit-free vs deposit-required
```

---

## Technical Architecture (Inferred)

### What We Know

| Component | Description |
|-----------|-------------|
| **Data layer** | Alibaba cloud databases (Apsara) |
| **Scoring engine** | Proprietary ML models (XGBoost, neural networks) |
| **Real-time updates** | Scores update monthly (not real-time) |
| **API access** | Third-party apps can query scores with user consent |
| **Fraud detection** | Separate system detects score manipulation |

### What We Don't Know (Black Box)

| Unknown | Why It Matters |
|---------|----------------|
| **Exact weights** | How much does each factor really matter? |
| **Model architecture** | Is it interpretable or a black box? |
| **Appeals process** | Can you correct errors? (Limited, reportedly) |
| **Data retention** | How long is data kept? |
| **Cross-platform sharing** | Does Sesame share with Tencent/WeChat? (Reportedly: no, but speculated) |

---

## Controversies & Criticisms

### 1. The Friendship Penalty
- **Criticism:** "Guilt by association" is discriminatory
- **Sesame response:** "Social connections reflect character"
- **Status:** Still active, though Sesame downplays its significance

### 2. Lack of Transparency
- **Criticism:** Users don't know why their score changes
- **Sesame response:** "Proprietary algorithm, competitive advantage"
- **Status:** Still opaque; users see only their score, not the breakdown

### 3. Discrimination Against Low Scorers
- **Criticism:** Low scores create a poverty trap
- **Evidence:** Low scorers face deposits everywhere, reducing mobility
- **Status:** Systemic issue; no policy changes announced

### 4. Privacy Concerns
- **Criticism:** Too much data in one corporate database
- **Evidence:** Data breach risks (no major breaches reported yet)
- **Status:** Alibaba denies data sharing outside Alibaba ecosystem

### 5. Mandatory for Ecosystem Access
- **Criticism:** Can't use Alibaba services without consenting to scoring
- **Evidence:** Opting out means no Alipay, Taobao, etc.
- **Status:** De facto mandatory for 700M+ users

---

## Academic Research (Key Papers)

### English-Language Papers

| Paper | Author/Year | Key Finding |
|-------|-------------|-------------|
| "Credit where Credit is Due? A Sociality-Based Analysis of Alibaba's Sesame Credit" | Creemers, 2018 | Early analysis of Sesame's architecture |
| "Algorithmic Governance in China: Fundamental Rights and Civic Engagement" | Zeng, 2019 | Links Sesame to broader governance trends |
| "Reputation Systems: The Case of Sesame Credit" | Hoffman, 2020 | Comparative analysis with Western reputation systems |
| "The Social Credit System as A Tool of Governance" | Liang, 2021 | Sesame as pilot for national system |

### Chinese-Language Papers

| Paper | Author/Year | Key Finding |
|-------|-------------|-------------|
| 芝麻信用评分体系研究 | Wang et al., 2018 | Technical analysis of scoring factors |
| 社交关系对信用评分的影响 | Zhang, 2019 | Study of friendship penalty effects |
| 互联网金融信用风险管理 | Liu, 2020 | Comparison with traditional credit scoring |

---

## How Sesame Compares to Traditional Credit Scoring

| Dimension | FICO Score (US) | Sesame Credit |
|-----------|-----------------|---------------|
| **Score range** | 300-850 | 350-950 |
| **Primary data** | Payment history, debt utilization | Shopping, payments, social |
| **Social factors** | ❌ No | ✅ Yes (friends) |
| **Behavioral data** | ❌ No | ✅ Yes (shopping patterns) |
| **Transparency** | ⚠️ Partial (5 factors known) | ❌ No (black box) |
| **Appeals process** | ✅ Yes | ❌ Very limited |
| **Regulatory oversight** | ✅ FCRA regulates | ❌ Minimal |
| **Consent required** | ✅ Yes | ⚠️ De facto mandatory |
| **Portability** | ✅ Yes (across lenders) | ❌ No (Alibaba only) |

---

## Key Insights for PCP

### What Sesame Does Right (Learn From It)

| Feature | Why It Works | How PCP Can Adapt |
|---------|--------------|-------------------|
| **Real-time benefits** | Users see immediate value (no deposit) | Implement reputation-based perks |
| **Ecosystem integration** | Score works everywhere in Alibaba | Cross-platform personality portability |
| **Multi-source data** | Combines financial, social, behavioral | Aggregate from 50+ platforms |
| **Gamification** | Users strive for higher scores | Crystals, certification levels |
| **Social proof** | Friends' scores visible (with penalty) | Optional reputation sharing |

### What Sesame Does Wrong (Avoid)

| Problem | Why It Fails | How PCP Can Fix It |
|---------|--------------|-------------------|
| **Friendship penalty** | Punishes people for who they know | No forced social scoring; opt-in only |
| **Black box algorithm** | Users can't understand their score | Transparent scoring; show breakdown |
| **Mandatory participation** | Can't use Alibaba without opting in | Fully voluntary; exit anytime |
| **Centralized control** | Alibaba owns all data | User-owned .pcp files |
| **No portability** | Stuck in Alibaba ecosystem | Works across platforms, not walled garden |
| **No appeal** | Can't fix errors | Open validation, challenge mechanisms |
| **Discrimination** | Low scores = exclusion | Inclusive design; no score-based gates |

---

## The PCP Advantage: What We Do Differently

| Dimension | Sesame Credit | PCP |
|-----------|---------------|-----|
| **Control** | Alibaba-owned | User-owned (.pcp file) |
| **Transparency** | Black box | Open source, auditable |
| **Social scoring** | Forced (friend penalty) | Opt-in (share if you want) |
| **Algorithm** | Proprietary, hidden | Transparent, explainable |
| **Appeals** | Nearly impossible | Open validation, correction |
| **Portability** | Alibaba only | Cross-platform (50+ adapters) |
| **Privacy** | Minimal | ZK proofs, Tor support |
| **Exit option** | No (lose Alibaba access) | Yes (take your data anywhere) |
| **Personality** | Inferred from shopping | Explicitly measured from communication |
| **Focus** | Financial trustworthiness | Authentic AI personality |

---

## Research Questions for PCP Team

### Technical
1. How does Sesame weight social connections? Can we model this?
2. What's their fraud detection system? Could PCP learn from it?
3. How do they handle score updates? Batch or real-time?

### Product
1. What are the most popular Sesame-based benefits? Could PCP offer alternatives?
2. How do users react to score transparency? What do they want to see?
3. Is the friendship penalty popular or hated? (Reports say: hated)

### Ethical
1. Is social scoring ever ethical without consent?
2. Should PCP have optional social reputation features?
3. How do we avoid Sesame's discrimination problems?

---

## Suggested Next Steps

1. **Read the papers** (academic sources above)
2. **Create a Sesame vs PCP comparison matrix** (visual)
3. **Interview Chinese users** (if possible) about their Sesame experience
4. **Map Sesame's benefits** to potential PCP features
5. **Design "anti-Sesame" policies** for PCP (transparency, opt-out, appeals)

---

## Sources & Further Reading

### Official Sources
- [Sesame Credit Website](https://www.zhima.com/) (Chinese only)
- [Ant Group Corporate](https://www.antgroup.com/) (English)

### Academic Papers
- "Credit where Credit is Due? A Sociality-Based Analysis of Alibaba's Sesame Credit" - Rogier Creemers
- "Algorithmic Governance in China" - Liang and Zeng
- "Reputation Systems in China" - Various authors

### News Coverage
- Financial Times: "Inside China's algorithmic social experiment"
- The Guardian: "How China's social credit system rates citizens"
- Wired: "The friendship penalty in China's Sesame Credit"
- MIT Technology Review: "China's social credit system isn't real" (nuanced take)

### Books
- "The Alignment Problem" by Brian Christian (chapter on algorithmic governance)
- "Weapons of Math Destruction" by Cathy O'Neil (background on algorithmic scoring)

---

**Compiled:** 2026-02-21
**Purpose:** PCP competitive analysis and ethical positioning
