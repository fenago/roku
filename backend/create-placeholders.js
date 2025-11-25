import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const imagesDir = path.join(__dirname, 'src/templates/roku/images');

async function createPlaceholder(width, height, filename, text) {
  const svg = `
    <svg width="${width}" height="${height}">
      <rect width="${width}" height="${height}" fill="#6B21A8"/>
      <text
        x="50%"
        y="50%"
        font-family="Arial, sans-serif"
        font-size="48"
        font-weight="bold"
        fill="white"
        text-anchor="middle"
        dominant-baseline="middle"
      >${text}</text>
    </svg>
  `;

  const buffer = Buffer.from(svg);
  const outputPath = path.join(imagesDir, filename);

  await sharp(buffer)
    .png()
    .toFile(outputPath);

  console.log(`✓ Created ${filename} (${width}x${height})`);
}

async function main() {
  await fs.mkdir(imagesDir, { recursive: true });

  console.log('Creating Roku placeholder images...\n');

  // Channel posters (PNG)
  await createPlaceholder(1920, 1080, 'channel-poster_fhd.png', 'Your Channel');
  await createPlaceholder(540, 405, 'channel-poster_hd.png', 'Your Channel');
  await createPlaceholder(290, 218, 'channel-poster_sd.png', 'Channel');

  // Splash screens (convert to JPG)
  const splashSvgFHD = `
    <svg width="1920" height="1080">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#6B21A8;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#3B82F6;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#grad1)"/>
      <text
        x="50%"
        y="45%"
        font-family="Arial, sans-serif"
        font-size="72"
        font-weight="bold"
        fill="white"
        text-anchor="middle"
      >Your Channel Name</text>
      <text
        x="50%"
        y="55%"
        font-family="Arial, sans-serif"
        font-size="36"
        fill="rgba(255,255,255,0.8)"
        text-anchor="middle"
      >Powered by Roku Channel Platform</text>
    </svg>
  `;

  const splashSvgHD = `
    <svg width="1280" height="720">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#6B21A8;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#3B82F6;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#grad1)"/>
      <text
        x="50%"
        y="45%"
        font-family="Arial, sans-serif"
        font-size="48"
        font-weight="bold"
        fill="white"
        text-anchor="middle"
      >Your Channel Name</text>
      <text
        x="50%"
        y="55%"
        font-family="Arial, sans-serif"
        font-size="24"
        fill="rgba(255,255,255,0.8)"
        text-anchor="middle"
      >Powered by Roku Channel Platform</text>
    </svg>
  `;

  await sharp(Buffer.from(splashSvgFHD))
    .jpeg({ quality: 90 })
    .toFile(path.join(imagesDir, 'splash-screen_fhd.jpg'));
  console.log(`✓ Created splash-screen_fhd.jpg (1920x1080)`);

  await sharp(Buffer.from(splashSvgHD))
    .jpeg({ quality: 90 })
    .toFile(path.join(imagesDir, 'splash-screen_hd.jpg'));
  console.log(`✓ Created splash-screen_hd.jpg (1280x720)`);

  console.log('\n✅ All placeholder images created successfully!');
  console.log('\nReplace these with your custom branding images for production use.');
}

main().catch(console.error);
