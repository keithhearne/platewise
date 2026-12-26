# Backlog

Ideas for later development of the calorie & nutrition tracker. Not scheduled yet.

## Ideas

### Nearby restaurant dishes that fill your nutrient gaps
**Added:** 2026-12-26 · **Status:** partly built — v1 "Eat out" tab in *Meeting your targets* matches nearby OpenStreetMap restaurants by cuisine type. Still to do: real menu/dish-level matching (needs a menu data source).

Suggest dishes at nearby restaurants that would help cover what you're currently low on, based on the nutrient balance (radar chart) on the Profile & insights screen.

- **Input:** the 7-day nutrient averages vs targets (e.g. vitamin D 42%, fibre 58%, magnesium 64%) plus calories/macros left for today.
- **Location:** browser geolocation (asked only when the feature is used), or a typed postcode/city.
- **Finding places:** a places/maps API (e.g. Google Places, Foursquare, or OpenStreetMap via Overpass for a free option) to list nearby restaurants and cuisines.
- **Matching dishes:** menus are rarely available as data, so likely match on cuisine and typical dishes (e.g. low vitamin D → sushi/salmon dishes, low fibre → lentil dal, bean burritos), with the AI model ranking options against the gaps and remaining calories.
- **UI:** a "Eat out smarter" card under the radar chart: dish, restaurant, distance, estimated kcal and which gaps it helps ("+35% vitamin D").
- **Open questions:** which places API (cost, keys on a static GitHub Pages site may need a small proxy); how to handle menu data; privacy of location (keep it on-device, never store it).

### Connect Strava / Samsung Health for workouts and calories burned
**Added:** 2026-12-26 · **Status:** idea

Pull in workouts and runs automatically so "calories burned" on the Today screen isn't typed by hand.

- **What it brings in:** each activity's type, date/time, duration, distance and active calories; added to that day's "burned" total and shown on the calendar day view.
- **Strava:** has a free public API with OAuth sign-in ("Connect with Strava"), giving activities with calories/kilojoules. The OAuth token exchange needs a client secret, so a static GitHub Pages app would need a tiny free proxy (e.g. a Cloudflare Worker) to hold it. Watch Strava's API rate limits and branding rules.
- **Samsung Health:** has no web API; its data is only reachable from an Android app (Samsung Health Data SDK, or Android Health Connect, which Samsung Health syncs to). Options: a small Android companion app/wrapper, or importing an exported file. Easiest route may be to sync Samsung Health → Strava and use the Strava connection.
- **Avoid double counting:** use active calories only (not resting), since the daily target already includes resting burn; let the user choose whether exercise calories add to the day's budget.
- **Open questions:** proxy hosting; how often to sync (on app open vs manual button); handling the same workout arriving from two sources.
