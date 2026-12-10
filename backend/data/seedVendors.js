import fs from "fs";

const fixturesUrl = new URL("./fixtures/venues.json", import.meta.url);
export const seedVendors = JSON.parse(fs.readFileSync(fixturesUrl, "utf8"));
