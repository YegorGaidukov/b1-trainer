import { h, isValidElement, type ComponentChild } from "preact";
import { describe, expect, it } from "vitest";
import { tied, whole } from "../src/ui/lines";

const _ = "\u00a0", gap = h("i", {});
/** What is tied together stands in brackets, a gap is #. */
const show = (x: ComponentChild): string => (Array.isArray(x) ? x.map(show).join("") : isValidElement(x) ? (x.type === "i" ? "#" : `[${show(x.props.children as ComponentChild)}]`) : String(x ?? ""));

describe("line breaks", () => {
  it("does not break an ending from its hyphen", () => {
    expect(whole("und -en, *-e*, be-, Haus-tür")).toBe("und -\u2060en, *-\u2060e*, be-, Haus-tür");
    expect(whole("По-русски")).toBe("По-\u2060русски");
  });
  it("starts no line with a dash or with dots", () => {
    expect(whole("Мужчина — *der*. — Да")).toBe(`Мужчина${_}— *der*.${_}— Да`);
    expect(whole("– Na ja – aber 9–18")).toBe(`– Na ja${_}– aber 9–18`);
    expect(whole("kein … mehr, just ... because")).toBe(`kein${_}… mehr, just${_}... because`);
    expect(whole("Of all things! ... We go")).toBe("Of all things! ... We go");
    expect([whole(" …“ Er"), whole(", Dr. ")]).toEqual([`${_}…“ Er`, `, Dr.${_}`]);
  });
  it("keeps a number with its unit and a title with its name", () => {
    expect(whole("ab 17 Uhr, 600 Euro, 10 %, 90 минут, 3 Uhren, 5 Kinder")).toBe(`ab 17${_}Uhr, 600${_}Euro, 10${_}%, 90${_}минут, 3 Uhren, 5 Kinder`);
    expect(whole("Frau Dr. Winter in St. Anselm. Die Post. Er")).toBe(`Frau Dr.${_}Winter in St.${_}Anselm. Die Post. Er`);
  });
  it("ties to a gap what touches it", () => {
    expect(show(tied(["von der Krise ", gap, ", aber sie existiert noch."]))).toBe("von der Krise [#,] aber sie existiert noch.");
    expect(show(tied(["Sie (", gap, ") ", gap, " das ", gap, "."]))).toBe("Sie [(#)] # das [#.]");
    expect(show(tied(["", gap, "-", gap, "! Gut"]))).toBe("[#-][#!] Gut");
    expect(show(tied([gap, " ist da"]))).toBe("# ist da");
  });
});
