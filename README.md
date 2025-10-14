# 🎲 Game Library Manager

A game-centric catalog system for organizing and discovering your RPG collection. Designed to help you find forgotten games, choose your next adventure by mood, and organize your gaming files.

## 🌟 Features

### 🔍 Game Discovery
- **Browse by Genre**: D&D 5E, OSR, Pathfinder, Mork Borg, and more
- **Filter by Mood**: Dark, lighthearted, tactical, narrative, gonzo, etc.
- **Battle Ready**: Find games with maps ready for play
- **VTT Ready**: Identify games with Virtual Tabletop files and tokens
- **Page Count**: Quick (<50), Medium (50-150), or Long (>150 pages)
- **Complete Systems**: Games with 3+ PDFs (complete collections)
- **Forgotten Gems**: Uncategorized games that might need attention

### 📚 Library Organization
- **Publisher → Game → Content** hierarchy
- Automatic genre and mood detection from PDF metadata and folder structure
- Image categorization: maps, tokens, character art, terrain, handouts
- Smart search across publishers and games
- Expandable/collapsible views

### 🗂️ Organizational Tools
- **Duplicate Detection**: Find identical PDFs by SHA1 hash with space savings
- **Redundant Archives**: Detect ZIP files with extracted contents
- **Archive Management**: Separate sections for archived vs extracted files
- Suggestions for cleanup and optimization

## 📁 Project Structure

```
game-viewer-root/
├── node-crawler/                 # Backend crawler
│   ├── index.js                  # Original crawler (legacy)
│   ├── game-discovery-crawler.js # New game-centric crawler
│   └── package.json
│
└── game-directory-viewer/        # React frontend
    ├── src/
    │   ├── components/
    │   │   ├── DiscoveryView.tsx      # Game discovery interface
    │   │   ├── LibraryView.tsx        # Full library browser
    │   │   ├── OrganizationalView.tsx # Cleanup & organization
    │   │   └── GameCard.tsx           # Individual game display
    │   ├── types.ts               # TypeScript definitions
    │   ├── App.tsx                # Main application
    │   ├── game-catalog.json      # Generated catalog data
    │   └── index.css              # Global styles
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Install crawler dependencies:**
```bash
cd node-crawler
npm install
```

2. **Install viewer dependencies:**
```bash
cd game-directory-viewer
npm install
```

### Usage

#### Step 1: Scan Your Game Directory

Run the crawler to scan your gaming files:

```bash
cd node-crawler
npm run game-scan
```

Or with verbose output:
```bash
npm run game-scan:verbose
```

Or specify a custom path:
```bash
node game-discovery-crawler.js --root "/path/to/your/games" --out "../game-directory-viewer/src/game-catalog.json"
```

**What the crawler does:**
- 📄 Scans all PDFs and extracts metadata (title, author, pages)
- 🖼️ Categorizes images (maps, tokens, character art, terrain)
- 📦 Inspects ZIP archives without extracting
- 🔍 Detects genres from folder names and PDF content
- 😈 Identifies moods (dark, tactical, sandbox, etc.)
- 🔄 Finds duplicate files by SHA1 hash
- 📂 Detects redundant archives (when contents are extracted)

#### Step 2: View Your Library

Start the React viewer:

```bash
cd game-directory-viewer
npm run dev
```

Open your browser to the URL shown (usually `http://localhost:5173`)

## 🎨 Viewer Interface

### Discovery Tab 🎲
Find your next game to play:
- Quick filters: Battle Ready, VTT Ready, Complete Systems
- Browse by genre, mood, or page count
- See at-a-glance stats: PDFs, pages, images, flags
- Expand games to see full details

### Library Tab 📚
Browse your complete collection:
- Organized by publisher
- Search across all publishers and games
- Expandable sections
- Full game details with PDFs, images, VTT files, and archives

### Organization Tab 🗂️
Manage your files:
- **Duplicates**: Identical PDFs with space savings
- **Redundant Archives**: ZIPs with extracted contents
- **Non-Redundant Archives**: ZIPs that need extraction
- Suggestions for cleanup

## 🎯 Genre Detection

The crawler automatically detects these systems and genres:

**Systems:**
- D&D 5E
- OSR (Old School Renaissance)
- OSE (Old-School Essentials)
- Pathfinder
- Mork Borg
- Dungeon Crawl Classics
- Call of Cthulhu
- Cyberpunk

**Genres:**
- Fantasy
- Horror
- Sci-Fi
- Modern
- Apocalyptic

**Moods:**
- Dark
- Lighthearted
- Tactical
- Narrative
- Gonzo
- Sandbox
- Dungeon Crawl

Detection sources:
- Folder names
- PDF filenames
- PDF metadata (title, author)
- PDF content (first 3000 characters)

## 🖼️ Image Categorization

Images are automatically categorized by filename patterns:

- **Maps**: battlemap, dungeon, encounter, location
- **Tokens**: token, pawn, miniature, marker
- **Character**: character, npc, portrait, face
- **Terrain**: tile, terrain, asset, furniture
- **Handout**: handout, player handout, item card

## 📦 ZIP File Handling

The crawler intelligently handles archives:

1. **Inspects contents** without extraction (fast!)
2. **Compares with extracted files** in the same directory
3. **Marks as redundant** if 70%+ of contents are extracted
4. **Suggests cleanup** in the Organization tab

**Archive Sections:**
- **Redundant Archives**: Consider deleting (files already extracted)
- **Non-Redundant Archives**: Keep (contents not extracted or in different location)

## 🔄 Duplicate Detection

Duplicates are found using SHA1 hash:
- 100% accurate (byte-for-byte comparison)
- Shows newest file first (consider keeping)
- Calculates wasted space
- Provides cleanup suggestions

## ⚙️ Configuration

Edit paths in `node-crawler/package.json`:

```json
{
  "scripts": {
    "game-scan": "node game-discovery-crawler.js --root \"/your/path\" --out \"../game-directory-viewer/src/game-catalog.json\""
  }
}
```

### Thresholds (in `game-discovery-crawler.js`):

```javascript
const IMAGE_SUMMARY_THRESHOLD = 12;     // Collapse if > 12 images
const ZIP_MATCH_THRESHOLD = 0.7;        // 70% match for redundancy
```

### Add Custom Genres/Moods:

```javascript
const GENRE_PATTERNS = {
    'Your Genre': /\b(keyword1|keyword2)\b/i,
    // ...
};

const MOOD_PATTERNS = {
    'your_mood': /\b(keyword1|keyword2)\b/i,
    // ...
};
```

## 🛠️ Development

### Build for Production

```bash
cd game-directory-viewer
npm run build
```

The built files will be in `game-directory-viewer/dist/`

### Lint

```bash
npm run lint
```

## 📝 Output Format

The crawler generates a JSON file with this structure:

```json
{
  "scan_info": {
    "root": "/path/to/games",
    "scan_time": "2025-10-12T...",
    "stats": { "publishers": 45, "games": 127, ... }
  },
  "game_library": {
    "Publisher Name": {
      "Game Name": {
        "summary": {
          "pdf_count": 5,
          "total_pages": 450,
          "genres": ["OSR", "Horror"],
          "moods": ["dark", "dungeon"],
          "battle_ready": true,
          "vtt_ready": false
        },
        "pdfs": [...],
        "images": {
          "map": { "count": 12, "items": [...] },
          "token": { "count": 45, "items": [...] }
        }
      }
    }
  },
  "discovery": {
    "by_genre": { "OSR": [...], "5E": [...] },
    "by_mood": { "dark": [...], "tactical": [...] },
    "battle_ready": [...],
    "vtt_ready": [...]
  },
  "organizational_tasks": {
    "duplicates": {...},
    "redundant_archives": [...]
  }
}
```

## 🐛 Troubleshooting

**Crawler not finding files:**
- Check the `--root` path is correct
- Ensure you have read permissions
- Try with `--verbose` flag for debugging

**React app shows "Not yet scanned":**
- Run `npm run game-scan` in node-crawler first
- Check that `game-catalog.json` exists in `game-directory-viewer/src/`

**Genres not detecting:**
- Check folder names contain genre keywords
- Verify PDF metadata has searchable text
- Add custom patterns in `GENRE_PATTERNS`

**TypeScript errors:**
- Make sure to include `.tsx` extensions in imports
- Run `npm install` in both directories

## 🎬 Example Workflow

1. **Initial Scan:**
```bash
cd node-crawler
npm run game-scan
# Wait for scan to complete (shows progress)
```

2. **Browse Games:**
```bash
cd ../game-directory-viewer
npm run dev
# Open browser, explore Discovery tab
```

3. **Clean Up:**
- Go to Organization tab
- Review duplicates (keep newest)
- Review redundant archives (delete if safe)
- Manually delete files based on suggestions

4. **Rescan:**
```bash
cd ../node-crawler
npm run game-scan
# See updated stats
```

## 🤝 Contributing

This is a personal project, but feel free to:
- Add more genre/mood patterns
- Improve categorization logic
- Add new discovery filters
- Enhance the UI

## 📄 License

MIT License - feel free to use and modify!

## 🙏 Acknowledgments

Built with:
- React + TypeScript + Vite
- Tailwind CSS
- pdf-parse for PDF metadata
- adm-zip for archive inspection
- klaw for directory traversal

---

**Happy Gaming! 🎲✨**

*Find forgotten treasures, organize your collection, and always know what to play next.*

