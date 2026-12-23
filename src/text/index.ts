import { getLang } from "../lib/lang";
import { en } from "./en";
import { ru } from "./ru";

export const TEXTS = { en, ru };
/** All texts of the interface in the chosen language. Call it while drawing, not once at the top of a file. */
export const t = () => TEXTS[getLang()];
