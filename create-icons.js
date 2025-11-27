// Simple script to create placeholder icons
// Run this in browser console or use the generate-icons.html file

const fs = require('fs');

// Create a simple data URL for a black square with grey icon
const createIcon = (size) => {
  return `data:image/svg+xml,${encodeURIComponent(`
    <svg width="${size}" height="${size}" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <rect width="512" height="512" fill="#000000"/>
      <circle cx="256" cy="200" r="80" fill="none" stroke="#9ca3af" stroke-width="8"/>
      <circle cx="200" cy="330" r="50" fill="none" stroke="#9ca3af" stroke-width="8"/>
      <circle cx="312" cy="330" r="50" fill="none" stroke="#9ca3af" stroke-width="8"/>
      <path d="M 200 330 L 312 330" stroke="#9ca3af" stroke-width="8" stroke-linecap="round"/>
      <path d="M 256 200 L 256 280" stroke="#9ca3af" stroke-width="8" stroke-linecap="round"/>
    </svg>
  `)}`;
};

console.log('Icon generator created. Open generate-icons.html in your browser to create PNG files.');
