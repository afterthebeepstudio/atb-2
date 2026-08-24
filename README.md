# After the Beep Studio — Website

A 5-page marketing + booking site: **Home, Services, Add-Ons, Booking, Contact.**
The booking page has a live-availability calendar, package + add-on picker with
a running total, and a Square-powered deposit checkout.

```
index.html         Home
services.html       Packages
add-ons.html         Add-ons menu
booking.html          Calendar + checkout ("Press Play — Check Your Date")
contact.html            Contact form
css/style.css        All styling
js/data.js             ← EDIT THIS to change any price, package, or add-on
js/main.js               Nav + shared behavior
js/calendar.js             The booking calendar widget
js/booking.js                Booking page logic + Square integration
data/availability.json         Booked/blocked dates the calendar reads
api/create-payment.js            Serverless function that actually charges the card
package.json
assets/                             Your logo, both color versions
```

---

## 1. Preview it locally

You can't just double-click the HTML files — the calendar needs to `fetch()`
`data/availability.json`, which browsers block over `file://`. Run a tiny local
server from this folder instead:

```bash
npx serve .
# or: python3 -m http.server 8000
```

Then open the URL it gives you (e.g. `http://localhost:3000`).

---

## 2. Edit your content

**Everything price- or package-related lives in one file: `js/data.js`.**
Open it and update:

- `packages` — your 4 packages (names, prices, what's included)
- `addons` — the add-on menu (matches the structure of the add-ons page you
  shared, adapted to your brand — swap in your real prices)
- `depositRate` — what % of the total is charged as a deposit today (30% by default)
- `brand.email`, `brand.phoneDisplay`, `brand.instagramUrl` — your real contact info

Every page pulls from this same file, so you only edit it once.

---

## 3. Deploy it

The easiest path is **Vercel**, because it hosts the static pages *and* runs
the `/api/create-payment.js` function for you with zero extra config.

1. Push this folder to a GitHub repo (or drag-and-drop the folder into
   [vercel.com/new](https://vercel.com/new) — no git required).
2. Import the project in Vercel. It will auto-detect the static site and the
   `/api` function.
3. In the Vercel project → **Settings → Environment Variables**, add:
   - `SQUARE_ACCESS_TOKEN`
   - `SQUARE_LOCATION_ID`
   - `SQUARE_ENV` (`sandbox` while testing, `production` once you're live)
4. Deploy. Then add your own domain under **Settings → Domains**
   (e.g. `afterthebeepstudio.ca`) and point your registrar's DNS at Vercel.

**Prefer Netlify?** It works too — put `api/create-payment.js` in a
`netlify/functions/` folder instead, add a `netlify.toml` redirect from
`/api/create-payment` to `/.netlify/functions/create-payment`, and set the
same environment variables under **Site settings → Environment variables**.

**Just want the pages live, payments later?** You can deploy the static
pages to *any* host (Netlify, GitHub Pages, your existing web host) today —
the booking calculator and card form will render, it just won't be able to
charge a card until `/api/create-payment` exists somewhere.

---

## 4. Connect Square (step by step)

1. Create a free account at [developer.squareup.com](https://developer.squareup.com/).
2. Create a new application. You'll see two tabs: **Sandbox** and **Production**.
3. **While testing**, from the Sandbox tab, copy:
   - Application ID → paste into `js/booking.js` as `SQUARE_APP_ID`
   - Location ID → paste into `js/booking.js` as `SQUARE_LOCATION_ID`
   - Access Token → set as the `SQUARE_ACCESS_TOKEN` environment variable
     (never put this one in any file that ships to the browser)
4. Test a booking using [Square's sandbox test card numbers](https://developer.squareup.com/docs/testing/test-values) —
   they won't charge anything real.
5. **When you're ready to go live**, switch to the Production tab, repeat the
   same copy-paste with your production IDs, set `SQUARE_ENV=production`, and
   change the SDK script tag in `booking.html` from
   `sandbox.web.squarecdn.com` to `web.squarecdn.com`.

Square takes their own processing fee per transaction (check your Square
dashboard for current rates) — this isn't something the site needs to
configure, it's handled automatically on their end.

---

## 5. How availability works (and its limits)

`data/availability.json` is a plain list of booked/blocked dates that the
calendar greys out. Update it by hand each time you confirm a booking
elsewhere (or uncomment the block in `api/create-payment.js` that appends to
it automatically after a successful deposit).

This is genuinely fine for a business doing a handful of bookings a month.
Its one real limitation: it doesn't protect against two people trying to pay
a deposit for the exact same date in the same few seconds. If you scale up
enough that this becomes a real risk, move availability into a small
database (Vercel Postgres, Supabase, or even an Airtable base) and add a
"is this date already taken?" check inside `create-payment.js` right before
the card is charged.

---

## 6. The contact form, honestly

Right now, submitting the contact form just opens the visitor's email app
with the message pre-filled — no server needed, works everywhere, but it
does mean nothing gets sent if their device isn't set up for email. If you'd
rather have it land straight in your inbox, two easy upgrades:

- **No-code:** point the form at a free tier of [Formspree](https://formspree.io)
  or [Web3Forms](https://web3forms.com) — a few lines of change in
  `contact.html`.
- **Your own backend:** write a second serverless function (same pattern as
  `create-payment.js`) that emails you via a provider like Resend or Postmark.

---

## 7. Booking confirmation emails

The payment function currently returns success but doesn't send an email —
add that where marked in `api/create-payment.js`, using whichever email API
you prefer (Resend, Postmark, SendGrid all have simple Node SDKs).

---

## 8. What's already handled for you

- Fully responsive, down to small phones
- Keyboard-accessible focus states throughout
- Respects "reduce motion" system settings
- Both logo files included in `assets/` (color-on-white for the header,
  cream-on-red for the dark footer)
