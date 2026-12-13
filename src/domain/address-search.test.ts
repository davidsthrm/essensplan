import { describe, expect, it } from "vitest";
import { middleOf, readAddressSuggestions } from "./address-search";

const feature = (properties: Record<string, string>, lon = 13.88, lat = 52.22) => ({
  type: "Feature",
  geometry: { type: "Point", coordinates: [lon, lat] },
  properties: { countrycode: "DE", ...properties },
});

describe("readAddressSuggestions", () => {
  it("offers a house by its street and number, with its postal code and town", () => {
    const answer = {
      features: [
        feature({
          type: "house",
          osm_key: "building",
          street: "Invalidenstraße",
          housenumber: "12",
          postcode: "10115",
          city: "Berlin",
        }),
      ],
    };
    expect(readAddressSuggestions(answer)).toEqual([
      {
        address: "Invalidenstraße 12",
        name: null,
        place: "10115 Berlin",
        lat: 52.22,
        lon: 13.88,
      },
    ]);
  });

  it("offers a street without a number by its name", () => {
    const answer = {
      features: [
        feature({ type: "street", osm_key: "highway", name: "Chausseestraße", postcode: "10115" }),
      ],
    };
    expect(readAddressSuggestions(answer)[0]).toMatchObject({
      address: "Chausseestraße",
      name: null,
      place: "10115",
    });
  });

  it("names a shop OpenStreetMap knows, with its street", () => {
    const answer = {
      features: [
        feature({
          osm_key: "shop",
          type: "house",
          name: "Dilgers Hofladen",
          street: "Hauptstraße",
          housenumber: "5",
          city: "Berlin",
        }),
      ],
    };
    // Photon calls a shop a "house" too; what it is says osm_key.
    expect(readAddressSuggestions(answer)[0]).toMatchObject({
      address: "Hauptstraße 5",
      name: "Dilgers Hofladen",
      place: "Berlin",
    });
  });

  it("puts what lies in the household's postal code first", () => {
    const answer = {
      features: [
        feature({ type: "street", osm_key: "highway", name: "Kapellenstraße", postcode: "10117" }),
        feature({ type: "street", osm_key: "highway", name: "Kapellenstraße", postcode: "10115" }),
      ],
    };
    expect(readAddressSuggestions(answer, "10115").map((each) => each.place)).toEqual([
      "10115",
      "10117",
    ]);
  });

  it("leaves out towns, places abroad, the same address twice and broken answers", () => {
    const answer = {
      features: [
        feature({ type: "city", osm_key: "place", name: "Berlin" }),
        feature({ type: "street", name: "Bahnhofstraße", countrycode: "AT" }),
        feature({ type: "street", name: "Bahnhofstraße", city: "Berlin" }),
        feature({ type: "street", name: "Bahnhofstraße", city: "Berlin" }, 13.9, 52.23),
        { properties: { street: "Ohne Ort" } },
      ],
    };
    expect(readAddressSuggestions(answer).map((each) => each.address)).toEqual(["Bahnhofstraße"]);
    expect(readAddressSuggestions(null)).toEqual([]);
    expect(readAddressSuggestions({ features: "nein" })).toEqual([]);
  });

  it("offers five at most", () => {
    const answer = {
      features: Array.from({ length: 8 }, (_, at) =>
        feature({ type: "house", street: "Kirchweg", housenumber: String(at + 1) }),
      ),
    };
    expect(readAddressSuggestions(answer)).toHaveLength(5);
  });
});

describe("middleOf", () => {
  it("is the middle of the places, or none without any", () => {
    expect(
      middleOf([
        { lat: 52, lon: 13 },
        { lat: 53, lon: 14 },
      ]),
    ).toEqual({ lat: 52.5, lon: 13.5 });
    expect(middleOf([])).toBeNull();
  });
});
