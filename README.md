# DSX Factory Quest

A fourth, independent game combining the architecture puzzles of Factory Builder, the datacenter look and demand-response decisions of Power Quest, and the thermal-path exploration of Cooling Quest.

## Run

Open `index.html` in a modern browser. No build, backend, account or dependency installation is needed. All gameplay works offline; optional Google Fonts fall back to system fonts.

On this Mac:

```sh
open /Users/bschmaus/dsx-factory-quest/index.html
```

Or serve the directory:

```sh
cd /Users/bschmaus/dsx-factory-quest
python3 -m http.server 8080 --bind 127.0.0.1
```

Then visit http://127.0.0.1:8080.

## Three connected experiences

- **Build campaign:** 33 ordered missions covering physical site capacity, GPU cooling, utility cluster, fabric, CSC, data hall management, tenant services, resilience and power coordination. Ghosted management equipment becomes active as its domain is built. Conceptual block placement represents responsibility boundaries, not a literal software installation location.
- **Incident response:** 10 shuffled challenges drawn from operational, resilience, power and cooling scenarios, with at least one cooling, one power and one resilience case in every shift. Some need multiple components in the right order. A prepared factory is available from the start.
- **Power lab:** Send an 8, 25, 40 or 65 MW reduction request from the current synthetic meter reading. Toggle the illustrative MaxLPS efficiency package, adjust DPS budgets, defer Tier 3 / Tier 2 work, or model approved pool drain and shutdown. Compare forecast and observed load while keeping Tier 1 protected. A suggestion is a draft; deployment and meter verification are separate steps.
- **Cooling lab:** Follow nine checkpoints from GPU cold plate through rack return, CDU, facility piping and external heat rejection, then back along cooled supply. Compare chiller-assisted and dry-cooling conditions with an ambient-temperature slider. The trace changes liquid circuits at the CDU; it is not one parcel of water crossing between circuits.

The isometric scene includes three GPU priority pools, separate utility / common services / data-hall control-plane computers, fabric switches, grid supply, operations consoles, a CDU and external cooling equipment. It uses HTML canvas and DOM controls, with animated signals, fans and pipe flow.

## Play

1. Pick a mode and a 30–180 second mission budget.
2. Read the business challenge, select a component block and click its destination label. Desktop drag and drop also works.
3. Follow the next step for cases requiring a coordination chain.
4. Read the business impact and explanation before advancing.

Keys 1–8 select blocks when focus is outside a form control. H reveals a hint. P pauses. In the cooling lab, left/right arrows move between stops. Buttons, inputs and destination labels also work with keyboard focus and Enter/Space.

Correct solutions earn 100 points plus up to 50 time bonus, minus 10 per incorrect connection and 20 for a hint. A timeout earns zero and reveals the answer. Continuing adds reviewed dependencies so the build campaign can proceed; it does not count the timed-out case as solved.

Mission time stops in either lab, the field guide, settings, pause, or after an answer. Hiding the browser pauses an active mission. The Power lab's separate 180-second event clock advances only while that lab is visible and unpaused. Changing the mission budget retains elapsed time. Reduced-motion preference disables animated scene motion.

## Screen layout

The page occupies `100dvh` with no whole-page scrolling. The scene, mission panel and component/control deck remain within the viewport. On desktop, power levers and plant conditions sit in the bottom deck. Smaller screens stack the map and mission panel; long explanations and lab panels may scroll internally. The searchable field guide uses a modal with its own scrolling.

## Source and learning boundaries

The source projects were read/copied and remain separate and untouched:

- `/Users/bschmaus/dsx-power-quest`
- `/Users/bschmaus/dsx-cooling-quest`
- `/Users/bschmaus/dsx-factory-builder`

Component questions inherit Factory Builder's authoring against the **uncommitted** `/Users/bschmaus/dsx-docs` working tree, including `docs/dsx-os/architecture.mdx`. The current working draft was read again for cluster build order. `source-snapshot.json` identifies inherited content provenance and hashes of the reference inputs at creation; it is not a claim that every current document sentence was revalidated. No branch was switched, no reference project edited, and no docs changes committed.

Utility, CSC and data hall management are separate from tenant compute. The data-hall blueprint in the working draft is not an end-to-end validated production runbook. NRO and Recovery are experimental. Recovery describes supported training-job retry and application checkpoint reload. Block destinations for shared operations services are illustrative.

MaxLPS is a framework spanning facility design, dynamic power management and useful-work efficiency. Flex defines an event contract. Exchange carries events. DSX Agent adapts targets to DPS, distinct from a DPS Data Hall Agent. Scheduler deferral and NRO shutdown are an illustrative, operator-authored integration, not a built-in automatic Flex-to-NRO workflow.

The power model is inherited from Power Quest: 100 MW = 78 MW IT + 14 MW cooling + 8 MW other. The efficiency package reduces active IT by 10% and the cooling coefficient by 28% at a pre-engineered operating point. This is neither guaranteed product performance nor an instant physical retrofit. DPS affects eligible T2/T3 active power; scheduling deferral leaves idle power. Shutdown removes idle power after the modeled checkpoint/drain workflow. Tier 1 throughput remains protected. Savings use a single combined calculation, avoiding double counting. Deployment delay is 4 seconds, or 8 with shutdown; the meter settles gradually and must hold below target for 5 simulated seconds. Targets are frozen at request time. The 65 MW request is intentionally infeasible under the allowed policy. Real grid-program compliance needs appropriate meters, reconciliation and program rules.

Cooling follows the prior game's [MaxLPS](https://docs.nvidia.com/dsx/maxlps/overview) and [facilities reference](https://docs.nvidia.com/dsx/facilities-infra/reference-design-overview) sources. The 45°C rack-inlet design point is distinct from GPU temperature. TCS return 55°C, facility return/supply 50/40°C, 5°C approach and ambient thresholds are teaching assumptions. The ambient control changes feasibility guidance, not thermodynamics or the power calculation. Facility water and TCS coolant do not mix at the CDU. A chiller refrigerant circuit is separate and not simulated. The drawing compresses plant equipment and omits other facility cooling paths.

This is a local educational prototype, not an official NVIDIA product interface or live control system.

## Checks

```sh
node --test test.cjs
```

Eight checks cover mission/catalog consistency, build dependency order, completing the campaign, wrong destinations, timeout review, pause/budget behavior, random selection and the protected power floor/savings balance.

`browser-check.cjs` checks real browser interactions, meter verification and viewport fit. It uses the Playwright installation and Chrome path available on the authoring Mac; update those paths for a different development machine. Screenshots are retained as local previews. The browser checks do not require any edits to the reference projects.
