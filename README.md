# 💰 BudgetLens — Expense & Budget Visualizer

A sleek, mobile-friendly web app that helps users track their daily spending, visualize expenses by category, and stay within budget — all from the browser with zero setup.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=flat&logo=chartdotjs&logoColor=white)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [How to Use](#how-to-use)
- [Design System](#design-system)
- [Browser Compatibility](#browser-compatibility)
- [License](#license)

---

## Overview

**BudgetLens** is a client-side expense tracker that runs entirely in the browser. There is no backend, no database, and no account required — all data is stored in your browser's Local Storage. Just open the HTML file and start tracking.

The app provides:
- A quick way to log expenses across three categories
- Real-time visual breakdowns via an interactive doughnut chart
- Monthly summaries for longer-term spending awareness
- A configurable spending limit with visual warnings

---

## Features

### ✏️ Add Expenses
- Input fields for **Item Name**, **Amount ($)**, and **Category**
- Three categories: 🍔 **Food**, 🚗 **Transport**, 🎮 **Fun**
- Form validation ensures all fields are filled — invalid fields shake and highlight in red
- Toast notification confirms each addition

### 📋 Transaction List
- Scrollable list of all recorded transactions
- Each entry displays the item name, amount, category tag, and date
- **Delete** any transaction with a single click (animated slide-out removal)
- **Sort** transactions three ways using the tab bar:
  - **Recent** — newest first (default)
  - **Amount** — highest to lowest
  - **Category** — grouped alphabetically, then by amount

### 💰 Total Balance
- Large, gradient-styled total displayed at the top of the page
- Updates instantly when transactions are added or removed
- Animated "bump" effect on change for visual feedback
- Per-category breakdown chips (Food / Transport / Fun) shown below the total

### ⚠️ Spending Limit
- Set a custom spending limit in the balance card
- When total spending exceeds the limit, a **red warning banner** appears
- Individual transactions that exceed the average per-item threshold get a **red left border** highlight
- Limit value persists across sessions via Local Storage

### 📊 Visual Chart
- Interactive **doughnut chart** powered by [Chart.js](https://www.chartjs.org/)
- Color-coded by category (amber / blue / pink)
- Hover tooltips show exact amount and percentage
- Automatically updates when data changes
- Displays a friendly empty state when no data exists

### 📅 Monthly Summary
- Transactions are automatically grouped by **month and year**
- Each month card shows per-category totals and a grand total
- Most recent month appears first
- Updates in real time as transactions are added/removed

### 🔔 Toast Notifications
- Non-intrusive slide-in notifications for:
  - ✅ Successful additions
  - ❌ Deletions
  - ⚠️ Validation errors
- Auto-dismiss after 2.5 seconds with a smooth exit animation

### 💾 Persistent Storage
- All transactions and the spending limit are saved to **browser Local Storage**
- Data survives page refreshes and browser restarts
- No server, no cookies, no external services

---

## Tech Stack

| Layer     | Technology                  | Purpose                          |
|-----------|-----------------------------|----------------------------------|
| Structure | HTML5                       | Semantic page layout             |
| Styling   | Vanilla CSS                 | Glassmorphism dark theme, responsive design, animations |
| Logic     | Vanilla JavaScript (ES6+)   | CRUD operations, rendering, Local Storage persistence |
| Charting  | Chart.js 4.x (CDN)         | Doughnut chart visualization     |
| Font      | Inter (Google Fonts)        | Clean, modern typography         |

> **No frameworks** (React, Vue, etc.) are used.  
> **No backend** or build tools are required.

---

## Project Structure

```
testtt/
├── index.html        # Main HTML page — app entry point
├── css/
│   └── style.css     # Single stylesheet — design system + all component styles
├── js/
│   └── app.js        # Single script — all application logic
└── README.md         # This file
```

- **1 CSS file** in `css/` — contains design tokens, reset, layout, component styles, animations, and responsive breakpoints.
- **1 JS file** in `js/` — contains state management, Local Storage persistence, DOM rendering, Chart.js integration, form validation, event handling, and toast notifications.

---

## Getting Started

### Prerequisites

- Any modern web browser (Chrome, Firefox, Edge, Safari)
- That's it — no Node.js, no package manager, no build step

### Running the App

1. **Clone or download** this repository
2. **Open `index.html`** in your browser

   - Double-click the file, or
   - Right-click → "Open with" → your browser, or
   - Use a local server (optional):

     ```bash
     # Python 3
     python -m http.server 8080

     # Node.js (npx)
     npx serve .
     ```

3. Start adding expenses!

---

## How to Use

### Adding an Expense

1. Fill in the **Item Name** (e.g., "Coffee")
2. Enter the **Amount** (e.g., `4.50`)
3. Select a **Category** from the dropdown (Food, Transport, or Fun)
4. Click **Add Transaction**
5. The balance, chart, transaction list, and monthly summary all update automatically

### Deleting a Transaction

- Click the 🗑️ button on any transaction row
- The item slides out and is removed from all views and Local Storage

### Sorting Transactions

- Use the tab bar above the transaction list:
  - **Recent** — chronological, newest first
  - **Amount** — descending by dollar amount
  - **Category** — grouped by category name

### Setting a Spending Limit

1. In the balance card, find the **"Spending Limit $"** input
2. Enter your limit (e.g., `500`)
3. If your total spending exceeds this amount:
   - A red **"You've exceeded your spending limit!"** warning appears
   - High-cost transactions are highlighted with a red left border

### Viewing Monthly Summaries

- Scroll to the **Monthly Summary** section at the bottom
- Each card represents one month, showing category breakdowns and a total
- Summaries are generated automatically from your transaction dates

---

## Design System

### Theme

The app uses a **dark glassmorphism** aesthetic with:

- Deep navy background (`#0a0e1a`) with animated gradient blobs
- Semi-transparent frosted-glass cards with `backdrop-filter: blur()`
- Indigo-to-violet accent gradient for interactive elements

### Color Palette

| Token              | Value       | Usage                    |
|--------------------|-------------|--------------------------|
| Background         | `#0a0e1a`   | Page background          |
| Card glass         | `rgba(17,24,39,0.65)` | Card surfaces    |
| Accent primary     | `#6366f1`   | Buttons, highlights      |
| Accent secondary   | `#8b5cf6`   | Gradients                |
| 🍔 Food            | `#f59e0b`   | Amber                    |
| 🚗 Transport       | `#3b82f6`   | Blue                     |
| 🎮 Fun             | `#ec4899`   | Pink                     |
| Danger             | `#ef4444`   | Errors, warnings, delete |

### Typography

- **Font family:** [Inter](https://fonts.google.com/specimen/Inter) (300–800 weights)
- **Scale:** 0.65rem (tags) → 2.75rem (balance display)
- Anti-aliased rendering for crisp text on all platforms

### Animations

| Animation       | Trigger                 | Effect                          |
|-----------------|-------------------------|---------------------------------|
| `fadeSlideDown`  | Page load               | Header slides in from top       |
| `fadeSlideUp`    | Page load / new item    | Cards and items slide in from bottom |
| `bumpScale`      | Balance change          | Balance text scales up briefly  |
| `shake`          | Validation error        | Input field shakes horizontally |
| `slideOutRight`  | Delete transaction      | Item slides off to the right    |
| `toastIn/Out`    | Notifications           | Toast slides in/out from right  |
| `blobFloat`      | Continuous              | Background blobs drift slowly   |

### Responsive Breakpoints

| Breakpoint   | Behavior                                          |
|--------------|---------------------------------------------------|
| `> 768px`    | Two-column grid (form + chart side by side)       |
| `≤ 768px`    | Single-column stack, adjusted font sizes          |
| `≤ 400px`    | Compact padding, smaller icons, vertical limit row|

---

## Browser Compatibility

| Browser          | Supported |
|------------------|-----------|
| Chrome 80+       | ✅        |
| Firefox 78+      | ✅        |
| Edge 80+         | ✅        |
| Safari 13.1+     | ✅        |
| Mobile Chrome     | ✅        |
| Mobile Safari     | ✅        |

> **Note:** `backdrop-filter` requires Safari 13.1+ or Chrome 76+. Older browsers will fall back gracefully to a solid dark background.

---

## License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
