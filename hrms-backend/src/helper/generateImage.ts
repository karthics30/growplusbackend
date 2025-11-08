import { createCanvas } from 'canvas';

export function generateProfileImageBuffer(name: string): string {
  const initials = name
    .split(' ')
    .map((n) => n[0].toUpperCase())
    .join('')
    .slice(0, 2);

  const canvasSize = 128; // Smaller size to keep under 50KB
  const canvas = createCanvas(canvasSize, canvasSize);
  const ctx = canvas.getContext('2d');

  // Random pastel background color
  const colors = [
    '#FFCDD2',
    '#F8BBD0',
    '#E1BEE7',
    '#D1C4E9',
    '#BBDEFB',
    '#C8E6C9',
  ];
  const bgColor = colors[Math.floor(Math.random() * colors.length)];
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  // Text styling
  ctx.font = 'bold 48px Sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initials, canvasSize / 2, canvasSize / 2);

  // Return as base64 string
  return canvas.toDataURL('image/png'); // This is already base64 format
}
