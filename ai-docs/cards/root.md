---
module: ./
files: 5
source: db612cd8922615f9
generated_by: DocNevis (claude-haiku-5-5)
---

# ./

## Purpose

Root npm workspace for "pinboard", a small kanban board made of three packages: @pinboard/core, @pinboard/cli, and @pinboard/server. This module holds the root package.json, lockfile, shared TypeScript config, and the top-level build, test, typecheck and serve scripts.

## Key files

- `package.json`: Root manifest: private ESM package ("type": "module"), declares the three workspaces, the four root scripts, and shared devDependencies (typescript 7.0.2, tsx, @types/node, @types/express).
- `tsconfig.base.json`: Shared compiler options: ES2022 target, NodeNext module resolution, strict, noUncheckedIndexedAccess, declaration and composite on, types limited to node. Packages are expected to extend it; their tsconfigs are not in this module.
- `tsconfig.json`: Solution file with "files": [] and project references to packages/core, packages/cli and packages/server. Used by the typecheck script via tsc -b.
- `package-lock.json`: Lockfile (v3) covering the workspace links and all transitive deps, including express 5.3.0 used by the server and esbuild used by tsx.
- `.gitignore`: Ignores node_modules/, dist/, *.tsbuildinfo, pinboard.json (a data file) and .docnevis/cache/.

## Public surface

- npm run build: runs the build script in every workspace (npm run build --workspaces).
- npm test: runs the test script in every workspace (npm test --workspaces).
- npm run typecheck: runs tsc -b over the project references in tsconfig.json.
- npm run serve: runs npm run start -w @pinboard/server.
- Workspace package names: @pinboard/core, @pinboard/cli (bin `pinboard` -> dist/main.js), @pinboard/server.
- tsconfig.base.json options that packages inherit (strict, NodeNext, composite, declaration).

## How it works

The root package has no source code of its own. It fans out build and test to each workspace via npm's --workspaces flag, while typecheck uses TypeScript project references (tsc -b) driven by tsconfig.json, which points at the three packages. Each package's tsconfig is expected to extend tsconfig.base.json, which enforces strict mode and NodeNext ESM resolution with composite output. serve delegates to the start script of @pinboard/server. npm workspaces link the packages in node_modules, as the lockfile's link entries show.

## Watch out for

- The package sources, package-level scripts (build, test, start) and package tsconfigs are not in this module, so their exact behavior is unverified here; check them before changing root scripts.
- With "type": "module" and NodeNext resolution, relative imports in TypeScript normally need explicit .js extensions.
- noUncheckedIndexedAccess is on, so array and record index reads are typed as possibly undefined.
- typescript is pinned to 7.0.2 and tsc -b depends on composite and references; a new package must be added to tsconfig.json references and to the workspaces list.
- Adding or changing dependencies requires updating package-lock.json; the workspace link entries must match the package.json files.
- pinboard.json is gitignored, so it is local data and must not be committed.
- Node engine requirement is >=22.
