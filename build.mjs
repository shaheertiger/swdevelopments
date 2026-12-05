// Static site generator for SW Developments (no dependencies).
// `node build.mjs` writes the finished site to ./dist, which Vercel serves.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from "node:fs";

// ---------------------------------------------------------------------------
// Business details + tracking. Tracking IDs come from Vercel env vars so they
// can be changed in the Vercel dashboard without touching code.
// ---------------------------------------------------------------------------
const env = process.env;
const SITE = {
  name: "SW Developments",
  legalName: "SW Developments - Builder and Renovator",
  url: (env.SITE_URL || "https://snwdevelopments.com").replace(/\/$/, ""),
  phone: "(306) 241-0969",
  phoneTel: "+13062410969",
  street: "3010 Diefenbaker Dr",
  city: "Saskatoon",
  region: "SK",
  postal: "S7L 7K2",
  rating: "5.0",
  reviewCount: 15,
  reviewsUrl: "https://www.google.com/maps/search/?api=1&query=SW+Developments+Builder+and+Renovator+3010+Diefenbaker+Dr+Saskatoon",
  mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=3010+Diefenbaker+Dr,+Saskatoon,+SK+S7L+7K2",
  // Google Ads (e.g. AW-123456789) + conversion labels
  gtmId: env.GOOGLE_TAG_ID || "GTM-PFMXH5BC",          // Google tag container (from Google Ads)
  adsId: env.GOOGLE_ADS_ID || "AW-18616112512",
  callClickLabel: env.ADS_CALL_CLICK_LABEL || "j-2BCIDC-sUdEICr7axF", // "Contact" – click on any phone number/call button
  callForwardLabel: env.ADS_CALL_FORWARD_LABEL || "", // "Calls to a Google forwarding number on your website"
  leadLabel: env.ADS_LEAD_LABEL || "3YfbCIee98UdEICr7axF", // "Submit lead form" conversion
  leadValue: 1.0,
  currency: "CAD",
  ga4Id: env.GA4_ID || "",
};

const css = readFileSync("src/styles.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");
const js = readFileSync("src/main.js", "utf8");

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------
const I = {
  phone: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z"/></svg>',
  g: '<svg class="g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3A12 12 0 1 1 24 12a11.9 11.9 0 0 1 8.4 3.3l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.5-5.2l-6.2-5.3A11.9 11.9 0 0 1 24 36a12 12 0 0 1-11.3-8l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
};

// ---------------------------------------------------------------------------
// Project photos (all real SW Developments work)
// ---------------------------------------------------------------------------
const P = (file, alt, tags, w = 530, h = 550) => ({ file, alt, tags, w, h });
const PHOTOS = [
  P("kitchen-waterfall-quartz-island", "Kitchen renovation with waterfall quartz island and navy cabinets", ["kitchen"]),
  P("basement-suite-kitchen-sage", "Basement suite kitchen with sage green cabinets and vinyl plank flooring", ["basement", "kitchen"]),
  P("bathroom-marble-tile-tub", "Bathroom renovation with marble-look tile tub surround", ["bathroom"]),
  P("kitchen-island-pendant-lights", "Kitchen island with quartz countertop and pendant lighting", ["kitchen"]),
  P("basement-suite-open-concept", "Open-concept basement suite with full kitchen", ["basement"]),
  P("basement-bathroom-navy-vanity", "Basement bathroom with navy vanity and tub-shower", ["bathroom", "basement"]),
  P("kitchen-quartz-countertops", "L-shaped kitchen with quartz countertops and undermount sink", ["kitchen"]),
  P("kitchen-white-shaker-cabinets", "White shaker kitchen with stainless steel appliances", ["kitchen", "basement"]),
  P("bathroom-grey-vanity", "Bathroom with grey shaker vanity and quartz top", ["bathroom"]),
  P("basement-suite-kitchen", "Basement suite kitchen with full-height cabinets", ["basement", "kitchen"]),
  P("basement-bathroom-round-mirror", "Basement bathroom with round mirror and white vanity", ["bathroom", "basement"]),
  P("kitchen-quartz-peninsula", "Kitchen renovation in progress with quartz peninsula and farmhouse sink", ["kitchen"]),
  P("bathroom-vanity-tub", "Bathroom renovation with vanity, mirror and soaker tub", ["bathroom"]),
  P("kitchen-white-cabinets-black-hardware", "White kitchen with black hardware and matte black faucet", ["kitchen", "basement"]),
  P("basement-bathroom-tub-surround", "Basement bathroom with tub surround and modern fixtures", ["bathroom", "basement"]),
  P("bathroom-white-vanity-shower", "White bathroom vanity with large mirror and tub-shower", ["bathroom"]),
];
const photo = (f) => PHOTOS.find((p) => p.file === f);

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------
const SERVICES = {
  basement: {
    slug: "basement-renovation-saskatoon",
    short: "Basement Renovations",
    title: "Basement Development & Renovation",
    img: "basement-suite-open-concept",
    blurb: "Turn unused square footage into a rental suite, family room, home theatre or gym — bright, warm and fully finished.",
    bullets: ["Basement & income suites", "Suite kitchens & bathrooms", "Family rooms, theatres & gyms"],
  },
  kitchen: {
    slug: "kitchen-renovation-saskatoon",
    short: "Kitchen Renovations",
    title: "Kitchen Renovation",
    img: "kitchen-waterfall-quartz-island",
    blurb: "Custom cabinetry, quartz countertops and islands built for how your family actually cooks and gathers.",
    bullets: ["Custom & shaker cabinetry", "Quartz counters & islands", "Open-concept layouts"],
  },
  bathroom: {
    slug: "bathroom-renovation-saskatoon",
    short: "Bathroom Renovations",
    title: "Bathroom Renovation",
    img: "bathroom-marble-tile-tub",
    blurb: "From quick refreshes to full gut jobs — new tile, vanities, showers and tubs, built with waterproof materials that last.",
    bullets: ["Tile showers & tub surrounds", "Vanities, mirrors & lighting", "Basement bathroom additions"],
  },
};

const GENERAL_FAQ = [
  ["Do you give free quotes?", "Yes. Call us or send the form and we’ll set up a time to look at your space, talk through what you want and give you a clear written quote — no obligation."],
  ["What areas do you serve?", `We’re based at ${SITE.street} in Saskatoon and work on homes across Saskatoon and the surrounding area. Not sure if you’re in range? Just call.`],
  ["How much will my renovation cost?", "Every project depends on size, layout changes and the finishes you choose. The fastest way to a real number is a quick call — we’ll ask a few questions and book a visit so your quote is based on your actual space."],
  ["Can you help with the design?", "Yes. We plan the layout, help you pick cabinets, counters, tile, fixtures and flooring, and then build it — one team from first visit to final walkthrough."],
];

// Per-page content
const PAGES = [
  {
    path: "/",
    file: "index.html",
    key: "home",
    title: "Basement, Kitchen & Bathroom Renovations Saskatoon | SW Developments",
    desc: "5.0★ rated Saskatoon renovation contractor. Basement developments, kitchen and bathroom renovations. Call (306) 241-0969 for a free quote.",
    eyebrow: "Saskatoon Renovation Contractor",
    h1: "Basement, Kitchen & Bathroom Renovations in Saskatoon",
    lead: "Local, 5.0★ rated builder and renovator. We design and build the rooms that add the most value to your home — and we pick up the phone.",
    checks: ["Free, no-obligation quotes", "Design + build under one roof", "Real projects, real Saskatoon homes"],
    hero: { file: "kitchen-renovation-saskatoon", w: 1440, h: 854, alt: "Bright kitchen renovation in a Saskatoon home by SW Developments", srcset: true },
    gallery: PHOTOS.slice(0, 12),
    faq: GENERAL_FAQ,
  },
  {
    path: "/" + SERVICES.basement.slug,
    file: SERVICES.basement.slug + ".html",
    key: "basement",
    title: "Basement Renovation & Development Saskatoon | SW Developments",
    desc: "Basement suites, income suites, family rooms and basement bathrooms in Saskatoon. 5.0★ on Google. Call (306) 241-0969 for a free basement quote.",
    eyebrow: "Basement Development · Saskatoon",
    h1: "Basement Renovations & Suites in Saskatoon",
    lead: "Don’t let valuable square footage go to waste. We turn dark, unfinished basements into bright living space, income suites and rooms your family will actually use.",
    checks: ["Income & basement suites with full kitchens", "Bathrooms, bedrooms, family rooms & theatres", "Free on-site quote"],
    hero: { file: "basement-suite-open-concept", w: 530, h: 550, alt: "Finished basement suite with open-concept kitchen in Saskatoon" },
    introTitle: "Your basement, fully finished — start to finish",
    intro: "Whether you want rental income to help with the mortgage, space for a growing family, or a place to unwind, we handle the whole build so you deal with one team.",
    introImg: "basement-suite-kitchen-sage",
    features: [
      ["Basement & income suites", "Self-contained suites with a kitchen, bathroom and bedroom — built for rental income or family."],
      ["Suite kitchens", "Full-height cabinets, quartz or laminate counters and full-size appliances."],
      ["Basement bathrooms", "Add a full bath or a powder room where there wasn’t one before."],
      ["Framing, insulation & drywall", "A warm, quiet, properly finished space ready for paint and flooring."],
      ["Flooring & lighting", "Durable vinyl plank floors and pot lights that make a basement feel bright."],
      ["Family rooms & theatres", "Home theatres, gyms, play areas and guest bedrooms."],
    ],
    gallery: PHOTOS.filter((p) => p.tags.includes("basement")),
    faq: [
      ["Can you build a basement suite for rental income?", "Yes — basement and income suites are a big part of our work. Secondary suites in Saskatoon need a building permit and have to meet code requirements (exits, fire separation, ceiling height and more). We’ll walk you through what your home needs when we come out."],
      ["Do I need a permit to develop my basement?", "In Saskatoon most basement developments need a building permit, and suites always do. We’ll explain what applies to your project during the quote."],
      ["Can you add a bathroom in my basement?", "In most homes, yes. We’ll check where your plumbing runs and recommend the best spot during your free quote."],
      ...GENERAL_FAQ.slice(0, 2),
    ],
  },
  {
    path: "/" + SERVICES.kitchen.slug,
    file: SERVICES.kitchen.slug + ".html",
    key: "kitchen",
    title: "Kitchen Renovation Saskatoon | Custom Cabinets & Quartz | SW Developments",
    desc: "Kitchen renovations in Saskatoon — custom cabinetry, quartz countertops, islands and open-concept layouts. 5.0★ on Google. Call (306) 241-0969.",
    eyebrow: "Kitchen Renovations · Saskatoon",
    h1: "Kitchen Renovations in Saskatoon",
    lead: "The kitchen is the heart of your home. Open-concept layouts, custom cabinetry, quartz countertops and statement islands — designed around how you cook and gather.",
    checks: ["Custom cabinetry & quartz countertops", "Islands, peninsulas & open-concept layouts", "Free in-home quote"],
    hero: { file: "kitchen-renovation-saskatoon", w: 1440, h: 854, alt: "Kitchen renovation in Saskatoon with sage cabinets and stainless appliances", srcset: true },
    introTitle: "A kitchen built for the way you live",
    intro: "We plan the layout with you, help you choose cabinets, counters, backsplash and lighting, and then build it with one crew from demolition to the final walkthrough.",
    introImg: "kitchen-island-pendant-lights",
    features: [
      ["Custom & shaker cabinetry", "Full-height uppers, soft-close drawers and smart storage."],
      ["Quartz countertops", "Durable, low-maintenance counters including waterfall edges."],
      ["Islands & peninsulas", "More prep space, more seating and a natural gathering spot."],
      ["Open-concept layouts", "Opening up walls to connect kitchen, dining and living."],
      ["Backsplash & lighting", "Tile backsplashes, pendants and pot lights."],
      ["Flooring & finishing", "Durable flooring, paint and trim to tie the whole room together."],
    ],
    gallery: PHOTOS.filter((p) => p.tags.includes("kitchen")),
    faq: [
      ["How long does a kitchen renovation take?", "It depends on the scope and on cabinet and countertop lead times. We’ll give you a realistic schedule with your quote so you know what to expect before we start."],
      ["Can I keep my kitchen layout to save money?", "Absolutely. Keeping plumbing and appliances where they are is one of the best ways to control cost — we’ll show you options both ways."],
      ["Do you install quartz countertops and islands?", "Yes — quartz counters, waterfall islands and peninsulas are some of our most-requested upgrades. See the photos above."],
      ...GENERAL_FAQ.slice(0, 2),
    ],
  },
  {
    path: "/" + SERVICES.bathroom.slug,
    file: SERVICES.bathroom.slug + ".html",
    key: "bathroom",
    title: "Bathroom Renovation Saskatoon | Showers, Tile & Vanities | SW Developments",
    desc: "Bathroom renovations in Saskatoon — tile showers, tub surrounds, vanities and basement bathrooms. 5.0★ on Google. Call (306) 241-0969 for a free quote.",
    eyebrow: "Bathroom Renovations · Saskatoon",
    h1: "Bathroom Renovations in Saskatoon",
    lead: "Turn your everyday bathroom into a clean, modern space you love using. New tile, showers, tubs, vanities and lighting — built with waterproof materials made to last.",
    checks: ["Tile showers, tubs & surrounds", "Vanities, mirrors, lighting & flooring", "Free in-home quote"],
    hero: { file: "bathroom-marble-tile-tub", w: 530, h: 550, alt: "Bathroom renovation in Saskatoon with marble-look tile and new vanity" },
    introTitle: "Small room, big difference",
    intro: "We make the most of every inch — smarter layouts, better storage and finishes that are easy to clean. Main-floor ensuites, family bathrooms and brand-new basement bathrooms.",
    introImg: "bathroom-grey-vanity",
    features: [
      ["Showers & tub surrounds", "Tile or acrylic surrounds, glass shower doors and new tubs."],
      ["Waterproofing done right", "Proper waterproof membranes behind the tile — the part you don’t see matters most."],
      ["Vanities & countertops", "Shaker vanities, quartz tops, mirrors and storage."],
      ["Tile & flooring", "Water-resistant floors and wall tile in the look you want."],
      ["Lighting & ventilation", "Vanity lighting and exhaust fans to keep moisture under control."],
      ["Basement bathrooms", "Add a full bathroom downstairs for family, guests or a suite."],
    ],
    gallery: PHOTOS.filter((p) => p.tags.includes("bathroom")),
    faq: [
      ["How long does a bathroom renovation take?", "It depends on the size and whether we’re moving plumbing or tiling a full shower. We’ll give you a realistic timeline with your quote."],
      ["Can you convert a tub into a walk-in shower?", "In most bathrooms, yes. We’ll look at your space and plumbing during the free quote and show you the options."],
      ["Do you do basement bathrooms?", "Yes — adding a bathroom to a basement is one of our most common projects, on its own or as part of a full basement development."],
      ...GENERAL_FAQ.slice(0, 2),
    ],
  },
];

// ---------------------------------------------------------------------------
// Partials
// ---------------------------------------------------------------------------
const callBtn = (loc, cls = "btn btn-call", label = `Call ${SITE.phone}`) =>
  `<a class="${cls}" href="tel:${SITE.phoneTel}" data-loc="${loc}">${I.phone}<span class="lbl">${label}</span></a>`;

const ratingBadge = () =>
  `<a class="rating" href="${SITE.reviewsUrl}" target="_blank" rel="noopener">${I.g}<div><b>${SITE.rating}</b> <span class="stars" aria-hidden="true">★★★★★</span><small>${SITE.reviewCount} Google reviews</small></div></a>`;

const img = (p, { cls = "", eager = false, sizes = "" } = {}) =>
  `<img src="/images/${p.file}.webp" alt="${p.alt}" width="${p.w}" height="${p.h}"${cls ? ` class="${cls}"` : ""} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${sizes}>`;

function head(page) {
  const canonical = SITE.url + (page.path === "/" ? "/" : page.path);
  const heroHref = page.hero ? `/images/${page.hero.file}${page.hero.srcset ? "-800" : ""}.webp` : "";
  // Google tag container snippet (exactly as provided by Google), plus gtag.js for the
  // Ads account so the conversion event snippets below are processed.
  const gtagId = SITE.adsId || SITE.ga4Id;
  const cmds = [
    SITE.adsId && `gtag('config','${SITE.adsId}');`,
    SITE.ga4Id && `gtag('config','${SITE.ga4Id}');`,
    SITE.adsId && SITE.callForwardLabel && `gtag('config','${SITE.adsId}/${SITE.callForwardLabel}',{phone_conversion_number:'${SITE.phone}'});`,
    page.conversion && SITE.adsId && SITE.leadLabel && `gtag('event','conversion',{send_to:'${SITE.adsId}/${SITE.leadLabel}',value:${SITE.leadValue},currency:'${SITE.currency}'});`,
  ].filter(Boolean).join("");
  const tracking = (SITE.gtmId || gtagId)
    ? `${SITE.gtmId ? `<script async src="https://www.googletagmanager.com/gtm.js?id=${SITE.gtmId}"></script>\n` : ""}${gtagId ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${gtagId}"></script>\n` : ""}<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());${cmds}</script>`
    : "";
  return `<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${page.title}</title>
<meta name="description" content="${page.desc}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta name="theme-color" content="#16191e">
<meta name="format-detection" content="telephone=yes">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${page.title}">
<meta property="og:description" content="${page.desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.url}/images/og-image.jpg">
<meta property="og:locale" content="en_CA">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/images/favicon-48.png" type="image/png">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
${heroHref ? `<link rel="preload" as="image" href="${heroHref}"${page.hero.srcset ? ` imagesrcset="/images/${page.hero.file}-800.webp 800w, /images/${page.hero.file}.webp 1440w" imagesizes="(max-width:1000px) 92vw, 520px"` : ""} fetchpriority="high">` : ""}
<style>${css}</style>
${tracking}
${page.schema ? `<script type="application/ld+json">${JSON.stringify(page.schema)}</script>` : ""}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap"><span class="hide-sm"><span class="stars" aria-hidden="true">★★★★★</span> Rated ${SITE.rating} on Google · Saskatoon, SK</span><span>Free quotes — <a href="tel:${SITE.phoneTel}" data-loc="topbar">${SITE.phone}</a></span></div></div>
<header class="header"><div class="wrap">
<a class="brand" href="/" aria-label="${SITE.name} home"><img src="/images/logo-white.png" alt="" width="126" height="101"><span>${SITE.name}<small>Builder &amp; Renovator · Saskatoon</small></span></a>
<nav class="nav" aria-label="Main">${Object.values(SERVICES).map((s) => `<a href="/${s.slug}"${page.path === "/" + s.slug ? ' aria-current="page"' : ""}>${s.short.replace(" Renovations", "s")}</a>`).join("")}<a href="${page.key ? "#work" : "/#work"}">Our Work</a><a href="${page.key ? "#faq" : "/#faq"}">FAQ</a></nav>
${callBtn("header", "btn btn-call", SITE.phone)}
</div></header>`;
}

const foot = () => `<footer class="footer"><div class="wrap">
<div><a class="brand" href="/"><img src="/images/logo-white.png" alt="" width="126" height="101" loading="lazy"><span>${SITE.name}<small>Builder &amp; Renovator</small></span></a>
<p style="margin-top:14px">Basement developments, kitchen and bathroom renovations in Saskatoon and area.</p></div>
<div><h4>Services</h4><ul>${Object.values(SERVICES).map((s) => `<li><a href="/${s.slug}">${s.short}</a></li>`).join("")}</ul></div>
<div><h4>Contact</h4><ul><li><a href="tel:${SITE.phoneTel}" data-loc="footer">${SITE.phone}</a></li><li><a href="${SITE.mapsUrl}" target="_blank" rel="noopener">${SITE.street}<br>${SITE.city}, ${SITE.region} ${SITE.postal}</a></li><li><a href="${SITE.reviewsUrl}" target="_blank" rel="noopener">★ ${SITE.rating} · ${SITE.reviewCount} Google reviews</a></li></ul></div>
<div class="copy">© ${new Date().getFullYear()} ${SITE.name}. All rights reserved.</div>
</div></footer>
<div class="callbar">${callBtn("sticky-bar", "btn btn-call", "Call Now")}<a class="btn btn-ghost" href="#quote">Free Quote</a></div>
<dialog class="lightbox" id="lightbox"><button class="close" aria-label="Close">×</button><img src="data:," alt=""><p></p></dialog>
<script>window.SW=${JSON.stringify({ adsId: SITE.adsId, callClickLabel: SITE.callClickLabel, callValue: SITE.leadValue, currency: SITE.currency, phone: SITE.phone, phoneTel: SITE.phoneTel })};</script>
<script>${js}</script>
</body></html>`;

const trust = () => `<div class="trust"><div class="wrap"><ul>
<li>${I.star}<span>${SITE.rating}★ · ${SITE.reviewCount} Google reviews</span></li>
<li>${I.pin}<span>Local Saskatoon office</span></li>
<li>${I.ruler}<span>Design + build, one team</span></li>
<li>${I.chat}<span>Free, no-pressure quotes</span></li>
</ul></div></div>`;

function hero(page) {
  const h = page.hero;
  const srcset = h.srcset ? ` srcset="/images/${h.file}-800.webp 800w, /images/${h.file}.webp 1440w" sizes="(max-width:1000px) 92vw, 520px"` : "";
  return `<section class="hero"><div class="wrap">
<div>
<span class="eyebrow">${page.eyebrow}</span>
<h1>${page.h1}</h1>
<p class="lead">${page.lead}</p>
<ul class="checks">${page.checks.map((c) => `<li>${c}</li>`).join("")}</ul>
<div class="hero-ctas">${callBtn("hero", "btn btn-call btn-lg")}<a class="btn btn-ghost btn-lg" href="#quote">Get a Free Quote</a></div>
<p class="hero-note">Talk directly with our team — we’ll answer your questions and book your free quote.</p>
</div>
<div class="hero-media">
<img src="/images/${h.file}${h.srcset ? "-800" : ""}.webp"${srcset} alt="${h.alt}" width="${h.srcset ? 800 : h.w}" height="${h.srcset ? 474 : h.h}" fetchpriority="high" decoding="async">
${ratingBadge()}
</div>
</div></section>`;
}

function servicesSection(page) {
  const list = Object.entries(SERVICES).filter(([k]) => k !== page.key);
  const heading = page.key === "home"
    ? `<span class="eyebrow">What we do</span><h2>Renovations that add real value</h2><p class="lead">Three rooms, done really well. Pick your project to see photos and details — or just call and tell us what you have in mind.</p>`
    : `<span class="eyebrow">Planning more than one room?</span><h2>We do that too</h2>`;
  return `<section id="services" class="${page.key === "home" ? "" : "alt"}"><div class="wrap">
<div class="section-head">${heading}</div>
<div class="cards"${list.length === 2 ? ' style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))"' : ""}>
${list.map(([, s]) => `<article class="card">${img(photo(s.img))}
<div class="card-body"><h3>${s.title}</h3><p>${s.blurb}</p><ul>${s.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
<div class="links">${callBtn("card-" + s.slug, "btn btn-dark", "Call for a Quote")}<a class="textlink" href="/${s.slug}">See ${s.short.toLowerCase().replace(" renovations", "")} projects →</a></div></div></article>`).join("\n")}
</div></div></section>`;
}

const detailSection = (page) => `<section id="details"><div class="wrap split">
<div><span class="eyebrow">${SERVICES[page.key].title}</span><h2>${page.introTitle}</h2><p class="lead">${page.intro}</p>
<div class="features">${page.features.map(([t, d]) => `<div class="feature"><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>
${callBtn("details", "btn btn-call btn-lg")}</div>
<div>${img(photo(page.introImg))}</div>
</div></section>`;

const gallerySection = (page) => `<section id="work" class="${page.key === "home" ? "alt" : ""}"><div class="wrap">
<div class="section-head"><span class="eyebrow">Our work</span><h2>Recent ${page.key === "home" ? "" : SERVICES[page.key].title.toLowerCase().replace("basement development & renovation", "basement") + " "}projects in Saskatoon</h2><p class="lead">Every photo here is a real SW Developments project. Tap any photo to see it larger.</p></div>
<div class="gallery">${page.gallery.map((p) => `<button type="button" data-zoom><figure style="margin:0">${img(p)}<figcaption>${p.alt.split(" with ")[0]}</figcaption></figure></button>`).join("")}</div>
</div></section>`;

const processSection = () => `<section id="process" class="alt"><div class="wrap">
<div class="section-head center"><span class="eyebrow">How it works</span><h2>Simple from first call to final walkthrough</h2></div>
<ol class="steps">
<li><h3>Call or request a quote</h3><p>Tell us about your project. We’ll answer questions and book a visit at a time that works for you.</p></li>
<li><h3>Free consultation</h3><p>We look at your space, talk through layout, finishes and budget, and listen to what you want.</p></li>
<li><h3>Design &amp; written quote</h3><p>You get a clear plan and a written quote, so you know exactly what you’re getting.</p></li>
<li><h3>Build &amp; walkthrough</h3><p>Our team builds it, keeps you updated, and walks through the finished space with you.</p></li>
</ol>
<div class="center" style="text-align:center;margin-top:32px">${callBtn("process", "btn btn-call btn-lg", "Start With a Call: " + SITE.phone)}</div>
</div></section>`;

const ctaBand = (page) => `<div class="cta-band"><div class="wrap">
<div><h2>Ready to talk about your ${page.key === "home" ? "renovation" : page.key + (page.key === "basement" ? " project" : " renovation")}?</h2><p>Call now for a free, no-obligation quote from a local Saskatoon renovator.</p></div>
<div><a class="phone-big" href="tel:${SITE.phoneTel}" data-loc="cta-band">${SITE.phone}</a>${callBtn("cta-band", "btn btn-call btn-lg", "Tap to Call")}</div>
</div></div>`;

const faqSection = (page) => `<section id="faq"><div class="wrap">
<div class="section-head center"><span class="eyebrow">FAQ</span><h2>Common questions</h2></div>
<div class="faq">${page.faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
</div></section>`;

function contactSection(page) {
  const opts = ["Basement renovation / suite", "Kitchen renovation", "Bathroom renovation", "Multiple rooms", "Something else"];
  const pre = { basement: 0, kitchen: 1, bathroom: 2 }[page.key];
  return `<section id="quote" class="alt"><div class="wrap contact">
<div>
<span class="eyebrow">Free quote</span><h2>Get your free renovation quote</h2>
<p class="lead">The fastest way is to call — you’ll talk with our team directly. Prefer to type? Send the form and we’ll call you back.</p>
<div class="contact-info">
<div class="info-row">${I.phone.replace("<svg", '<svg style="color:var(--sage)"')}<div><b>Call us</b><a href="tel:${SITE.phoneTel}" data-loc="contact">${SITE.phone}</a></div></div>
<div class="info-row">${I.pin}<div><b>Visit</b><a href="${SITE.mapsUrl}" target="_blank" rel="noopener">${SITE.street}, ${SITE.city}, ${SITE.region} ${SITE.postal}</a></div></div>
<div class="info-row">${I.clock}<div><b>Hours</b>Call during business hours (until 5 p.m.), or send the form any time and we’ll call you back.</div></div>
<div>${ratingBadge()}</div>
</div>
</div>
<div class="form-card">
<h3>Request a call back</h3>
<form data-lead action="/api/lead" method="post" novalidate>
<div class="form-grid">
<div class="field"><label for="f-name">Name *</label><input id="f-name" name="name" autocomplete="name" required></div>
<div class="field"><label for="f-phone">Phone *</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required></div>
<div class="field full"><label for="f-project">Project</label><select id="f-project" name="project">${opts.map((o, i) => `<option${i === pre ? " selected" : ""}>${o}</option>`).join("")}</select></div>
<div class="field full"><label for="f-msg">Tell us a bit about it <span style="font-weight:400;color:var(--muted)">(optional)</span></label><textarea id="f-msg" name="message" rows="3"></textarea></div>
<div class="hp" aria-hidden="true"><label>Leave blank<input name="company" tabindex="-1" autocomplete="off"></label></div>
</div>
<button class="btn btn-call btn-block btn-lg" type="submit" style="margin-top:16px">Get My Free Quote</button>
<p class="form-status" role="status" aria-live="polite"></p>
<p class="form-note">We’ll only use your details to reply about your project.</p>
</form>
<p class="or-call">Rather talk now? <a href="tel:${SITE.phoneTel}" data-loc="form">Call ${SITE.phone}</a></p>
</div>
</div></section>`;
}

// ---------------------------------------------------------------------------
// Structured data
// ---------------------------------------------------------------------------
const business = {
  "@type": "HomeAndConstructionBusiness",
  "@id": SITE.url + "/#business",
  name: SITE.name,
  alternateName: SITE.legalName,
  url: SITE.url + "/",
  telephone: SITE.phoneTel,
  image: SITE.url + "/images/og-image.jpg",
  logo: SITE.url + "/images/icon-512.png",
  address: { "@type": "PostalAddress", streetAddress: SITE.street, addressLocality: SITE.city, addressRegion: SITE.region, postalCode: SITE.postal, addressCountry: "CA" },
  areaServed: { "@type": "City", name: "Saskatoon" },
  hasOfferCatalog: {
    "@type": "OfferCatalog", name: "Renovation services",
    itemListElement: Object.values(SERVICES).map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, url: `${SITE.url}/${s.slug}` } })),
  },
};
function schemaFor(page) {
  const graph = [business];
  if (page.key !== "home" && SERVICES[page.key]) {
    graph.push({ "@type": "Service", name: SERVICES[page.key].title + " in Saskatoon", serviceType: SERVICES[page.key].title, provider: { "@id": business["@id"] }, areaServed: { "@type": "City", name: "Saskatoon" }, url: SITE.url + page.path });
    graph.push({ "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
      { "@type": "ListItem", position: 2, name: SERVICES[page.key].short, item: SITE.url + page.path },
    ] });
  }
  graph.push({ "@type": "FAQPage", mainEntity: page.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return { "@context": "https://schema.org", "@graph": graph };
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
cpSync("public", "dist", { recursive: true });

for (const page of PAGES) {
  page.schema = schemaFor(page);
  const body = [
    hero(page),
    trust(),
    page.key === "home" ? servicesSection(page) : detailSection(page),
    gallerySection(page),
    ctaBand(page),
    processSection(),
    page.key === "home" ? "" : servicesSection(page),
    faqSection(page),
    contactSection(page),
  ].join("\n");
  writeFileSync("dist/" + page.file, `${head(page)}\n<main id="main">\n${body}\n</main>\n${foot()}`);
}

// Thank-you page (fires the lead-form conversion)
const simplePage = (o, inner) => `${head(o)}\n<main id="main"><section class="hero" style="min-height:60vh"><div class="wrap" style="grid-template-columns:1fr;max-width:760px">
<div>${inner}</div></div></section></main>\n${foot()}`;
writeFileSync("dist/thank-you.html", simplePage(
  { path: "/thank-you", title: "Thanks — We’ll Call You Shortly | SW Developments", desc: "Thanks for contacting SW Developments.", noindex: true, conversion: true, key: "" },
  `<span class="eyebrow">Request received</span><h1>Thanks! We’ll call you shortly.</h1><p class="lead">Your request is in. Someone from our team will call you back soon. Need us sooner? Give us a call.</p>
<div class="hero-ctas" style="margin-top:24px">${callBtn("thank-you", "btn btn-call btn-lg")}<a class="btn btn-ghost btn-lg" href="/">Back to home</a></div>`,
));
writeFileSync("dist/404.html", simplePage(
  { path: "/404", title: "Page Not Found | SW Developments", desc: "Page not found.", noindex: true, key: "" },
  `<span class="eyebrow">404</span><h1>That page has moved.</h1><p class="lead">Looking for a basement, kitchen or bathroom renovation in Saskatoon? You’re in the right place.</p>
<div class="hero-ctas" style="margin-top:24px">${callBtn("404", "btn btn-call btn-lg")}<a class="btn btn-ghost btn-lg" href="/">Go to homepage</a></div>`,
));

// SEO files
const today = new Date().toISOString().slice(0, 10);
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `<url><loc>${SITE.url}${p.path}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>\n`);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nDisallow: /thank-you\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

console.log(`Built ${PAGES.length + 2} pages → dist/ (Ads ID: ${SITE.adsId || "not set"})`);
