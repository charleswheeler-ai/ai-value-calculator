# AI Value Calculator

## What it is
A dark, sleek web dashboard showing the business case for AI use cases.
Two tabs: Assumptions and Dashboard, plus a small Settings drawer (gear icon).
Fictional example data only. Never real client or company data.

## Stack
React + Vite + Tailwind CSS + Recharts. No backend. Deployed free on Netlify.
State lives in React and is saved to localStorage.

## Style (look at /design-refs)
- Inspired by Solio / FPL data dashboards: near-black navy background (#0B1020),
  slightly lighter cards (#121A2E), thin subtle borders, lots of space.
- Bright accents: blue (#3B82F6) for benefits, orange (#F97316) for costs,
  green (#22C55E) for positive and red (#EF4444) for negative.
- Big bold numbers for KPIs, small grey uppercase labels.
- Ranked horizontal bar lists like Solio "Teams to target".
- Font: Inter. Rounded corners, subtle hover effects. No clutter.
- Money formatted like $1.2M / $340K. Currency is a setting: USD (default), GBP or EUR. It only changes
  the symbol, never the values. Always format money with useMoney() (src/lib/useMoney.js) or the helpers
  in src/lib/format.js. Never type a currency symbol in a component.
- Dashboard has Export CSV (src/lib/csv.js, plain numbers) and Print / PDF (print styles in src/index.css,
  one A4 landscape page, dark on white). New Dashboard items must also fit on the printed page.

## Use cases (defaults)
1. FP&A and Reporting: variance analysis and commentary
2. Claims triage
3. Contact centre agent assist

Users can add, rename and delete use cases on the Assumptions tab (minimum 1, maximum 8).
The rules are in src/lib/useCases.js. Reset brings back these three.
"Add use case" offers Blank or a template from src/data/templates.js (fictional, illustrative numbers only).
Every use case has the same inputs and maths. Templates only change the hint text shown under the inputs.

## Inputs per use case
people, hoursSavedPerWeek, targetAdoption (%), year1Ramp (% of target reached in Year 1),
loadedHourlyCost ($), qualityBenefitPerYear ($), licencePerUserPerMonth ($),
otherRunningCostPerYear ($), implementationCost ($, one-off)

## Maths (keep ALL of it in src/lib/calc.js, pure functions, no UI code)
- WORKING_WEEKS = 46 (default, editable in Settings)
- adoption Y1 = targetAdoption * year1Ramp; Y2 and Y3 = targetAdoption
- hoursSaved(y) = people * hoursSavedPerWeek * WORKING_WEEKS * adoption(y)
- labourSaving(y) = hoursSaved(y) * loadedHourlyCost
- benefit(y) = labourSaving(y) + qualityBenefitPerYear * adoption(y) / targetAdoption
  (in worst/best, that last targetAdoption is the original input, so quality moves with adoption)
  If people = 0 or targetAdoption = 0, benefit = 0 (no users, no quality benefit)
- runningCost(y) = people * licencePerUserPerMonth * 12 + otherRunningCostPerYear
- net(y) = benefit(y) - runningCost(y); Year 0 = -implementationCost
- 3-yr ROI = (sum benefits Y1-3 - sum costs incl. implementation) / sum costs
- Payback (months) = first month where cumulative net >= 0 (monthly = yearly/12).
  If never within 36 months, show "> 3 yrs". If there is no benefit at all, show "n/a".
- NPV = net(0) + net(1)/(1+rate) + net(2)/(1+rate)^2 + net(3)/(1+rate)^3. Year 0 is not discounted.
  DISCOUNT_RATE = 10% (default, editable in Settings, 0-25%). Excel: =NPV(rate, Y1, Y2, Y3) + Y0
- Scenarios (multipliers, editable in Settings):
  worst: hours x0.7, adoption x0.8, costs x1.2
  base: x1.0
  best: hours x1.2, adoption x1.1 (cap 100%), costs x0.9
- Sensitivity (tornado chart, one use case only): 3-year net benefit (sum of Y0-Y3 nets) with one input
  20% lower, then 20% higher, others unchanged. Starts from the chosen scenario. Biggest swing first.
  Target adoption moves the quality benefit too, and is capped at 100%.
- Portfolio = sum of all use cases (payback, ROI and NPV recalculated on the totals).

## Rules
- Small steps. Explain changes in plain English. I'm a beginner.
- Every function in calc.js has a test (Vitest) with numbers I can check in Excel.
- Never invent extra features without asking.
- Use the maths-check skill (.claude/skills/maths-check) whenever calc.js or any financial formula changes, or when I ask to check the maths. It only checks and reports.
- Before every commit, run the reviewer subagent.
