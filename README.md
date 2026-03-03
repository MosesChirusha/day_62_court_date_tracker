# Day 62: Court Date Tracker (Governance)

A simple but powerful tool to help individuals track upcoming court appearances and prepare with a built‑in checklist. Never miss a court date again.

## Overview

**Day 62** of the 90 Days Challenge addresses a critical issue in governance and access to justice: **missing court appearances**. When individuals fail to appear in court, the consequences can be severe – arrest warrants, case dismissals, or unfavorable judgments. Yet many people miss their dates simply because they forget, lose track of paperwork, or feel unprepared.

This project provides a **court date tracker with built‑in preparation checklist** that helps users:
- Store all upcoming court dates in one place
- See live countdowns to each appearance
- Track preparation tasks with a persistent checklist
- Access their information even offline

The tool is designed for anyone navigating the legal system – whether as a defendant, plaintiff, witness, or legal aid client. It runs entirely in the browser, saves data locally, and requires no internet connection after the first load.

## Features

### Core Functionality
- **Add Court Dates** – Enter case name, date/time, location, and optional notes.
- **Live Countdowns** – Shows days/hours remaining; highlights urgent dates (today) and overdue appearances.
- **Preparation Checklist** – Six standard tasks appear for every case (e.g., gather documents, confirm location).
- **Persistent State** – All dates and checklist progress are saved in `localStorage`.
- **Sorting** – Upcoming dates are automatically sorted with the closest first.
- **Delete Option** – Remove past or canceled dates with one click.

### User Experience
- **Clean, Professional UI** – Trustworthy blue tones and rounded cards.
- **Mobile‑Responsive** – Works on phones, tablets, and desktops.
- **Offline Ready** – No internet needed after first load.
- **No Accounts or Tracking** – Complete privacy; data never leaves the browser.

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **HTML5** | Structure and semantics |
| **CSS3** | Styling, responsive layout, cards, badges |
| **Vanilla JavaScript** | All logic: adding, deleting, countdown calculations, checklist handling, localStorage |
| **localStorage** | Persistent client‑side storage |

The entire application is a single HTML file – no frameworks, no dependencies, no build steps.