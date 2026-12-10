# Baraat invitation

A mobile-first Baraat and Nikah invitation for Raza and Zunaira. The R & Z seal opens the envelope and takes guests to the verse, date, venue, schedule, and contact details. Guests can also scroll directly to the invitation. **Show date** is available alongside the scratch panel, and the printed card displays the date directly.

Opening the envelope starts a gentle recording of the closing blessings from Muhammad Al Muqit's *Wedding*. The 38-second nasheed fades in and has a mute control. Its AAC and MP3 sources are configured in `invitation.nasheed`.

## Run locally

Use Node.js 22 or later and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Use `npm run build` and `npm start` to preview the production build.

## Edit the invitation

All guest-facing invitation details are in [`invitation.ts`](invitation.ts). The website and link preview read from this file.

- The date is **Friday, 19 March 2027**. Set dates in `ceremony.date` as `YYYY-MM-DD`.
- Enter times as 24-hour `HH:MM`. `ceremony.time` sets guest arrival and `ceremony.endTime` sets Rukhsati. Update Dinner in `schedule`. The card displays 12-hour times, and the calendar entries use Pakistan time.
- Update the venue and address in `ceremony.venueName` and `ceremony.fullAddress`, and the Google Maps link in `ceremony.mapsUrl`. The contact name and phone in `invitation.contact` appear in the card and print export.
- RSVP needs the supplied WhatsApp number and approved message template. Add an optional deadline as `YYYY-MM-DD`. Supported template fields are `{name}` and `{date}`.
- Approved Bismillah, certificate Arabic, and Urdu copy have separate fields. The Urdu fields appear with `?lang=ur`; the remaining copy stays in English.
- Use **Print or save as PDF** for an A4 copy of the same card. The [Baraat PDF](exports/baraat-invitation.pdf) is also available in the project. Enable background graphics and turn off the browser’s headers and footers.

## Sending the cards

Add a guest name with `?to=Uncle%20Imran`. The browser formats the greeting, and the link preview uses the couple’s names.

For a local batch, create `guests.csv` with `name,phone,lang` columns, where `lang` is optional. Set `INVITATION_URL` to the public origin. Set the family-approved `guestMessageTemplate` in the configuration or pass it with `INVITATION_MESSAGE_TEMPLATE`. Include `{link}` and optionally `{name}`. Run `npm run make:links` to write `guests-output.csv` and print the results. Both default CSV paths are ignored by Git.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
npm run check:ready
```

`check:ready` validates the date, time range, venue, Maps link, schedule, and contact. See [QA.md](QA.md) for browser checks.

## Vercel deployment

The GitHub repository deploys to the **wedding-invitation-from-tanveer** Vercel project with the **Next.js** preset. The production `INVITATION_URL` sets the public origin used by the canonical URL and share image. [Production invitation](https://wedding-invitation-from-tanveer.vercel.app/)

WhatsApp may keep a previous link preview in its cache. For a revised preview, try sharing the URL with a new query parameter such as `?v=2`. The preview is shared across personalized guest links.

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
