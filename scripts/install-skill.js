import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(__dirname, "..");

export function installSkill(targetRoot, { quiet = false } = {}) {
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8"));
  const srcDir = path.join(pkgRoot, "skills");
  if (!fs.existsSync(srcDir)) return false;

  const resolvedTarget = path.resolve(targetRoot);
  if (resolvedTarget === pkgRoot) return false;
  if (resolvedTarget.split(path.sep).includes("node_modules")) return false;

  const destDir = path.join(resolvedTarget, ".agents", "skills", pkg.name);
  fs.mkdirSync(destDir, { recursive: true });
  fs.cpSync(srcDir, destDir, { recursive: true, force: true });
  if (!quiet) {
    process.stdout.write(`Installed ${pkg.name} skill to ${destDir}\n`);
  }
  return true;
}

// Run automatically when invoked as npm/pnpm postinstall script
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  try {
    if (process.env.npm_config_global !== "true" && process.env.INIT_CWD) {
      installSkill(process.env.INIT_CWD, { quiet: true });
    }
  } catch {
    // Never fail consumer package installation if skill copy fails
  }
}
