// Vercel entry: the whole Express API runs as one serverless function.
// vercel.json rewrites every /api/* request here. The build command bundles
// artifacts/api-server/src/app.ts into dist/app.mjs before functions are built.
export { default } from "../artifacts/api-server/dist/app.mjs";
