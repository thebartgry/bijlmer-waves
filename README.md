# Bijlmer Waves

A small GitHub Pages website for exploring event-related crowd waves at Amsterdam Bijlmer ArenA. Open the extracted index.html in your browser to try it. Select a date. Match the shaded bands to the colour swatches in the timetable. The red line shows the current Amsterdam time while it falls within the selected plot, including its hours after midnight. The dot sits on the total forecast curve.

## Put it on GitHub

1. Unzip the download on your computer. You should see index.html, style.css, app.js, events.js and README.md together.
2. Sign in at [GitHub](https://github.com/new). Create a public repository named **bijlmer-waves**. Leave **Add README** off because this package includes one. Click **Create repository**.
3. On the empty repository page, click **uploading an existing file**. Drag the five extracted files onto the upload area. Upload the individual files so index.html appears on the first screen of the repository. Click **Commit changes** to save them.
4. Open **Settings → Pages** in that repository. Under **Build and deployment**, set **Source** to **Deploy from a branch**. Choose **main** (or the branch containing your uploaded files), choose **/(root)** and click **Save**.
5. Give GitHub up to ten minutes, refresh **Settings → Pages** and click **Visit site**. For a repository named bijlmer-waves the normal address is https://YOUR-USERNAME.github.io/bijlmer-waves/.
6. If the page gives a 404, check the **Actions** tab for a completed Pages deployment. Check that the selected branch has a lowercase index.html directly at its top level. If only a ZIP or folder appears there, upload the extracted files directly.

[GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Update the schedule

Open events.js in the repository's **Code** tab and click the pencil icon. Each block between braces represents one event. The opening and closing lines of the file stay in place. To add a performance, copy a whole block, paste it inside the square brackets, and separate it from its neighbour with a comma. Duplicate a block with its comma if pasting above an existing block. Click **Commit changes**, choose your publishing branch and confirm. GitHub republishes the site.

- Use the date when doors open, in YYYY-MM-DD format, and Amsterdam times in 24-hour HH:MM format. An end time earlier than the start rolls over to the next day on that event date's graph. The chart uses local clock time. Avoid events spanning the daylight-saving clock change for this pilot.
- Use arena, ziggo or afas for the venue. Start is the headline act or kick-off, and end is the expected finish. Put each time and text field inside double quotation marks.
- Use a positive number for weight. The examples use 1 for AFAS, 3 for Ziggo and 6 for the stadium as rough relative sizes. These are adjustable assumptions. A smaller stadium event can have a lower weight.
- Paste the link to the published timetable into source. The event name on the page links back to it. Remove a cancelled event's block or change its date if it is rescheduled. Save changes near show day if the promoter revises the timetable.
- Dates appear in the menu automatically. The pilot opens an active forecast, then falls back to today or the next listed date. After the last scheduled date it opens the most recent forecast. Only manually listed events contribute to the graph.

## Files and model

| File | Purpose |
| --- | --- |
| events.js | The schedule you maintain |
| index.html | Page structure |
| style.css | Colours, layout and typography |
| app.js | Date selection, wave model and interactive chart |
| README.md | These instructions |

All files are served directly. The pilot runs locally and on GitHub Pages without installing software, registering an API key or running a server. It has no automatic event feed.

Each event generates two smooth waves, one as people arrive and one as they leave. They carry the same total weight, and the shorter departure window produces a higher peak. The return wave starts after an assumed walk of 3 minutes from AFAS, 9 from the stadium or 10 from Ziggo, peaks 15 minutes later and tapers back to zero. Wave widths and venue weights are illustrative. Zero means no contribution from the selected events. The graph samples every five minutes and uses the same scale for all loaded dates. It estimates event traffic through the station, excluding normal commuter traffic and changes to rail service.

Event sources are linked in the app. The initial schedules were checked on 30 November 2026. Cup extra time and encores can shift the departure wave.
