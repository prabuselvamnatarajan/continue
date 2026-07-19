import { ToolImpl } from ".";
import { getStringArg } from "../parseArgs";
import * as path from "path";

export const generateImageImpl: ToolImpl = async (args, extras) => {
  const description = getStringArg(args, "description");
  const filename =
    getStringArg(args, "filename") || `generated_image_${Date.now()}.svg`;

  // Construct a beautiful mock SVG as the generated image asset
  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#8a2be2;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#4a00e0;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#grad)" />
  <circle cx="400" cy="300" r="150" fill="#ffffff" opacity="0.1" />
  <rect x="250" y="150" width="300" height="300" rx="30" fill="#ffffff" opacity="0.15" />
  <text x="400" y="280" font-family="'Inter', sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">Generated Image Mockup</text>
  <text x="400" y="330" font-family="'Inter', sans-serif" font-size="14" fill="#e0e0e0" text-anchor="middle">${description.substring(0, 80)}${description.length > 80 ? "..." : ""}</text>
</svg>`;

  const workspaceDirs = await extras.ide.getWorkspaceDirs();
  const baseDir = workspaceDirs[0]
    ? workspaceDirs[0].replace(/^file:\/\/\//, "")
    : "";
  const finalPath = path.isAbsolute(filename)
    ? filename
    : path.join(baseDir, filename);

  // Write file to filesystem using extras.ide.writeFile
  // Convert filepath to file URI
  const fileUri = `file:///${finalPath.replace(/\\/g, "/")}`;
  await extras.ide.writeFile(fileUri, svgContent);

  return [
    {
      name: filename,
      description: `Generated image placeholder saved at ${finalPath}`,
      content: `Image description: ${description}\nPlaceholder SVG written to ${finalPath}`,
      uri: {
        type: "file",
        value: fileUri,
      },
    },
  ];
};
