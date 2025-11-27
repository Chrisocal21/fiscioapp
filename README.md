# SplitNote - Discreet Life Math Assistant

A clean, discreet bill splitting and tip calculator that works like a normal utility app. Built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

### Phase 1 - MVP (✅ Implemented)
- **Even Split Calculator**
  - Input bill total and number of people
  - Tip presets (15%, 18%, 20%, 25%) and custom slider
  - Per-person calculations with rounding options
  - Stealth mode (hides labels like "tip", "bill")
  - Copy results to clipboard

- **My Share Calculator**
  - Calculate your personal share with tax and tip
  - Perfect for when you only want to pay for your items
  - Independent tax rate and tip percentage controls

- **History**
  - Stores last 10 sessions locally (no cloud, no accounts)
  - Add custom labels to sessions
  - Copy session details to share
  - Delete individual sessions

### Coming Soon
- **Phase 2**: Custom amounts per person, quick toggles
- **Phase 3**: Discount calculator, percentage tools
- **Phase 4**: Enhanced sharing, notes

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Storage**: Local Storage (browser-based)
- **State**: React Hooks

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### 📱 Install as Home Screen App

**Session** is a Progressive Web App! You can install it on any device:

- **iOS**: Safari → Share → "Add to Home Screen"
- **Android**: Chrome → Menu → "Install App" 
- **Desktop**: Look for install icon (⊕) in address bar

Works offline, launches like a native app, and keeps all your data private on your device.

[See detailed installation instructions →](./PWA-INSTALL.md)

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
fiscioapp/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles
├── components/
│   ├── AppContainer.tsx    # Main container with navigation
│   ├── BillSplitter.tsx    # Even split calculator
│   ├── MyShareCalculator.tsx # Personal share calculator
│   └── History.tsx         # Session history viewer
├── lib/
│   ├── calculations.ts     # Core calculation utilities
│   └── storage.ts          # Local storage utilities
└── package.json
```

## Design Philosophy

**Discreet & Anxiety-Free**
- Looks like a notes or utility app, not a "help with math" tool
- Stealth mode hides obvious labels
- Muted, professional color scheme
- Fast, one-handed operation

**Privacy-First**
- No accounts or sign-ups
- No cloud sync
- All data stored locally in browser
- No tracking or analytics

**Mobile-Optimized**
- Thumb-friendly touch targets
- Responsive design
- Works offline
- Fast and lightweight

## Usage

### Split a Bill
1. Tap "Split" in bottom navigation
2. Enter the bill total
3. Set number of people
4. Choose or adjust tip percentage
5. View per-person amount
6. Copy or clear when done

### Calculate My Share
1. Tap "My Share" in bottom navigation
2. Enter your subtotal
3. Set tax rate
4. Set tip percentage
5. View your total
6. Copy or clear when done

### View History
1. Tap "History" in bottom navigation
2. See your last 10 calculations
3. Tap a session label to edit it
4. Copy details or delete sessions

### Stealth Mode
- Tap the 🔒 icon in any calculator
- Labels change to neutral terms:
  - "Bill Total" → "Amount A"
  - "Tip" → "Adjustment"
  - "Number of People" → "Count"
  - "Per Person" → "Per Unit"

## Development Roadmap

- [x] Phase 1: Core splitting with tip calculation
- [x] Phase 1: My Share calculator
- [x] Phase 1: History with local storage
- [x] Phase 1: Stealth mode
- [ ] Phase 2: Custom split (uneven amounts)
- [ ] Phase 2: Quick toggles (cover tip, add extra)
- [ ] Phase 3: Discount calculator
- [ ] Phase 3: Percentage tools
- [ ] Phase 4: Enhanced sharing
- [ ] Phase 4: Session notes

## Contributing

This is a personal project, but suggestions are welcome!

## License

MIT License - feel free to use for personal projects.

---

Built with ❤️ for people who hate mental math in public.
