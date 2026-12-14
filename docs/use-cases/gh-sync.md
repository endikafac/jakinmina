# UC-JM-06 Save my progress with a Games Hub account (optional)

Actor: a child or a parent on the child's device. Jakin-mina has no accounts and that stays the default: nothing leaves the device unless the user presses the button. This feature is opt-in, explicit and reversible (nothing is deleted locally).

Code: `assets/gh-sync.js` (logic and dialog), entry button in the points dialog (tap the star chip, then "Gorde aurrerapena / Guardar progreso"). Tests: `tools/gh-sync.test.mjs`, `e2e/gh-sync.spec.js`.

## What is shared
Only these `localStorage` keys, exactly as stored, each up to 100000 characters: `jm-prof`, `ing-v1`, `irak-v1`, `irak1-v1` to `irak6-v1`, `irake1-v1` to `irake4-v1`, `irakb1-v1`, `irakb2-v1`. Never the language, sounds or any other key. The account is the user's own Games Hub account.

## Main flow
1. The user taps the points chip, then "Gorde aurrerapena / Guardar progreso". A dialog explains what is shared, that it is optional and that a Games Hub account is needed. No network request to Games Hub has happened so far.
2. The user presses "Games Hub-ekin gorde / Guardar con Games Hub": a popup opens at `<GH_ORIGIN>/jakinmina-sync.html?v=1`.
3. The popup (Games Hub origin) signs the user in and sends `gh-sync:ready`. The page answers with `jm:state` (whitelisted keys only), targeted at `GH_ORIGIN`.
4. Games Hub merges with the account data and sends `gh-sync:merged`. The page validates it, re-applies a local guard (xp never lower, reading history and learned words never deleted), writes it, stores `jm-gh-sync = {at}` and refreshes points and streak without a reload. If a reading or English key changed, a "reload page" button is offered because those pages keep their own copy in memory.
5. The dialog shows "Progress saved" and the last sync date.

## Alternative flows
- Escape, the close button or a click outside the dialog closes it; focus returns to where it was.
- The user closes the popup before finishing: message "window closed, nothing changed".
- Never synced: no timestamp is shown.

## Error flows (nothing local is changed in any of them)
- Offline: clear message, no popup is opened.
- Popup blocked: message plus a link to Games Hub in a new tab.
- `gh-sync:error` from Games Hub: generic error message (the code is never shown as HTML).
- Merge result invalid (bad JSON, wrong shape, too big, prototype-pollution keys): rejected as a whole, "invalid response" message.
- A message from another origin, or from a window that is not our popup, is ignored silently.
- Storage write fails midway: all keys written so far are rolled back.

## Protocol v1 (contract with Games Hub)
- Popup to page: `{type:'gh-sync:ready', v:1}`, `{type:'gh-sync:merged', v:1, keys:{<key>:<string>}, at:<ms>}`, `{type:'gh-sync:error', v:1, code}`.
- Page to popup: `{type:'jm:state', v:1, keys:{<key>:<string>}}`, sent only after `ready` from `event.origin === GH_ORIGIN` and `event.source === popup`.
- `GH_ORIGIN` is one constant in `assets/gh-sync.js` (default `https://gameshub-efc.web.app`, UNVERIFIED); it can be overridden only when the page runs on localhost or 127.0.0.1 (tests, `window.JM_GH_ORIGIN`).

## Accessibility
Dialog with `role=dialog`, `aria-modal`, labelled title, focus trap, Escape, visible focus, live status region, 44 px targets, usable at 320 px; texts follow the EU / ES / EU+ES switch. Checked by axe in `e2e/gh-sync.spec.js`.
