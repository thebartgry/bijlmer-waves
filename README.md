# Bijlmer Waves

Estimates extra crowding at Amsterdam Bijlmer ArenA around events at the Johan Cruijff ArenA, Ziggo Dome and AFAS Live. The graph combines a broad arrival wave before each event with a shorter departure wave after it ends. It uses published schedules and rough crowd sizes. Commuter traffic and service disruptions are outside the model.

Live version:
https://thebartgry.github.io/bijlmer-waves/

## Run

Open `index.html` locally. For GitHub Pages, publish `main` from `/(root)`. No build step or dependencies.

## Update the schedule

Edit `events.js` manually. Copy an existing entry and update:

- `date` — the date doors open (`YYYY-MM-DD`).
- `venue` — `arena`, `ziggo` or `afas`.
- `name`, `doors`, `start`, `end` — use Amsterdam time (`HH:MM`). `start` means headline act or kick-off. An `end` before `start` rolls over to the next day.
- `weight` — relative crowd size. Starting values are 1 for AFAS, 3 for Ziggo and 6 for the ArenA. Adjust per event.
- `source` — link to the venue or promoter’s timetable.
