# TruthBroker

**Decentralized Broker Reputation System**

An immutable trust layer for intermediaries. Verify broker reputation through blockchain-verified mutual reviews.

## The Problem

Intermediaries (real estate agents, study abroad consultants, campus agents) operate in a trust vacuum:

- Reviews can be purchased or fabricated
- Bad actors can create new identities to escape negative history
- Platforms can be pressured to remove negative reviews
- No way to distinguish genuine feedback from competitor sabotage

## The Solution

TruthBroker creates a **permanent, tamper-proof reputation layer**:

- 🔗 **On-chain reviews** — Mutual reviews stored permanently on Polygon
- 🤖 **AI fake detection** — Hybrid rule-based + GPT-4o-mini analysis catches fake positive and negative reviews
- 📊 **Trust score** — Weighted composite of success rate, complaint rate, review authenticity, and rating consistency
- 🔄 **Mutual review** — Both parties rate each other, preventing one-sided manipulation
- 🛡️ **Immutable history** — Cannot wash bad reputation by creating new accounts

## Architecture

```
┌──────────────────────────────────────────────────┐
│                  Frontend                        │
│           Next.js 14 + Tailwind CSS              │
├──────────────────────────────────────────────────┤
│                  API Layer                       │
│  ┌─────────┬──────────┬────────┬──────────────┐ │
│  │ Broker  │Transaction│ Review │ Reputation   │ │
│  │ Profile │ Creation  │ Submit │  Query       │ │
│  └─────────┴──────────┴────────┴──────────────┘ │
├──────────────────────────────────────────────────┤
│                Services                          │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐ │
│  │  OpenAI  │  │  ethers  │  │   Supabase    │ │
│  │  GPT-4   │  │ Polygon  │  │   Database    │ │
│  └──────────┘  └──────────┘  └───────────────┘ │
└──────────────────────────────────────────────────┘
```

## Mutual Review Flow

```
Transaction Created → Both Parties Confirm → Mutual Reviews
         │                    │                    │
    On-chain hash         Status update    AI analysis + hash
```

1. **Client** creates transaction with broker
2. Both confirm transaction terms
3. Upon completion, **both** submit reviews
4. Each review is analyzed by AI for authenticity
5. Reviews are hashed and stored on-chain
6. Trust scores update based on verified reviews only

## AI Fake Review Detection

### Rule-Based Pre-Screening (Instant)

Detects 5 signal types:

| Signal | Weight | Detection Method |
|--------|--------|-----------------|
| Fake Positive | 25% | Promotional keywords, generic praise, brand repetition |
| Fake Negative | 25% | Attack language, zero substance, competitor smear patterns |
| Generic Pattern | 20% | Short content, template phrases, copy-paste feel |
| Emotional Extreme | 15% | Excessive punctuation, repeated intensifiers |
| Low Substance | 15% | Short content with extreme rating mismatch |

### AI Deep Analysis (GPT-4o-mini)

Detects:
- Fake positive reviews (paid/solicited)
- Fake negative reviews (competitor sabotage)
- Review bombing (coordinated attacks)
- Review laundering (incentivized reviews)
- Emotional manipulation

### Hybrid Merge

```typescript
fakeProbability = rules * 0.4 + ai * 0.6
credibility = 1 - fakeProbability
```

## Trust Score Calculation

Composite score based on:

| Factor | Weight |
|--------|--------|
| Success Rate | 30% |
| Complaint Rate (inverse) | 25% |
| Average Rating | 20% |
| Review Authenticity | 15% |
| Rating Consistency | 10% |

## Categories

- **Real Estate** — Apartment rentals and purchases
- **Study Abroad** — University application consultancy
- **Campus Agent** — Campus services and delivery
- **Second-hand** — Used goods brokerage
- **Tutoring** — Education intermediary
- **Other** — General services

## Pages

- **Home** — Top brokers, fake detection alerts, categories
- **Transactions** — All recent transactions with reviews
- **Broker Profile** — Trust dashboard, rating trend, reviews, fake detection history

## Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS
- **Backend**: Next.js API Routes, Supabase
- **AI**: OpenAI GPT-4o-mini, Zod validation
- **Web3**: ethers.js, Polygon
- **Charts**: Recharts

## License

MIT
