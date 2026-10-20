import { renderServiceGuide } from "./service-content.mjs";

const guide = document.getElementById("service-guide");
if (guide) {
  const render = lang => {
    guide.innerHTML = renderServiceGuide(guide.dataset.service, lang);
    const node = document.getElementById("page-schema");
    if (!node) return;
    const data = JSON.parse(node.textContent);
    const canonical = document.querySelector('link[rel="canonical"]').href;
    const home = new URL("/", canonical);
    if (lang !== "ru") home.searchParams.set("lang", lang);
    const name = document.querySelector('h1[data-field="title"]').textContent;
    for (const entry of data["@graph"] || []) {
      if (entry["@type"] === "Service") {
        Object.assign(entry, { "@id": `${canonical}#service`, url: canonical, name, description: document.querySelector('meta[name="description"]').content });
        if (entry.offers) entry.offers.url = canonical;
        entry.provider.name = lang === "ru" ? "Фелиция" : "Felitzia";
      }
      if (entry["@type"] === "BreadcrumbList") {
        entry.itemListElement[0].item = home.href;
        entry.itemListElement[0].name = lang === "ru" ? "Фелиция" : "Felitzia";
        Object.assign(entry.itemListElement[1], { name, item: canonical });
      }
    }
    node.textContent = JSON.stringify(data);
  };
  render(document.documentElement.lang);
  document.querySelectorAll(".lang-button").forEach(button => {
    button.addEventListener("click", () => render(button.dataset.lang));
  });
}
