# AI Value Calculator

A dark, interactive dashboard that shows the business case for AI use cases: what they cost, what they save, and when they pay back.

**[Open the live app](https://ai-value-calculators.netlify.app)**

> All data is fictional and for illustration only.

## Screenshots

**Dashboard**

![Dashboard showing $1.4M NPV, $1.9M 3-year net benefit, 125% ROI and 15-month payback, a yearly chart of benefits and costs, and the use cases ranked by value](docs/dashboard.png)

**One use case**

![Claims triage on the Dashboard, showing $494K NPV, $670K 3-year net benefit, 134% ROI and 16-month payback, a yearly chart of benefits and costs, and a chart ranking which inputs move the result most, led by target adoption](docs/use-case.png)

**Assumptions**

![Assumptions tab with sliders, number boxes and hints for three example use cases, and a button to add more](docs/assumptions.png)

## What it does

- **Assumptions:** adjust people, hours saved, adoption, benefits and costs for each use case. It starts with three examples: FP&A and reporting, claims triage, and contact centre agent assist.
- **Your own use cases:** add, rename or delete them, from one up to eight. Start blank or pick one of eight financial services and insurance templates, each with its own hints under the inputs.
- **Dashboard:** see NPV, 3-year net benefit, ROI, payback and hours saved, for the whole portfolio or one use case.
- **Sensitivity:** see which inputs move a use case's result most when each one changes by 20%.
- **Scenarios:** switch between Worst, Base and Best.
- **Export:** download the inputs and results as a CSV for Excel, or print the Dashboard to one A4 page or PDF.
- **Settings:** edit the scenario multipliers, working weeks per year and discount rate, and choose USD, GBP or EUR (symbol only, values are not converted).

Your numbers are saved only in your own browser. There is no backend.

## Tech stack

- React and Vite
- Tailwind CSS
- Recharts
- Vitest
- Netlify (hosting)

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/charleswheeler-ai/ai-value-calculator.git
cd ai-value-calculator
npm install
npm run dev
```

Then open http://localhost:5173. Run the tests with `npm test`.

The calculations are in [`src/lib/calc.js`](src/lib/calc.js), each covered by tests.

## Built with Claude Code

This project was built with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding tool.
