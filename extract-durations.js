const fs = require('fs');
const path = require('path');
const { parseFile } = require('music-metadata');

async function extractDurations() {
  const songsDir = path.join(__dirname, 'assets', 'songs');
  const dataFile = path.join(__dirname, 'data', 'songs.js');

  // Read the current songs.js file
  let content = fs.readFileSync(dataFile, 'utf8');

  // Get all MP3 files
  const files = fs.readdirSync(songsDir).filter(f => f.endsWith('.mp3'));

  // Extract durations for each file
  const durations = {};
  for (const file of files) {
    try {
      const filePath = path.join(songsDir, file);
      const metadata = await parseFile(filePath);
      const duration = metadata.format.duration || 0;
      durations[file] = Math.round(duration);
      console.log(`✓ ${file}: ${Math.round(duration)}s`);
    } catch (error) {
      console.log(`✗ ${file}: Error reading metadata`);
      durations[file] = 0;
    }
  }

  // Update the songs.js file with durations
  for (const [file, duration] of Object.entries(durations)) {
    const searchPattern = new RegExp(
      `src: "\/assets\/songs\/${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[\\s\\S]*?duration: 0`,
      'g'
    );
    content = content.replace(
      searchPattern,
      `src: "/assets/songs/${file}",\n    cover: "https://via.placeholder.com/300x300?text=${encodeURIComponent(file.replace('.mp3', ''))}",\n    duration: ${duration}`
    );
  }

  // Write updated content back
  fs.writeFileSync(dataFile, content, 'utf8');
  console.log('\n✓ songs.js updated with durations!');
}

extractDurations().catch(console.error);
