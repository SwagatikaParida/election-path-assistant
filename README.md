# Election Path Assistant

An interactive, privacy-first web application that helps voters plan their election journey—from registration to results. Built entirely with vanilla HTML, CSS, and JavaScript, this assistant generates personalized timelines, checklists, and guided chat-based planning without any external dependencies or backend services.

## What It Does

- **Personalized Planning:** Answer a few questions (country, region, election type, voter status, voting method) and receive a custom timeline and action checklist.
- **Guided Chat:** Prefer a conversation? Use the built-in step-by-step chat interface to build your plan interactively.
- **Jurisdiction-Aware Deadlines:** Displays region-specific deadlines for voter registration, mail ballot requests, and early voting windows.
- **Save & Export:** Save your plan to browser localStorage, export it as a text checklist, or print a clean summary.
- **Accessibility First:** Includes skip links, ARIA live regions, semantic HTML, and keyboard-friendly controls.

## Tech Stack

| Category | Technology |
|----------|-----------|
| **Markup** | HTML5 (semantic elements, CSP meta tag) |
| **Styling** | Vanilla CSS3 (CSS Grid, Flexbox, custom properties, animations, print styles) |
| **Scripting** | Vanilla ES6+ JavaScript (modular functions, no frameworks) |
| **Fonts** | Local/system font stacks via `@font-face` (no external font services) |
| **Storage** | Browser `localStorage` for plan persistence |
| **Testing** | Browser-based lightweight test harness (`tests.html` + `tests.js`) |
| **Icons** | SVG favicon |

## Project Structure

```
election-process-education/
├── index.html           # Main application UI
├── script.js            # Core logic: timeline rendering, checklist building, chat flow, validation
├── styles.css           # Responsive layout, animations, and theme
├── fonts.css            # Local font-face declarations
├── favicon.svg          # Application icon
├── tests.html           # Browser-based test runner
├── tests.js             # Unit-like tests for checklist and plan validation
└── ANALYSIS_CHECKLIST.md# Code quality, security, and accessibility evaluation criteria
```

## Features

### Form-Driven Planner
- Cascading region dropdown based on country selection
- Dynamic deadline display for selected jurisdiction
- Personalized timeline generation based on voting method
- Context-aware checklist based on voter status

### Guided Chat Interface
- Step-by-step conversational flow
- Syncs choices with the main form in real time
- Option to restart and create a new plan

### Data Coverage
| Country | Regions |
|---------|---------|
| **United States** | California, Texas, New York |
| **Canada** | Ontario, British Columbia |
| **India** | Maharashtra, Karnataka |

### Voting Methods Supported
- In-person on Election Day
- Early in-person voting
- Vote by mail / absentee

### Security & Privacy
- **Content Security Policy (CSP)** implemented via meta tag
- **Safe DOM APIs** used (`textContent` instead of `innerHTML`) to prevent injection
- **Input validation** before loading saved `localStorage` data
- **No external APIs or tracking**—all data stays in the browser

### Accessibility
- Skip link for keyboard navigation
- ARIA live regions for status announcements
- Semantic form labels and fieldsets
- Print-optimized stylesheet for high-clarity output

## Getting Started

No build step or server is required. Simply open `index.html` in any modern web browser:

```bash
# Option 1: Open directly
open index.html

# Option 2: Serve locally (optional)
npx serve .
```

To run tests, open `tests.html` in your browser.

## Testing

A lightweight browser-based test harness validates core logic:

- `buildChecklistItems` — verifies correct item generation for voter status + method combinations
- `isValidPlan` — validates saved plan structure against known dataset entries

Open `tests.html` in your browser to see the test results.

## Design Highlights

- **Glassmorphic UI** with backdrop blur and subtle background glow effects
- **Responsive CSS Grid** layout that adapts from multi-column desktop to single-column mobile
- **Smooth animations** (`@keyframes rise`) for panel entry
- **Custom color palette**: sand, ink, teal, orange, and sky tones

## Future Enhancements

- Expand jurisdiction coverage (additional countries and regions)
- Integrate official election data APIs for real-time deadline updates
- Add multilingual support
- Implement service worker for offline capability

## License

This project is for educational planning purposes. Always confirm exact dates and legal requirements with your local election authority.

## public page 
https://swagatikaparida.github.io/election-path-assistant/
