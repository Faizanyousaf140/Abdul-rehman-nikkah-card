# Nikkah invitation

A mobile-first Nikkah invitation website in ivory and gold with rose corners. Guests see a **Tap to open** cover first. Tapping it starts the nasheed (`public/audio/nasheed.mp3`, Muhammad Al Muqit's *Wedding*) with a 2-second fade-in, opens the cover, and reveals the invitation: names, verse, invitation text, the scratch-to-reveal date, a live countdown, the schedule, the venue, contact and calendar buttons, the closing line, and the "With Love From The Family" section.

## Run locally

Use Node.js 22 or later and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Use `npm run build` and `npm start` to preview the production build.

## Edit the invitation

Every guest-facing detail lives in [`invitation.ts`](invitation.ts). Values still waiting to be filled in are written in square brackets, such as `[CITY]`, in the `details` block at the top of that file. Run `npm run check:ready` to list anything still missing.

- **Date and times:** Friday, 25 December 2026. Nikkah at 3:00 PM and Lunch at 3:30 PM, Pakistan time. `details.endTime` (24-hour `HH:MM`) is optional; it is empty, so the calendar entry has no end time.
- **Venue:** Hakeem House, Umer Street #7, 208 Chak Road, Kashmir Pul, Canal Road. Set `details.city` and `details.mapsUrl`, which must be a Google Maps link.
- **Contact:** `details.contactName` and `details.contactPhone`. The phone number becomes a tap-to-call link.
- **Family section (optional):** `details.family` lists family members, brothers and sisters, one name per entry. Empty groups are hidden, and the section is hidden when all three are empty.
- **Web address:** `details.siteUrl` (https://dr-abdul-rehman-nikkah-card.vercel.app) sets the page address, the canonical address and the link-preview image address. No other domain is used.
- **Animations:** `details.animations` turns the scroll animations on or off.
- Use **Print or save as PDF** for an A4 copy. Enable background graphics and turn off the browser's headers and footers.

## Sending the cards

Add a guest name with `?to=Uncle%20Imran`. The page then shows a personal greeting, and the link preview uses the couple's names.

For a local batch, create `guests.csv` with `name,phone,lang` columns, where `lang` is optional. The links use the web address from `details.siteUrl`. Set the family-approved `guestMessageTemplate` in the configuration or pass it with `INVITATION_MESSAGE_TEMPLATE`. Include `{link}` and optionally `{name}`. Run `npm run make:links` to write `guests-output.csv` and print the results. Both default CSV paths are ignored by Git.

WhatsApp may keep an old link preview in its cache. To force a fresh preview, share the URL with a new query parameter such as `?v=2`.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
npm run check:ready
```

See [QA.md](QA.md) for the phone test checklist.

## Artwork

The floral corner artwork was made with the built-in ImageGen tool. [`rose-corner.webp`](public/art/rose-corner.webp) is the transparent web asset, [`rose-social.png`](public/art/rose-social.png) is the smaller rendition used for the share preview, and [`icon.png`](app/icon.png) is a crop of the main rose.

The welcome photography was made with the built-in ImageGen tool and saved as [`welcome-ivory.webp`](public/art/welcome-ivory.webp) and [`welcome-ivory-mobile.webp`](public/art/welcome-ivory-mobile.webp).

<details>
<summary>Welcome photography prompt</summary>

Create an original photorealistic fine-art editorial backdrop for a light, airy luxury Pakistani Muslim wedding stationery website welcome. Wide landscape photograph with a front-on flat-lay feel, warm luminous ivory cotton rag invitation paper occupying the whole image, subtly fibrous paper grain and a few softly shadowed folds of champagne-ivory organza, a sparse cluster of pale blush garden roses with delicate muted olive greenery touching the upper left corner and a second sparse spray touching the lower right. Refined soft golden morning daylight, rich paper texture, pale rose / cream / warm biscuit palette that stays light across the entire composition, soft shadows, restrained premium wedding stationery editorial art direction. The middle two thirds should be quiet warm off-white negative space suitable for deep wine-colored live type and a separate ivory envelope, with the main rose branches intentionally confined to opposite outer corners. Let a few tiny blush petals and leaves be visible in the left central third so a narrow portrait crop can still show a hint of flowers. No people, no writing, no text, no logos, no numbers, no envelope, no wax seal, no graphic frame, no hard shadows, no dark backdrop.

</details>

<details>
<summary>ImageGen prompt</summary>

Create one isolated transparent PNG botanical corner ornament for a luxury Pakistani Muslim Nikkah invitation. A delicate antique botanical engraving with subtle watercolor washes, seen flat-on like fine stationery artwork. A small fully open dusty burgundy damask rose anchors the TOP LEFT corner, with two pale dusty blush rosebuds, restrained muted olive leaves, and fine antique champagne-gold stems and little tendrils that sweep outward in an elegant L shape along the top edge toward the right and along the left edge downward. Open, airy, precise, asymmetrical arrangement, with individual engraved petal and leaf lines and a gracefully curling silhouette. Concentrate the flowers in the upper left third, taper the fine stems along the top and left, and leave the center and lower right truly empty and transparent for live text. Place the entire artwork a little inside the top and left edges so no part is clipped. The artwork will be used small as a corner flourish on warm ivory paper and should retain its silhouette and shape. Square canvas, genuine clear alpha background. No text, no letters, no monograms, no border, no frame, no religious symbols, no envelope, no shadows, and no paper backdrop.

</details>
