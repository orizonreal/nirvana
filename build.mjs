import { mkdir, readFile, readdir, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";

const { images, pdfs } = JSON.parse(await readFile("content/assets.json", "utf8"));
const pull = process.argv.includes("--download");
const publish = process.env.VERCEL_ENV === "production";
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL);
const site = new URL(host || "https://nirvana-phi-nine.vercel.app").origin;
const output = "public";
const icons = [
  "/favicon.ico",
  ...["favicon", "favicon-32", "apple-touch-icon", "icon-192", "icon-512"].map((name) => "/assets/favicon/" + name + ".png"),
];

await mkdir("assets/pdf", { recursive:true });

async function pdfAsset(key, url) {
  const file = "assets/pdf/" + key + ".pdf";
  try {
    const local = await readFile(file);
    if (local.subarray(0,5).toString() === "%PDF-") return "/" + file;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (!pull) return null;
  try {
    const response = await fetch(url, { signal:AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("Source returned " + response.status);
    const result = Buffer.from(await response.arrayBuffer());
    if (result.length > 28 * 1024 * 1024 || result.subarray(0,5).toString() !== "%PDF-") {
      throw new Error("Invalid or oversized PDF");
    }
    await writeFile(file,result);
    return "/" + file;
  } catch (error) {
    console.warn("Document unavailable", key, error.message);
    return null;
  }
}

const localPdfs = await Promise.all(Object.entries(pdfs).map(async ([key,url]) => [key, await pdfAsset(key,url)]));
let [html, script, style] = await Promise.all(["index.html", "script.js", "styles.css"].map((file) => readFile(file, "utf8")));
const phone = script.match(/\bphone: "(\d+)"/)?.[1];
if (!phone) throw new Error("CONFIG.phone is required.");
html = html.replaceAll("__SITE_URL__",site).replaceAll("__OG_IMAGE__",site + images["hero-desktop"]).replaceAll("__PHONE_TEL__","+" + phone).replaceAll("__PHONE__",phone);
if (!publish && process.env.VERCEL) html = html.replace("</head>", '<meta name="robots" content="noindex">\n</head>');

const documents = Object.fromEntries(localPdfs.filter(([,local]) => local));
script = script.replace("/* local-documents */ {}", JSON.stringify(documents));

const assets = new Set([...Object.values(images), ...icons, ...localPdfs.map(([,local]) => local).filter(Boolean)]);
for (const directory of ["assets/fonts", "assets/ui"]) {
  for (const file of await readdir(directory)) assets.add("/" + directory + "/" + file);
}
await mkdir(output,{ recursive:true });
async function copyAsset(file) {
  const target = path.join(output,file.slice(1));
  await mkdir(path.dirname(target),{ recursive:true });
  await copyFile(file.slice(1),target);
}

await Promise.all([
  ...[...assets].map(copyAsset),
  writeFile(path.join(output,"index.html"),html),
  writeFile(path.join(output,"script.js"),script),
  writeFile(path.join(output,"styles.css"),style),
  copyFile("404.html",path.join(output,"404.html")),
  copyFile("site.webmanifest",path.join(output,"site.webmanifest")),
  ...["llms.txt", "robots.txt", "sitemap.xml"].map(async (file) => {
    const template = await readFile(file,"utf8");
    await writeFile(path.join(output,file),template.replaceAll("__SITE_URL__",site));
  }),
]);
