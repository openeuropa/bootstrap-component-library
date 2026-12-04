// Checks the metadata of every publishable package. npm provenance requires
// repository.url to match the repository that publishes the package.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const repositoryUrl = (repository) =>
  (typeof repository === "string" ? repository : repository?.url || "")
    .replace(/^git\+/, "")
    .replace(/\.git\/?$/, "")
    .replace(/\/$/, "")
    .toLowerCase();

const expected = repositoryUrl(readJson("package.json").repository);
if (!expected) {
  throw new Error("Set repository.url in the root package.json.");
}

// Without --all, Lerna lists only the non-private (published) packages.
const packages = JSON.parse(
  execFileSync(
    "pnpm",
    ["exec", "lerna", "list", "--json", "--loglevel", "silent"],
    {
      encoding: "utf8",
    },
  ),
);

const errors = [];
for (const pkg of packages) {
  const manifest = readJson(`${pkg.location}/package.json`);
  if (repositoryUrl(manifest.repository) !== expected) {
    errors.push(`${pkg.name}: repository.url must match ${expected}`);
  }
  if (manifest.bugs !== undefined && !manifest.bugs?.url) {
    errors.push(`${pkg.name}: bugs.url is empty`);
  }
  if (manifest.homepage === "") {
    errors.push(`${pkg.name}: homepage is empty`);
  }
}

if (!packages.length) {
  errors.push("No publishable packages found.");
}
if (errors.length) {
  console.error(`Invalid package metadata:\n${errors.join("\n")}`);
  process.exit(1);
}
console.log(`Package metadata OK (${packages.length} packages).`);
