import { mkdir, readFile, readdir, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";

const { images, pdfs } = JSON.parse(await readFile("content/assets.json", "utf8"));
const pull = process.argv.includes("--download");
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
html = html.replaceAll("__PHONE_TEL__","+" + phone).replaceAll("__PHONE__",phone);
for (const [label, value, max] of [
  ["Title", html.match(/<title>([^<]+)<\/title>/i)?.[1], 60],
  ["Meta description", html.match(/<meta name="description" content="([^"]+)"/i)?.[1], 150],
]) {
  const length = [...(value || "")].length;
  if (length === 0 || length > max) throw new Error(`${label} must have 1–${max} characters.`);
  console.log(`${label}: ${length}/${max} characters`);
}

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
  ...["llms.txt", "llms-full.txt", "robots.txt", "sitemap.xml"].map((file) =>
    copyFile(file,path.join(output,file))
  ),
]);
