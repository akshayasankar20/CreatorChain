# CreatorChain — Decentralized Creator Economy Platform

> **"SHA-256 ensures exact ownership, while perceptual hashing and audio fingerprinting ensure similarity detection."**

CreatorChain is a decentralized platform for **music, art, photography, and design** creators that guarantees **verifiable ownership**, **duplicate protection**, and **automated royalty payments** — built on a trustless, transparent monetization layer.

---

## Objectives

- **Verifiable Ownership** — Every upload is cryptographically hashed and minted as an NFT on-chain.
- **Duplicate & Similarity Protection** — SHA-256 + perceptual hashing + audio fingerprinting block copies and near-duplicates.
- **Automated Royalties** — Smart contracts split payments instantly on every transaction.
- **Transparent Monetization** — All transactions are auditable and trustless.

---

## 🧩 Supported Content Types

| Type        | Verification Method                       |
| ----------- | ----------------------------------------- |
| Music       | SHA-256 + Audio Fingerprinting (Chromaprint-style) |
| Art         | SHA-256 + Perceptual Hash (pHash)         |
| Photography | SHA-256 + Perceptual Hash (pHash)         |
| Design      | SHA-256 + Perceptual Hash (pHash)         |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)                  │
│   Marketplace · Upload · Dashboard · Auth · Notifications   │
└────────────────────────┬────────────────────────────────────┘
                         │
            ┌────────────┴────────────┐
            │                         │
┌───────────▼──────────┐   ┌──────────▼──────────────────┐
│   Lovable Cloud      │   │   Verification Pipeline      │
│   (Supabase)         │   │   • SHA-256 (Web Crypto API) │
│   • PostgreSQL + RLS │   │   • Perceptual Hash (pHash)  │
│   • Auth             │   │   • Audio Fingerprint        │
│   • Storage Bucket   │   └──────────────────────────────┘
│   • Edge Functions   │
└───────────┬──────────┘
            │
┌───────────▼──────────────────────────────────────┐
│   Blockchain Layer (Conceptual)                  │
│   • NFT Minting (ERC-721)                        │
│   • Royalty Smart Contracts (ERC-2981)           │
│   • IPFS Content Addressing                      │
└──────────────────────────────────────────────────┘
```

---

##  Database Schema

| Table            | Purpose                                                  |
| ---------------- | -------------------------------------------------------- |
| `profiles`       | Creator metadata, wallet addresses, total earnings       |
| `user_roles`     | Role-based access control (`creator`, `consumer`)        |
| `content_items`  | Content metadata, `sha256_hash`, `phash`, `audio_fingerprint`, royalties |
| `transactions`   | Purchase records, `creator_share`, `platform_fee`        |
| `notifications`  | Usage and payment alerts                                 |

> All tables are protected by **Row-Level Security (RLS)** policies. Roles are stored separately to prevent privilege-escalation attacks.

---
Website
<img width="1600" height="785" alt="WhatsApp Image 2026-04-13 at 4 10 03 PM" src="https://github.com/user-attachments/assets/284c57f3-5596-4610-9054-6c5f1f4f211e" />
<img width="1600" height="796" alt="WhatsApp Image 2026-04-13 at 4 10 55 PM" src="https://github.com/user-attachments/assets/8d271e0f-4318-4e2c-946b-c3be04cf7966" />
<img width="1600" height="802" alt="WhatsApp Image 2026-04-13 at 4 11 32 PM" src="https://github.com/user-attachments/assets/e95e2368-9e40-407b-9d5f-a2de717a9e5c" />


## Verification Pipeline

### 1. Exact Match — SHA-256
```ts
const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
const hash = Array.from(new Uint8Array(hashBuffer))
  .map(b => b.toString(16).padStart(2, "0")).join("");
```
A direct lookup in `content_items.sha256_hash` blocks any byte-identical re-upload.

### 2. Similarity Match — Perceptual Hash (pHash)
For images & design files: a perceptual hash is computed and compared via Hamming distance against existing `phash` values. Any match below the similarity threshold is rejected.

### 3. Audio Fingerprinting
For music: a Chromaprint-style fingerprint is generated and matched against `audio_fingerprint` to catch re-encoded or trimmed copies.

---

##  Royalty & Payment Flow

```
Buyer pays → Edge Function validates → Splits payment:
   ├─ Creator share  (e.g. 90%)  → creator wallet
   └─ Platform fee   (e.g. 10%)  → platform treasury
        ↓
   Transaction recorded → Notification sent → Earnings updated
```

Royalty percentages are stored per-item in `content_items.royalty_percent` and enforced server-side by edge functions.

---

##  End-to-End Workflow

1. **Sign up** → Profile + `creator` role auto-provisioned via DB trigger.
2. **Upload** → File hashed (SHA-256) + perceptual hash computed in browser.
3. **Verify** → Backend checks for exact & similar matches; rejects duplicates.
4. **Mint** → On success, content is registered as an NFT (conceptual layer).
5. **List** → Item appears in Marketplace with chosen license type.
6. **Purchase** → Edge function processes payment, splits royalties, logs transaction.
7. **Notify** → Creator receives real-time payment & usage notifications.
8. **Track** → Dashboard shows earnings, sales, and content analytics.

---

## Tech Stack

| Layer          | Technology                                       |
| -------------- | ------------------------------------------------ |
| Frontend       | React 18 · Vite 5 · TypeScript 5 · Tailwind CSS  |
| UI Components  | shadcn/ui · Radix UI · Lucide Icons              |
| State / Data   | TanStack Query · React Router                    |
| Backend        | Lovable Cloud (Supabase) — PostgreSQL · Auth · Storage · Edge Functions |
| Crypto         | Web Crypto API (SHA-256)                         |
| Blockchain     | ERC-721 (NFTs) · ERC-2981 (Royalties) · IPFS — *conceptual layer* |

---

##  Execution Steps 

```bash
# Install
npm install

# Run dev server
npm run dev

# Run tests
npm run test
```



**CreatorChain** — *Empowering creators with cryptographic ownership and automated economics.*
