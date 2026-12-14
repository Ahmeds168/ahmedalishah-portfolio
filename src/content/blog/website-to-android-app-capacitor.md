---
title: "How to Turn Your Website into an Android App with Capacitor (No Browser Bar)"
excerpt: "A step-by-step guide to wrapping a website or web app as a real Android app with Capacitor: the config that removes the browser bar, a free APK build on GitHub Actions, and what Google Play asks for before it will publish a wrapped site."
category: "web-development"
service: "website-to-android-app"
banner: "/images/banner-website-to-android-app.svg"
metaLine: "Android · Capacitor · Practical Guide"
pubDate: 2026-12-03
stack: ["Capacitor", "Android", "GitHub Actions", "Google Play"]
audio:
  path: "https://pub-5e64838ef16445089e9d9bb53e9f94f8.r2.dev/podcasts/009-website-to-android-app-capacitor/009-website-to-android-app-capacitor.m4a"
  language: "ur"
  duration: "22 min"
  length: "21:33"
pullQuote: "A home-screen shortcut and an Android app look the same on the first day. The difference shows up the first time a link opens with an address bar on top."
codeSnippet:
  filename: "capacitor.config.json"
  code: |
    {
      "appId": "com.example.myapp",
      "appName": "My App",
      "webDir": "www",
      "server": {
        "url": "https://example.com",
        "allowNavigation": ["example.com", "*.example.com"],
        "androidScheme": "https",
        "errorPath": "index.html"
      }
    }
---

You have a website that works well on phones, and someone asks: "Is there an app?" The quickest answer is Chrome's **Install app** or **Add to home screen**. It puts an icon on the phone, and for a few minutes it feels like an app. Then a link opens with an address bar across the top, the back button behaves like a browser, and it's clear you've installed a shortcut, not an app.

I hit exactly this with my own products. [Doc Notary](https://doc-notary.com), my blockchain document-notarization service, and my [on-chain voting app](https://onchain-voting-dapp.vercel.app) both started life as websites. I first "installed" them from Chrome and kept seeing the browser bar. I then rebuilt both as real Android apps with **Capacitor**, followed by my [P2P chat app](https://ahmed-p2p-chat.vercel.app). This guide is the exact process I use: what to install, the one config file that matters, how to build the APK for free without Android Studio, and what Google Play expects before it publishes a wrapped site.

<div class="not-prose" style="margin:28px 0;padding:18px 20px;border-radius:14px;background:#EFF6FF;border:1px solid #BFDBFE;font-family:var(--font-body);">
<p style="margin:0 0 6px;font-family:var(--font-display);font-weight:700;font-size:17px;color:#1E3A8A;">Rather have it done for you?</p>
<p style="margin:0 0 12px;font-size:15.5px;line-height:1.6;color:#1F2937;">I turn websites and web apps into Android apps with Capacitor: app icon, splash screen, offline screen and an APK you can install the same week. Higher packages add push notifications, a signed release build and Play Store submission. Fixed price <strong>from US$100</strong>.</p>
<a href="https://www.fiverr.com/ahmeds168/create-and-android-app" target="_blank" rel="noopener" data-track="android_fiverr_click" style="display:inline-block;margin:0 0 8px;padding:9px 16px;border-radius:10px;background:#2563EB;color:#fff;font-weight:600;font-size:14.5px;text-decoration:none;">Hire me on Fiverr →</a>
</div>

<div class="not-prose" style="margin:-12px 0 28px;padding:14px 20px;border-radius:14px;background:#F0FDF4;border:1px solid #BBF7D0;font-family:var(--font-body);">
<p style="margin:0;font-size:15px;line-height:1.6;color:#1F2937;"><strong>Building it yourself?</strong> Skip the setup: the <strong>Starter Kit</strong> builds the whole Android project from five questions, with every icon size, the offline screen, a free APK build and a signed Play Store build ready to go. <a href="https://ahmedshah71.gumroad.com/l/syylly" target="_blank" rel="noopener" data-track="product_buy_click" data-track-product="Android Starter Kit (top)" style="color:#15803D;font-weight:600;text-decoration:underline;">Get the kit for $19 →</a></p>
</div>

## Shortcut or app: what's the difference?

When you install a site from Chrome, Android creates a Progressive Web App (PWA) entry. If the site has a proper web manifest asking for a standalone display, it opens without browser controls. If the manifest is missing or set differently, or a page falls outside the app's scope (a login page on another domain, say), Chrome shows its toolbar again. On top of that, a PWA can't be listed on Google Play on its own, it can't run native code, and many users don't trust an icon that didn't come from an app store.

A **Capacitor** app is a real Android package (an APK or AAB). Inside it is Android's own WebView, the same engine Chrome uses, showing your web pages with no browser toolbar at all. Because it's a real app, it can:

- be installed from a file or published on Google Play
- have its own icon, name, splash screen and app ID
- use native features through plugins, such as push notifications, the camera, sharing and deep links
- show its own offline screen instead of Chrome's dinosaur

If your users are happy with a home-screen shortcut, a good PWA is cheaper and you may not need any of this. If you want a real app, read on.

## What you need

- **Node.js 22** or newer and npm.
- **Java 21** and the Android SDK, *if* you build on your own computer. If you use the GitHub Actions build shown below, you don't need either; GitHub's servers already have them.
- A website that works well on a phone. Capacitor shows your site as it is: if it's awkward on mobile, the app will be too.

## Step 1: create the Capacitor project

I keep the Android app in its own folder (and in its own git branch), so the website's code and deployments stay untouched. In an empty folder:

```bash
npm init -y
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
mkdir www
```

The `www` folder is required by Capacitor. In this setup it only holds a small **offline page**, which the app shows when your site can't load (Step 2 tells Capacitor where to find it). A plain `index.html` with your logo and "You're offline, please reconnect" is enough.

## Step 2: the config file that removes the browser bar

Everything important lives in `capacitor.config.json`:

```json
{
  "appId": "com.yourname.yourapp",
  "appName": "Your App",
  "webDir": "www",
  "server": {
    "url": "https://your-site.com",
    "allowNavigation": ["your-site.com", "*.your-site.com"],
    "androidScheme": "https",
    "errorPath": "index.html"
  },
  "android": { "backgroundColor": "#0f172a" }
}
```

What each part does:

- **`appId`** is the app's permanent ID on Android and Google Play. Pick it carefully; you can't change it after publishing.
- **`server.url`** tells the app to load your live website instead of files bundled inside the app. Every time you deploy the website, the app updates too, with no new release needed.
- **`allowNavigation`** is the list of domains that are allowed to open *inside* the app. This is the part that fixes the browser bar. Links to any other domain open in the phone's browser instead. If your login goes through another service, add it here. For Doc Notary I added `*.supabase.co`, because sign-in and file storage go through Supabase.
- **`errorPath`** points to the offline page in `www`. Without it, Android shows its own plain error screen when the phone has no connection, and your offline page never appears.
- **`backgroundColor`** is shown while pages load. Match it to your site so there's no white flash.

## Step 3: add Android and sync

```bash
npx cap add android
npx cap sync android
```

`cap add` creates an `android/` folder with a full Android Studio project. `cap sync` copies your config into it. Run `sync` again whenever you change `capacitor.config.json`.

## Step 4: icon and splash screen

Android wants the launcher icon in five sizes, from 48 px (`mipmap-mdpi`) to 192 px (`mipmap-xxxhdpi`), plus a foreground layer for adaptive icons, which phones crop into circles or rounded squares. The files live under `android/app/src/main/res/`. You can generate them with Android Studio's Image Asset tool, with the `@capacitor/assets` package, or with a short script. Keep the logo inside the middle two-thirds of the foreground image, or the round crop will cut it off. Replace the default `splash.png` files the same way.

## Step 5: build the APK for free with GitHub Actions

You can open the `android/` folder in Android Studio and press **Build**. But Android Studio is a large download, and on a slow connection a GitHub Actions workflow is easier. GitHub's Ubuntu runners already include the Android SDK, so a workflow can build the APK on every push:

```yaml
name: Build Android APK
on:
  push:
    branches: [android-app]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: android-app
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with: { node-version: 22 }
      - uses: actions/setup-java@v5
        with: { distribution: temurin, java-version: 21 }
      - run: yes | "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" --licenses > /dev/null || true
      - run: npm ci
      - run: npx cap sync android
      - run: cd android && ./gradlew assembleDebug --no-daemon
      - uses: actions/upload-artifact@v4
        with:
          name: app-apk
          path: android-app/android/app/build/outputs/apk/debug/app-debug.apk
```

One lesson from my first attempt: I added a popular "set up Android SDK" action to this workflow, and it failed while accepting licences. The runner's SDK was already there, so I removed the action and accepted the licences directly, as in the step above. The build has run cleanly since.

When the run finishes, open it on GitHub and download the APK from the **Artifacts** section at the bottom.

## Step 6: install it on your phone

Copy the APK to the phone, open it, and allow installing from that source when Android asks. Then open the app and check three things:

1. There's no address bar on any page you normally visit, including sign-in.
2. Links to outside sites (your social profiles, payment pages) open in the browser, not inside the app.
3. Turn on airplane mode and reopen the app: you should see your offline page.

## The honest part: loading the live site

Capacitor's own source code describes `server.url` as being for live-reload servers and says it is *not intended for use in production* ([the option's documentation, quoted on the Ionic forum](https://forum.ionicframework.com/t/capacitor-server-url/240196)). Many teams still use it in production, because it makes the website and the app one thing to maintain ([Capawesome](https://capawesome.io/blog/the-right-way-to-update-your-capacitor-app-remotely/) discusses this trade-off). What it means in practice:

- **The app needs the internet**, just like your website, because the pages aren't stored in the app.
- **App stores may push back.** Apple in particular expects apps to be self-contained, and the Capacitor team has warned that it may reject apps built this way.
- **The fuller alternative** is to build your front end (React, Vue and so on) into `webDir`, so the pages ship inside the app, and call your API over the network. That works offline and suits store review better, but every front-end change then needs an app update or a live-update service.

For a personal project, an internal company tool or an app you share as an APK, loading the live site is a sensible choice. For a public Play Store app, plan for the points in the next section.

## Publishing on Google Play

An APK you share directly is the end of the job for many people. If you want Google Play, budget time for four things:

1. **A developer account.** Google charges a one-time US$25 registration fee and verifies your identity.
2. **Real app value.** Google has said it receives many submissions that are *just webviews of existing websites*, and it removes apps whose main purpose is to drive traffic to a site ([Android Developers Blog](https://android-developers.googleblog.com/2020/10/developer-tips-and-guides-common-policy.html)). Give users something the website doesn't: push notifications, a proper offline screen, deep links that open the app, sharing, or a native camera upload.
3. **Closed testing, for new personal accounts.** Personal developer accounts created after 13 November 2023 must run a closed test with at least 12 testers who stay opted in for 14 days in a row before they can apply for production access ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/14151465)). Line up your testers before you start the clock.
4. **A current target API level and a signed release build.** Since 31 August 2026, new apps and app updates must target Android 16 (API level 36) or higher ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/11926878)). Play also wants a signed **AAB** (`./gradlew bundleRelease` with your upload key), not the debug APK built above. Keep the signing key backed up somewhere safe: lose it and you can't update the app.

If you only share the APK outside Play, note one more change. Android now requires apps on certified devices to be registered by a verified developer. This took effect in Brazil, Indonesia, Singapore and Thailand on 30 September 2026 and is rolling out worldwide from 2027 ([Android developer verification](https://developer.android.com/developer-verification/guides)). If you plan to hand out APKs to the public, register your app's package name.

<div class="not-prose" style="margin:28px 0;padding:18px 20px;border-radius:14px;background:#F0FDF4;border:1px solid #BBF7D0;font-family:var(--font-body);">
<p style="margin:0 0 6px;font-family:var(--font-display);font-weight:700;font-size:17px;color:#166534;">Want all of this ready to go?</p>
<p style="margin:0 0 12px;font-size:15.5px;line-height:1.6;color:#1F2937;">My <strong>Website to Android App Starter Kit</strong> packages everything in this guide: a setup script that asks five questions and builds the Android project, every icon size and splash screen from one logo, the offline screen, the free GitHub APK build, and a second workflow that builds the <strong>signed .aab for Google Play</strong>. Tested end to end, targeting Android 16.</p>
<a href="https://ahmedshah71.gumroad.com/l/syylly" target="_blank" rel="noopener" data-track="product_buy_click" data-track-product="Android Starter Kit" style="display:inline-block;margin:0 0 8px;padding:9px 16px;border-radius:10px;background:#16A34A;color:#fff;font-weight:600;font-size:14.5px;text-decoration:none;">Get the kit for $19 →</a>
</div>

## Checklist

- [ ] Site works well on a phone, including sign-in and forms
- [ ] `appId` chosen for good
- [ ] Every domain your sign-in or payments need is in `allowNavigation`
- [ ] Offline page in `www/`, and `errorPath` set in the config
- [ ] Icons in all five sizes, logo inside the safe area
- [ ] APK installed and tested: no address bar, external links open outside, offline page shows
- [ ] For Play: real app features, 12 testers for 14 days (new personal accounts), API 36, signed AAB, key backed up

Capacitor won't make a weak mobile site better, but it turns a good one into a real Android app in an afternoon. If you'd rather skip the setup, the build pipeline and the Play Store paperwork, I can do it for you.

<div class="not-prose" style="margin:28px 0;padding:18px 20px;border-radius:14px;background:#EFF6FF;border:1px solid #BFDBFE;font-family:var(--font-body);">
<p style="margin:0 0 6px;font-family:var(--font-display);font-weight:700;font-size:17px;color:#1E3A8A;">Want your website on Android?</p>
<p style="margin:0 0 12px;font-size:15.5px;line-height:1.6;color:#1F2937;">Send me your site's link and I'll check how it works on mobile before you order. Packages run from a simple app wrap (<strong>US$100</strong>) to a full Play Store launch with push notifications and two weeks of fixes (<strong>US$220</strong>).</p>
<a href="https://www.fiverr.com/ahmeds168/create-and-android-app" target="_blank" rel="noopener" data-track="android_fiverr_click" style="display:inline-block;margin:0 0 8px;padding:9px 16px;border-radius:10px;background:#2563EB;color:#fff;font-weight:600;font-size:14.5px;text-decoration:none;">Hire me on Fiverr →</a>
</div>
