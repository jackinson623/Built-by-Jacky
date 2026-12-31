import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const guidesPath = path.join(rootDir, 'src', 'data', 'guides.json');

const SITE_ORIGIN = 'https://jackytan.me';
const LAST_MOD = '2026-12-31';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceMetaTag(html, pattern, replacement) {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function buildRouteHtml(baseHtml, {
  title,
  description,
  canonicalPath,
  ogType = 'website',
  jsonLd,
  bodyHtml,
}) {
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  let out = baseHtml;

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  out = replaceMetaTag(
    out,
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  out = replaceMetaTag(
    out,
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );
  out = replaceMetaTag(
    out,
    /<meta\s+property="og:type"[\s\S]*?\/>/i,
    `<meta property="og:type" content="${ogType}" />`,
  );
  out = replaceMetaTag(
    out,
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`,
  );
  out = replaceMetaTag(
    out,
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  out = replaceMetaTag(
    out,
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  out = replaceMetaTag(
    out,
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );
  out = replaceMetaTag(
    out,
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );

  // Light sub-pages do not render the hero cloud background or homepage noscript fallback
  out = out.replace(
    /\s*<link\s+rel="preload"[^>]*hero-clouds\.webp[^>]*\/>/i,
    '',
  );
  out = replaceMetaTag(
    out,
    /<meta\s+name="theme-color"[\s\S]*?\/>/i,
    `<meta name="theme-color" content="#ffffff" />`,
  );
  out = out.replace(/\s*<noscript>[\s\S]*?<\/noscript>/i, '');

  if (jsonLd) {
    out = out.replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`,
    );
  }

  // Embed readable static HTML inside <div id="root"> so AI crawlers & non-JS bots read full content.
  // React cleanly replaces it upon mount in real browsers.
  if (bodyHtml) {
    out = out.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  }

  return out;
}

function renderGuideArticleHtml(guide) {
  const sectionsHtml = guide.sections
    .map((section) => {
      const paras = section.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n');
      const table = section.table
        ? `<table><thead><tr>${section.table.headers
            .map((h) => `<th>${escapeHtml(h)}</th>`)
            .join('')}</tr></thead><tbody>${section.table.rows
            .map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table>`
        : '';
      const templates = section.templates
        ? section.templates
            .map(
              (tpl) =>
                `<section><h3>${escapeHtml(tpl.label)}</h3><p>Subject: ${escapeHtml(
                  tpl.subject,
                )}</p><pre>${escapeHtml(tpl.body)}</pre></section>`,
            )
            .join('\n')
        : '';
      return `<section><h2>${escapeHtml(section.heading)}</h2>${paras}${table}${templates}</section>`;
    })
    .join('\n');

  const takeaways = guide.keyTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join('');

  return `<main style="max-width:860px;margin:0 auto;padding:64px 24px;font-family:system-ui,sans-serif;background:#ffffff;color:#111111;line-height:1.6;">
    <nav aria-label="Breadcrumb"><a href="/">Built by Jacky</a> / <a href="/guides">Guides</a> / ${escapeHtml(guide.category)}</nav>
    <article>
      <h1>${escapeHtml(guide.title)}</h1>
      <p>By Jacky Tan · Updated ${escapeHtml(guide.updatedDate)} · ${escapeHtml(guide.readTime)}</p>
      <p><strong>Short answer:</strong> ${escapeHtml(guide.directAnswer)}</p>
      <h2>Key takeaways</h2>
      <ul>${takeaways}</ul>
      ${sectionsHtml}
    </article>
    <p><a href="/guides">All quote reactivation guides</a> · <a href="mailto:jackinson6435@gmail.com">Ask Jacky about the 45–60 day sprint</a></p>
  </main>`;
}

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function run() {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const guides = JSON.parse(fs.readFileSync(guidesPath, 'utf8'));

  // 1. Enrich root dist/index.html with readable static content for non-JS crawlers (styled dark to match hero)
  const homeBodyHtml = `<main style="min-height:100vh;padding:48px 24px;font-family:system-ui,sans-serif;background:#08101c;color:#f2efe9;line-height:1.6;">
    <div style="max-width:860px;margin:0 auto;">
      <h1>TURN STALLED QUOTES INTO booked installs.</h1>
      <p>Quote Checkin is a one-time 45–60 day backlog reactivation sprint for sign and vehicle wrap shops — reviving quiet estimates stuck in proofing or budget approval, with zero ad spend.</p>
      <section>
        <h2>How Quote Checkin Works</h2>
        <ol>
          <li>Send your 45–60 day backlog — drop any messy export from QuickBooks, shopVOX, Square, or your inbox.</li>
          <li>Plain-text check-ins send under your shop name via DNS subdomain or our verified Quote Checkin domain.</li>
          <li>Stops automatically the second a customer replies and forwards straight to your inbox.</li>
        </ol>
      </section>
      <section>
        <h2>Practical Guides</h2>
        <ul>${guides
          .map(
            (g) =>
              `<li><a href="/guides/${g.slug}" style="color:#9fd8ff;">${escapeHtml(g.title)}</a></li>`,
          )
          .join('')}</ul>
      </section>
      <section>
        <h2>Selected Builds</h2>
        <ul>
          <li><a href="https://kettler-acoustics.pages.dev" style="color:#9fd8ff;">Kettler Acoustics</a></li>
          <li><a href="https://skill-chain.pages.dev" style="color:#9fd8ff;">Skill-Chain</a></li>
        </ul>
      </section>
      <p><a href="/privacy" style="color:#9fd8ff;">Privacy</a> · <a href="mailto:jackinson6435@gmail.com" style="color:#9fd8ff;">jackinson6435@gmail.com</a></p>
    </div>
  </main>`;

  const enrichedHome = baseHtml.replace('<div id="root"></div>', `<div id="root">${homeBodyHtml}</div>`);
  writeFileEnsureDir(indexHtmlPath, enrichedHome);

  // 2. Prerender /guides hub
  const guidesHubHtml = buildRouteHtml(baseHtml, {
    title: 'Quote Reactivation Guides | Built by Jacky',
    description:
      'Plain-English guides for sign and vehicle wrap shops: quote follow-up templates, CAN-SPAM compliance, CSV exports, and backlog reactivation sprints.',
    canonicalPath: '/guides',
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Quote Reactivation Guides',
      url: `${SITE_ORIGIN}/guides`,
      description:
        'Plain-English playbooks for sign and vehicle wrap shops reviving stalled 45–60 day estimates.',
      hasPart: guides.map((g) => ({
        '@type': 'Article',
        headline: g.title,
        url: `${SITE_ORIGIN}/guides/${g.slug}`,
      })),
    },
    bodyHtml: `<main style="max-width:860px;margin:0 auto;padding:64px 24px;font-family:system-ui,sans-serif;background:#ffffff;color:#111111;line-height:1.6;">
      <a href="/">Built by Jacky</a>
      <h1>Practical guides for reviving stalled quotes.</h1>
      <p>Short, plain-English playbooks for sign and vehicle wrap shops — templates, CAN-SPAM rules, CSV exports, and how the one-time 45–60 day sprint works.</p>
      <ul>${guides
        .map(
          (g) =>
            `<li><a href="/guides/${g.slug}">${escapeHtml(g.title)}</a> — ${escapeHtml(g.metaDescription)}</li>`,
        )
        .join('')}</ul>
    </main>`,
  });
  writeFileEnsureDir(path.join(distDir, 'guides', 'index.html'), guidesHubHtml);

  // 3. Prerender each guide article page with Article + BreadcrumbList schema
  for (const guide of guides) {
    const canonicalPath = `/guides/${guide.slug}`;
    const pageHtml = buildRouteHtml(baseHtml, {
      title: guide.seoTitle,
      description: guide.metaDescription,
      canonicalPath,
      ogType: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Built by Jacky', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_ORIGIN}/guides` },
              { '@type': 'ListItem', position: 3, name: guide.title, item: `${SITE_ORIGIN}${canonicalPath}` },
            ],
          },
          {
            '@type': 'Article',
            headline: guide.title,
            description: guide.metaDescription,
            datePublished: guide.publishedDate,
            dateModified: guide.updatedDate,
            mainEntityOfPage: `${SITE_ORIGIN}${canonicalPath}`,
            author: { '@type': 'Person', name: 'Jacky Tan', url: `${SITE_ORIGIN}/` },
            publisher: { '@type': 'Organization', name: 'Built by Jacky', url: `${SITE_ORIGIN}/` },
          },
        ],
      },
      bodyHtml: renderGuideArticleHtml(guide),
    });
    writeFileEnsureDir(path.join(distDir, 'guides', guide.slug, 'index.html'), pageHtml);
  }

  // 4. Prerender /privacy
  const privacyHtml = buildRouteHtml(baseHtml, {
    title: 'Privacy Policy | Built by Jacky',
    description:
      'Simple, client-owned privacy policy for Built by Jacky and Quote Checkin backlog reactivation sprints — never sold, never shared.',
    canonicalPath: '/privacy',
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Privacy Policy — Built by Jacky',
      url: `${SITE_ORIGIN}/privacy`,
      dateModified: LAST_MOD,
    },
    bodyHtml: `<main style="max-width:860px;margin:0 auto;padding:64px 24px;font-family:system-ui,sans-serif;background:#ffffff;color:#111111;line-height:1.6;">
      <a href="/">Built by Jacky</a>
      <h1>Simple, client-owned privacy.</h1>
      <p>Every contact list and project detail you share with Built by Jacky stays strictly yours — never sold, never shared. No registrar, Gmail, or shop-software passwords are ever requested.</p>
      <p>Contact: <a href="mailto:jacky@jackytan.me">jacky@jackytan.me</a></p>
    </main>`,
  });
  writeFileEnsureDir(path.join(distDir, 'privacy', 'index.html'), privacyHtml);

  // 5. Generate sitemap.xml in both dist/ and public/ (excludes /onboard)
  const urls = [
    { loc: `${SITE_ORIGIN}/`, changefreq: 'monthly', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/guides`, changefreq: 'monthly', priority: '0.8' },
    ...guides.map((g) => ({
      loc: `${SITE_ORIGIN}/guides/${g.slug}`,
      changefreq: 'monthly',
      priority: '0.8',
    })),
    { loc: `${SITE_ORIGIN}/privacy`, changefreq: 'yearly', priority: '0.3' },
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${LAST_MOD}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

  writeFileEnsureDir(path.join(distDir, 'sitemap.xml'), sitemapXml);
  writeFileEnsureDir(path.join(publicDir, 'sitemap.xml'), sitemapXml);

  console.log(`[prerender-seo] Generated ${urls.length} static routes and sitemap.xml`);
}

run();
