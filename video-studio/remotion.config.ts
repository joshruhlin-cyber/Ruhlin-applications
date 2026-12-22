import fs from "node:fs";
import { Config } from "@remotion/cli/config";

// Cloud sessions have no graphics card: render in software with the pre-installed headless Chromium.
const CLOUD_CHROME = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(CLOUD_CHROME)) {
  Config.setBrowserExecutable(CLOUD_CHROME);
  Config.setChromiumOpenGlRenderer("swangle");
}
