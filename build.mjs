import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";

const { images, pdfs } = JSON.parse(await readFile("content/assets.json", "utf8"));
const pull = process.argv.includes("--download");
const publish = process.env.VERCEL_ENV === "production";
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL);
const site = new URL(host || "http://localhost:4173").origin;
const project = "https://srijannirvana.com/";
const official = "https://www.srijanrealty.com/property/nirvana/";
const updates = "https://www.srijanrealty.com/nirvana-construction-updates/";
const allowedHosts = new Set(["www.srijanrealty.com", "nirvana.srijanrealty.com", "srijannirvana.com", "www.srijannirvana.com", "i.ytimg.com"]);
let sharp;
let cheerio;
if (pull) [{ default: sharp }, cheerio] = await Promise.all([import("sharp"), import("cheerio")]);

const output = "public";
await Promise.all(["assets/images/originals", "assets/pdf"].map((dir) => mkdir(dir, { recursive: true })));

async function bytes(url, kind) {
  const input = new URL(url);
  if (input.protocol !== "https:" || !allowedHosts.has(input.hostname)) throw new Error("Unapproved asset host");
  const response = await fetch(input, { signal: AbortSignal.timeout(12000) });
  if (!response.ok || !allowedHosts.has(new URL(response.url).hostname)) throw new Error("Source returned " + response.status);
  const type = response.headers.get("content-type") || "";
  if (!type.includes(kind) && !(kind === "pdf" && type.includes("octet-stream"))) throw new Error("Unexpected content type " + type);
  const result = Buffer.from(await response.arrayBuffer());
  if (result.length > 28 * 1024 * 1024) throw new Error("Asset exceeds 28 MB");
  return result;
}

async function page(url) {
  try {
    return cheerio.load(await bytes(url, "html").then((buffer) => buffer.toString("utf8")));
  } catch (error) {
    console.warn("Source page unavailable", url, error.message);
    return cheerio.load("");
  }
}

function pageImages($, base) {
  const rows = new Map();
  const add = (raw, label) => {
    if (!raw) return;
    try {
      const url = new URL(raw, base);
      if (!allowedHosts.has(url.hostname) || !/\.(jpe?g|png|webp)$/i.test(url.pathname)) return;
      if (/-\d{2,4}x\d{2,4}\./.test(url.pathname)) url.pathname = url.pathname.replace(/-\d{2,4}x\d{2,4}(?=\.)/, "");
      const existing = rows.get(url.href);
      if (!existing || label.length > existing.label.length) rows.set(url.href, { url: url.href, label });
    } catch {}
  };
  $("img, a[href], meta[property='og:image']").each((_, node) => {
    const el = $(node);
    const label = [el.attr("alt"), el.attr("title"), el.closest("figure").find("figcaption").text()].filter(Boolean).join(" ");
    ["data-src","data-lazy-src","src","href","content"].forEach((attr) => add(el.attr(attr), label));
  });
  return [...rows.values()];
}

let fallback = {};
if (pull) {
  const jobs = await Promise.all([page(project), page(official), page(updates)]);
  const projectImages = pageImages(jobs[0], project);
  const developerImages = pageImages(jobs[1], official);
  const constructionImages = pageImages(jobs[2], updates).filter(({ url, label }) => /bungalow|cl[-_ ]?\d+|construction|november|october|IMG[-_]|DSC/i.test(url + " " + label) && !/logo|icon|avatar/i.test(url));
  const projectImagesMatching = (pattern) => projectImages.filter(({ url }) => pattern.test(url));
  const developerGallery = developerImages.filter(({ url, label }) => /nirvana|bungalow|elevation|exterior/i.test(url + " " + label) && !/logo|icon|nirvana\.(png|webp)/i.test(url));
  const club = developerImages.filter(({ url, label }) => /jacuzzi|banquet|pool|community.hall|clubhouse|barbecue|reception/i.test(url + " " + label));
  const heroOptions = [...projectImagesMatching(/\/banner\//i), ...developerGallery];
  fallback = {
    hero: heroOptions.map(({url}) => url),
    "hero-mobile": heroOptions.map(({url}) => url),
    overview: [...projectImagesMatching(/\/about\//i), ...heroOptions].map(({url}) => url),
  };
  for (let n = 1; n <= 10; n++) {
    fallback["elevation" + n] = [...projectImagesMatching(/elevation\/elevation/i), ...developerGallery].slice(n-1,n).map(({url}) => url);
    fallback["club" + n] = club.slice(n-1,n).map(({url}) => url);
  }
  constructionImages.slice(0,4).forEach(({url},i) => { fallback["construction" + (i+1)] = [url]; });
}

async function existing(file) {
  try { await readFile(file); return true; }
  catch { return false; }
}

async function imageAsset(key, url) {
  const outputFile = "assets/images/" + key + ".webp";
  if (await existing(outputFile)) return "/" + outputFile;
  if (!pull) return null;
  const source = [url];
  for (const candidate of new Set([...source, ...(fallback[key] || [])])) {
    try {
      const original = await bytes(candidate, "image");
      let photo = sharp(original, { limitInputPixels: 80_000_000 }).rotate();
      if (candidate === images.hero && key === "hero") {
        photo = photo.extract({ left: 8, top: 62, width: 1046, height: 833 });
      }
      if (candidate === images["hero-mobile"] && key === "hero-mobile") {
        photo = photo.extract({ left: 4, top: 50, width: 492, height: 364 });
      }
      const width = key === "hero-mobile" ? 1050 : key === "hero" ? 2000 : key.startsWith("floor") ? 1050 : 1200;
      const result = await photo.resize({ width, withoutEnlargement:true }).webp({ quality: key.startsWith("floor") ? 88 : 80 }).toBuffer();
      const extension = path.extname(new URL(candidate).pathname).toLowerCase();
      await Promise.all([writeFile("assets/images/originals/" + key + extension, original), writeFile(outputFile, result)]);
      return "/" + outputFile;
    } catch (error) {
      console.warn("Asset unavailable", key, candidate, error.message);
    }
  }
  return null;
}

async function pdfAsset(key, url) {
  const file = "assets/pdf/" + key + ".pdf";
  if (await existing(file)) return "/" + file;
  if (!pull) return null;
  try {
    const result = await bytes(url, "pdf");
    if (result.subarray(0,5).toString() !== "%PDF-") throw new Error("Invalid PDF header");
    await writeFile(file, result);
    return "/" + file;
  } catch (error) {
    console.warn("Document unavailable", key, error.message);
    return null;
  }
}

async function resolveAssets(entries, resolve) {
  const result = {};
  for (let i = 0; i < entries.length; i += 8) {
    const batch = entries.slice(i, i + 8);
    await Promise.all(batch.map(async ([key, url]) => { result[key] = await resolve(key, url); }));
  }
  return result;
}

const [localImages, localPdfs] = await Promise.all([resolveAssets(Object.entries(images), imageAsset), resolveAssets(Object.entries(pdfs), pdfAsset)]);
let [html, script, style] = await Promise.all(["index.html", "script.js", "styles.css"].map((f) => readFile(f, "utf8")));
const missing = [...Object.entries(localImages), ...Object.entries(localPdfs)].filter(([, value]) => !value).map(([key]) => key);
if (pull) console.log("Assets still remote or missing:", missing.join(", ") || "none");
if (publish && !localImages.hero) throw new Error("A verified local hero image is required for production.");

const og = localImages.hero ? site + localImages.hero : images.hero;
html = html.replaceAll("__SITE_URL__", site).replaceAll("__OG_IMAGE__", og);
if (localImages.logo) html = html.replace('rel="icon" href="' + images.logo + '"','rel="icon" href="' + localImages.logo + '"');
if (!publish && process.env.VERCEL) html = html.replace("<head>", '<head><meta name="robots" content="noindex">');

html = html.replace(/<(?:img|source) data-asset="([^"]+)"[^>]*>/g, (tag, key) => {
  if (localImages[key]) return tag.replace(/(src|srcset)="[^"]*"/, '$1="' + localImages[key] + '"');
  if (key === "hero-mobile" && localImages.hero) return "";
  return tag;
});
for (const [key, local] of Object.entries(localPdfs)) {
  if (local) script = script.replaceAll(pdfs[key], local);
}

await mkdir(output, { recursive:true });
const copyAssets = async (locations) => {
  for (const file of Object.values(locations).filter(Boolean)) {
    const target = path.join(output, file.slice(1));
    await mkdir(path.dirname(target), { recursive:true });
    await copyFile(file.slice(1), target);
  }
};
await Promise.all([
  copyAssets(localImages),
  copyAssets(localPdfs),
  writeFile(path.join(output,"index.html"), html),
  writeFile(path.join(output,"script.js"), script),
  writeFile(path.join(output,"styles.css"), style),
  writeFile(path.join(output,"robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + site + "/sitemap.xml\n"),
  writeFile(path.join(output,"sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + site + '/</loc></url></urlset>\n'),
]);
