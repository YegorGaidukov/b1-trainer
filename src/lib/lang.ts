export const LANGS = ["en", "ru"] as const;
export type Lang = (typeof LANGS)[number];
/** The same thing in every language of the app. */
export type Both<T = string> = Record<Lang, T>;

export const LOCALE: Both = { en: "en-GB", ru: "ru-RU" };

let lang: Lang = "en";
export const getLang = () => lang;
/** Called by the store whenever the state changes, so the setting in the state decides. */
export const setLang = (l: Lang) => { lang = l; if (typeof document !== "undefined") document.documentElement.lang = l; };
export const tr = <T>(x: Both<T>): T => x[lang];

/** Only for the very first start. After that the choice in the settings counts. */
export const deviceLang = (): Lang => (/^ru\b/i.test(globalThis.navigator?.language ?? "") ? "ru" : "en");
