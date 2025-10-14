#!/usr/bin/env node
/**
 * game-discovery-crawler.js
 *
 * Game-centric crawler for RPG collections - built for discovery and organization
 *
 * Usage:
 *   node game-discovery-crawler.js --root "/Users/suzanne2022/Documents/Personal/Gaming" --out "../game-directory-viewer/src/game-catalog.json"
 *
 * Features:
 *  - Game-centric organization (Publisher → Game → Content)
 *  - Smart genre/system detection from folders and PDF content
 *  - Image categorization (maps, tokens, character art, terrain)
 *  - ZIP redundancy detection (show extracted content, not archives when both exist)
 *  - Game discovery filters (mood, genre, battle-ready, page count)
 *  - Duplicate detection with organizational suggestions
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import klaw from 'klaw';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import AdmZip from 'adm-zip';
import stringSimilarity from 'string-similarity';
import minimist from 'minimist';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================================
// Configuration
// ============================================================================

const argv = minimist(process.argv.slice(2), {
    string: ['root', 'out'],
    boolean: ['verbose'],
    default: { verbose: false }
});

const DEFAULT_ROOT = '/Users/suzanne2022/Documents/Personal/Gaming';
const ROOT = argv.root || DEFAULT_ROOT;

const defaultOutCandidate = path.join(__dirname, '..', 'game-directory-viewer', 'src', 'game-catalog.json');
const OUT = argv.out || (fs.existsSync(path.dirname(defaultOutCandidate)) ? defaultOutCandidate : path.join(process.cwd(), 'game-catalog.json'));

// File type definitions
const PDF_EXT = '.pdf';
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif']);
const ARCHIVE_EXTS = new Set(['.zip', '.7z', '.rar']);
const VTT_EXTS = new Set(['.vtt', '.json', '.dd2vtt']); // Virtual tabletop files
const ASSET_EXTS = new Set([...IMAGE_EXTS, ...VTT_EXTS, '.svg', '.tileset', '.tmx']);

// Image categorization patterns
const IMAGE_CATEGORIES = {
    map: /\b(map|battlemap|battle[-_]?map|dungeon|encounter|location|region|world[-_]?map)\b/i,
    token: /\b(token|pawn|counter|miniature|mini|marker|piece)\b/i,
    character: /\b(character|npc|portrait|face|headshot|avatar)\b/i,
    terrain: /\b(tile|terrain|asset|object|prop|furniture|wall|floor)\b/i,
    handout: /\b(handout|player[-_]?handout|prop|item[-_]?card)\b/i
};

// Genre/System detection patterns
const GENRE_PATTERNS = {
    'D&D 5E': /\b(5e|fifth\s+edition|d&d\s*5|dnd\s*5|dungeons?\s*(&|and)\s*dragons?\s*5|wizards\s+of\s+the\s+coast)\b/i,
    'OSR': /\b(osr|old[-\s]?school|b\/x|basic\/expert|lamentations|lotfp|ose|old[-\s]?school\s+essentials|retroclone)\b/i,
    'Pathfinder': /\b(pathfinder|pf2e|paizo|pathfinder\s+2e)\b/i,
    'OSE': /\b(ose|old[-\s]?school\s+essentials|necrotic\s+gnome)\b/i,
    'Mork Borg': /\b(mork\s*borg|mörk\s*borg|morkborg)\b/i,
    'Dungeon Crawl Classics': /\b(dcc|dungeon\s+crawl\s+classics|goodman\s+games)\b/i,
    'Call of Cthulhu': /\b(cthulhu|coc|chaosium|call\s+of\s+cthulhu|investigator)\b/i,
    'Cyberpunk': /\b(cyberpunk|shadowrun|netrunner|cyber|matrix|hacker)\b/i,
    'Fantasy': /\b(fantasy|sword|sorcery|medieval|dragon|elf|dwarf|orc|magic|wizard|mage|cleric|paladin|ranger|rogue|fighter|barbarian|monk|druid|bard|sorcerer|warlock)\b/i,
    'Horror': /\b(horror|fear|terror|dread|macabre|gothic|zombie|vampire|werewolf|demon|devil|undead|haunted|supernatural)\b/i,
    'Sci-Fi': /\b(sci[-\s]?fi|science\s+fiction|space|starship|alien|robot|android|cyborg|laser|plasma|quantum|galaxy|planet|spaceship)\b/i,
    'Modern': /\b(modern|contemporary|urban|present[-\s]?day|current|today|real\s+world)\b/i,
    'Apocalyptic': /\b(apocalypse|post[-\s]?apocalyptic|wasteland|nuclear|zombie|survival|end\s+of\s+the\s+world|catastrophe)\b/i,
    'Steampunk': /\b(steampunk|steam[-\s]?punk|victorian|clockwork|gear|brass|cog|airship)\b/i,
    'Pirate': /\b(pirate|piracy|ship|sailing|sea|ocean|treasure|island|caribbean|swashbuckling)\b/i,
    'Western': /\b(western|cowboy|frontier|wild\s+west|outlaw|sheriff|saloon|horse|gun|revolver)\b/i,
    'Pulp': /\b(pulp|adventure|indiana\s+jones|noir|detective|mystery|thriller)\b/i,
    'Superhero': /\b(superhero|super[-\s]?hero|supervillain|superpower|mutant|x[-\s]?men|marvel|dc)\b/i,
    'Military': /\b(military|war|soldier|army|navy|air\s+force|combat|tactical|strategy|warfare)\b/i,
    'Post-Apocalyptic': /\b(post[-\s]?apocalyptic|wasteland|survival|scavenger|mutant|radiation|fallout)\b/i,
    'Space Opera': /\b(space\s+opera|star\s+wars|battlestar|galactica|jedi|sith|force)\b/i,
    'Urban Fantasy': /\b(urban\s+fantasy|modern\s+fantasy|vampire|werewolf|fae|fairy|supernatural\s+in\s+modern)\b/i,
    'Grimdark': /\b(grimdark|grim\s+dark|warhammer|dark\s+fantasy|bleak|nihilistic)\b/i,
    'Solo': /\b(solo|one[-\s]?player|single\s+player|solitaire|journaling)\b/i,
    'Troupe': /\b(troupe|multi[-\s]?character|multiple\s+characters|ensemble)\b/i,
    'Hex Crawl': /\b(hex\s+crawl|hexcrawl|overland|exploration|wilderness|travel)\b/i,
    'Dungeon Crawl': /\b(dungeon\s+crawl|megadungeon|underground|cavern|cave|tomb|ruin)\b/i,
    'City': /\b(city|urban|metropolis|town|village|settlement|urban\s+adventure)\b/i,
    'Wilderness': /\b(wilderness|forest|mountain|desert|jungle|swamp|tundra|outdoor)\b/i,
    'Underwater': /\b(underwater|aquatic|sea|ocean|underwater|submarine|diving)\b/i,
    'Planar': /\b(planar|plane|dimension|multiverse|astral|ethereal|elemental)\b/i
};

// Mood tags for discovery
const MOOD_PATTERNS = {
    dark: /\b(dark|grim|bleak|horror|terror|dread|macabre|gothic|bleak|nihilistic|depressing)\b/i,
    lighthearted: /\b(fun|whimsical|silly|comedy|light|cheerful|upbeat|humorous|jovial)\b/i,
    tactical: /\b(tactical|strategy|grid|hex|combat|wargame|miniature|battle|warfare|military)\b/i,
    narrative: /\b(story|narrative|roleplay|drama|character|development|storytelling|cinematic)\b/i,
    gonzo: /\b(gonzo|weird|bizarre|surreal|strange|absurd|crazy|insane|madcap)\b/i,
    sandbox: /\b(sandbox|hex[-\s]?crawl|open[-\s]?world|exploration|freeform|player[-\s]?driven)\b/i,
    dungeon: /\b(dungeon|crawl|megadungeon|underground|cavern|cave|tomb|ruin)\b/i,
    mystery: /\b(mystery|investigation|detective|clue|puzzle|riddle|enigma|conspiracy)\b/i,
    political: /\b(political|intrigue|court|nobility|diplomacy|faction|alliance|betrayal)\b/i,
    survival: /\b(survival|resource|management|scarcity|hardship|struggle|endurance)\b/i,
    exploration: /\b(exploration|discovery|adventure|journey|travel|expedition|frontier)\b/i,
    horror: /\b(horror|fear|terror|dread|macabre|gothic|supernatural|haunted|nightmare)\b/i,
    heroic: /\b(heroic|epic|legendary|mythic|grand|noble|chivalrous|valiant)\b/i,
    gritty: /\b(gritty|realistic|brutal|harsh|violent|bloody|mature|adult)\b/i,
    whimsical: /\b(whimsical|magical|enchanted|fairy|tale|wonder|marvel|fantastic)\b/i,
    steampunk: /\b(steampunk|victorian|clockwork|gear|brass|cog|industrial|mechanical)\b/i,
    cyberpunk: /\b(cyberpunk|neon|tech|hacker|matrix|digital|virtual|augmented)\b/i,
    western: /\b(western|cowboy|frontier|outlaw|sheriff|saloon|horse|gun|revolver)\b/i,
    pirate: /\b(pirate|piracy|ship|sailing|sea|ocean|treasure|island|caribbean)\b/i,
    space: /\b(space|cosmic|galactic|stellar|interstellar|alien|robot|android)\b/i,
    urban: /\b(urban|city|metropolis|street|alley|underground|subway|skyscraper)\b/i,
    wilderness: /\b(wilderness|forest|mountain|desert|jungle|swamp|tundra|outdoor|nature)\b/i,
    underwater: /\b(underwater|aquatic|sea|ocean|submarine|diving|marine|nautical)\b/i,
    planar: /\b(planar|plane|dimension|multiverse|astral|ethereal|elemental|otherworldly)\b/i,
    solo: /\b(solo|one[-\s]?player|single\s+player|solitaire|journaling|personal)\b/i,
    troupe: /\b(troupe|multi[-\s]?character|multiple\s+characters|ensemble|group)\b/i,
    hexcrawl: /\b(hex[-\s]?crawl|hexcrawl|overland|wilderness|travel|exploration)\b/i,
    megadungeon: /\b(megadungeon|dungeon\s+crawl|underground|cavern|cave|tomb)\b/i,
    city: /\b(city|urban|metropolis|town|village|settlement|urban\s+adventure)\b/i
};

// Thresholds
const IMAGE_SUMMARY_THRESHOLD = 12; // Collapse if more than this many images
const ZIP_MATCH_THRESHOLD = 0.7; // 70% of ZIP contents must exist as files

// ============================================================================
// Utility Functions
// ============================================================================

function log(...args) {
    if (argv.verbose) console.log(...args);
}

function humanSize(n) {
    if (!n) return '0B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let x = n, i = 0;
    while (x >= 1024 && i < units.length - 1) { x /= 1024; i++; }
    return `${x.toFixed(1)}${units[i]}`;
}

function sha1OfFile(filepath) {
    return new Promise((resolve) => {
        const hash = crypto.createHash('sha1');
        const stream = fs.createReadStream(filepath);
        stream.on('error', () => resolve(null));
        stream.on('data', chunk => hash.update(chunk));
        stream.on('end', () => resolve(hash.digest('hex')));
    });
}

function relativePath(root, filepath) {
    try {
        return path.relative(root, filepath);
    } catch {
        return filepath;
    }
}

function extractTopLevelFolder(relPath) {
    const parts = relPath.split(path.sep).filter(Boolean);
    return parts.length ? parts[0] : 'root';
}

function inferGameName(relPath) {
    // Try to extract game name from path
    // Usually Publisher/Game/Content or Publisher/Content
    const parts = relPath.split(path.sep).filter(Boolean);
    
    if (parts.length >= 2) {
        // Check if second level looks like a game name (not "Maps", "PDFs", etc)
        const secondLevel = parts[1];
        const genericFolders = /^(maps?|pdfs?|images?|assets?|tokens?|supplements?|modules?)$/i;
        if (!genericFolders.test(secondLevel)) {
            return secondLevel;
        }
    }
    
    // If we can't infer from path, try to extract game name from filename
    const filename = parts[parts.length - 1];
    const nameWithoutExt = path.basename(filename, path.extname(filename));
    
    // Clean up common suffixes and patterns
    let gameName = nameWithoutExt
        .replace(/\.(pdf|zip|rar)$/i, '')  // Remove file extensions
        .replace(/\s*-\s*(v\d+|version\s*\d+|edition\s*\d+).*$/i, '')  // Remove version numbers
        .replace(/\s*\([^)]*\)\s*$/g, '')  // Remove parenthetical content
        .replace(/\s*\[[^\]]*\]\s*$/g, '')  // Remove bracketed content
        .replace(/\s*-\s*(core|rules|manual|guide|handbook|compendium).*$/i, '')  // Remove common suffixes
        .replace(/\s*-\s*(map|maps|tiles|tokens|assets|supplement).*$/i, '')  // Remove content type suffixes
        .trim();
    
    // If we still have a reasonable name, use it
    if (gameName.length > 3 && gameName !== 'digital' && gameName !== 'pdf') {
        return gameName;
    }
    
    // Fallback to publisher as game
    return parts.length ? parts[0] : 'Unknown';
}

function categorizeImage(filename, relPath) {
    const searchText = `${filename} ${relPath}`;
    
    for (const [category, pattern] of Object.entries(IMAGE_CATEGORIES)) {
        if (pattern.test(searchText)) {
            return category;
        }
    }
    
    return 'other';
}

function detectGenres(text) {
    const genres = [];
    for (const [genre, pattern] of Object.entries(GENRE_PATTERNS)) {
        if (pattern.test(text)) {
            genres.push(genre);
        }
    }
    return genres;
}

function detectMoods(text) {
    const moods = [];
    for (const [mood, pattern] of Object.entries(MOOD_PATTERNS)) {
        if (pattern.test(text)) {
            moods.push(mood);
        }
    }
    return moods;
}

async function safePdfInfo(filepath) {
    const out = { 
        title: null, 
        author: null, 
        num_pages: null, 
        sample_text: null, 
        preview_text: null,
        genres: [], 
        moods: [],
        errors: [] 
    };
    
    try {
        const data = new Uint8Array(fs.readFileSync(filepath));
        const loadingTask = pdfjsLib.getDocument({ data });
        const pdf = await loadingTask.promise;
        
        // Get basic info
        out.num_pages = pdf.numPages;
        
        // Try to get metadata
        try {
            const metadata = await pdf.getMetadata();
            if (metadata.info) {
                out.title = metadata.info.Title || metadata.info.title || null;
                out.author = metadata.info.Author || metadata.info.author || null;
            }
        } catch (metaError) {
            // Metadata extraction failed, continue without it
        }
        
        // Extract text from first few pages (up to 3 pages for performance)
        let fullText = '';
        const pagesToRead = Math.min(pdf.numPages, 3);
        
        for (let i = 1; i <= pagesToRead; i++) {
            try {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map(item => item.str).join(' ');
                fullText += pageText + ' ';
            } catch (pageError) {
                // Skip this page if there's an error
                continue;
            }
        }
        
        // Clean up the text
        fullText = fullText.replace(/\s+/g, ' ').trim();
        
        if (fullText) {
            out.sample_text = fullText.slice(0, 3000);
            
            // Extract preview text - first 50 words, cleaned up
            const words = fullText.split(' ').slice(0, 50);
            out.preview_text = words.join(' ').trim();
            
            // Add ellipsis if we truncated
            if (fullText.split(' ').length > 50) {
                out.preview_text += '...';
            }
        }
        
        // Detect genres and moods from PDF content
        const searchText = `${out.title || ''} ${out.author || ''} ${out.sample_text || ''}`;
        out.genres = detectGenres(searchText);
        out.moods = detectMoods(searchText);
        
    } catch (e) {
        out.errors.push(String(e));
        out.title = path.basename(filepath, path.extname(filepath));
    }
    
    return out;
}

function inspectZipContents(zipPath) {
    const contents = {
        pdfs: [],
        images: [],
        other: [],
        total_files: 0
    };
    
    try {
        const zip = new AdmZip(zipPath);
        const entries = zip.getEntries();
        
        for (const entry of entries) {
            if (entry.isDirectory) continue;
            
            contents.total_files++;
            const ext = path.extname(entry.entryName).toLowerCase();
            
            if (ext === PDF_EXT) {
                contents.pdfs.push(entry.entryName);
            } else if (IMAGE_EXTS.has(ext)) {
                contents.images.push(entry.entryName);
            } else {
                contents.other.push(entry.entryName);
            }
        }
    } catch (e) {
        // Ignore unreadable archives
    }
    
    return contents;
}

// ============================================================================
// File Collection
// ============================================================================

async function collectAllFiles(root) {
    const files = {
        pdfs: [],
        images: [],
        archives: [],
        vtt: [],
        other: []
    };
    
    return new Promise((resolve, reject) => {
        const walker = klaw(root);
        
        walker.on('data', item => {
            if (!item.stats.isFile()) return;
            
            const ext = path.extname(item.path).toLowerCase();
            const relPath = relativePath(root, item.path);
            const publisher = extractTopLevelFolder(relPath);
            const gameName = inferGameName(relPath);
            
            const fileInfo = {
                abs_path: item.path,
                rel_path: relPath,
                filename: path.basename(item.path),
                ext,
                size_bytes: item.stats.size,
                size_human: humanSize(item.stats.size),
                mtime: Math.floor(item.stats.mtimeMs / 1000),
                publisher,
                game: gameName,
                dir: path.dirname(relPath)
            };
            
            if (ext === PDF_EXT) {
                files.pdfs.push(fileInfo);
            } else if (IMAGE_EXTS.has(ext)) {
                fileInfo.category = categorizeImage(fileInfo.filename, relPath);
                files.images.push(fileInfo);
            } else if (ARCHIVE_EXTS.has(ext)) {
                files.archives.push(fileInfo);
            } else if (VTT_EXTS.has(ext)) {
                files.vtt.push(fileInfo);
            } else if (ASSET_EXTS.has(ext)) {
                files.other.push(fileInfo);
            }
        });
        
        walker.on('end', () => resolve(files));
        walker.on('error', err => reject(err));
    });
}

// ============================================================================
// PDF Processing
// ============================================================================

async function enrichPdfs(pdfs) {
    const enriched = [];
    
    console.log(chalk.cyan(`Analyzing ${pdfs.length} PDFs...`));
    
    for (let i = 0; i < pdfs.length; i++) {
        const pdf = pdfs[i];
        
        if (i % 10 === 0) {
            process.stdout.write(chalk.gray(`  ${i}/${pdfs.length}...\r`));
        }
        
        try {
            const info = await safePdfInfo(pdf.abs_path);
            const sha = await sha1OfFile(pdf.abs_path);
            
            // Detect genres from path and filename too
            const pathGenres = detectGenres(`${pdf.rel_path} ${pdf.filename}`);
            const allGenres = [...new Set([...info.genres, ...pathGenres])];
            
            const pathMoods = detectMoods(`${pdf.rel_path} ${pdf.filename}`);
            const allMoods = [...new Set([...info.moods, ...pathMoods])];
            
            enriched.push({
                ...pdf,
                sha1: sha,
                title_meta: info.title,
                author_meta: info.author,
                num_pages: info.num_pages,
                sample_text: info.sample_text,
                preview_text: info.preview_text,
                genres: allGenres,
                moods: allMoods,
                errors: info.errors
            });
        } catch (e) {
            enriched.push({
                ...pdf,
                sha1: null,
                title_meta: null,
                author_meta: null,
                num_pages: null,
                sample_text: null,
                preview_text: null,
                genres: [],
                moods: [],
                errors: [String(e)]
            });
        }
    }
    
    console.log(chalk.green(`  ✓ Analyzed ${enriched.length} PDFs`));
    return enriched;
}

// ============================================================================
// ZIP Analysis
// ============================================================================

function analyzeArchives(archives, allFiles) {
    console.log(chalk.cyan(`Analyzing ${archives.length} archives...`));
    
    const analyzed = archives.map(archive => {
        const contents = inspectZipContents(archive.abs_path);
        const dir = archive.dir;
        
        // Check if contents are extracted in same directory
        const filesInSameDir = allFiles.filter(f => f.dir === dir);
        const extractedCount = contents.pdfs.length + contents.images.length;
        
        let matchCount = 0;
        const allZipFiles = [...contents.pdfs, ...contents.images, ...contents.other];
        
        for (const zipFile of allZipFiles) {
            const zipBasename = path.basename(zipFile);
            if (filesInSameDir.some(f => f.filename === zipBasename)) {
                matchCount++;
            }
        }
        
        const matchRatio = extractedCount > 0 ? matchCount / extractedCount : 0;
        const isRedundant = matchRatio >= ZIP_MATCH_THRESHOLD;
        
        return {
            ...archive,
            contents,
            extracted_files_found: matchCount,
            extraction_ratio: matchRatio,
            is_redundant: isRedundant
        };
    });
    
    const redundantCount = analyzed.filter(a => a.is_redundant).length;
    console.log(chalk.green(`  ✓ Found ${redundantCount} redundant archives (extracted files exist)`));
    
    return analyzed;
}

// ============================================================================
// Duplicate Detection
// ============================================================================

function findDuplicates(pdfs) {
    console.log(chalk.cyan('Finding duplicate PDFs...'));
    
    const bySha = new Map();
    
    for (const pdf of pdfs) {
        if (!pdf.sha1) continue;
        if (!bySha.has(pdf.sha1)) bySha.set(pdf.sha1, []);
        bySha.get(pdf.sha1).push(pdf);
    }
    
    const duplicates = [];
    for (const [sha, items] of bySha.entries()) {
        if (items.length > 1) {
            const totalSize = items.reduce((sum, i) => sum + i.size_bytes, 0);
            const wastedSpace = totalSize - items[0].size_bytes; // Keep one, delete others
            
            duplicates.push({
                sha1: sha,
                count: items.length,
                title: items[0].title_meta || items[0].filename,
                files: items.map(i => ({
                    rel_path: i.rel_path,
                    size_human: i.size_human,
                    mtime: i.mtime
                })),
                total_size_bytes: totalSize,
                total_size_human: humanSize(totalSize),
                wasted_space_bytes: wastedSpace,
                wasted_space_human: humanSize(wastedSpace)
            });
        }
    }
    
    duplicates.sort((a, b) => b.wasted_space_bytes - a.wasted_space_bytes);
    
    console.log(chalk.green(`  ✓ Found ${duplicates.length} duplicate groups`));
    
    return duplicates;
}

// ============================================================================
// Game-Centric Organization
// ============================================================================

function organizeByGames(pdfs, images, vtt, archives) {
    console.log(chalk.cyan('Organizing by games...'));
    
    const gameIndex = new Map(); // publisher -> game -> content
    
    // Helper to ensure game exists
    function ensureGame(publisher, game) {
        if (!gameIndex.has(publisher)) {
            gameIndex.set(publisher, new Map());
        }
        const publisherGames = gameIndex.get(publisher);
        if (!publisherGames.has(game)) {
            publisherGames.set(game, {
                pdfs: [],
                images_by_category: {
                    map: [],
                    token: [],
                    character: [],
                    terrain: [],
                    handout: [],
                    other: []
                },
                vtt_files: [],
                archives: [],
                genres: new Set(),
                moods: new Set(),
                total_pages: 0
            });
        }
        return publisherGames.get(game);
    }
    
    // Add PDFs
    for (const pdf of pdfs) {
        const game = ensureGame(pdf.publisher, pdf.game);
        game.pdfs.push({
            rel_path: pdf.rel_path,
            filename: pdf.filename,
            title: pdf.title_meta || pdf.filename,
            author: pdf.author_meta,
            pages: pdf.num_pages,
            size_human: pdf.size_human,
            sample_text: pdf.sample_text,
            preview_text: pdf.preview_text,
            genres: pdf.genres,
            moods: pdf.moods
        });
        
        if (pdf.num_pages) game.total_pages += pdf.num_pages;
        pdf.genres.forEach(g => game.genres.add(g));
        pdf.moods.forEach(m => game.moods.add(m));
    }
    
    // Add images
    for (const img of images) {
        const game = ensureGame(img.publisher, img.game);
        const category = img.category || 'other';
        
        game.images_by_category[category].push({
            rel_path: img.rel_path,
            filename: img.filename,
            size_human: img.size_human
        });
    }
    
    // Add VTT files
    for (const file of vtt) {
        const game = ensureGame(file.publisher, file.game);
        game.vtt_files.push({
            rel_path: file.rel_path,
            filename: file.filename,
            size_human: file.size_human
        });
    }
    
    // Add archives (non-redundant ones)
    for (const archive of archives) {
        if (archive.is_redundant) continue; // Skip redundant archives
        
        const game = ensureGame(archive.publisher, archive.game);
        game.archives.push({
            rel_path: archive.rel_path,
            filename: archive.filename,
            size_human: archive.size_human,
            contents: archive.contents
        });
    }
    
    // Convert to clean object structure
    const organized = {};
    
    for (const [publisher, games] of gameIndex.entries()) {
        organized[publisher] = {};
        
        for (const [gameName, content] of games.entries()) {
            // Calculate summary stats
            const totalImages = Object.values(content.images_by_category)
                .reduce((sum, arr) => sum + arr.length, 0);
            
            const hasMaps = content.images_by_category.map.length > 0;
            const hasTokens = content.images_by_category.token.length > 0;
            const hasVTT = content.vtt_files.length > 0;
            
            // Summarize large image collections
            const imageSummary = {};
            for (const [category, images] of Object.entries(content.images_by_category)) {
                if (images.length === 0) continue;
                
                if (images.length > IMAGE_SUMMARY_THRESHOLD) {
                    imageSummary[category] = {
                        count: images.length,
                        note: `${images.length} ${category} images (showing sample)`,
                        sample: images.slice(0, 6)
                    };
                } else {
                    imageSummary[category] = {
                        count: images.length,
                        items: images
                    };
                }
            }
            
            organized[publisher][gameName] = {
                summary: {
                    pdf_count: content.pdfs.length,
                    total_pages: content.total_pages,
                    image_count: totalImages,
                    vtt_file_count: content.vtt_files.length,
                    archive_count: content.archives.length,
                    genres: Array.from(content.genres),
                    moods: Array.from(content.moods),
                    battle_ready: hasMaps,
                    vtt_ready: hasVTT || hasTokens
                },
                pdfs: content.pdfs,
                images: imageSummary,
                vtt_files: content.vtt_files.length > 0 ? content.vtt_files : undefined,
                archives: content.archives.length > 0 ? content.archives : undefined
            };
        }
    }
    
    console.log(chalk.green(`  ✓ Organized into ${gameIndex.size} publishers with ${Array.from(gameIndex.values()).reduce((sum, g) => sum + g.size, 0)} games`));
    
    return organized;
}

// ============================================================================
// Discovery Filters
// ============================================================================

function buildDiscoveryFilters(organized) {
    console.log(chalk.cyan('Building discovery filters...'));
    
    const filters = {
        by_genre: {},
        by_mood: {},
        by_page_count: {
            quick: [],      // < 50 pages
            medium: [],     // 50-150 pages
            long: [],       // > 150 pages
        },
        battle_ready: [],   // Has maps
        vtt_ready: [],      // Has VTT files or tokens
        complete_systems: [], // Has 3+ PDFs
        forgotten_gems: []  // No moods/genres detected - might need attention
    };
    
    for (const [publisher, games] of Object.entries(organized)) {
        for (const [gameName, content] of Object.entries(games)) {
            const gameRef = { publisher, game: gameName, ...content.summary };
            
            // Genre filters
            for (const genre of content.summary.genres) {
                if (!filters.by_genre[genre]) filters.by_genre[genre] = [];
                filters.by_genre[genre].push(gameRef);
            }
            
            // Mood filters
            for (const mood of content.summary.moods) {
                if (!filters.by_mood[mood]) filters.by_mood[mood] = [];
                filters.by_mood[mood].push(gameRef);
            }
            
            // Page count
            const pages = content.summary.total_pages;
            if (pages < 50) filters.by_page_count.quick.push(gameRef);
            else if (pages <= 150) filters.by_page_count.medium.push(gameRef);
            else filters.by_page_count.long.push(gameRef);
            
            // Battle ready
            if (content.summary.battle_ready) {
                filters.battle_ready.push(gameRef);
            }
            
            // VTT ready
            if (content.summary.vtt_ready) {
                filters.vtt_ready.push(gameRef);
            }
            
            // Complete systems
            if (content.summary.pdf_count >= 3) {
                filters.complete_systems.push(gameRef);
            }
            
            // Forgotten gems (no genre/mood detected)
            if (content.summary.genres.length === 0 && content.summary.moods.length === 0) {
                filters.forgotten_gems.push(gameRef);
            }
        }
    }
    
    console.log(chalk.green(`  ✓ Created filters: ${Object.keys(filters.by_genre).length} genres, ${Object.keys(filters.by_mood).length} moods`));
    
    return filters;
}

// ============================================================================
// Organizational Suggestions
// ============================================================================

function buildOrganizationalTasks(duplicates, archives) {
    console.log(chalk.cyan('Building organizational suggestions...'));
    
    const tasks = {
        duplicates: {
            pdf_duplicates: duplicates.map(d => ({
                title: d.title,
                count: d.count,
                wasted_space: d.wasted_space_human,
                files: d.files,
                suggestion: `Keep newest or shortest path, delete ${d.count - 1} duplicate(s)`
            })),
            total_wasted_space: humanSize(
                duplicates.reduce((sum, d) => sum + d.wasted_space_bytes, 0)
            )
        },
        redundant_archives: archives
            .filter(a => a.is_redundant)
            .map(a => ({
                rel_path: a.rel_path,
                size_human: a.size_human,
                extraction_ratio: Math.round(a.extraction_ratio * 100) + '%',
                suggestion: 'Archive contents appear extracted - consider deleting ZIP'
            })),
        extracted_vs_archived: {
            note: 'Files exist both as archives and extracted',
            archives_section: archives.filter(a => !a.is_redundant).map(a => ({
                rel_path: a.rel_path,
                contents: a.contents
            })),
            extracted_section: archives.filter(a => a.is_redundant).map(a => ({
                rel_path: a.rel_path,
                note: 'Files extracted in same directory'
            }))
        }
    };
    
    const redundantCount = tasks.redundant_archives.length;
    const redundantSize = archives
        .filter(a => a.is_redundant)
        .reduce((sum, a) => sum + a.size_bytes, 0);
    
    console.log(chalk.green(`  ✓ Found ${duplicates.length} duplicate groups, ${redundantCount} redundant archives (${humanSize(redundantSize)})`));
    
    return tasks;
}

// ============================================================================
// Main
// ============================================================================

async function main() {
    console.log(chalk.cyan.bold('\n🎲 Game Discovery Crawler\n'));
    console.log(chalk.gray(`Scanning: ${ROOT}`));
    console.log(chalk.gray(`Output: ${OUT}\n`));
    
    if (!fs.existsSync(ROOT)) {
        console.error(chalk.red('✗ Root path not found:'), ROOT);
        process.exit(2);
    }
    
    try {
        // Step 1: Collect all files
        console.log(chalk.cyan('📂 Collecting files...'));
        const files = await collectAllFiles(ROOT);
        console.log(chalk.green(`  ✓ Found ${files.pdfs.length} PDFs, ${files.images.length} images, ${files.archives.length} archives\n`));
        
        // Step 2: Enrich PDFs with metadata
        const enrichedPdfs = await enrichPdfs(files.pdfs);
        console.log('');
        
        // Step 3: Analyze archives
        const allFiles = [
            ...enrichedPdfs,
            ...files.images,
            ...files.vtt,
            ...files.other
        ];
        const analyzedArchives = analyzeArchives(files.archives, allFiles);
        console.log('');
        
        // Step 4: Find duplicates
        const duplicates = findDuplicates(enrichedPdfs);
        console.log('');
        
        // Step 5: Organize by games
        const gameLibrary = organizeByGames(enrichedPdfs, files.images, files.vtt, analyzedArchives);
        console.log('');
        
        // Step 6: Build discovery filters
        const discoveryFilters = buildDiscoveryFilters(gameLibrary);
        console.log('');
        
        // Step 7: Build organizational tasks
        const organizationalTasks = buildOrganizationalTasks(duplicates, analyzedArchives);
        console.log('');
        
        // Build final output
        const catalog = {
            scan_info: {
                root: path.resolve(ROOT),
                scan_time: new Date().toISOString(),
                stats: {
                    publishers: Object.keys(gameLibrary).length,
                    games: Object.values(gameLibrary).reduce((sum, g) => sum + Object.keys(g).length, 0),
                    total_pdfs: enrichedPdfs.length,
                    total_images: files.images.length,
                    total_archives: files.archives.length,
                    total_vtt_files: files.vtt.length,
                    duplicate_groups: duplicates.length,
                    redundant_archives: analyzedArchives.filter(a => a.is_redundant).length
                }
            },
            game_library: gameLibrary,
            discovery: discoveryFilters,
            organizational_tasks: organizationalTasks
        };
        
        // Write output
        const outDir = path.dirname(OUT);
        if (!fs.existsSync(outDir)) {
            fs.mkdirSync(outDir, { recursive: true });
        }
        
        fs.writeFileSync(OUT, JSON.stringify(catalog, null, 2), 'utf8');
        
        console.log(chalk.green.bold('\n✅ Catalog created successfully!\n'));
        console.log(chalk.cyan('📊 Summary:'));
        console.log(chalk.white(`  Publishers: ${catalog.scan_info.stats.publishers}`));
        console.log(chalk.white(`  Games: ${catalog.scan_info.stats.games}`));
        console.log(chalk.white(`  PDFs: ${catalog.scan_info.stats.total_pdfs}`));
        console.log(chalk.white(`  Images: ${catalog.scan_info.stats.total_images}`));
        console.log(chalk.white(`  Genres detected: ${Object.keys(discoveryFilters.by_genre).length}`));
        console.log(chalk.white(`  Battle-ready games: ${discoveryFilters.battle_ready.length}`));
        console.log(chalk.white(`  VTT-ready games: ${discoveryFilters.vtt_ready.length}`));
        console.log(chalk.yellow(`  Duplicates to review: ${duplicates.length}`));
        console.log(chalk.yellow(`  Redundant archives: ${catalog.scan_info.stats.redundant_archives}`));
        console.log(chalk.gray(`\n📄 Output: ${OUT}\n`));
        
    } catch (e) {
        console.error(chalk.red('\n✗ Error during scan:'), e);
        process.exit(1);
    }
}

main();

