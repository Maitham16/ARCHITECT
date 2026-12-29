# ARCHITECT

Run the morning commute in Meridian Bay, a 3D city of two islands, 36 blocks and three bridges. Design a city, challenge a local search algorithm to improve it and close one crossing before rush hour. Both plans use the same 1,200 people, departure times, employers and construction budget.

[Get the full source](https://github.com/Maitham16/ARCHITECT/archive/refs/heads/main.zip) · [Get the starter](https://github.com/Maitham16/ARCHITECT/archive/refs/tags/starter.zip)

## Start

Open index.html from the extracted full source in a modern WebGL 2 browser. Three.js is included locally. No server, account, API key or service is required. The starter includes the visual shell and library for the coding film.

For the terminal runs use Node.js 20 or newer. Run `node check.js 0`, `node check.js 1` and `node check.js 30` from the extracted full folder. Run `node --test tests.cjs` to check the model, street capacities and experiment.

## Reproduce the contest

1. Start with **My city**. Press Run and pause around 08:15. The live counters show arrivals and queues at that moment. The bottom table shows the full morning for both plans. Drag to orbit and scroll to zoom.
2. **Step** once. Mean travel time improves, while late arrivals increase from 42 to 56. Press **Optimize to 30**. The round slider lets you examine every saved plan.
3. Switch between My city and AI city. Try Canal and Power. Coral apartment blocks hold 100 people each. Blue towers are offices. Yellow transformers supply power. Red cables run over two blocks.
4. Choose **Rider** and follow commuter 289. The AI plan gives them an 11-minute journey. Close North, then press **Slowest** and **Trace journey**. The same person has a 43-minute trip, with 17 minutes of waiting at D4 alone.
5. Keep North closed and select Center for the AI tram override. Compare the number of late trips. The override only changes the current test. Set it back to As planned before comparing other closures. Selecting another round resets closures and overrides.
6. **Design city** lets you swap lots, choose the narrow crossing, set the wide avenue and move your tram before starting another search. Reset restores the design in the film. Export CSV saves both trip ledgers with zero-based minutes from 08:00 and block coordinates starting at A1 in the northwest.

| Bridge closed | Late in my plan | Late in AI plan | Last in, my plan | Last in, AI plan |
| --- | ---: | ---: | --- | --- |
| None | 42 | 4 | 08:30 | 08:26 |
| North | 237 | 261 | 08:43 | 08:56 |
| Center | 214 | 61 | 08:43 | 08:32 |
| South | 110 | 55 | 08:38 | 08:35 |

Moving the AI tram from North to Center after the north crossing closes brings the count down from 261 to 212. That is a follow-up intervention after seeing the results.

## How it works

The city has 12 apartment blocks, 12 employers, 3 substations, 9 parks, two wide horizontal roads, a wide avenue and an elevated tram. The local optimizer uses seed 17. Each round tries 16 plans with one to three edits based on the current winner. It only accepts a lower score. It never uses the bridge failures when selecting plans. This is a bounded hill-climbing search and can miss better designs.

The score is mean minutes + 0.3 × the 90th percentile + late count / 120 + 0.04 × total cable blocks + 0.5 × long connections. Longer than 15 minutes counts as late. Every apartment and workplace connects to the closest substation by Manhattan distance, with under-canal cables allowed. Runs over two grid blocks count as long. Utility service is a wiring cost model without electrical flow or outages.

Drivers choose a shortest path using uncongested travel times. A wide road takes one minute per block and allows 10 cars each way per minute. A local road takes two minutes and allows 4. A bridge adds a minute. Parking adds two minutes to the last leg. Walking takes three minutes per block. The tram takes one minute per stop plus two minutes to board and admits 18 riders per directed link per minute. Ties favor transit. Arrivals are processed in event order at integer minutes. Everyone chooses their route once after learning about closures. There is no adaptive rerouting, spillback, lane changing or junction conflict model.

Traffic markers interpolate those events. People on the same link may overlap. The water, boats and skyline are illustrative. This is a fictional experiment whose outcome depends on the demand, rules and score.

## Source

- city.js contains assignments, routing, queues, wiring and search.
- harbor.js builds the Three.js scene and interpolates journeys.
- studio.js connects the design controls, replay and export.
- MIT license. The separate Three.js license ships in assets.
