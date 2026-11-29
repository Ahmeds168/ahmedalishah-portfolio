---
title: "Types of Crypto Wallets Explained: Hot, Software, Hardware and More"
excerpt: "A crypto wallet doesn't hold coins: it holds the keys that control them. A plain-language guide to custodial and self-custody wallets, hot and cold storage, software, hardware, multisig and the new smart wallets, with what each protects you from and which one fits your situation."
category: "blockchain"
banner: "/images/banner-crypto-wallet-types.svg"
metaLine: "Blockchain · Beginner's Guide"
pubDate: 2026-11-27
stack: ["Crypto Wallets", "Self-Custody", "Hardware Wallets", "Security"]
audio:
  path: "https://pub-5e64838ef16445089e9d9bb53e9f94f8.r2.dev/podcasts/008-types-of-crypto-wallets/008-types-of-crypto-wallets.m4a"
  language: "ur"
  duration: "19 min"
  length: "19:24"
pullQuote: "Every wallet type is a trade-off between convenience and safety. The mistake is using a spending wallet for savings, or a savings setup for spending."
---

If you've ever bought crypto, you've been told to "move it to a wallet". But the word is misleading. A crypto wallet doesn't actually hold any coins. Your coins live on the blockchain, a public record that everyone shares. What a wallet holds is your **private key**: the secret that proves you own those coins and lets you move them.

Understanding that one idea makes everything else in this guide easier. The different types of wallets are simply different ways of storing and using that key, and each one trades some convenience for some safety.

## First, the key and the recovery phrase

When you create a wallet, it generates a private key and usually shows you a **recovery phrase** (also called a seed phrase) of 12 or 24 ordinary words. Those words can recreate your key on any compatible wallet, anywhere in the world.

That makes the recovery phrase the single most important thing you own in crypto:

- **Anyone who sees it can take everything,** from anywhere, without your phone or password.
- **If you lose it and your device breaks,** your funds are gone. There's no "forgot password" button.

Write it down on paper or a metal backup plate, keep it somewhere safe and private, and never type it into a website, a chat or a photo. No real support team will ever ask for it.

## The first big choice: custodial or self-custody

**Custodial wallets** are accounts at an exchange or app that holds the keys for you. You log in with an email and password, just like online banking. It's easy, and if you forget your password the company can help.

The catch is that you're trusting the company with your money. When the exchange FTX collapsed in November 2022, customers couldn't withdraw their funds; it later emerged that FTX had reportedly used customer money to support its sister trading firm ([CNN via WRAL](https://www.wral.com/customers-who-trusted-crypto-giant-ftx-may-be-left-with-nothing/20575746/)). Most customers were eventually repaid, but only from 2025 onwards and at prices fixed on the day of the bankruptcy, long after the market had moved ([Fortune](https://fortune.com/crypto/2025/02/19/ftx-bankruptcy-repayments-sam-bankman-fried-crypto-fraction-john-ray/)). That's where the crypto saying comes from: "not your keys, not your coins".

**Self-custody (non-custodial) wallets** put the key in your hands. Nobody can freeze your funds or lose them for you, but nobody can recover them for you either. Every type below, except exchange accounts, is a self-custody wallet.

In Pakistan, the 2026 Virtual Assets Act brings exchanges and other custodial providers under licensing by PVARA, so a licensed provider at least answers to a regulator. I covered that in [Traditional Finance vs DeFi](/blog/traditional-vs-decentralized-finance). A self-custody wallet has no company behind it at all: the responsibility is entirely yours.

## Hot vs cold: connected or offline

The second big distinction is whether the key ever touches an internet-connected device.

- **Hot wallets** keep the key on a phone, computer or browser that's online. They're convenient for everyday use, but anything that compromises the device can reach the key.
- **Cold wallets** keep the key offline, usually on a dedicated hardware device, and only bring transactions to it for signing. They're slower to use, but far harder to attack remotely.

Most people end up using both, like a wallet in your pocket and savings in a locker.

## Software wallets (hot)

Software wallets are apps. They come in three main forms:

- **Mobile wallets**, such as Trust Wallet or the MetaMask mobile app: good for small amounts and payments on the go.
- **Browser extensions**, such as MetaMask or Phantom: the usual way to connect to DeFi apps and NFT marketplaces.
- **Desktop wallets**: programs on your computer, often with more advanced features.

**Good for:** small balances, everyday transactions and trying out apps. They're free and quick to set up.

**Watch out for:** fake apps in app stores, phishing websites that look like the real thing, and malicious transactions that ask you to "approve" access to your tokens. Attacks on individuals are common. Chainalysis counted 158,000 personal wallet compromises in 2025, affecting at least 80,000 people ([The Block](https://www.theblock.co/post/382477)). The total stolen from individuals was $713 million, down from $1.5 billion the year before, which suggests attackers are going after many people for smaller amounts ([The Block](https://www.theblock.co/post/382477/crypto-hack-2025-chainalysis)).

## Hardware wallets (cold)

A hardware wallet is a small device, about the size of a USB stick, that stores your key in a protected chip and never lets it leave. When you send crypto, your phone or computer prepares the transaction, the device shows you the details on its own screen, and you press a button on the device to approve it. Even if your computer has malware, the attacker can't sign anything without the physical device and your confirmation.

Entry-level models are affordable. The Ledger Nano S Plus and Trezor Safe 3 both sell for well under US$100, and both now keep the recovery phrase behind a certified secure chip ([Stablecoin Insider](https://stablecoininsider.org/ledger-vs-trezor/)).

**Good for:** savings and any amount you'd be upset to lose.

**Watch out for:**

- **Buy only from the official store or an authorised seller.** A second-hand or tampered device may come with a recovery phrase someone else already knows.
- **Read the screen before you approve.** The device can only protect you if you check what it shows.
- **The recovery phrase still matters.** If someone gets the words, they don't need your device.

## Paper wallets and backups

A paper wallet used to mean printing a key on paper and keeping it offline. It's largely outdated now: paper is easy to damage, and spending from it safely is awkward. Today, paper or steel is used to back up a recovery phrase, not as a wallet in itself. A steel plate survives fire and water; paper doesn't.

## Multisig wallets: more than one key

A **multisig** (multi-signature) wallet needs approval from several keys to move funds, for example 2 of 3 or 3 of 5. Businesses, DAOs and families use them so that no single lost or stolen key can empty the wallet. Safe (formerly Gnosis Safe) is the best-known multisig wallet on Ethereum.

Multisig is powerful, but it doesn't remove the human factor. In February 2025, attackers stole about $1.5 billion from the exchange Bybit's Ethereum cold wallet, which was a Safe multisig. They didn't break the smart contract. They compromised the interface the signers used, so the signers approved what looked like a routine transfer while actually handing over control of the wallet ([Check Point Research](https://research.checkpoint.com/2025/the-bybit-incident-when=), [The Block](https://www.theblock.co/post/343530)). The lesson applies to everyone: **never approve a transaction you can't read.** Security researchers call this "blind signing".

## Smart wallets: the new generation

Ordinary wallets are controlled by a single key. **Smart wallets** (smart contract accounts) are controlled by code, which lets them add features that used to be impossible:

- **Social recovery:** trusted friends or devices can help you regain access if you lose your key.
- **Spending limits** and security rules.
- **Gas sponsorship:** an app can pay the network fee for you.
- **Batching:** several actions in one confirmation.

On Ethereum, a standard called ERC-4337 made these features widely available, and since the Pectra upgrade on 7 May 2025, a change called EIP-7702 lets an ordinary wallet switch on smart-account features while keeping the same address ([Etherscan](https://info.etherscan.com/what-you-need-to-know-about-eip-7702-smart-account)).

New features attract new scams. Etherscan reported that soon after Pectra, malicious contracts appeared to exploit EIP-7702, and over 97% of delegations were linked to scams targeting vulnerable users ([Etherscan](https://kb.etherscan.com/what-you-need-to-know-about-eip-7702-smart-account)). Only turn on smart-account mode from your wallet's own settings, never from a link or a website that asks you to.

A related approach, **MPC wallets**, splits a key into several pieces held by different devices or parties, so the full key never exists in one place. They're common in business custody and some consumer apps.

## Comparison at a glance

| Wallet type | Who holds the key | Online? | Best for | Main risk |
|---|---|---|---|---|
| Exchange (custodial) | The company | Yes | Buying and selling | The company fails, freezes or is hacked |
| Software wallet | You, on a phone or computer | Yes | Small, everyday amounts | Malware, phishing, fake apps |
| Hardware wallet | You, on a dedicated device | No (signs offline) | Savings | Lost recovery phrase, tampered device |
| Multisig | Several people or devices | Either | Teams, families, large sums | Signers tricked into approving |
| Smart wallet | Code plus your keys | Yes | Easier, recoverable accounts | Bugs, malicious delegation |

## Which wallet should you use?

- **Just starting, small amounts:** a well-known software wallet downloaded from the official website or app store link. Practise with an amount you can afford to lose.
- **Savings you plan to keep:** a hardware wallet, with the recovery phrase backed up on paper or steel in a safe place.
- **Running a business, a project or shared funds:** a multisig, with each signer using a hardware wallet.
- **Actively trading:** an exchange may be practical, but keep only what you're trading there, and prefer a licensed provider.

## Common mistakes to avoid

- Taking a screenshot or cloud backup of your recovery phrase.
- Typing your recovery phrase into any website, "wallet validator" or form.
- Trusting "support staff" who message you first. Real support never asks for your phrase.
- Approving transactions or token permissions you don't understand.
- Downloading wallet apps from ads or search results instead of the official site.
- Buying a hardware wallet second-hand or from an unofficial marketplace.

## The bottom line

The right wallet depends on what you're doing. Hot wallets are for spending and trying things out; cold wallets are for keeping. Custodial accounts are easy but depend on the company; self-custody gives you control and full responsibility. Whatever you choose, the rules don't change: protect your recovery phrase, read before you sign, and only download from official sources.

*This article explains how crypto wallets work. It isn't financial or investment advice, and it doesn't recommend buying any asset or product.*
