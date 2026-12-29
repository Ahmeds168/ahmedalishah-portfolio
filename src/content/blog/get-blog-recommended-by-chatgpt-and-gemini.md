---
title: "How to Get Your Blog Recommended by ChatGPT and Gemini: What Worked on My Own Site"
excerpt: "ChatGPT and Gemini have both started sending visitors to my small developer blog. Here is what I changed, what the official guidance from Google and OpenAI actually says, which popular 'AI SEO' tricks I would skip, and how to see AI visitors in your own analytics."
category: "web-development"
service: "full-stack-development"
banner: "/images/banner-ai-assistants-recommend-blog.svg"
metaLine: "AI Search · Honest Field Notes"
pubDate: 2026-12-29
stack: ["AI Search", "ChatGPT", "Gemini", "SEO", "llms.txt", "Structured Data", "robots.txt"]
pullQuote: "No file, tag or trick made an AI assistant link to my article. A page that answered one real question clearly did."
---

Late one night this week my phone buzzed with a visit alert. Someone on a Mac in Germany had opened my article on [turning a website into an Android app](/blog/website-to-android-app-capacitor). The visit didn't come from Google Search or a social post. It came from **gemini.google.com**. Google's AI assistant had answered someone's question and linked to my page as a source.

A few days earlier, two visitors arrived from **chatgpt.com**. Somewhere, ChatGPT had recommended my portfolio.

These are small numbers, and I want to be honest about that from the start. Over the last 30 days my site got about nine visitors from Google Search, two from ChatGPT and one from Gemini. This isn't a growth-hacking story. But it's real data from a small, one-person developer site, and that is more useful than most of the "AI SEO" advice online, which is often written by people selling a tool.

This article covers what I changed, what Google and OpenAI officially say, what I would skip, and how you can see AI visitors in your own analytics.

## How AI assistants actually find web pages

Before changing anything, it helps to know where ChatGPT and Gemini get their links from. They don't remember your page from training and link to it out of thin air. When they show a source, they usually searched the web at that moment.

**Gemini and Google's AI features use Google Search.** Google says this plainly in its guide for site owners. For AI Overviews and AI Mode there are no extra requirements and no special optimisation. You need the same things that normal Search needs. Its list of fundamentals includes:

- allowing crawling in robots.txt, and in your CDN or hosting settings
- making content easy to find through internal links
- giving users a good page experience
- keeping important content available as text
- making sure structured data matches the visible text on the page

In other words, if Google can't find and index your page, Gemini can't recommend it either.

**ChatGPT has its own search crawler, called OAI-SearchBot.** OpenAI's documentation says it is the crawler used to show websites in ChatGPT's search results. OpenAI recommends allowing it in your robots.txt. Sites that block it won't appear in ChatGPT's search answers, although they can still show up as plain navigation links. OpenAI also says that after you change robots.txt, it can take about 24 hours for ChatGPT search to notice.

OpenAI runs a separate crawler for model training, called **GPTBot**. You control the two separately. You can block training and still allow search, if that's what you want.

So the first question isn't "how do I write for AI?". It's "can these crawlers reach my pages at all?"

## What I changed on my site

### 1. I made sure nothing was blocking the crawlers

My robots.txt is about as simple as it gets:

```
User-agent: *
Allow: /

Sitemap: https://ahmedalishah.vercel.app/sitemap-index.xml
```

That allows Googlebot, OAI-SearchBot and every other well-behaved crawler, and it points them to a sitemap with every article. Check yours. Some website builders, security plugins and "AI blocker" settings quietly block OAI-SearchBot or GPTBot. If you block OAI-SearchBot, you have opted out of ChatGPT search, whether you meant to or not.

Also check your hosting or CDN. Some firewalls and bot-protection settings block crawlers before robots.txt even matters. Google's guide calls this out directly.

### 2. Each article answers one specific question

This is the change I believe mattered most. My article that Gemini linked to isn't "Thoughts on Mobile Development". It answers one question that real people ask: *how do I turn my website into an Android app without the browser bar showing?* It names the tool (Capacitor), gives the exact steps, shows the errors people hit and explains how to fix them.

When someone asks an AI assistant that question, the assistant searches, finds pages that answer it directly, and cites the clearest one. A page that answers a precise question is much easier to cite than a page that covers a topic in general.

Google's guide says the same thing in its own words. It says that creating unique, compelling and useful content will likely matter more for your presence in AI search, over time, than anything else in the guide.

For a developer blog, that means:

- **Write about the problem you actually solved.** Use the error message, the version number and the command that fixed it.
- **Put the answer near the top.** Don't make readers, or a crawler, wade through a long introduction.
- **Add what only you know.** Your own numbers, screenshots, mistakes and results are what make a page worth citing over the ten others on the same topic.

### 3. I described who I am and what I do in plain words, everywhere

When ChatGPT recommends a person or a service, it needs to be confident about who you are. I went through my home page, About page and service pages and made sure each one says clearly:

- what I do
- where I'm based
- that I work remotely with clients
- what each service includes and what it costs

No vague taglines. A sentence like "Freelance software developer in Sukkur, Pakistan, building full-stack web apps, smart contracts and AI integrations" is easy to quote. A sentence like "Crafting digital experiences" isn't.

### 4. I added structured data, and kept it honest

I added schema.org data to my home page: a `Person` with my name, job title, location, links to GitHub, LinkedIn and Upwork, and the services I offer. My About page has a `ProfilePage`, and each article has `BlogPosting` data.

To be clear about what this does and doesn't do: Google says structured data is not required for its AI features and that there is no special markup to add. It recommends structured data for rich results, and it insists that the markup match what visitors can actually see on the page. I kept it because it is good SEO hygiene and it costs nothing. I don't believe it is why Gemini linked to me.

### 5. I added an llms.txt file, and here is the honest truth about it

`llms.txt` is a proposed standard: a plain-text file at the root of your site that summarises your pages for AI tools. I generate mine automatically from my résumé, service and blog data, so it stays up to date.

Google's position on it is clear. Its own guide lists llms.txt among the things you **don't** need to appear in generative AI search, together with "AI text files" and other special markup. Google's John Mueller has been blunter still. In mid-2025 he said that no AI system currently uses llms.txt, and he has compared it to the old keywords meta tag. Google's Chrome team does describe the file as useful for AI *agents* that are already browsing your site. But that is about helping an agent find its way around once it's there, not about getting recommended.

So I keep the file, because it took ten minutes and does no harm. But if you read a guide that promises llms.txt will get you into ChatGPT or AI Overviews, be sceptical. Based on what Google says, and on my own small sample, it isn't the reason.

## What I would skip

A lot of "GEO" (generative engine optimisation) and "AEO" (answer engine optimisation) advice online asks you to do extra work that the platforms themselves say doesn't help. Google's guide specifically says you don't need to:

- **Split your content into tiny "chunks" for AI.** Write normal, well-structured articles with clear headings.
- **Rewrite your pages in a special style for AI systems.** Write for people.
- **Create fake mentions of your brand** on other sites to look popular.
- **Over-focus on structured data**, as if markup alone will get you cited.

What's left is less exciting but more reliable. Let crawlers in. Answer real questions clearly. Show your own experience. Keep your pages fast and easy to read.

## How to see AI visitors in your own analytics

You can't improve what you can't see. Most analytics tools record the **referrer**, the site a visitor came from. Look for these names in your referrer report:

| Referrer | Where the visitor came from |
|---|---|
| `chatgpt.com` | ChatGPT (search answers and links) |
| `gemini.google.com` | Google Gemini |
| `perplexity.ai` | Perplexity |
| `copilot.microsoft.com` | Microsoft Copilot |
| `google.com` | Google Search, including AI Overviews |

Some AI tools also add a tag to the link, such as `utm_source=chatgpt.com`, which shows up in your campaign reports.

Two cautions. First, many AI visitors show up as **direct** traffic, with no referrer at all. This happens, for example, when someone copies a link from the chat and pastes it into a new tab. So your real AI traffic is probably a bit higher than your reports show. Second, a visit that lasts one second with no scrolling may not be a person. Some assistants fetch a page to check it before showing it, or the person may have glanced at the page and gone straight back to the chat. Don't celebrate or panic over single visits. Watch the trend over a few months.

On my site, I use Vercel Web Analytics for the totals and a small alert script that pings my phone with the referrer and the page for each visit. That is how I noticed the Gemini visit within seconds of it happening.

## A short checklist

If you want to try this on your own blog this week:

1. **Open your robots.txt.** Make sure Googlebot and OAI-SearchBot aren't blocked, and that the file points to your sitemap.
2. **Check your firewall or bot protection** isn't blocking well-known search crawlers.
3. **Pick your three best articles.** Make sure each one answers a specific question in its title and gives the answer in the first few paragraphs.
4. **Add something only you know** to each one: a number, a screenshot, a mistake you made, a result.
5. **Rewrite your About and service pages** so a stranger, or an AI assistant, could describe you correctly in one sentence.
6. **Add structured data that matches the page**, and validate it.
7. **Add an llms.txt if you like**, but don't expect it to do the work.
8. **Set up a referrer view** in your analytics, and check it once a month.

## The honest conclusion

Two visits from ChatGPT and one from Gemini won't pay anyone's rent. But they show that AI assistants do find and recommend small, independent sites, and that they do it for the same reason Google always has: the page clearly answered the question someone asked.

No file, tag or trick made an AI assistant link to my article. A page that answered one real question clearly did. If you're a developer with a blog, that's good news. You already have the raw material: the problems you've solved this year.

If you'd like help making your own site easier for people, and the AI tools they use, to find and understand, that's part of the [full-stack work I do](/services/full-stack-development) for clients.
