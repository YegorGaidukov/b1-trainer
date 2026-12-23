import { parseCommon, parseStory, type Sentence } from "./parse";

export interface Story { id: string; title: string; author: string; years: string; published: number; level: string; words: number; about: string; source: string }

/** All authors died more than 70 years ago. Texts from German Wikisource, spelling brought up to date. */
export const STORIES: Story[] = [
  { id: "sterntaler", title: "Die Sterntaler", author: "Jacob and Wilhelm Grimm", years: "1785 to 1863", published: 1850, level: "B1", words: 300, about: "A poor girl gives away everything she has. A fairy tale and a good first story.", source: "https://de.wikisource.org/wiki/Die_Sternthaler_(1850)" },
  { id: "gesetz", title: "Vor dem Gesetz", author: "Franz Kafka", years: "1883 to 1924", published: 1915, level: "B2", words: 590, about: "A man wants to enter the law, but a doorkeeper stands in the way.", source: "https://de.wikisource.org/wiki/Vor_dem_Gesetz" },
  { id: "redner", title: "Ratschläge für einen schlechten Redner", author: "Kurt Tucholsky", years: "1890 to 1935", published: 1930, level: "B2", words: 870, about: "How to give a truly terrible speech. Short and very funny.", source: "https://de.wikisource.org/wiki/Ratschl%C3%A4ge_f%C3%BCr_einen_schlechten_Redner" },
  { id: "kannitverstan", title: "Kannitverstan", author: "Johann Peter Hebel", years: "1760 to 1826", published: 1811, level: "B2, old German", words: 850, about: "A young German in Amsterdam misunderstands one word and learns something true.", source: "https://de.wikisource.org/wiki/Kannitverstan" },
  { id: "kaese", title: "Wo kommen die Löcher im Käse her?", author: "Kurt Tucholsky", years: "1890 to 1935", published: 1928, level: "C1, spoken German", words: 1580, about: "A child asks a simple question at dinner, and a whole family falls out over it.", source: "https://de.wikisource.org/wiki/Wo_kommen_die_L%C3%B6cher_im_K%C3%A4se_her_-%3F" },
];

const files = import.meta.glob<string>("./*.txt", { query: "?raw", import: "default" });
export async function loadStory(id: string): Promise<Sentence[][]> {
  const [raw, common] = await Promise.all([files[`./${id}.txt`](), files["./common.txt"]()]);
  return parseStory(raw, parseCommon(common)).paragraphs;
}
