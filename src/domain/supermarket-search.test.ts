import { describe, expect, it } from "vitest";
import {
  commonsImageUrl,
  distanceKm,
  pickSupermarkets,
  readLogoFiles,
  readPostalArea,
  readPostalCode,
  type OverpassElement,
} from "./supermarket-search";

describe("readPostalCode", () => {
  it("takes five digits, also typed with spaces", () => {
    expect(readPostalCode("10115")).toBe("10115");
    expect(readPostalCode(" 10 115 ")).toBe("10115");
  });

  it("takes nothing else", () => {
    expect(readPostalCode("")).toBeNull();
    expect(readPostalCode("1011")).toBeNull();
    expect(readPostalCode("Berlin")).toBeNull();
    expect(readPostalCode("101151")).toBeNull();
  });
});

describe("readPostalArea", () => {
  // The shape of Nominatim's answer to ?postalcode=…&country=de&format=json&addressdetails=1.
  const answer = [
    {
      lat: "52.229",
      lon: "13.879",
      boundingbox: ["52.17", "52.29", "13.80", "13.96"],
      address: { postcode: "10115", town: "Berlin", state: "Berlin" },
    },
  ];

  it("reads the middle, the rectangle and the place of a postal code", () => {
    expect(readPostalArea(answer)).toEqual({
      center: { lat: 52.229, lon: 13.879 },
      box: [52.17, 13.8, 52.29, 13.96],
      place: "Berlin",
    });
  });

  it("takes about five kilometres around the middle without a rectangle", () => {
    const area = readPostalArea([{ ...answer[0], boundingbox: undefined }]);
    expect(area?.box[0]).toBeCloseTo(52.184);
    expect(area?.box[3]).toBeCloseTo(13.949);
  });

  it("finds nothing in an empty answer", () => {
    expect(readPostalArea([])).toBeNull();
    expect(readPostalArea({ error: "x" })).toBeNull();
  });
});

describe("pickSupermarkets", () => {
  const center = { lat: 52.229, lon: 13.879 };
  const shop = (
    name: string | undefined,
    lat: number,
    extra: Record<string, string> = {},
  ): OverpassElement => ({
    type: "node",
    lat,
    lon: 13.879,
    tags: { shop: "supermarket", ...(name ? { name } : {}), ...extra },
  });

  it("offers each name once, the chains first, each nearest first", () => {
    const chain = (name: string, lat: number, id = "Q1") =>
      shop(name, lat, { "brand:wikidata": id });
    const found = pickSupermarkets(
      [
        chain("Lidl", 52.239, "Q151954"),
        shop("Lidl", 52.231),
        chain("Kaufland", 52.238),
        chain("NORMA", 52.238),
        chain("REWE", 52.238),
        chain("E-Center", 52.24),
        // Nearer, but no chain: after them.
        shop("Echt Bio Markt", 52.23),
        chain("ALDI SÜD", 52.26),
        shop(undefined, 52.229),
      ],
      center,
    );
    expect(found.map((each) => each.name)).toEqual([
      "Lidl",
      "Kaufland",
      "NORMA",
      "REWE",
      "E-Center",
      "ALDI SÜD",
      "Echt Bio Markt",
    ]);
    // The nearer Lidl has no brand on the map; the other one's says it is the chain.
    expect(found[0]).toMatchObject({ brandWikidata: "Q151954" });
  });

  it("keeps at most fifteen", () => {
    const many = Array.from({ length: 20 }, (_, at) => shop(`Markt ${at}`, 52.23 + at / 1000));
    expect(pickSupermarkets(many, center)).toHaveLength(15);
  });

  it("takes the brand where a shop has no name, and a building by its middle", () => {
    const building: OverpassElement = {
      type: "way",
      center: { lat: 52.24, lon: 13.88 },
      tags: { brand: "PENNY", "brand:wikidata": "Q284688", "addr:street": "Bahnhofstraße" },
    };
    expect(pickSupermarkets([building], center)).toEqual([
      {
        name: "PENNY",
        address: "Bahnhofstraße",
        brandWikidata: "Q284688",
        distanceKm: distanceKm(center, { lat: 52.24, lon: 13.88 }),
        position: { lat: 52.24, lon: 13.88 },
      },
    ]);
  });
});

describe("distanceKm", () => {
  it("measures along the earth", () => {
    // One hundredth of a degree of latitude is about 1.1 km.
    expect(distanceKm({ lat: 52.22, lon: 13.88 }, { lat: 52.23, lon: 13.88 })).toBeCloseTo(1.11, 2);
  });
});

describe("logos", () => {
  it("reads each chain's logo file from Wikidata's answer", () => {
    const answer = {
      entities: {
        Q151954: {
          claims: { P154: [{ mainsnak: { datavalue: { value: "Lidl-Logo.svg" } } }] },
        },
        Q125054: { claims: {} },
      },
    };
    expect(readLogoFiles(answer)).toEqual(new Map([["Q151954", "Lidl-Logo.svg"]]));
    expect(readLogoFiles(null)).toEqual(new Map());
  });

  it("links a small picture of the file on Wikimedia Commons", () => {
    expect(commonsImageUrl("Aldi Süd 2017 logo.svg")).toBe(
      "https://commons.wikimedia.org/wiki/Special:FilePath/Aldi_S%C3%BCd_2017_logo.svg?width=128",
    );
  });
});
