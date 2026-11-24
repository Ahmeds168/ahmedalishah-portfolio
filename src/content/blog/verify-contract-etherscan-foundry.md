---
title: "How to Verify a Smart Contract on Etherscan with Foundry (and Fix the Common Errors)"
excerpt: "One Etherscan API key, one forge command, and the settings that have to match. A step-by-step guide to verifying on Sepolia or mainnet with Foundry, including constructor arguments, contracts created by a factory, and what each Etherscan error actually means."
category: "foundry"
banner: "/images/banner-verify-etherscan-foundry.svg"
metaLine: "Foundry & Tooling · Step-by-step guide"
pubDate: 2026-11-24
stack: ["Foundry", "Forge", "Cast", "Etherscan", "Solidity"]
---

Deploying a contract is only half the job. Until it's verified, Etherscan shows visitors a wall of bytecode, the "Read Contract" and "Write Contract" tabs don't work, and nobody can check that the code you're describing is the code that's actually running. Verification fixes all three. You give Etherscan your source and compiler settings, it recompiles them, and if the result matches what's on-chain, it publishes the source next to the contract.

Foundry can do this in one command. It also fails in a handful of predictable ways, most of which come down to one rule: **Etherscan has to be able to rebuild exactly the bytecode you deployed.** This guide covers the setup, the two ways to verify, constructor arguments, contracts deployed by a factory, and the errors you're most likely to see.

For the examples I've used the two contracts from my [on-chain voting dApp](/projects/on-chain-voting-dapp): `PollFactory`, which has no constructor arguments, and `Poll`, which the factory deploys with four of them. The dApp itself was built with Hardhat (I compared the two tools in [Foundry vs Hardhat](/blog/foundry-vs-hardhat)), so for this guide I moved both contracts into a Foundry project with the same compiler settings and ran every command below against a local Anvil chain.

## Step 1: Get one Etherscan API key

Etherscan retired its old per-chain API on 15 August 2025. Under the current API V2, a single key from your Etherscan account works across every chain it supports ([Etherscan V2 migration](https://docs.etherscan.io/v2-migration)). You no longer need separate keys for BscScan, Basescan or Arbiscan; Etherscan says keys from those explorers "have been deprecated".

Create a free account on etherscan.io, open the API dashboard, and add a key. The free plan allows 3 calls per second and up to 100,000 calls a day ([Etherscan rate limits](https://docs.etherscan.io/rate-limits)), which is far more than verification needs.

Keep the key out of your repository. Put it in a `.env` file that's listed in `.gitignore`:

```bash
# .env  (never commit this file)
ETHERSCAN_API_KEY=your_key_here
SEPOLIA_RPC_URL=https://your-sepolia-rpc
```

Load it into your shell with `source .env` before running the commands below. Foundry reads `ETHERSCAN_API_KEY` from the environment automatically.

## Step 2: Tell foundry.toml about the explorer

You can pass the key on every command, but it's tidier to reference it once in `foundry.toml`:

```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]
optimizer = true
optimizer_runs = 200

[etherscan]
sepolia = { key = "${ETHERSCAN_API_KEY}" }
mainnet = { key = "${ETHERSCAN_API_KEY}" }
```

When the table key is a chain name that Foundry knows, such as `sepolia`, you don't need to add a `chain` or `url`. For a chain Foundry doesn't know by name, add `chain = <id>` and a `url` ([Foundry config reference](https://www.getfoundry.sh/config/reference/etherscan)).

Notice the optimizer lines. They matter more than anything else in this file, and I'll come back to them in the errors section.

## Step 3, option A: Deploy and verify in one go

If you haven't deployed yet, let Foundry verify straight after deployment. With a deployment script:

```bash
forge script script/DeployFactory.s.sol \
  --rpc-url $SEPOLIA_RPC_URL \
  --account deployer \
  --broadcast \
  --verify \
  --verifier etherscan
```

`--verify` tells Forge to verify every contract it finds in the script's transaction receipts. `--account deployer` uses a key stored in Foundry's encrypted keystore (created with `cast wallet import deployer --interactive`), which is safer than pasting a private key into your terminal history.

For a single contract without a script, `forge create` takes the same flags:

```bash
forge create src/PollFactory.sol:PollFactory \
  --rpc-url $SEPOLIA_RPC_URL \
  --account deployer \
  --broadcast \
  --verify \
  --verifier etherscan
```

Two things to know about `forge create`. First, it takes constructor arguments as plain values and encodes them for you. Second, `--constructor-args` swallows everything after it on the line, so it has to be the last flag. Any flag after it is read as one more constructor argument.

If a script deploys several contracts, add `--slow`. It makes Forge wait for each transaction to confirm before sending the next, which stops verification from racing ahead of a deployment that hasn't landed yet.

## Step 3, option B: Verify a contract that's already deployed

This is the more common situation: the contract is live, and you want its source published. Use `forge verify-contract` with the address and the contract's path and name:

```bash
forge verify-contract \
  0xYourFactoryAddress \
  src/PollFactory.sol:PollFactory \
  --chain sepolia \
  --verifier etherscan \
  --watch
```

`--watch` keeps the command running until Etherscan returns a result, instead of handing you a receipt ID to check later. If you do have a receipt ID, `forge verify-check` looks it up.

**Always pass `--verifier etherscan`.** In current versions of Foundry the default verifier is Sourcify, not Etherscan. Running `forge verify-contract --help` on Foundry 1.5 shows `[default: sourcify]`. Older tutorials, and the older Foundry Book, say the default is Etherscan. If you leave the flag out, you can end up verified on a different service and wonder why Etherscan still shows bytecode.

## Constructor arguments

`PollFactory` has no constructor, so the command above is complete. Most contracts do have one, and here `forge verify-contract` behaves differently from `forge create`: it wants the arguments **already ABI-encoded**. Foundry's `cast abi-encode` does that.

`Poll`'s constructor takes the creator's address, a title, a list of candidate names and a duration in seconds:

```solidity
constructor(
    address _creator,
    string memory _title,
    string[] memory _candidateNames,
    uint256 _durationInSeconds
)
```

To encode the arguments for a poll called "Best language" with two candidates and a one-day duration:

```bash
ARGS=$(cast abi-encode "constructor(address,string,string[],uint256)" \
  0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 \
  "Best language" \
  "[Solidity,Vyper]" \
  86400)
```

Arrays are written in square brackets inside quotes. Then pass the result:

```bash
forge verify-contract \
  0xYourPollAddress \
  src/Poll.sol:Poll \
  --chain sepolia \
  --verifier etherscan \
  --constructor-args $ARGS \
  --watch
```

To make sure the encoding was right, I deployed the factory on Anvil, created that exact poll, and traced the transaction. The output of `cast abi-encode` matched, byte for byte, the end of the creation data the factory sent. That's where constructor arguments always live: appended after the contract's creation code.

The values must be the ones used at deployment, not values derived from them. My `Poll` stores `votingEnd`, but its constructor received `_durationInSeconds`. Encode `86400`, not the end timestamp.

If you don't have the original values, try `--guess-constructor-args` with `--rpc-url`. It tries to extract the arguments from the on-chain creation code.

## Contracts created by a factory

Contracts deployed by another contract, like each `Poll` that `PollFactory` creates, have no deployment transaction of their own, which confuses some people. They're verified the same way: the address of the child contract, its source path, and its constructor arguments. Find the arguments in the factory call that created it. In my case they're the creator's wallet plus the three values passed to `createPoll`.

Once one child is verified, Etherscan often marks other contracts with identical bytecode as a "Similar Match" automatically, so you may not need to verify each poll separately.

## The common errors, and what they actually mean

Etherscan publishes a list of its verification errors ([Common verification errors](https://docs.etherscan.io/contract-verification/common-verification-errors)). These are the ones Foundry users hit most, with the usual cause.

**"Compiled contract deployment bytecode does NOT match the transaction deployment bytecode."** Your compiler settings differ from the ones used at deployment. The usual causes are:

- the optimizer on or off
- a different number of optimizer runs
- a different Solidity version
- `via_ir`
- a different EVM version

This is the error to expect when a contract was compiled by one tool and verified by another. Foundry's defaults are not Hardhat's. A fresh Foundry 1.5 project reports `optimizer = false` and `evm_version = "prague"` in `forge config`. My Hardhat config had the optimizer on with 200 runs, so verifying the voting contracts from Foundry only works with those settings copied into `foundry.toml`. Run `forge config` and compare. You can also override settings on the command line with `--compiler-version`, `--num-of-optimizations`, `--via-ir` and `--evm-version`.

**"Please check if the correct constructor argument was entered."** The arguments are missing, encoded for the wrong types, or not the deployment values. Re-run `cast abi-encode` with the exact constructor signature.

**"Unable to locate ContractCode at 0x…"** Etherscan can't find a contract at that address on that chain. Check the address, check that the deployment succeeded, and check `--chain`. A Sepolia address submitted to mainnet produces exactly this. If you've only just deployed, wait a minute and retry.

**"Unable to locate ContractName, did you specify the correct Contract Name?"** The name after the colon in `src/Poll.sol:Poll` must be the contract you deployed, not an imported dependency.

**"Source code already verified."** Nothing to fix: an exact match already exists. If it's unexpected, check you're looking at the right explorer and chain, because verification doesn't carry across explorers.

**"Invalid API Key."** Usually an old explorer-specific key, a typo, or an empty environment variable. Run `echo ${ETHERSCAN_API_KEY:+set}` to check the variable is loaded without printing the key itself.

**"Library was required but suitable match not found."** The contract uses an external library. Pass its deployed address with `--libraries src/Lib.sol:Lib:0xLibAddress`.

**"Error Code 10001/10002/10003."** A temporary problem on Etherscan's side. Retry later. Forge already retries five times by default, and `--retries` and `--delay` change that.

## A quick checklist

Before you run the verify command, check that:

1. the key is a current Etherscan key and is loaded in your shell;
2. `--verifier etherscan` is set and `--chain` matches where you deployed;
3. the compiler version, optimizer, runs, EVM version and `via_ir` match the deployment;
4. the contract path and name point to the deployed contract;
5. the constructor arguments are the deployment values, ABI-encoded with `cast abi-encode`.

Most failed verifications break one of these five. Fix that one and run the same command again.

If you're new to Foundry, my debugging series covers the problems that usually come before this one: [forge not found on macOS](/blog/foundry-forge-command-not-found-macos), [VS Code import errors](/blog/foundry-test-sol-not-found-vscode) and [filtering tests with --mt](/blog/foundry-forge-test-mt).
