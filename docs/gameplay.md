# Gameplay study: Classic and Stack 3D

This is a rules analysis and simulation of v2.0 against v2.1, not a player survey.
The goal is a first purchase in a few seconds, a visible reason to continue
and a useful choice between relaxed tapping and timed play.

## What changed and why

- **Onboarding:** The shop used to be the only immediate target. Both modes
  now show a named stage, current count, target and first-clear payout. A
  pointer costs 10. The first bonus alone pays for it in either mode.
- **Classic:** The one-second combo rewards quick taps, but players who pause
  should have an alternative. Every 20th lifetime tap multiplies its normal
  value by 1 plus the stages already cleared. Charge does not expire.
  This stacks with combo and prestige. The ring and text show the next charge.
- **Stack:** Each successful drop cuts off overhang. Precise hits within five
  units of center, with positive overlap, pay triple and restore up to six
  units along the moving axis. The center guide uses the same offset as
  collision detection. Speed changes at stage boundaries instead of every drop.
- **Recovery:** A miss keeps the bank and best height. Replay pays ordinary
  layer rewards, not first-clear bonuses. Switching modes saves the last
  completed layer and returns paused. Classic stages and best height survive
  prestige. Older saves start at their recorded counts without retroactive payouts.
- **Long-term play:** After the sixth clear, power taps are ×7 and Stack
  continues at a 780 ms crossing. Shop production, trophies and prestige remain
  useful. Stage bonuses alone cannot unlock prestige at one million Oreos.

## Pacing and economy

Each listed bonus is paid once **in each mode**. Banks are cumulative from
zero, with no purchases, automation, golden cookies or prestige. Classic assumes
three taps per second with an uninterrupted combo. Stack assumes perfect drops
on the first center crossing, excluding human reaction time and rendering delays.

| Stage | Bonus | Classic taps | Seconds / bank | Stack layers | Crossing | Seconds / bank |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First batch | 10 | 10 | 3.3 / 25 | 3 | 1,900 ms | 2.85 / 28 |
| Cream valley | 35 | 35 | 11.7 / 153 | 6 | 1,700 ms | 5.40 / 108 |
| Cocoa cliffs | 75 | 80 | 26.7 / 466 | 10 | 1,500 ms | 8.40 / 285 |
| Sugar summit | 150 | 160 | 53.3 / 1,076 | 15 | 1,300 ms | 11.65 / 630 |
| Midnight orbit | 300 | 300 | 100 / 2,216 | 21 | 1,100 ms | 14.95 / 1,263 |
| Cookie cosmos | 600 | 500 | 166.7 / 4,066 | 28 | 900 ms | 18.10 / 2,388 |

Classic previously yielded 2,415 at 500 uninterrupted taps. The additional
1,651 includes 1,170 in stage payouts. Stack has a higher ideal short-run
rate but requires precision. The first four gadgets cost 10, 100, 250 and
1,000 before inflation. Saving rather than buying is a real choice: at base
rates the pointer pays back after 100 seconds and the factory after 20.

## Stack timing experiment

For each error bound and ruleset, run 1,000 towers to a miss or 60 layers.
Start with seed 29 per group. For every drop, set
`seed = seed * 16807 % 2147483647`, then evaluate `sweep` at half the crossing
time plus `(2 * seed / 2147483647 - 1) * bound`. Feed the offset into
`dropLayer`. The baseline is commit `7f22a64` (no repair, crossing decreases
65 ms per layer from 1,900 to 680 ms). The updated rules are in
[tower.js](../src/modes/stack/tower.js) and [stages.js](../src/utils/stages.js).

| Uniform error | Median height, old → new | Reached 21, old → new | Reached 28, old → new |
| --- | ---: | ---: | ---: |
| ±60 ms | 60 → 60 | 1,000 → 1,000 | 1,000 → 1,000 |
| ±120 ms | 28 → 47 | 999 → 1,000 | 561 → 1,000 |
| ±200 ms | 19 → 24 | 202 → 851 | 2 → 256 |

The new curve gives less precise inputs more chances to recover without
making the final target automatic in the widest-error group. The model assumes
independent errors, no missed inputs and no learning. It does not measure
retention, accessibility or actual device latency. The cap hides the skilled
end of the distribution. A useful next playtest would compare first purchase
time, early misses and successful mode resumes on touch and keyboard.
