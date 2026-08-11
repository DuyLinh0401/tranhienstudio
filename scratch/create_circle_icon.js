const fs = require('fs');
const path = require('path');

const imgPath = path.join(__dirname, '..', 'frontend', 'src', 'app', '(public)', 'imgs', 'logoWeb.png');
if (!fs.existsSync(imgPath)) {
  console.error('File not found:', imgPath);
  process.exit(1);
}

const imgBuffer = fs.readFileSync(imgPath);
const base64Img = `data:image/png;base64,${imgBuffer.toString('base64')}`;

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="128" height="128">
  <defs>
    <clipPath id="avatarCircle">
      <circle cx="50" cy="50" r="49" />
    </clipPath>
  </defs>
  <g clip-path="url(#avatarCircle)">
    <image href="${base64Img}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice" />
  </g>
  <circle cx="50" cy="50" r="49" fill="none" stroke="#8A6A4A" stroke-width="1.5" />
</svg>`;

const publicImgsDir = path.join(__dirname, '..', 'frontend', 'public', 'imgs');
fs.mkdirSync(publicImgsDir, { recursive: true });

fs.writeFileSync(path.join(publicImgsDir, 'icon-circle.svg'), svgContent);
fs.writeFileSync(path.join(__dirname, '..', 'frontend', 'public', 'icon.svg'), svgContent);
console.log('CIRCLE_SVG_SUCCESSFULLY_CREATED');
