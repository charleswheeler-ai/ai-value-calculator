---
name: maths-check
description: Use whenever src/lib/calc.js or any financial formula changes, or when I ask to check the maths.
---

# Maths check

Check the financial maths and report the results. **Never change anything.**

- Do not edit, create or delete any file, including tests and this skill.
- Do not change an expected number to make a check pass.
- Do not commit or push.
- If a check fails, report it, say where the problem probably is, and stop. Wait for the user to decide.

Run every step, even if an earlier one fails. Explain in plain English: the user is a beginner.

## 1. Run the tests

Run `npm test`. Report pass or fail and how many tests passed. If any failed, name them.

## 2. Re-check the golden test case by hand

| Input | Value |
|---|---|
| People | 50 |
| Hours saved per person per week | 3 |
| Target adoption | 80% |
| Year 1 ramp | 50% |
| Loaded hourly cost | $60 |
| Quality benefit per year | $20,000 |
| Licence per person per month | $30 |
| Other running costs per year | $5,000 |
| Implementation | $40,000 |
| Working weeks | 46 |
| Discount rate | 10% |

Work it out yourself from the formulas in the Maths section of `CLAUDE.md`, before looking at what the code returns. Show the working for each step, so the user can repeat it in Excel:

1. Adoption (Year 1, then Years 2 and 3)
2. Hours saved
3. Labour saving
4. Benefit, including the quality benefit
5. Running cost
6. Net for Years 0 to 3
7. 3-year ROI
8. NPV (in Excel: `=NPV(10%, Y1, Y2, Y3) + Y0`)
9. Sensitivity: the 3-year net benefit with each input 20% lower, then 20% higher

Expected:

| Year 0 | Year 1 | Year 2 | Year 3 | 3-year ROI | NPV at 10% |
|---|---|---|---|---|---|
| -40,000 | 152,600 | 328,200 | 328,200 | 705.5% | 616,548 |

Sensitivity (3-year net benefit is 769,000 before any change), in this order:

| Input | 20% lower | 20% higher |
|---|---|---|
| Target adoption (moves the quality benefit too) | 593,400 | 944,600 |
| Hours saved | 603,400 | 934,600 |
| Hourly cost | 603,400 | 934,600 |
| People | 614,200 | 923,800 |
| Licence cost | 779,800 | 758,200 |
| Quality benefit | 759,000 | 779,000 |
| Implementation cost | 777,000 | 761,000 |
| Other running costs | 772,000 | 766,000 |

Your working and the code (step 3) must both match. If `CLAUDE.md` now gives a different answer from this table, report that as a failure: either the formula or the expected number needs a decision from the user.

## 3. Run the code on the golden case and the edge cases

From the project root, run this in Bash. It only reads files.

```bash
node --input-type=module - <<'EOF'
import { sensitivity, summarise } from './src/lib/calc.js'
import { formatMoney, formatNumber, formatPayback, formatRoi } from './src/lib/format.js'

const golden = {
  people: 50, hoursSavedPerWeek: 3, targetAdoption: 0.8, year1Ramp: 0.5,
  loadedHourlyCost: 60, qualityBenefitPerYear: 20000, licencePerUserPerMonth: 30,
  otherRunningCostPerYear: 5000, implementationCost: 40000,
}
const cases = {
  'golden': {},
  'zero people': { people: 0 },
  'zero adoption': { targetAdoption: 0 },
  'zero implementation': { implementationCost: 0 },
}
const scenario = { hours: 1, adoption: 1, costs: 1 }

for (const [name, change] of Object.entries(cases)) {
  const r = summarise({ ...golden, ...change }, scenario, 46, 0.1)
  const numbers = [r.nets, r.cumulativeNets, r.benefits, r.runningCosts, r.hoursSaved,
    r.totalBenefits, r.totalCosts, r.netValue, r.npv].flat()
  const flexed = sensitivity({ ...golden, ...change }, scenario, 46)
  numbers.push(...flexed.flatMap((row) => [row.down, row.up, row.swing]))
  // ROI and payback may be null on purpose. Anything else must be a real number
  const allReal = numbers.every(Number.isFinite) &&
    [r.roi, r.paybackMonths].every((n) => n === null || Number.isFinite(n))
  const screen = [formatMoney(r.netValue), formatRoi(r.roi), formatPayback(r),
    formatNumber(r.hoursSaved[1]), formatMoney(r.npv), ...r.cumulativeNets.map(formatMoney)]
  const screenClean = !/NaN|Infinity|undefined|null/.test(screen.join(' '))
  console.log(name)
  console.log('  nets:', r.nets.map((n) => Math.round(n * 100) / 100).join(' / '))
  console.log('  roi:', r.roi === null ? null : `${(r.roi * 100).toFixed(1)}%`)
  console.log('  npv:', Math.round(r.npv))
  console.log('  on screen:', screen.slice(0, 5).join(' | '))
  console.log('  all real numbers:', allReal, ' screen clean:', screenClean)
  if (name === 'golden') {
    for (const row of flexed) console.log('  20%:', row.key, Math.round(row.down), '/', Math.round(row.up))
  }
}
EOF
```

Expected:

| Case | Nets, Year 0 to 3 | ROI | NPV | Payback on screen |
|---|---|---|---|---|
| Golden | -40,000 / 152,600 / 328,200 / 328,200 | 705.5% | 616,548 | 4 months |
| Zero people | -40,000 / -5,000 / -5,000 / -5,000 | -100.0% | -52,434 | n/a |
| Zero adoption | -40,000 / -23,000 / -23,000 / -23,000 | -100.0% | -97,198 | n/a |
| Zero implementation | 0 / 152,600 / 328,200 / 328,200 | 1172.5% | 656,548 | 1 month |

For every case, "all real numbers" and "screen clean" must both be `true`. That means no divide-by-zero and no NaN on screen.

This is not a failure:

- The screen rounds ROI to whole percentages, so 705.5% shows as 706%.

If the script can't run, for example because a function was renamed, report the check as failed and say why. Don't fix the code.

## 4. Report

After the working, finish with one short table and a one-line verdict:

| Check | Expected | Actual | Pass/fail |
|---|---|---|---|
| Tests | All pass | | |
| Golden nets, by hand | -40,000 / 152,600 / 328,200 / 328,200 | | |
| Golden nets, code | -40,000 / 152,600 / 328,200 / 328,200 | | |
| Golden 3-year ROI, by hand and code | 705.5% | | |
| Golden NPV at 10%, by hand and code | 616,548 | | |
| Golden sensitivity, by hand and code | 8 rows match, in order | | |
| Zero people | -100.0%, no NaN | | |
| Zero adoption | -100.0%, no NaN | | |
| Zero implementation | 1172.5%, no NaN | | |

Fill in "Actual" only with results from this run, never from memory. For an edge case to pass, its nets, ROI, NPV and payback must all match step 3.
