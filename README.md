<p align="center">
  <img src="docs/images/agrisense.svg" width="100%" alt="AgriSense. Should I water today? Look up first. A row of young plants, with sun on one side and a rain cloud on the other.">
</p>

<h3 align="center">Water this morning, and it may rain by lunch. AgriSense checks the weather and tells a farmer, in plain words.</h3>

<h2 align="center"><a href="https://agrisense-farm-orpin.vercel.app">🌱 Try it now</a></h2>

<p align="center">Nothing to install, and no account. Tap <b>See a sample farm</b>.</p>

<p align="center">
  <a href="#play-run-the-farm-for-a-day">Run the farm for a day</a> &nbsp;·&nbsp;
  <a href="#what-it-does">What it does</a> &nbsp;·&nbsp;
  <a href="#run-it">Run it</a> &nbsp;·&nbsp;
  <a href="#good-to-know">Good to know</a>
</p>

A weather app says "wind 24 km/h". A farmer needs to know: *do I spray today or not?*

AgriSense turns the live forecast into a yes or no, in English and Malayalam. It also keeps a notebook: your land, the work you did, and what's due next.

**It tells you what it knows, and says so when it doesn't.**

![AgriSense answering "Should I water today?" next to today's weather and reminders](docs/images/ask.png)

## Play: run the farm for a day

It's 6 a.m. Make your choice, then click to see what AgriSense would say.

<details>
<summary>💧 <b>The soil looks dry. Heavy rain is likely tomorrow. Do you water?</b></summary>
<br>

**Hold off.** The sky is about to do it for free, and you save the water, the power and the morning.
</details>

<details>
<summary>🌬️ <b>You want to spray. The wind is 24 km/h. Do you start?</b></summary>
<br>

**Not now.** Most of it will land on your neighbour's field, or on you. AgriSense says no from 15 km/h up.
</details>

<details>
<summary>🌧️ <b>The forecast says 20% chance of a big storm. Do you cancel everything?</b></summary>
<br>

**No.** It's possible, but not likely. AgriSense only says "rain is coming" when the chance is 60% or more.
</details>

<details>
<summary>🍃 <b>The leaves have yellow spots. What should you spray?</b></summary>
<br>

**AgriSense won't guess.** It tells you to ask your Krishi Bhavan or a local farm officer. A wrong answer here could cost a whole crop.
</details>

## What it does

| | |
|---|---|
| ☀️ **Today** | Live weather, turned into advice on watering, spraying and heat, in English and Malayalam. |
| 💬 **Ask** | Tap a question, type it, or say it in Malayalam. |
| 🌾 **My land** | Your fields, their size and crop. Drag a finger to mark how much is planted. |
| 📓 **Work diary** | What you did and when, with photos. |
| ⏰ **Reminders** | What's due next, and what's late. |

![The My land page, with a grid showing how much of a field is planted](docs/images/land.png)

<details>
<summary><b>See it on a phone</b></summary>
<br>

<p align="center"><img src="docs/images/phone.png" width="320" alt="AgriSense on a phone, with today's weather and advice at the top"></p>
</details>

## Run it

To run your own copy, you need [Node.js](https://nodejs.org) 20 or newer.

**1. Download it.** On this page click the green **Code** button, then **Download ZIP**. Unzip it.

**2. Open a terminal in that folder.** On Windows, open the unzipped folder that has `README.md` in it, click the address bar, type `powershell` and press Enter.

**3. Type these lines**, one at a time:

```bash
npm ci
npm run dev
```

**4. Open http://localhost:3000** 🎉 Keep the terminal open while you use it.

**Next time**, you only need the last line.

<details>
<summary><b>🩹 Something isn't working</b></summary>
<br>

- **"npm is not recognized":** install Node.js, then open a new terminal.
- **"running scripts is disabled on this system":** type `npm.cmd` instead of `npm`.
- **"The weather isn't available":** check your internet connection. The notebook works without it.
- **No microphone button:** your browser can't turn speech into text. Chrome and Edge usually can.
</details>

## Good to know

- **It's a student project,** made for Smart India Hackathon 2025. It isn't an official farming service.
- **There's no AI in it yet.** The advice comes from a few simple rules about rain, wind and heat, and the answers come from your own notes.
- **It's a rule of thumb, not an expert.** It doesn't know your soil or your crop's age. You know your field best.
- **No account and no password.** What you write stays in your browser. Clearing your browser's data removes it.
- **Two things do leave your device.** Your place, rounded to about a kilometre, goes to [Open-Meteo](https://open-meteo.com) to get the weather. If you use the microphone, your browser's own speech service hears it.
- **Reminders wait for you.** You see them when you open AgriSense. It can't send a message to your phone.

<details>
<summary><b>For developers</b></summary>
<br>

Next.js, React, TypeScript and Tailwind, built as plain files with no server. The advice rules and their numbers are in [`src/lib/weather.ts`](src/lib/weather.ts), the answers in [`src/lib/answers.ts`](src/lib/answers.ts), and the saved notebook in [`src/lib/farm.ts`](src/lib/farm.ts).

`npm run build` makes the website in `out/`. `npm test` runs the tests, and needs Node.js 24 or newer. Open-Meteo is free for non-commercial use.
</details>
