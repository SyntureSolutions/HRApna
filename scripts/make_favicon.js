const sharp = require('sharp');
const path = require('path');

async function makeCircularFavicon() {
  try {
    const inputPath = path.join(__dirname, '../public/HrVexa-logo.png');
    const outputPath = path.join(__dirname, '../src/app/icon.png');
    
    // First, resize the input to exactly 192x192
    const size = 192;
    const half = size / 2;
    
    const squareBuffer = await sharp(inputPath)
      .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .toBuffer();

    const circleSvg = Buffer.from(`
      <svg width="${size}" height="${size}">
        <circle cx="${half}" cy="${half}" r="${half}" fill="white" />
      </svg>
    `);

    // Now composite them
    await sharp(squareBuffer)
      .composite([{
        input: circleSvg,
        blend: 'dest-in'
      }])
      .png()
      .toFile(outputPath);
      
    console.log('Successfully created circular favicon at', outputPath);
  } catch (error) {
    console.error('Error creating circular favicon:', error);
  }
}

makeCircularFavicon();
