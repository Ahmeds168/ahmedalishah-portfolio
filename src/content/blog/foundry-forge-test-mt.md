---
title: "Foundry \"forge test --m\" Not Working? Use --mt to Filter Tests by Name"
excerpt: "The exact error, why --m isn't a real flag, and the difference between --mt, --mc, and --mp when filtering Foundry tests."
category: "foundry"
banner: "/images/banner-foundry-debug.svg"
metaLine: "Foundry Debugging Series · 1 of 5"
pubDate: 2026-09-13
stack: ["Foundry", "Forge", "Solidity"]
---

This is the first in a short series of real problems I ran into while learning Solidity and Foundry through Patrick Collins' Foundry course. Each one turned out to be a genuine, fixable issue — not a Foundry bug — and each taught me something about how the tool actually works versus how a tutorial happened to show it working. The rest of the series covers a [VS Code import error](/blog/foundry-test-sol-not-found-vscode), a [PATH setup issue on macOS](/blog/foundry-forge-command-not-found-macos), an [Anvil/MetaMask mixup](/blog/anvil-metamask-balance-not-showing), and [why my terminal output looked different from the course video](/blog/foundry-output-differs-from-tutorial).

## The error

I was working through a test for a `FundMe` contract and tried to run one specific test function by name:

```bash
forge test --m testPriceFeedVersionIsAccurate -vv
```

Foundry rejected it immediately:

```text
error: unexpected argument '--m' found

tip: a similar argument exists: '--mp'
```

The course material I was following used `--m` as shorthand. In the version of Foundry I had installed, that flag simply doesn't exist.

## Why `--m` doesn't work

I checked the official CLI reference (`book.getfoundry.sh/reference/cli/forge/test`) rather than guess. Foundry's test-filtering flags are:

- `--match-test <REGEX>` — alias `--mt`
- `--match-contract <REGEX>` — alias `--mc`
- `--match-path <GLOB>` — alias `--mp`

There has never been a bare `--m` alias — that's exactly why Foundry's own error message suggested `--mp` as the closest match, which is a completely different flag (it filters by file path, not test name). The course was recorded against an older or differently-configured version where the shorthand may have worked differently, or the instructor was using a personal shell alias not shown on screen.

## The fix

Swapping `--m` for `--mt` (the correct alias for `--match-test`) fixed it immediately:

```bash
forge test --mt testPriceFeedVersionIsAccurate -vvv --fork-url $SEPOLIA_RPC_URL
```

Output:

```text
Ran 1 test for test/FundMeTest.t.sol:FundMeTest
[PASS] testPriceFeedVersionIsAccurate() (gas: 14523)
Suite result: ok. 1 passed; 0 failed; 0 skipped
```

## Verifying flags yourself instead of guessing

The fastest way to avoid this entire class of problem is running Foundry's own help output before trusting a tutorial's exact syntax:

```bash
forge test --help
```

This prints every current flag and alias for your installed version, including the verbosity levels:

- `-v` — least detail
- `-vv` — also shows logs emitted during tests
- `-vvv` — also shows stack traces for failing tests
- `-vvvv` — traces for all tests, plus setup traces for failures
- `-vvvvv` — traces and setup traces for everything, including storage changes

And `--fork-url` (alias `-f`, sometimes written `--rpc-url` in older material) fetches state from a live network — Sepolia in this case — instead of starting from an empty local chain, which matters when your test reads a real Chainlink price feed.

<div class="not-prose" style="margin:28px 0;padding:18px 20px;border-radius:14px;background:#EEF2FF;border:1px solid #C7D2FE;font-family:var(--font-body);">
<p style="margin:0 0 6px;font-family:var(--font-display);font-weight:700;font-size:17px;color:#4F46E5;">Keep the commands beside your editor</p>
<p style="margin:0 0 12px;font-size:15.5px;line-height:1.6;color:#1F2937;">My <strong>Foundry Testing Cheat Sheet</strong> is a 9-page PDF with the commands, cheatcodes and assertions you actually use, plus fuzz and invariant tests and the Foundry v1.0 changes that make older tutorials misleading.</p>
<a href="https://ahmedshah71.gumroad.com/l/hcwmg" target="_blank" rel="noopener" data-track="product_buy_click" data-track-product="Foundry Cheat Sheet" style="display:inline-block;margin:0 0 8px;padding:9px 16px;border-radius:10px;background:#4F46E5;color:#fff;font-weight:600;font-size:14.5px;text-decoration:none;">Get the Foundry Cheat Sheet for $7 →</a>
</div>

## The actual lesson

Foundry is under active development, and CLI flags do shift between versions. When a command from a course or article doesn't work exactly as shown, `--help` on the specific subcommand is faster and more reliable than assuming the tutorial is wrong or your setup is broken. In this case neither was true — it was just a version-era syntax difference.
