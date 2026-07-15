import { createHash } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { basename, extname, join, relative } from "node:path";
import { spawnSync } from "node:child_process";

const sourceRoot = "/workspace/scratch/19f0cb93937f/evidence-review-v2";
const outputRoot = "/workspace/sites/cultura-excelencia/public/evidencias/todas";
const dataFile = "/workspace/sites/cultura-excelencia/app/evidence-data.ts";
const activityMap = new Map([
  ["1. Almuerzo Mensual con el Equipo", "almuerzo"],
  ["2. Kick-off de 15 min los lunes", "kickoff"],
  ["3. Conversatorio mensual de aprendizajes del líder", "aprendizaje"],
  ["4. Conversación mensual 11 (coachingfeedback)", "feedback"],
  ["5. Muros de aniversarios y logros", "muros"],
  ["6. Felicitación a cumpleañeros del mes", "cumples"],
  ["7. Viernes de agradecimiento (15 min)", "agradecimiento"],
  ["8. Sesión mensual de Pregúntame lo que sea", "preguntame"],
  ["9. Ejercicio Lo que me gustaría que supieras de mi", "conocer"],
  ["9.1. Rotación de roles en dinámicas", "roles"],
  ["9.2. Caminata GEMBA trimestral", "gemba"],
  ["9.3. Dinamica CULTURA", "rotativa"],
]);
const cityMap = { CBBA: "Cochabamba", LPZ: "La Paz", SCZ: "Santa Cruz" };
const imageExtensions = new Set([".png", ".jpg", ".jpeg"]);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else files.push(path);
  }
  return files;
}

function cleanCaption(path) {
  const raw = basename(path, extname(path)).replaceAll("_", " ").trim();
  if (/^(image|imagen|foto|programa|captura|whatsapp|[a-f0-9-]{18,})/i.test(raw)) return "Evidencia fotográfica";
  return raw.replace(/\s+/g, " ");
}

await mkdir(outputRoot, { recursive: true });
const grouped = Object.fromEntries([...activityMap.values()].map(id => [id, []]));
const skipped = [];

for (const source of await walk(sourceRoot)) {
  if (!imageExtensions.has(extname(source).toLowerCase())) continue;
  const parts = relative(sourceRoot, source).split("/");
  const unitIndex = parts.findIndex(part => part.startsWith("DP ") || part.startsWith("TR "));
  if (unitIndex < 0 || parts.length <= unitIndex + 3) continue;
  const activity = parts[unitIndex + 2];
  const activityId = activityMap.get(activity);
  if (!activityId) continue;
  const hash = createHash("sha1").update(relative(sourceRoot, source)).digest("hex").slice(0, 14);
  const target = join(outputRoot, `${activityId}-${hash}.webp`);
  const converted = spawnSync("convert", [source, "-auto-orient", "-strip", "-resize", "1200x900>", "-quality", "78", target], { encoding: "utf8" });
  if (converted.status !== 0) { skipped.push(relative(sourceRoot, source)); continue; }
  const month = parts[unitIndex + 1].replace(/^\d+\.\s*/, "").toLowerCase().replace(/^./, c => c.toUpperCase());
  grouped[activityId].push({
    src: `/evidencias/todas/${basename(target)}`,
    city: cityMap[parts[0]],
    unit: parts[unitIndex].split(" ")[0],
    month,
    caption: cleanCaption(source),
  });
}

for (const list of Object.values(grouped)) list.sort((a,b)=>`${a.city}${a.unit}${a.month}${a.src}`.localeCompare(`${b.city}${b.unit}${b.month}${b.src}`));
await writeFile(dataFile, `export type EvidenceRecord = { src: string; city: string; unit: string; month: string; caption: string };\nexport const evidenceData: Record<string, EvidenceRecord[]> = ${JSON.stringify(grouped, null, 2)};\n`);
console.log(JSON.stringify({ imported: Object.fromEntries(Object.entries(grouped).map(([k,v])=>[k,v.length])), total: Object.values(grouped).reduce((n,v)=>n+v.length,0), skipped }, null, 2));
