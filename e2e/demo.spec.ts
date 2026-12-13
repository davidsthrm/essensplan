import { mkdirSync, writeFileSync } from "node:fs";
import { test, type Page } from "@playwright/test";
import { nameTestCook, resetLibrary, signIn, useSeedLibrary } from "./fixtures";

// Not a test of behaviour: records the frames of the README's demo loop, an empty week
// planned with one tap and its shopping notes, on the seed's recipes, as Alex of the Musters.
// The made-up cookbook and the test user's name come back afterwards. Run with
// `npm run e2e:look -- e2e/demo.spec.ts --project tablet-landscape`, then
// `python3 docs/assets/make_demo.py`.
const WEEK = "2027-03-01";
const FRAMES = "test-results/demo";

test("demo loop @look", async ({ page }, info) => {
  test.skip(info.project.name !== "tablet-landscape", "recorded on an iPad held across");
  await useSeedLibrary();
  const name = await nameTestCook("Alex");
  try {
    await record(page);
  } finally {
    await nameTestCook(name);
    await resetLibrary();
  }
});

async function record(page: Page): Promise<void> {
  await signIn(page);
  await page.goto(`/woche?w=${WEEK}`);
  // An empty week to start from: a plan left by another run is cleared first.
  const reset = page.getByRole("button", { name: "Ganze Woche leeren" });
  if (await reset.count()) {
    await reset.click();
    await page.getByRole("button", { name: "Ja, leeren" }).click();
    await page.getByRole("button", { name: "Plan vervollständigen" }).waitFor();
  }
  await page.goto(`/woche?w=${WEEK}`);
  await page.waitForLoadState("networkidle");

  mkdirSync(FRAMES, { recursive: true });
  const frames: { file: string; at: number }[] = [];
  const cdp = await page.context().newCDPSession(page);
  cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
    const file = `${FRAMES}/${String(frames.length).padStart(4, "0")}.png`;
    writeFileSync(file, Buffer.from(data, "base64"));
    frames.push({ file, at: metadata.timestamp ?? Date.now() / 1000 });
    await cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "png", everyNthFrame: 1 });

  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Plan vervollständigen" }).click();
  await page.getByRole("button", { name: "Montag Mittag bearbeiten" }).waitFor();
  await page.waitForTimeout(2000);
  await page.goto(`/einkauf?w=${WEEK}`);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(2500);

  await cdp.send("Page.stopScreencast");
  writeFileSync(`${FRAMES}/frames.json`, JSON.stringify(frames));
}
