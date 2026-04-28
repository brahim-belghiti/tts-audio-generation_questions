# TTS Audio Generator — PolyCode

A React/TypeScript tool built to automate the bulk generation of audio files for **PolyCode**, a French driving school LMS (Code de la Route) supporting content in 9 languages.

Instead of manually submitting each question and explanation to a TTS tool one by one, this app automates the full pipeline: import a CSV, validate the data, format the text, call the TTSMaker API in sequence, and download every MP3 file automatically.

---

## The problem it solves

PolyCode delivers driving exam content across 9 languages. Each question requires two audio files: one for the question itself, one for the explanation. Doing this manually for hundreds of questions per language was unsustainable.

This tool reduces that work to three steps: upload the CSV, enter your API key, click Start.

---

## Features

- **CSV import** — paste in your question spreadsheet and preview the parsed data before generating anything
- **4 question format scenarios** handled automatically:
  - Regular question with options A–D
  - Two-variant question (two sub-questions, each with their own options)
  - Question with image/video (options only, no text)
  - Mixed formats
- **Smart text formatting** — injects TTS pause markers (`[[break=Xms]]`) between question text and options for natural-sounding narration
- **Batch generation** with real-time progress bar and pause/resume control
- **Rate limiting** — enforces 1.2 s between API calls to stay within TTSMaker limits
- **Per-file error handling** — failed files are logged without stopping the rest of the batch
- **Auto-download** — each MP3 is saved as `{id}_{type}_{lang}.mp3` (e.g. `Q042_question_fr.mp3`)
- **Voice browser** — fetch and select from all available voices for a given language

---

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- PapaParse (CSV parsing)
- TTSMaker API v2

---

## Getting started

```bash
npm install
npm run dev
```

You need a [TTSMaker API key](https://ttsmaker.com) to generate audio.

---

## CSV format

The input CSV must include the following columns:

| Column | Description |
|---|---|
| `ID (Question)` | Unique question identifier |
| `Language` | Language code |
| `Category` | Question category |
| `Question` | Main question text (optional if sub-questions present) |
| `First sub-question` | First sub-question (two-variant questions) |
| `Second sub-question` | Second sub-question (two-variant questions) |
| `Option A` – `Option D` | Answer options |
| `Correct Answers` | Correct option(s) |
| `Explanation` | Answer explanation (required) |
| `Have 2 variants` | `yes` / `no` |
| `Question Image` | Image filename (optional) |
| `Question Video` | Video filename (optional) |

---

## Output

Each question generates two files:

```
{ID}_question_{lang}.mp3
{ID}_explanation_{lang}.mp3
```

Example: `Q042_question_fr.mp3`, `Q042_explanation_fr.mp3`

---

## Context

This tool was built as a standalone internal utility to support **PolyCode**, a full-stack LMS built with Laravel covering the French driving license exam (Code de la Route) with multilingual support across 9 languages.
