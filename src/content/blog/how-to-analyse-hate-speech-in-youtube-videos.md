---
title: "How to Analyse Hate Speech in YouTube Videos (Step by Step)"
excerpt: "Text classifiers miss most of what makes a video hateful: who is speaking, whether they're quoting someone, their tone, the language they switch into, and what's on screen. A practical seven-step method, the tools for each step, and the mistakes that lead to wrong conclusions."
category: "ai"
service: "video-sentiment-analysis"
banner: "/images/banner-hate-speech-video.svg"
metaLine: "Applied NLP · Practical Guide"
pubDate: 2026-11-15
stack: ["Whisper", "Speaker Diarization", "NLP Classifiers", "Content Moderation"]
pullQuote: "A model can tell you a sentence sounds hostile. Only a person who has heard the whole clip can tell you whether the speaker meant it."
---

Researchers, newsrooms, brand-safety teams and community moderators all run into the same question sooner or later: *does this video contain hate speech, and where exactly?* For written posts there are plenty of tools. For video, and especially for long, spoken, multilingual video, the job is harder than it looks.

A comment is a few lines of text by one author. A 40-minute YouTube video can have three speakers, switch between Urdu and English mid-sentence, quote an opponent in order to criticise them, and make its point with a symbol on screen rather than a word. Run the auto-captions through a toxicity model and you'll get flags. Many will be wrong, and the most important ones may be missing.

This guide sets out a method that holds up: seven steps, the tools for each, and the places where automated analysis needs a human.

## First, decide what you're looking for

"Hate speech" has no single legal meaning. The United Nations says plainly that "there is no international legal definition for hate speech". Its working definition covers communication that "attacks or uses pejorative or discriminatory language with reference to a person or a group on the basis of who they are", such as their religion, ethnicity, nationality, race, gender or other identity ([UN, Africa Renewal](https://africarenewal.un.org/en/magazine/all-out-fight-against-hate-speech)).

YouTube's own policy protects groups defined by age, caste, ethnicity or race, disability, immigration status, nationality, religion, sex, gender or sexual orientation, veteran status, and victims of major violent events. It also allows exceptions for "educational, documentary, scientific, or artistic context", but warns this "is not a pass to promote hate speech" and that the context must appear in the video itself ([YouTube Help](https://support.google.com/youtube/answer/2801939?hl=en)).

Before you analyse anything, write down your own **rubric**: which groups and which kinds of speech you're measuring (slurs, dehumanising comparisons, calls for exclusion or violence, conspiracy claims about a group), and how you'll treat quotes, news reporting and criticism of institutions or ideas. That last point matters. Criticising a government, a religion's leadership or a political party is not the same as attacking people for who they are, and your analysis should keep them apart.

## Step 1: Get the video, and keep the original

You need the actual audio and video, not just a link. Two practical points:

- **YouTube's official captions API won't give you other people's transcripts.** Downloading caption tracks "requires the user to have permission to edit the video" ([YouTube Data API](https://developers.google.com/youtube/data/reference/rest/v3/captions/download)). Auto-generated captions are also often poor for code-switched speech.
- **Respect YouTube's Terms of Service and copyright.** The cleanest route is working from files you have the right to use: your own uploads, a file supplied by the creator or your client, or material you're permitted to archive for research.

Keep the original file untouched and record its SHA-256 fingerprint. If your findings are ever challenged, you'll need to show that the video you analysed is the same one everyone is discussing. (I've written a separate guide on [checking whether a file has been changed](https://www.doc-notary.com/guides/check-if-a-file-has-been-changed).)

## Step 2: Transcribe, with timestamps

Every later step depends on an accurate, time-stamped transcript. OpenAI's Whisper is the usual starting point. It was trained on 680,000 hours of "multilingual and multitask supervision" ([Radford et al., 2022](https://arxiv.org/abs/2212.04356v1)), and it can both transcribe and translate. The open-source faster-whisper implementation runs it on an ordinary GPU.

Two cautions. Accuracy drops in languages with less training data and in speech that mixes languages, which describes most of what's said on Pakistani and Indian YouTube. And a mistranscribed word can create a "slur" that was never said, or erase one that was. Spot-check the transcript against the audio, especially around anything that gets flagged later.

## Step 3: Work out who said what

Most serious mistakes in video analysis are attribution mistakes. A host reading out an abusive comment in order to condemn it is not saying it themselves. A debate guest isn't responsible for what the other guest said.

**Speaker diarization** splits the audio by voice: who spoke, and when. Common open-source options are pyannote.audio and speaker-embedding clustering with SpeechBrain models. The output lets you attach each transcript segment to "Speaker 1", "Speaker 2" and so on, and then name them.

Go one level further and mark **quotes versus the speaker's own view**. Phrases like "they say that…", "here's a comment we received…" or reading from a screen are clues. Automated tools can suggest this, but it's one of the places where a human reviewer's correction matters most.

## Step 4: Classify each segment

Now score each speaker turn, or each sentence, against your rubric. There are three main kinds of tool:

- **Toxicity classifiers** such as Detoxify, trained on Jigsaw's toxic-comment datasets. Useful and fast, but read the warnings. Its multilingual model covers English, French, Spanish, Italian, Portuguese, Turkish and Russian only, and its authors note that text containing profanity is likely to be flagged "regardless of the tone or the intent of the author", which "could present some biases towards already vulnerable minority groups" ([Detoxify](https://pypi.org/project/detoxify/)).
- **Zero-shot classifiers** (for example DeBERTa-based natural language inference models), which let you score text against your own labels, such as *misogyny*, *antisemitism* or *Islamophobia*, without training a model for each.
- **Lexicons** for the languages your models don't cover well. For Urdu, Punjabi and Roman Urdu, a curated list of slurs and coded terms often catches what general-purpose models miss.

If you've used Google's Perspective API for this in the past, plan around it: it shuts down on 31 December 2026, and stopped accepting new requests in February 2026 ([Stream](https://getstream.io/blog/perspective-api-alternative/)).

## Step 5: Look and listen beyond the words

Video carries meaning that a transcript loses:

- **Tone of voice.** The same sentence can be a joke, a threat or sarcasm. Speech-emotion models can flag anger or contempt in the audio, but treat them as hints, not verdicts.
- **What's on screen.** Hate symbols, captions burned into the frame, memes and images can carry the message while the speaker says something neutral. Sampling frames, say one per second, and scoring them with an image model such as CLIP finds moments worth checking.
- **Faces.** Expression analysis exists, but it's the least reliable signal here. Never base a finding on it alone.

## Step 6: Put a person in the loop

Automated classifiers make systematic mistakes, not random ones. A widely cited study found that tweets written in African American English were "up to two times more likely to be labelled as offensive" by models trained on popular datasets ([Sap et al., 2019](https://aclanthology.org/P19-1163/)). The same pattern shows up wherever a dialect, a reclaimed word or a minority language is under-represented in training data.

So treat model output as a **list of moments to review**, not a list of conclusions. A reviewer should listen to each flagged moment in context, at least 30 seconds either side, and decide:

- Is it really hostile to a group, or criticism of an idea, a policy or an institution?
- Is the speaker endorsing it, quoting it, reporting it or rebutting it?
- Was the transcript right?

Record the reviewer's decision next to the model's score. Disagreements between the two are often the most interesting part of the analysis.

## Step 7: Report it so others can check it

A good report lets a sceptical reader verify every claim. For each finding, include:

- the **timestamp**, ideally a link that opens the video at that second;
- **who** said it, and whether it was their own view or a quote;
- the **exact words**, in the original language and in translation;
- the **category** from your rubric, the model's confidence and the reviewer's decision.

Add a short summary, such as how many minutes were analysed and how many moments were confirmed in each category, and state the limits: which languages were well covered, where transcription was uncertain, and what was out of scope. Describe what was said, not what kind of person said it. "At 12:41, Speaker 2 calls migrants 'vermin'" is evidence. "The speaker is a bigot" is an opinion.

## Common mistakes

- Running a toxicity model over auto-captions and counting the flags.
- Treating quotes and news reporting as endorsement.
- Mixing up criticism of institutions or beliefs with attacks on people.
- Trusting a model in a language it wasn't trained on.
- Losing track of the original file, so findings can't be tied to a specific version of the video.
- Reporting scores without a human decision.

## Doing it at scale

You can build this pipeline yourself from the open-source tools above: faster-whisper, a diarization model, a couple of classifiers, a frame sampler and a simple review interface. Expect most of the effort to go into the review interface and into checking languages your models handle poorly.

I built a version of this pipeline, **Spectra**, for my own analysis work. It's designed for Urdu, Punjabi, Roman Urdu, Hindi and English, separates speakers, distinguishes quotes from a speaker's own view, scores more than 50 categories, checks the audio and the frames as well as the words, and produces a report where every flag links to the exact second for a human reviewer to confirm. It isn't a public tool: I run analyses as a service for newsrooms, researchers and brand-safety teams. If that would help your work, the [video sentiment and hate-speech analysis service page](/services/video-sentiment-analysis) explains how it works.

Whichever tools you use, the method matters more than the model. Define what you're measuring, keep the original, get attribution right, and let a person make the final call.

*This article explains a research and moderation method. It isn't legal advice: whether particular speech is unlawful depends on the country and the context.*
