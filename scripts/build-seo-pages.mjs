#!/usr/bin/env node
/**
 * Build crawlable state-benefit and VA-rating pages for GitHub Pages.
 * State text is rendered from assets/js/state-benefits-data.js at author time.
 */
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STATES, STATE_BENEFITS_NOTE } from '../assets/js/state-benefits-data.js';
import { CONDITIONS, RATING_DISCLAIMER, PROPOSAL_NOTE } from './va-conditions-data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://decision-debrief.com';
const TODAY = '2027-01-01';

const RETIREMENT_LABEL = {
  none: 'No state income tax on this pay',
  exempt: 'Military retirement pay is exempt',
  partial: 'Military retirement pay is partly exempt',
  taxed: 'Military retirement pay is generally taxed',
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugifyState(state) {
  if (state.id === 'DC') return 'washington-dc';
  return state.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function write(rel, html) {
  const path = join(ROOT, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
}

function gtag() {
  return `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-T0DM4V2ENC"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-T0DM4V2ENC');
</script>`;
}

function head({ title, description, canonical, ogType = 'article', jsonLd }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${gtag()}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:site_name" content="Decision Debrief">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Decision Debrief: your VA decision letter, finally in plain English">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/assets/og-image.png">
<meta name="apple-itunes-app" content="app-id=6844838412">
<meta name="theme-color" content="#0a1322">
<link rel="icon" href="/assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/tools.css">
<link rel="stylesheet" href="/assets/guides.css">
<link rel="stylesheet" href="/assets/seo-pages.css">
<link rel="stylesheet" href="/assets/newsletter.css">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<link rel="stylesheet" href="/assets/menu.css">
<script src="/assets/menu.js" defer></script>
<script src="/assets/js/analytics.js" defer></script>
<script src="/assets/js/newsletter.js" defer></script>
</head>`;
}

function header(toplinkHref, toplinkLabel) {
  return `<body class="seo-page">
<div class="glow"></div>
<header class="topbar" data-menu-host><div class="wrap"><a class="brand" href="/"><img src="/assets/logo.png" alt="Decision Debrief"></a><div class="menu-actions"><a class="toplink" href="${toplinkHref}">${esc(toplinkLabel)}</a></div></div></header>`;
}

function footer() {
  return `<footer><div class="wrap"><img src="/assets/logo.png" alt="Decision Debrief"><div class="foot-links"><a href="/">Home</a><a href="/get">Get the app</a><a href="/blog/">Blog</a><a href="/guides/">Guides</a><a href="/veteran-benefits/">State benefits</a><a href="/va-ratings/">VA ratings</a><a href="/tools/">Free tools</a><a href="/cheat-sheet/">Cheat sheet</a><a href="/how-to.html">How-to videos</a><a href="/paid-features.html">Paid features</a><a href="/privacy.html">Privacy</a><a href="/support.html">Support</a><a href="/delete-account.html">Delete account</a></div><div class="disc"><strong>Built with input from a VA-accredited claims agent.</strong><br>General information only, not representation or legal advice.<br>Not affiliated with or endorsed by the VA. VA decides disability ratings.</div></div></footer>
</body>
</html>
`;
}

function cta(lede) {
  return `<section class="sec"><div class="wrap narrow"><div class="app-cta cta-band"><span class="kicker">Decision Debrief</span><h2 style="margin-top:12px">Got a VA decision letter?</h2><p class="lede">${esc(lede)}</p><p class="lede" style="margin-top:10px">Decision Debrief is free to download with free tools built in and optional paid features.</p><div class="btn-row"><a class="btn" href="https://decision-debrief.com/get">Get Decision Debrief</a><a class="btn ghost" href="/tools/">See free tools</a></div></div></div></section>`;
}

function faqHtml(items) {
  return items.map(([q, a], i) => `<details class="fold"${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><div class="body"><p>${esc(a)}</p></div></details>`).join('\n');
}

function faqLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

function articleLd({ headline, description, url }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    url,
    mainEntityOfPage: url,
    image: `${SITE}/assets/og-image.png`,
    datePublished: TODAY,
    dateModified: TODAY,
    inLanguage: 'en-US',
    author: { '@type': 'Organization', name: 'Veteran Advocacy Group LLC', url: SITE },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'Veteran Advocacy Group LLC',
      logo: { '@type': 'ImageObject', url: `${SITE}/assets/logo.png` },
    },
  };
}

function crumbsLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function ratingGate(benefit) {
  if (!benefit) return '';
  const bits = [];
  if (typeof benefit.minRating === 'number') {
    bits.push(benefit.minRating === 0 ? 'No minimum rating listed' : `Listed rating gate: ${benefit.minRating}%`);
  }
  if (benefit.requiresPT) bits.push('P&T required');
  if (benefit.requiresPermanent) bits.push('Permanent rating required');
  if (benefit.tdiuOk === true) bits.push('TDIU can qualify');
  if (benefit.tdiuOk === false && ((benefit.minRating || 0) > 0 || benefit.requiresPT)) bits.push('TDIU alone does not meet this gate');
  return bits.length ? `<div class="seo-meta">${bits.map((b) => `<span>${esc(b)}</span>`).join('')}</div>` : '';
}

function benefitCard(title, benefit) {
  if (!benefit?.summary) return '';
  const higher = benefit.higher?.summary
    ? `<p><strong>Higher tier in the data:</strong> ${esc(benefit.higher.summary)}</p>${benefit.higher.tdiuOk === true ? '<div class="seo-meta"><span>TDIU can qualify for the higher tier when the other higher-tier rules are met</span></div>' : ''}`
    : '';
  return `<article class="seo-card"><h3>${esc(title)}</h3>${ratingGate(benefit)}<p>${esc(benefit.summary)}</p>${higher}</article>`;
}

function stateFaqs(state) {
  return [
    [`Does ${state.name} tax VA disability pay?`, state.vaPayTax],
    [`How does ${state.name} treat military retirement pay?`, state.militaryNote],
    [`What property-tax rule is listed for ${state.name}?`, state.property.summary],
    [`Where can I confirm ${state.name} veteran benefits?`, `Confirm current rules with ${state.agency} and the local office named in the benefit summary. County, income, and homestead rules can change.`],
  ];
}

function renderStatePage(state, neighbors) {
  const slug = slugifyState(state);
  const url = `${SITE}/veteran-benefits/${slug}/`;
  const title = `${state.name} Veteran Benefits 2027: Property Tax, Income Tax & More`;
  const description = `${state.name} veteran benefits for 2027: property tax, military retirement tax, plates, education, and other rules from the Decision Debrief state data. Confirm with ${state.agency}.`;
  const faqs = stateFaqs(state);
  const jsonLd = [
    articleLd({ headline: title, description, url }),
    crumbsLd([
      { name: 'Home', url: `${SITE}/` },
      { name: 'State veteran benefits', url: `${SITE}/veteran-benefits/` },
      { name: state.name, url },
    ]),
    faqLd(faqs),
  ];
  const extra = state.extra
    ? `<article class="seo-card"><h3>${esc(state.extra.title)}</h3>${ratingGate(state.extra)}<p>${esc(state.extra.summary)}</p></article>`
    : '';
  const phone = state.phoneDisplay
    ? `<p>Phone: <a href="tel:${esc(state.phone)}">${esc(state.phoneDisplay)}</a></p>`
    : '';
  const neighborLinks = neighbors
    .map((item) => `<a href="/veteran-benefits/${slugifyState(item)}/">${esc(item.name)}</a>`)
    .join('');

  return `${head({ title, description, canonical: url, jsonLd })}
${header('/veteran-benefits/', 'All states')}
<main>
<section class="page-hero"><div class="wrap narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/veteran-benefits/">State veteran benefits</a> / ${esc(state.name)}</nav><span class="kicker">State veteran benefits</span><h1>${esc(state.name)} veteran <span class="accent">benefits 2027</span></h1><p class="lede">Property tax, income tax, plates, and other ${esc(state.name)} rules from the verified state-benefit data used by the Decision Debrief finder. Confirm every figure with the state and local office before you apply.</p><p class="byline">Educational summary &middot; Updated January 2027</p></div></section>
<section class="sec"><div class="wrap narrow guide">
<div class="callout"><b>Confirm before you apply.</b> ${esc(STATE_BENEFITS_NOTE)}</div>
<h2>Official ${esc(state.name)} veterans office</h2>
<p>${esc(state.agency)}. <a href="${esc(state.url)}" rel="noopener noreferrer">${esc(state.url)}</a></p>
${phone}
<p>${esc(state.vaPayTax)}</p>
<h2>Income tax and military retirement</h2>
<p>${esc(RETIREMENT_LABEL[state.militaryRetirement] || 'See the state note below.')}</p>
<p>${esc(state.militaryNote)}</p>
</div></section>
<section class="sec alt"><div class="wrap narrow">
<h2>Benefits listed for ${esc(state.name)}</h2>
<div class="seo-grid">
${benefitCard('Property tax', state.property)}
${benefitCard('Vehicles and plates', state.vehicles)}
${benefitCard('Outdoors and parks', state.outdoors)}
${benefitCard('Education', state.education)}
${benefitCard('Homes and care', state.homes)}
${benefitCard('Employment', state.employment)}
${extra}
</div>
<p class="note">These summaries are the published rows in the site’s state-benefit data. If a category is short, the source data is short. Dollar amounts, income caps, and filing windows can change.</p>
</div></section>
<section class="sec"><div class="wrap narrow">
<h2>Questions</h2>
${faqHtml(faqs)}
</div></section>
<section class="sec alt"><div class="wrap narrow">
<h2>Related pages</h2>
<p class="lede">Open the interactive finder for ${esc(state.name)}, or read another state’s page.</p>
<div class="chips"><a href="/tools/state-benefits.html?state=${esc(state.id)}">${esc(state.name)} benefits finder</a><a href="/veteran-benefits/">All state pages</a><a href="/va-ratings/">VA rating guides</a><a href="/tools/tdiu-checker.html">TDIU checker</a>${neighborLinks}</div>
</div></section>
${cta(`Upload your VA decision letter and see what was granted, denied, and why, in plain English. Then use the ${state.name} summaries on this page with the official state office.`)}
<section class="sec alt"><div class="wrap narrow"><div data-newsletter="full"></div></div></section>
</main>
${footer()}`;
}

function renderStateIndex() {
  const url = `${SITE}/veteran-benefits/`;
  const title = 'State Veteran Benefits 2027: All 50 States and DC';
  const description = 'Browse 2027 veteran benefits by state: property tax, income tax, plates, education, and more. Each page uses the verified Decision Debrief state data.';
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url,
      isPartOf: { '@type': 'WebSite', name: 'Decision Debrief', url: `${SITE}/` },
      hasPart: STATES.map((state) => ({
        '@type': 'Article',
        headline: `${state.name} Veteran Benefits 2027`,
        url: `${SITE}/veteran-benefits/${slugifyState(state)}/`,
      })),
    },
    crumbsLd([
      { name: 'Home', url: `${SITE}/` },
      { name: 'State veteran benefits', url },
    ]),
  ];
  const cards = STATES.map((state) => {
    const slug = slugifyState(state);
    return `<a href="/veteran-benefits/${slug}/"><strong>${esc(state.name)}</strong><span>${esc(state.property.summary)}</span></a>`;
  }).join('\n');
  return `${head({ title, description, canonical: url, ogType: 'website', jsonLd })}
${header('/tools/state-benefits.html', 'Benefits finder')}
<main>
<section class="page-hero"><div class="wrap narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / State veteran benefits</nav><span class="kicker">50 states and DC</span><h1>State veteran <span class="accent">benefits</span></h1><p class="lede">Pick a state to read the property-tax, income-tax, plate, education, and other summaries from the Decision Debrief state-benefit data. Confirm every rule with the state veterans agency before you apply.</p></div></section>
<section class="sec"><div class="wrap"><div class="callout">${esc(STATE_BENEFITS_NOTE)}</div><div class="state-list">${cards}</div></div></section>
<section class="sec alt"><div class="wrap narrow"><h2>Related tools</h2><div class="chips"><a href="/tools/state-benefits.html">State benefits finder</a><a href="/va-ratings/">VA rating guides</a><a href="/tools/tdiu-checker.html">TDIU checker</a><a href="/get">Get Decision Debrief</a></div></div></section>
${cta('Upload your VA decision letter and see what was granted, denied, and why, in plain English, with your appeal deadline and review options.')}
</main>
${footer()}`;
}

function renderConditionPage(condition) {
  const url = `${SITE}/va-ratings/${condition.slug}/`;
  const jsonLd = [
    articleLd({ headline: condition.title, description: condition.description, url }),
    crumbsLd([
      { name: 'Home', url: `${SITE}/` },
      { name: 'VA ratings', url: `${SITE}/va-ratings/` },
      { name: condition.name, url },
    ]),
    faqLd(condition.faq),
  ];
  const rows = condition.ratings
    .map(([level, text]) => `<tr><td>${esc(level)}</td><td>${esc(text)}</td></tr>`)
    .join('');
  const notes = (condition.notes || []).map((note) => `<li>${esc(note)}</li>`).join('');
  const secondary = condition.secondary.map((item) => `<li>${esc(item)}</li>`).join('');
  const evidence = condition.evidence.map((item) => `<li>${esc(item)}</li>`).join('');
  const related = condition.related
    .map((slug) => CONDITIONS.find((item) => item.slug === slug))
    .filter(Boolean)
    .map((item) => `<a href="/va-ratings/${item.slug}/">${esc(item.name)}</a>`)
    .join('');
  const tools = condition.tools.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('');
  const proposal = condition.proposal
    ? `<div class="callout rating-note"><b>Proposed changes are not law.</b> ${esc(PROPOSAL_NOTE)}</div>`
    : '';

  return `${head({ title: `${condition.title} | Decision Debrief`, description: condition.description, canonical: url, jsonLd })}
${header('/va-ratings/', 'All ratings')}
<main>
<section class="page-hero"><div class="wrap narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/va-ratings/">VA ratings</a> / ${esc(condition.name)}</nav><span class="kicker">VA rating guide</span><h1>${esc(condition.name)} <span class="accent">VA rating</span></h1><p class="lede">${esc(condition.intro)}</p><p class="byline">Checked against eCFR Title 38, current through December 30, 2026 &middot; Updated January 2027</p></div></section>
<section class="sec"><div class="wrap narrow guide">
<div class="callout"><b>VA decides the rating.</b> ${esc(RATING_DISCLAIMER)}</div>
<h2>Diagnostic code and section</h2>
<p>${esc(condition.name)} is discussed here under diagnostic code ${esc(condition.dc)} in ${esc(condition.section)}.</p>
${proposal}
<h2>Current rating percentages</h2>
<div class="table-wrap"><table class="rates"><thead><tr><th>Rating</th><th>What the current schedule says</th></tr></thead><tbody>${rows}</tbody></table></div>
${notes ? `<h3>Notes from the schedule</h3><ul>${notes}</ul>` : ''}
</div></section>
<section class="sec alt"><div class="wrap narrow guide">
<h2>Common secondary conditions</h2>
<p>These are conditions veterans often see discussed together. A secondary grant still needs evidence that the service-connected condition caused or aggravated the other condition.</p>
<ul>${secondary}</ul>
<h2>Evidence and the C&amp;P exam</h2>
<ul>${evidence}</ul>
</div></section>
<section class="sec"><div class="wrap narrow">
<h2>Questions</h2>
${faqHtml(condition.faq)}
</div></section>
<section class="sec alt"><div class="wrap narrow">
<h2>Related pages and tools</h2>
<div class="chips">${related}${tools}<a href="/va-ratings/">All VA rating guides</a><a href="/guides/how-to-read-a-va-decision-letter.html">How to read a decision letter</a><a href="/veteran-benefits/">State veteran benefits</a></div>
</div></section>
${cta('If you already have a decision, upload the letter and see what VA granted, denied, and why, including the diagnostic code and percentage.')}
<section class="sec alt"><div class="wrap narrow"><div data-newsletter="full"></div></div></section>
</main>
${footer()}`;
}

function renderConditionIndex() {
  const url = `${SITE}/va-ratings/`;
  const title = 'VA Disability Ratings for Common Conditions | Decision Debrief';
  const description = 'Plain-English VA rating guides for tinnitus, hearing loss, PTSD, sleep apnea, back, knee, migraines, GERD, and other common conditions, with 38 CFR diagnostic codes.';
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url,
      hasPart: CONDITIONS.map((item) => ({
        '@type': 'Article',
        headline: item.title,
        url: `${SITE}/va-ratings/${item.slug}/`,
      })),
    },
    crumbsLd([
      { name: 'Home', url: `${SITE}/` },
      { name: 'VA ratings', url },
    ]),
  ];
  const cards = CONDITIONS.map((item) => `<a class="card card-link" href="/va-ratings/${item.slug}/"><div class="meta">DC ${esc(item.dc)}</div><h3>${esc(item.name)}</h3><p>${esc(item.short)}</p><span class="go">Read the rating guide &rarr;</span></a>`).join('\n');
  return `${head({ title, description, canonical: url, ogType: 'website', jsonLd })}
${header('/tools/c-and-p-exam-prep.html', 'C&P exam prep')}
<main>
<section class="page-hero"><div class="wrap narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / VA ratings</nav><span class="kicker">38 CFR Part 4</span><h1>VA ratings for <span class="accent">common conditions</span></h1><p class="lede">Current rating percentages, diagnostic codes, secondary conditions, and C&amp;P exam notes for conditions veterans search for most. VA decides every rating. Proposed 2022 schedule changes are not treated as law on these pages.</p></div></section>
<section class="sec"><div class="wrap narrow"><div class="callout"><b>VA decides the rating.</b> ${esc(RATING_DISCLAIMER)}</div><div class="cards two cond-list" style="margin-top:18px">${cards}</div></div></section>
<section class="sec alt"><div class="wrap narrow"><h2>Related tools</h2><div class="chips"><a href="/tools/c-and-p-exam-prep.html">C&amp;P exam prep</a><a href="/tools/secondary-conditions.html">Secondary condition explorer</a><a href="/tools/sleep-apnea-tinnitus.html">Sleep apnea and tinnitus checker</a><a href="/veteran-benefits/">State veteran benefits</a><a href="/get">Get Decision Debrief</a></div></div></section>
${cta('Upload your VA decision letter and see the diagnostic code, percentage, and reasons VA gave, in plain English.')}
</main>
${footer()}`;
}

function updateSitemap() {
  const existing = [
    '/',
    '/get',
    '/cheat-sheet/',
    '/tools/',
    '/tools/symptom-logs.html',
    '/tools/va-forms.html',
    '/tools/tdiu-checker.html',
    '/tools/statement-builder.html',
    '/tools/c-and-p-exam-prep.html',
    '/tools/secondary-conditions.html',
    '/tools/smc-dependent-rates.html',
    '/tools/appeal-deadline.html',
    '/tools/state-benefits.html',
    '/tools/back-pay.html',
    '/tools/payday-calendar.html',
    '/tools/mos-condition-checker.html',
    '/tools/sleep-apnea-tinnitus.html',
    '/how-to.html',
    '/paid-features.html',
    '/support.html',
    '/privacy.html',
    '/delete-account.html',
    '/guides/',
    '/guides/how-to-read-a-va-decision-letter.html',
    '/guides/higher-level-review-vs-supplemental-claim.html',
    '/guides/va-claim-denied-no-nexus.html',
    '/quick-va-links.html',
    '/blog/',
    '/blog/what-changed-for-veterans-on-january-1-2027/',
    '/veteran-benefits/',
    '/va-ratings/',
  ];
  const urls = [
    ...existing,
    ...STATES.map((state) => `/veteran-benefits/${slugifyState(state)}/`),
    ...CONDITIONS.map((item) => `/va-ratings/${item.slug}/`),
  ];
  const seen = new Set();
  const unique = urls.filter((path) => {
    if (seen.has(path)) return false;
    seen.add(path);
    return true;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')}
</urlset>
`;
  writeFileSync(join(ROOT, 'sitemap.xml'), xml);
}

function patchSharedChrome() {
  const menuPath = join(ROOT, 'assets/menu.js');
  let menu = readFileSync(menuPath, 'utf8');
  if (!menu.includes('/cheat-sheet/')) {
    menu = menu.replace(
      '["VA ratings","/va-ratings/",""]',
      '["VA ratings","/va-ratings/",""],["Cheat sheet","/cheat-sheet/",""]',
    );
    writeFileSync(menuPath, menu);
  }
}

const sorted = [...STATES].sort((a, b) => a.name.localeCompare(b.name));
write('veteran-benefits/index.html', renderStateIndex());
for (let i = 0; i < sorted.length; i += 1) {
  const neighbors = [sorted[i - 1], sorted[i + 1]].filter(Boolean);
  write(`veteran-benefits/${slugifyState(sorted[i])}/index.html`, renderStatePage(sorted[i], neighbors));
}
write('va-ratings/index.html', renderConditionIndex());
for (const condition of CONDITIONS) {
  write(`va-ratings/${condition.slug}/index.html`, renderConditionPage(condition));
}
updateSitemap();
patchSharedChrome();
console.log(`Wrote ${STATES.length} state pages, ${CONDITIONS.length} condition pages, indexes, and sitemap.`);
