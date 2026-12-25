# Arm Index

Run `bun install` at the workspace root. From `apps/arm-index`, run `bun run dev` and open http://localhost:4381/. Use `bun run type-check`, `bun run lint` and `bun run build` to check the app. Astro generates a static site in `dist` for serving at the domain root.

## Catalog

Each record in `src/arms/data.json` has a stable ID used in shared URLs and in both `public/arms/studio/<id>.webp` and `public/arms/studio/small/<id>.webp`. These AI illustrations can differ from the actual hardware. Refer to the product listing for details.

- Use the USD price of the new configuration linked by `buy`. Prices are snapshots, exclude shipping and taxes, and can change. Check the configuration for excluded parts. Pair prices cover both arms.
- `kit` indicates assembly. The 3D printable filter includes models with linked files, including printable components and the Koch design behind the assembled TwinArm.
- Count arm axes separately from a listed gripper. The RoArm-M2-S is shown in its gripper configuration. Store payload in kg, reach and repeatability in mm. Use null for unpublished values. Waveshare reach uses half the horizontal workspace diameter and repeatability is approximate and unidirectional.
- Link the brand to technical information using `url` or to printable files using `files`. Check vendor availability before adding a model. Inventory is not synchronized automatically.

## Deployment

The shared Ox workflow discovers this package through `autoDeploy`. Changes to Arm Index or `packages/ui` run the type check, static build and Wrangler dry run. A push to `main` publishes the resulting assets to https://arm-index.caelinsutch.com.

Run `TARGET_PACKAGE=apps/arm-index node tools/deploy-matrix.mjs --check` from the repository root to validate the deployment locally.
