import type { Both } from "../../lib/lang";
import { parseCommon, parseStory, type Sentence } from "./parse";

export interface Story { id: string; title: string; author: Both; years: Both; published: number; level: Both; words: number; about: Both; source: string }

/** All authors died more than 70 years ago. Texts from German Wikisource, spelling brought up to date. */
export const STORIES: Story[] = [
  { id: "sterntaler", title: "Die Sterntaler", author: { en: "Jacob and Wilhelm Grimm", ru: "Якоб и Вильгельм Гримм" }, years: { en: "1785 to 1863", ru: "1785–1863" }, published: 1850, level: { en: "B1", ru: "B1" }, words: 300, about: { en: "A poor girl gives away everything she has. A fairy tale and a good first story.", ru: "Бедная девочка отдаёт всё, что у неё есть. Сказка, с которой хорошо начать." }, source: "https://de.wikisource.org/wiki/Die_Sternthaler_(1850)" },
  { id: "gesetz", title: "Vor dem Gesetz", author: { en: "Franz Kafka", ru: "Франц Кафка" }, years: { en: "1883 to 1924", ru: "1883–1924" }, published: 1915, level: { en: "B2", ru: "B2" }, words: 590, about: { en: "A man wants to enter the law, but a doorkeeper stands in the way.", ru: "Человек хочет войти в Закон, но на пути стоит привратник." }, source: "https://de.wikisource.org/wiki/Vor_dem_Gesetz" },
  { id: "redner", title: "Ratschläge für einen schlechten Redner", author: { en: "Kurt Tucholsky", ru: "Курт Тухольский" }, years: { en: "1890 to 1935", ru: "1890–1935" }, published: 1930, level: { en: "B2", ru: "B2" }, words: 870, about: { en: "How to give a truly terrible speech. Short and very funny.", ru: "Как произнести по-настоящему ужасную речь. Коротко и очень смешно." }, source: "https://de.wikisource.org/wiki/Ratschl%C3%A4ge_f%C3%BCr_einen_schlechten_Redner" },
  { id: "kannitverstan", title: "Kannitverstan", author: { en: "Johann Peter Hebel", ru: "Иоганн Петер Гебель" }, years: { en: "1760 to 1826", ru: "1760–1826" }, published: 1811, level: { en: "B2, old German", ru: "B2, старинный немецкий" }, words: 850, about: { en: "A young German in Amsterdam misunderstands one word and learns something true.", ru: "Молодой немец в Амстердаме неправильно понимает одно слово и узнаёт нечто важное." }, source: "https://de.wikisource.org/wiki/Kannitverstan" },
  { id: "kaese", title: "Wo kommen die Löcher im Käse her?", author: { en: "Kurt Tucholsky", ru: "Курт Тухольский" }, years: { en: "1890 to 1935", ru: "1890–1935" }, published: 1928, level: { en: "C1, spoken German", ru: "C1, разговорный немецкий" }, words: 1580, about: { en: "A child asks a simple question at dinner, and a whole family falls out over it.", ru: "Ребёнок задаёт за ужином простой вопрос, и из-за него ссорится вся семья." }, source: "https://de.wikisource.org/wiki/Wo_kommen_die_L%C3%B6cher_im_K%C3%A4se_her_-%3F" },
];

const files = import.meta.glob<string>("./*.txt", { query: "?raw", import: "default" });
export async function loadStory(id: string): Promise<Sentence[][]> {
  const [raw, ru, common, commonRu] = await Promise.all([`./${id}.txt`, `./${id}.ru.txt`, "./common.txt", "./common.ru.txt"].map((f) => files[f]()));
  return parseStory(raw, ru, parseCommon(common, commonRu)).paragraphs;
}
