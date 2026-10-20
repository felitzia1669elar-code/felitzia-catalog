import fs from "node:fs";
import { renderServiceGuide, serviceGuides } from "./service-content.mjs";

export function enhanceServicePages() {
  for (const file of ["index.html", "dist/index.html"]) {
    let html = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    const helper = `    function servicePath(href, lang = currentLang) {
      const url = new URL(href, window.location.origin + "/");
      url.pathname = url.pathname.replace(/\\.html$/, "");
      if (lang !== "ru") url.searchParams.set("lang", lang);
      else url.searchParams.delete("lang");
      return url.pathname + url.search;
    }

`;
    if (!html.includes("function servicePath(")) html = html.replace("    function renderCatalog() {", helper + "    function renderCatalog() {");
    html = html.replace('`${link.dataset.detailBase}?lang=${currentLang}`', 'servicePath(link.dataset.detailBase)');
    html = html.replace('escapeHtml(`${item.href}?lang=${currentLang}`)', 'escapeHtml(servicePath(item.href))');
    html = html.replace('      url.pathname = url.pathname.replace(/\\.html$/, "");\n      return url.href;', '      url.pathname = url.pathname.replace(/\\.html$/, "");\n      if (currentLang !== "ru") url.searchParams.set("lang", currentLang);\n      return url.href;');
    html = html.replaceAll('areaServed: ["Moldova", "Romania", "Europe"]', 'areaServed: { "@type": "Country", name: "Moldova" }');
    html = html.replace('href="details/paket.html?lang=ru"', 'href="/details/paket"');
    html = html.replace('translations[requestedLang] ? requestedLang : (localStorage.getItem("felitziaLang") || "ru")', 'translations[requestedLang] ? requestedLang : "ru"');
    for (const [previous, next] of [
      ["12 сфер для разбора жизненного пути", "Нумеролог и астролог онлайн"],
      ["12 domenii pentru analiza drumului de viata", "Numerolog și astrolog online"],
      ["12 areas for reading a life path", "Online numerology and astrology"],
      ["Нумерология, Таро, астрология, руны, родовые программы, совместимость, бизнес-направления и авторские практики в одном понятном каталоге.", "Онлайн-консультации Фелиции для клиентов из Молдовы: разбор даты рождения, Таро, астрология, руны и совместимость. Выберите направление, посмотрите состав услуги и напишите для записи."],
      ["Numerologie, Tarot, astrologie, rune, programe de neam, compatibilitate, directii de business si practici de autor intr-un catalog clar.", "Consultații online cu Felitzia pentru clienți din Republica Moldova: numerologie după data nașterii, Tarot, astrologie, rune și compatibilitate. Alege serviciul, vezi ce include și scrie pentru programare."],
    ]) html = html.replaceAll(previous, next);
    fs.writeFileSync(file, html.replace(/\n/g, "\r\n"));
  }
  for (const base of ["details", "dist/details"]) {
    for (const name of fs.readdirSync(base).filter(name => name.endsWith(".html"))) {
      const file = `${base}/${name}`;
      const slug = name.replace(/\.html$/, "");
      let html = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
      html = html.replace(/const pageContent = (\{[^\n]+\});/, (_, json) => {
        const content = JSON.parse(json);
        for (const [lang, guide] of Object.entries(serviceGuides[slug] || {})) content[lang].title = guide.heading;
        return `const pageContent = ${JSON.stringify(content)};`;
      });
      if (serviceGuides[slug]) html = html.replace(/(<h1 data-field="title">)[\s\S]*?(<\/h1>)/, `$1${serviceGuides[slug].ru.heading}$2`);
      const block = `<div class="service-guide" id="service-guide" data-service="${slug}">${renderServiceGuide(slug, "ru")}</div>`;
      if (html.includes('id="service-guide"')) html = html.replace(/<div class="service-guide" id="service-guide"[^>]*>[\s\S]*?<\/nav><\/div>/, () => block);
      else html = html.replace("    </div>\n  </main>", `      ${block}\n    </div>\n  </main>`);
      if (!html.includes('href="../assets/service-guide.css"')) html = html.replace("</head>", '  <link rel="stylesheet" href="../assets/service-guide.css">\n</head>');
      if (!html.includes('src="../scripts/service-guide-client.mjs"')) html = html.replace("</body>", '  <script type="module" src="../scripts/service-guide-client.mjs"></script>\n</body>');
      html = html.replace('`../index.html?lang=${lang}${hash}`', '`/${lang === "ru" ? "" : `?lang=${lang}`}${hash}`');
      html = html.replace('nextUrl.searchParams.set("lang", currentLang);', 'if (currentLang === "ru") nextUrl.searchParams.delete("lang");\n        else nextUrl.searchParams.set("lang", currentLang);');
      html = html.replace('new URL(window.location.pathname, window.location.origin)', 'new URL(window.location.pathname.replace(/\\.html$/, ""), window.location.origin)');
      // The URL determines the page language, including a Russian URL with no query.
      html = html.replace('(supportedLanguages.includes(localStorage.getItem("felitziaLang")) ? localStorage.getItem("felitziaLang") : "ru")', '"ru"');
      fs.writeFileSync(file, html.replace(/\n/g, "\r\n"));
    }
  }
  for (const file of ["scripts/service-content.mjs", "scripts/service-guide-client.mjs", "assets/service-guide.css"]) fs.copyFileSync(file, `dist/${file}`);
}
