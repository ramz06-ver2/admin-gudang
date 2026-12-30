import { describe, it, expect } from "vitest";
import {
  buildSmartSuggestions,
  composeSmartSearchValue,
  matchesSmartQuery,
  normalizeSearchText,
  scoreSmartMatch,
  tokenizeQuery,
} from "@/shared/lib/smartSearch";

describe("smartSearch - Pencarian Multi-Token & Saran Autocomplete", () => {
  it("menormalkan notasi ukuran inci, mm, perkalian, dan titik akhir (trailing dots)", () => {
    expect(normalizeSearchText('Pipa BS 6"')).toBe('pipa bs 6"');
    expect(normalizeSearchText("Pipa BS 6 inch")).toBe('pipa bs 6"');
    expect(normalizeSearchText("Pipa BS 6 in")).toBe('pipa bs 6"');
    expect(normalizeSearchText("pipa bs 6...")).toBe("pipa bs 6");
    expect(normalizeSearchText("Kabel NYM 3 x 2,5 mm")).toBe(
      "kabel nym 3x2.5mm",
    );
    expect(tokenizeQuery("pipa conduit andaru")).toEqual([
      "pipa",
      "conduit",
      "andaru",
    ]);
  });

  it("mencocokkan query gabungan nama + ukuran + tipe/merk lintas field", () => {
    const pipaBs6 = ["Pipa BS SCH 40", '6"', "Spindo", "PIPA-BS-006"];
    const pipaBs4 = ["Pipa BS SCH 40", '4"', "Spindo", "PIPA-BS-004"];
    const pipaConduitAndaru = ["Pipa Conduit", "20 mm", "Andaru", "CONDUIT-01"];
    const pipaConduitBoss = ["Pipa Conduit", "20 mm", "Boss", "CONDUIT-02"];

    expect(matchesSmartQuery(pipaBs6, "pipa bs 6...")).toBe(true);
    expect(matchesSmartQuery(pipaBs6, 'pipa bs 6"')).toBe(true);
    expect(matchesSmartQuery(pipaBs6, "pipa bs 6 inch")).toBe(true);
    expect(matchesSmartQuery(pipaBs4, "pipa bs 6...")).toBe(false);

    expect(matchesSmartQuery(pipaConduitAndaru, "pipa conduit andaru")).toBe(
      true,
    );
    expect(matchesSmartQuery(pipaConduitAndaru, "andaru 20mm pipa")).toBe(true);
    expect(matchesSmartQuery(pipaConduitBoss, "pipa conduit andaru")).toBe(
      false,
    );
  });

  it("mengurutkan saran autocomplete berdasarkan relevansi dan bebas duplikat", () => {
    const items = [
      { id: 1, name: "Pipa BS SCH 40", size: '4"', spec: "Spindo", stock: 20 },
      { id: 2, name: "Pipa BS SCH 40", size: '6"', spec: "Spindo", stock: 15 },
      { id: 3, name: "Pipa BS SCH 40", size: '6"', spec: "Spindo", stock: 10 },
      { id: 4, name: "Pipa Conduit", size: "20mm", spec: "Andaru", stock: 500 },
      { id: 5, name: "Pipa Conduit", size: "20mm", spec: "Clipsal", stock: 120 },
    ];

    const suggestionsBs = buildSmartSuggestions({
      items,
      query: "pipa bs 6...",
      getFields: (i) => [i.name, i.size, i.spec],
      getValue: (i) => composeSmartSearchValue(i.name, i.size, i.spec),
      getTitle: (i) => i.name,
      getSize: (i) => i.size,
      getSubtitle: (i) => i.spec,
      getBadge: (i) => `${i.stock} btg`,
    });

    expect(suggestionsBs).toHaveLength(1);
    expect(suggestionsBs[0].title).toBe("Pipa BS SCH 40");
    expect(suggestionsBs[0].size).toBe('6"');
    expect(
      matchesSmartQuery(
        [items[1].name, items[1].size, items[1].spec],
        suggestionsBs[0].value,
      ),
    ).toBe(true);

    const suggestionsConduit = buildSmartSuggestions({
      items,
      query: "pipa conduit andaru",
      getFields: (i) => [i.name, i.size, i.spec],
      getValue: (i) => composeSmartSearchValue(i.name, i.size, i.spec),
      getTitle: (i) => i.name,
      getSize: (i) => i.size,
      getSubtitle: (i) => i.spec,
    });

    expect(suggestionsConduit).toHaveLength(1);
    expect(suggestionsConduit[0].subtitle).toBe("Andaru");
    expect(scoreSmartMatch(["Pipa Conduit", "20mm", "Andaru"], "pipa conduit andaru")).toBeGreaterThan(0);
  });
});
