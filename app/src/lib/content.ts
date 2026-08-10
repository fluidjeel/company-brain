import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface EncyclopediaEntry {
  slug: string;
  title: string;
  plane: string;
  planeColor: string;
  components: number;
  content: string;
}

const contentDir = path.join(process.cwd(), "content");

const planeColors: Record<string, string> = {
  overview: "violet",
  experience: "violet",
  "domain-intelligence": "blue",
  "enterprise-cognition": "cyan",
  "knowledge-fabric": "emerald",
  "systems-of-record": "amber",
  "trust-operations": "red",
  "cross-cutting": "slate",
};

const planeNames: Record<string, string> = {
  overview: "Architecture Overview",
  experience: "Experience Plane",
  "domain-intelligence": "Domain Intelligence Plane",
  "enterprise-cognition": "Enterprise Cognition Plane",
  "knowledge-fabric": "Knowledge Fabric",
  "systems-of-record": "Systems of Record",
  "trust-operations": "Trust & Operations",
  "cross-cutting": "Cross-Cutting",
};

export function getAllEntries(): EncyclopediaEntry[] {
  const files = fs.readdirSync(contentDir).filter((f) => f.endsWith(".mdx"));
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(contentDir, file), "utf-8");
    const { data, content } = matter(raw);
    const slug = file.replace(".mdx", "");
    return {
      slug,
      title: data.title || planeNames[slug] || slug,
      plane: data.plane || "overview",
      planeColor: planeColors[data.plane] || "slate",
      components: data.components || 0,
      content,
    };
  });
}

export function getEntry(slug: string): EncyclopediaEntry | null {
  const entries = getAllEntries();
  return entries.find((e) => e.slug === slug) || null;
}
