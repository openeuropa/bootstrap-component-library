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

const rootManifest = readJson("package.json");
const expected = repositoryUrl(rootManifest.repository);
if (!expected) {
  throw new Error("Set repository.url in the root package.json.");
}

// Include private packages so build tooling cannot resolve internal packages
// from npm instead of the workspace either.
const workspacePackages = JSON.parse(
  execFileSync(
    "pnpm",
    ["exec", "lerna", "list", "--all", "--json", "--loglevel", "silent"],
    {
      encoding: "utf8",
    },
  ),
);

const errors = [];
const workspaceNames = new Set(workspacePackages.map((pkg) => pkg.name));
const manifests = [
  rootManifest,
  ...workspacePackages.map((pkg) => readJson(`${pkg.location}/package.json`)),
];
for (const manifest of manifests) {
  for (const field of [
    "dependencies",
    "devDependencies",
    "optionalDependencies",
    "peerDependencies",
  ]) {
    for (const [name, range] of Object.entries(manifest[field] || {})) {
      if (workspaceNames.has(name) && !range.startsWith("workspace:")) {
        errors.push(`${manifest.name}: ${field}.${name} must use workspace:`);
      }
    }
  }
}

const packages = workspacePackages.filter((pkg) => !pkg.private);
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
