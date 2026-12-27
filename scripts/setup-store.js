// Adds the icon settings to app.json and blocks the unused microphone permission.
const fs = require("fs");
const config = JSON.parse(fs.readFileSync("app.json", "utf8"));
const app = config.expo;
app.icon = "./assets/images/icon.png";
app.web = { ...app.web, favicon: "./assets/images/favicon.png" };
app.android = {
  ...app.android,
  adaptiveIcon: { foregroundImage: "./assets/images/adaptive-icon.png", backgroundColor: "#3B1F7A" },
  blockedPermissions: [...new Set([...(app.android?.blockedPermissions ?? []), "android.permission.RECORD_AUDIO"])]
};
fs.writeFileSync("app.json", JSON.stringify(config, null, 2) + "\n");
console.log("Icon set. Package name: " + app.android.package);
