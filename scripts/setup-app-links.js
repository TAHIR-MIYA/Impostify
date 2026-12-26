// Usage: node scripts/setup-app-links.js <SHA-256 fingerprint>
const fs = require("fs");
const HOST = "impostify-rust.vercel.app";
const sha = (process.argv[2] || "").trim().toUpperCase();
if (!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(sha)) {
  console.error("Pass the SHA-256 fingerprint: 32 pairs separated by colons.");
  process.exit(1);
}
const config = JSON.parse(fs.readFileSync("app.json", "utf8"));
const android = config.expo.android || {};
if (!android.package) {
  console.error("app.json has no expo.android.package");
  process.exit(1);
}
android.intentFilters = [
  ...(android.intentFilters || []).filter(f => !JSON.stringify(f).includes(HOST)),
  {
    action: "VIEW",
    autoVerify: true,
    data: [{ scheme: "https", host: HOST, pathPrefix: "/" }],
    category: ["BROWSABLE", "DEFAULT"]
  }
];
config.expo.android = android;
fs.writeFileSync("app.json", JSON.stringify(config, null, 2) + "\n");
fs.mkdirSync("public/.well-known", { recursive: true });
fs.writeFileSync("public/.well-known/assetlinks.json", JSON.stringify([{
  relation: ["delegate_permission/common.handle_all_urls"],
  target: { namespace: "android_app", package_name: android.package, sha256_cert_fingerprints: [sha] }
}], null, 2) + "\n");
console.log("Done for " + android.package);
