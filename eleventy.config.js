// VPN Журнал: сборка статейника на Eleventy.
// Статьи лежат в src/articles/*.md. Ссылки на Mamba VPN в текстах пишутся
// без меток (https://mamba-res.com/trial), метки ставит transform ниже.
import site from "./src/_data/site.js";
import rubrics from "./src/_data/rubrics.js";

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_LABEL = 40;

function pageCode(url) {
  const p = (url || "/").replace(/^\/+|\/+$/g, "").replace(/\.html$/, "");
  return p ? p.replace(/\//g, "-") : "main";
}

export function utmLabel(url) {
  const lab = `sat_${site.code}_${site.where}_${pageCode(url)}`;
  if (lab.length > MAX_LABEL) {
    throw new Error(`Метка ${lab} длиннее ${MAX_LABEL} символов: укоротите адрес страницы ${url}`);
  }
  return lab;
}

function mambaUrl(path, url) {
  const q = `utm_source=${site.host}&utm_medium=satellite&utm_campaign=${site.campaign}&utm_content=${utmLabel(url)}`;
  return `https://mamba-res.com${path}?${q}`;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function translit(s) {
  const map = { а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"e",ж:"zh",з:"z",и:"i",й:"j",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"c",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya" };
  return String(s).toLowerCase().split("").map((c) => (c in map ? map[c] : c)).join("")
    .replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets", "src/uploads": "uploads" });
  // Файлы подтверждения Google и Яндекса: из static/ прямо в корень сайта.
  eleventyConfig.addPassthroughCopy({ static: "/" });
  eleventyConfig.addWatchTarget("src/assets/");

  // Статьи: все опубликованные, новые сверху.
  eleventyConfig.addCollection("articles", (api) =>
    api.getFilteredByGlob("src/articles/*.md")
      .filter((p) => !p.data.draft)
      .sort((a, b) => b.date - a.date)
  );

  eleventyConfig.addFilter("byTopic", (list, key) => list.filter((p) => (p.data.topics || []).includes(key)));
  eleventyConfig.addFilter("related", (list, url, topics) => {
    const mine = new Set(topics || []);
    return list
      .filter((p) => p.url !== url)
      .map((p) => ({ p, score: (p.data.topics || []).filter((t) => mine.has(t)).length }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.p.date - a.p.date)
      .slice(0, 4)
      .map((x) => x.p);
  });
  eleventyConfig.addFilter("topicName", (key) => (rubrics[key] ? rubrics[key].name : key));
  eleventyConfig.addFilter("readMinutes", (html) => {
    const words = String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 180));
  });
  eleventyConfig.addFilter("totalMinutes", (list) =>
    list.reduce((s, p) => s + Math.max(1, Math.round(String(p.rawInput || "").split(/\s+/).length / 180)), 0)
  );
  eleventyConfig.addFilter("ruDate", (d) => {
    const m = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
    const x = new Date(d);
    return `${x.getUTCDate()} ${m[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
  });
  eleventyConfig.addFilter("head", (list, n) => (list || []).slice(0, n));
  eleventyConfig.addGlobalData("year", () => new Date().getFullYear());
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("rfcDate", (d) => new Date(d).toUTCString());
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("stripTags", (s) => String(s || "").replace(/<[^>]+>/g, "").trim());

  // Оглавление: id для <h2> и список ссылок на них.
  eleventyConfig.addFilter("withHeadingIds", (html) => {
    const seen = {};
    return String(html).replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
      let id = translit(t) || "razdel";
      seen[id] = (seen[id] || 0) + 1;
      if (seen[id] > 1) id += `-${seen[id]}`;
      return `<h2 id="${id}">${t}</h2>`;
    });
  });
  eleventyConfig.addFilter("toc", (html) => {
    const out = [];
    String(html).replace(/<h2 id="([^"]+)">(.*?)<\/h2>/g, (_, id, t) => out.push({ id, text: t.replace(/<[^>]+>/g, "") }));
    return out;
  });

  // Проверка статьи при сборке: адрес и обязательные поля.
  eleventyConfig.addPreprocessor("checkArticle", "md", (data) => {
    if (!data.page.inputPath.includes("/articles/")) return;
    const slug = data.slug;
    if (!slug || !SLUG_RE.test(slug)) {
      throw new Error(`${data.page.inputPath}: поле slug «${slug}» — только латиница a-z, цифры и дефис`);
    }
    if (!data.title || !data.description) {
      throw new Error(`${data.page.inputPath}: нужны поля title и description`);
    }
    utmLabel(`/${slug}/`);
  });

  // UTM-метки на ссылках Mamba VPN и снятие ссылок на бота (правила сателлитов).
  eleventyConfig.addTransform("mambaLinks", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    const url = this.page.url;
    content = content.replace(
      /href=(["'])(?:https?:)?\/\/(?:www\.)?mamba-res\.com(\/[^"'?#]*)?(?:[?#][^"']*)?\1/gi,
      (_, q, path) => {
        // Кнопки ведут на /trial, ссылка на главную остаётся главной.
        const p = !path || path === "/" ? "/" : "/trial";
        return `href=${q}${esc(mambaUrl(p, url))}${q}`;
      }
    );
    content = content.replace(
      /<a\b[^>]*href=(["'])(?:https?:)?\/\/(?:t|telegram)\.me\/mamba_vpn_bot[^"']*\1[^>]*>(.*?)<\/a>/gi,
      (_, q, text) => (text.includes("@mamba_vpn_bot") ? text : `${text} (@mamba_vpn_bot)`)
    );
    return content;
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
