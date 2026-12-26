# Platewise

A free, private food and nutrition tracker that runs entirely in the browser and installs on your phone like an app. Snap your plate, and the app recognises the food **on your device**, estimates portions with the **plate method**, and works out calories, macros, vitamins and minerals from the **UK CoFID** food tables. Daily targets follow **EU (EFSA)** reference values.

No accounts, no servers, no paid APIs. Everything is stored in the browser (IndexedDB).

## Features (v0.1)

- **Snap**: take or pick a photo. MobileCLIP (an image model, run in a Web Worker) compares it with 150 common European foods and dishes and suggests what's on the plate. Tap guesses to add or remove them, or search all ~2,850 CoFID foods.
- **Plate-method portions**: for each food you set how much of the plate it covers and how high it's piled. Grams = plate food area × share × height × typical density. Bowls (size × fill), pieces (count × unit weight) and drinks (ml) are handled too. Each food starts at a typical UK serving.
- **Today**: calories left (target − eaten + exercise), protein/carbs/fat, meals with photos, manual workouts.
- **Insights**: nutrient-balance radar chart against EFSA targets, food suggestions for your lowest nutrients, weight trend, goal progress, daily calorie bars.
- **Calendar**: a month view coloured by on-target / over / well under; tap a day to see it.
- **Profile**: energy target from the Mifflin–St Jeor equation × activity, with a goal-based deficit or surplus; backup/restore to a JSON file.
- **Offline**: installable PWA. The 23 MB model and 14 MB runtime download the first time you open Snap, then stay cached.

## Your data

Everything (profile, meals, photos, weights) is stored in the browser's IndexedDB on the device you use, and nothing is uploaded. Data isn't shared between devices or browsers. Add the app to your home screen and use **Profile → Download backup** now and then; restore the file on a new phone.

## Run it locally

```bash
npm install
npm run data:model   # downloads the MobileCLIP image model into public/models (once)
npm run dev          # http://localhost:5173
```

The nutrition data (`public/data/foods.json`, `labels.json`, `label-embeds.bin`) is committed, so you don't need the raw CoFID file unless you change it.

## Deploy to GitHub Pages

1. Create a GitHub repository and push this folder to its `main` branch.
2. In the repo, go to **Settings → Pages → Build and deployment** and set **Source: GitHub Actions**.
3. Each push to `main` runs `.github/workflows/deploy.yml`, which fetches the model, builds the app and publishes it at `https://<you>.github.io/<repo>/`.

Routes use the URL hash and the build uses relative paths, so any repository name works.

## Changing the food data

- `data-raw/cofid-2021.xlsx`: the CoFID 2021 spreadsheet ([gov.uk](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid)). Not committed.
- `npm run data` rebuilds `foods.json` (from CoFID) and `labels.json` (from `scripts/labels-source.mjs`).
- After adding or renaming recognisable foods, regenerate their embeddings: run `npm run dev`, open `http://localhost:5173/embed.html` and wait for "Done". It writes `public/data/label-embeds.bin`; the text model (~43 MB) is downloaded by the browser for this step only.

## Accuracy notes

- On 15 real meal photos, the correct food was the top guess on 11, and in the top three on most of the rest. Mixed plates (such as a full English) return several foods. Confirm or correct the guesses before logging.
- The quantised 12 MB model was badly wrong, so the app uses the fp16 version (23 MB). It matched the full 45 MB model's top guess on 15 of 15 test photos.
- Portion size is the main source of error with any photo method. Measuring your own plate in Profile, and using "I know the weight" when you can, gives the best results.
- Estimates only, not medical advice.

## Credits and licences

- Nutrition data: McCance and Widdowson's *Composition of Foods Integrated Dataset* (CoFID) 2021, Public Health England — Open Government Licence v3.0.
- Daily targets: EFSA Dietary Reference Values; EU Reference Intakes (Regulation 1169/2011) for limits.
- Recipes: Meal ideas link to recipes on NHS Healthier Families and BBC Good Food. Their terms allow personal use only, so the app links to the pages and never copies recipe text, photos or nutrition figures. Calories shown are our own CoFID estimates.
- Supplement guidance: summarised from NHS website pages (Open Government Licence v3.0).
- Restaurants: © OpenStreetMap contributors (ODbL), via the Overpass and Nominatim APIs.
- Food recognition: MobileCLIP-S0 by Apple (licence in `public/models/Xenova/mobileclip_s0/LICENSE`), ONNX conversion by Xenova, run with Transformers.js / ONNX Runtime Web.
