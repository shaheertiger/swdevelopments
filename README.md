# SW Developments — Google Ads landing site

A fast, call-focused website for **SW Developments – Builder and Renovator** (Saskatoon), built to turn Google Ads clicks into phone calls for **basement, kitchen and bathroom renovations**.

- No framework and no dependencies: `node build.mjs` writes static HTML to `dist/`
- CSS and JS are inlined, there are no web fonts, and images are compressed WebP (~17 KB each)
- Deploys to **Vercel** as-is (`vercel.json` holds the build, clean URLs, caching, redirects and security headers)

## Pages (one per ad group)

| URL | Use it for ad groups / keywords like |
| --- | --- |
| `/` | general "renovation contractor saskatoon" |
| `/basement-renovation-saskatoon` | basement development, basement suite, basement finishing |
| `/kitchen-renovation-saskatoon` | kitchen renovation, kitchen remodel, cabinets, countertops |
| `/bathroom-renovation-saskatoon` | bathroom renovation, bathroom remodel, shower, tub |
| `/thank-you` | shown after the form is sent. Fires the lead conversion. `noindex` |

Every page has:

- a click-to-call button in the header
- a big "Call" button in the hero
- a sticky **Call Now / Free Quote** bar on mobile
- a mid-page call band
- the quote form

## Deploy on Vercel

1. Push this repo to GitHub, then in Vercel go to **Add New → Project** and import it. The settings come from `vercel.json`, so there is nothing to configure.
2. Add the domain `snwdevelopments.com` under **Settings → Domains**, and point DNS at Vercel.
3. Add the environment variables below, then **redeploy**. Tracking IDs are baked in at build time.

### Environment variables

The Google tag, Ads ID and lead-form conversion are already set in `build.mjs`. Environment variables only override them.

| Variable | What it is |
| --- | --- |
| `GOOGLE_TAG_ID` | Google tag container. Already set to `GTM-PFMXH5BC` |
| `GOOGLE_ADS_ID` | Google Ads account tag. Already set to `AW-18616112512` |
| `ADS_CALL_CLICK_LABEL` | "Contact" click conversion. Already set (`j-2BCIDC-sUdEICr7axF`, 1.0 CAD). Fires on the first tap of any phone number or call button per page view |
| `ADS_CALL_FORWARD_LABEL` | Conversion label for **"Calls to a Google forwarding number on your website"**. This swaps the number on the page for a Google forwarding number, so actual calls (and their length) are counted |
| `ADS_LEAD_LABEL` | Quote-form conversion. Already set to the "Submit lead form" label (value 1.0 CAD, fires on `/thank-you`) |
| `GA4_ID` | *(optional)* Google Analytics 4 ID, `G-XXXXXXX` |
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com), used to email form leads |
| `LEAD_TO_EMAIL` | Where leads are emailed (separate several addresses with commas) |
| `LEAD_FROM_EMAIL` | Sender on a domain verified in Resend, e.g. `Website <leads@snwdevelopments.com>` |
| `LEAD_WEBHOOK_URL` | *(optional)* Also POST each lead as JSON to Zapier, Make, a Google Sheet or a CRM |

Each form lead includes the `gclid`, `gbraid`/`wbraid` and UTM values, so you can match a lead to the ad that brought it in. If no lead delivery is configured, the form shows "please call us", and the lead is written to the Vercel function logs so it isn't lost.

## Edit content

- Phone, address, rating and review count: the `SITE` object at the top of `build.mjs`
- Page copy, FAQs and the services list: `SERVICES` and `PAGES` in `build.mjs`
- Photos: put WebP files in `public/images/`, then list them in `PHOTOS` in `build.mjs`
- Styles: `src/styles.css`. Behaviour (call tracking, form, photo viewer): `src/main.js`

Preview locally:

```bash
npm run preview
```
