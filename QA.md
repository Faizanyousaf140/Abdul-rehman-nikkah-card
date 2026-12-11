# Nikkah invitation QA

Automated checks (lint, TypeScript, production build) run in a Node 22 container. Real-device checks are still pending. Use the phone checklist below before sending the link to guests.

## Phone checklist

Test on an iPhone (Safari and the WhatsApp in-app browser) and an Android phone (Chrome and the WhatsApp in-app browser).

- [ ] The link preview in WhatsApp shows the title, the description and the ivory-and-gold image with the names and date.
- [ ] The cover shows "Nikkah Invitation", the names, the date and **Tap to open**. The page does not scroll behind it.
- [ ] No music plays before tapping. After tapping, the music fades in softly and loops.
- [ ] The cover opens, and the names then sharpen with a gold shine. A few petals fall for about 10 seconds.
- [ ] The play/mute button stays in the top corner. Mute, then switch apps and come back: the music stays muted. Unmute, switch apps and come back: the music resumes.
- [ ] Each section appears once as you scroll, and the gold progress line at the top fills up.
- [ ] Scratching the gold panel reveals Friday, 25 December 2026. **Show date** also reveals it.
- [ ] The countdown ticks every second and digits roll upward.
- [ ] The schedule shows 2:00 PM Nikkah and 3:00 PM Lunch, with a gold line between them.
- [ ] **View Location** opens Google Maps at the venue.
- [ ] Tapping the phone number opens the dialler.
- [ ] **Google Calendar** creates the event at 2:00 PM Pakistan time.
- [ ] **Copy link** and **Print or save as PDF** work.
- [ ] With Reduce Motion turned on (iPhone: Settings > Accessibility > Motion; Android: Remove animations), all text shows immediately.
- [ ] Nothing jumps while the page loads, and the date, time and venue are easy to read.
