import { describe, expect, it } from "vitest";
import { credit, creditProblem } from "../content/credit";

// The credit lines of test's week 6 (30 Nov 2026), as credit() built them from the stored items.
const line = (title: string, creator: string | null, date: string | null, source = "Wikimedia Commons", type = "image") =>
  credit({ type, title, creator, date, source, license: "Public domain", attribution: null });

describe("a credit line that would read wrong is refused", () => {
  it("refuses the four that read wrong on test's week 6", () => {
    expect(creditProblem(line("Meandering river aerial photography", "Hillebrand Steve, U.S. Fish and Wildlife Service", "Not given Transferred by Fæ on 2013-03-01"))).toMatch(/upload/);
    expect(creditProblem(line("Canal d'Entreroches, Dufour Map 1865, 01 12", "Eidgenössisches Topographisches Bureau unter der Leitung von Guillaume-Henri Dufour (reworked and uploaded by Хрюша, 2012-02-14).", "before 1865"))).toMatch(/upload/);
    expect(creditProblem(line("Camera obscura2", "unknown, possibly Italian. The background shows Brunelleschi's Duomo, Florence.", "17th century"))).toMatch(/description/);
    expect(creditProblem(line("Erie canal lockport c1855", "Herrmann J. Meyer", "2014-06-15"))).toMatch(/2014 .* 1855/);
  });

  it("keeps the ones that read right beside them", () => {
    expect(creditProblem(line("Montgolfier 1783 LA2-Blitz-0246", "Meyers Blitz-Lexikon, Leipzig", "1932"))).toBeNull();
    expect(creditProblem(line("Orb Weaver in Autumn (22010894602)", "Shenandoah National Park from Virginia", "2015-09-30"))).toBeNull();
    expect(creditProblem(line("Thompson Family Forever Wild Preserve Map 2025", "Peter Cooper Jr.", "2025-12-29"))).toBeNull();
    expect(creditProblem(line("Spectrum of sodium / Solar spectrum / Action of prism on simple rays", "Cazin, Achille, 1832-1877; Robin, A", "1869"))).toBeNull();
    expect(creditProblem(line("Cuneiform tablet: private letter", "Old Assyrian Trading Colony", "ca. 20th–19th century BCE", "The Metropolitan Museum of Art"))).toBeNull();
    expect(creditProblem(line("Sousa The Fairest of the Fair United States Marine Band", "John Philip Sousa", "2018-01-01", "Wikimedia Commons", "audio"))).toBeNull();
    expect(creditProblem(line("Herbert L. Clarke - Bride of the Waves 1913", "Herbert L. Clarke", "1913", "Wikimedia Commons", "audio"))).toBeNull();
  });
});
