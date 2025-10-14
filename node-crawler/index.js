#!/usr/bin/env node
/**
 * crawler/index.js
 *
 * Node-based crawler for RPG assets and PDFs.
 *
 * Usage:
 *   node index.js --root "/Users/suzanne2022/Documents/Personal/Gaming" --out "../[client]/src/catalog_pdfs_and_assets.json"
 *
 * Defaults:
 *  - If --out not provided, the script prefers ../client/src/catalog_pdfs_and_assets.json (relative to crawler folder).
 *  - Falls back to ./catalog_pdfs_and_assets.json in current working dir.
 *
 * Install dependencies:
 *   npm install pdf-parse adm-zip klaw string-similarity minimist chalk
 *
 * Notes:
 *  - This script inspects .zip archives (using adm-zip) for contained PDF filenames (no extraction).
 *  - If a topic contains only images and more than IMAGE_SUMMARY_THRESHOLD items, the items list is collapsed for brevity.
 */

// ESM version (top of crawler/index.mjs or index.js when package.json sets "type":"module")
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import klaw from 'klaw';
import { PDFParse } from 'pdf-parse';
import AdmZip from 'adm-zip';
import stringSimilarity from 'string-similarity';
import minimist from 'minimist';
import chalk from 'chalk';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// small helper: c(colorName, text) -> colored text or fallback
function c(colorName, txt) {
    if (chalk && typeof chalk[colorName] === 'function') {
        try { return chalk[colorName](txt); } catch (e) { /* fallthrough */ }
    }
    // some chalk versions expose styles as functions on default export:
    if (chalk && chalk.default && typeof chalk.default[colorName] === 'function') {
        try { return chalk.default[colorName](txt); } catch (e) { /* fallthrough */ }
    }
    return txt;
}



const argv = minimist(process.argv.slice(2), {
    string: ['root', 'out'],
    boolean: ['verbose'],
    default: { verbose: false }
});

const DEFAULT_ROOT = argv.root || '/Users/suzanne2022/Documents/Personal/Gaming';

// try to put output in sibling client/src by default (crawler is expected at /repo/crawler)
const defaultOutCandidate = path.join(__dirname, '..', 'game-directory-viewer', 'src', 'catalog_pdfs_and_assets.json');
const OUT = argv.out || (fs.existsSync(path.dirname(defaultOutCandidate)) ? defaultOutCandidate : path.join(process.cwd(), 'catalog_pdfs_and_assets.json'));
const ROOT = argv.root || DEFAULT_ROOT;

const PDF_EXT = '.pdf';
const ASSET_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.vtt', '.json', '.zip', '.7z', '.rar', '.bmp', '.gif', '.tileset', '.tmx']);
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif']);

const BLACKLIST_TOKENS = new Set([
    'map','maps','tile','tiles','a4','sheet','sheets','character','characters','pack','packs',
    'volume','vol','issue','sample','preview','pdf','ebook','fan','supplement','patreon','sneak','peek',
    'basic','bonus','printable','print','grid','atlas','dungeon','vault','module','tome'
]);

const TITLE_SIM_THRESHOLD = 0.86;
const IMAGE_SUMMARY_THRESHOLD = 8;
const ASSET_SAMPLE_PER_TOPIC = 6;

function log(...args){
    if(argv.verbose) console.log(...args);
}

function humanSize(n){
    if(!n) return '0B';
    const units = ['B','KB','MB','GB','TB'];
    let x = n, i = 0;
    while(x >= 1024 && i < units.length-1){ x /= 1024; i++; }
    return `${x.toFixed(1)}${units[i]}`;
}

function sha1OfFile(filepath){
    return new Promise((resolve) => {
        const hash = crypto.createHash('sha1');
        const stream = fs.createReadStream(filepath);
        stream.on('error', () => resolve(null));
        stream.on('data', chunk => hash.update(chunk));
        stream.on('end', () => resolve(hash.digest('hex')));
    });
}

async function safePdfInfo(filepath, maxSamplePages = 3){
    const out = { title: null, author: null, num_pages: null, sample_text: null, errors: [] };
    try {
        const buf = fs.readFileSync(filepath);
        // pdf-parse returns { text, numpages, info: {Title, Author, ...} }
        const res = await PDFParse(buf);
        const meta = res.info || {};
        out.title = meta.Title || meta.title || null;
        out.author = meta.Author || meta.author || null;
        out.num_pages = res.numpages || null;
        // sample text (truncate)
        out.sample_text = (res.text || '').slice(0, 20000) || null;
    } catch (e){
        out.errors.push(String(e));
        out.title = path.basename(filepath, path.extname(filepath));
    }
    return out;
}

function normalizeTitle(s){
    if(!s) return '';
    s = String(s).toLowerCase();
    s = s.replace(/[^a-z0-9\s]/g, ' ');
    const toks = s.split(/\s+/).filter(Boolean).filter(t => !BLACKLIST_TOKENS.has(t));
    return toks.join(' ').trim();
}

function normalizeAuthor(a){
    if(!a) return '';
    a = String(a).toLowerCase();
    a = a.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    return a;
}

function similarity(a,b){
    if(!a || !b) return 0;
    return stringSimilarity.compareTwoStrings(a,b);
}

function topLevelFolder(root, filepath){
    try {
        const rel = path.relative(root, filepath);
        const parts = rel.split(path.sep).filter(Boolean);
        return parts.length ? parts[0] : '';
    } catch {
        return path.dirname(filepath).split(path.sep)[0] || '';
    }
}

function inferTopicFromPath(root, filepath, depth=2){
    try {
        const rel = path.relative(root, filepath);
        const parts = rel.split(path.sep).filter(Boolean);
        if(parts.length <= 1) return '';
        const folders = parts.slice(0, parts.length - 1);
        return folders.slice(-depth).join('/');
    } catch {
        return path.dirname(filepath).split(path.sep).slice(-depth).join('/');
    }
}

function inspectZipForPdfs(zipPath, sampleLimit=20){
    const members = [];
    try {
        const z = new AdmZip(zipPath);
        for(const e of z.getEntries()){
            if(e.entryName.toLowerCase().endsWith('.pdf')){
                members.push(e.entryName);
                if(members.length >= sampleLimit) break;
            }
        }
    } catch (e){
        // ignore unreadable zips
    }
    return members;
}

async function walkAndCollect(root){
    const pdfItems = [];
    const assets = [];
    const topCount = new Map();

    return new Promise((resolve, reject) => {
        const walker = klaw(root);
        walker.on('data', item => {
            if(!item.stats.isFile()) return;
            const ext = path.extname(item.path).toLowerCase();
            const top = topLevelFolder(root, item.path);
            topCount.set(top, (topCount.get(top) || 0) + 1);

            if(ext === PDF_EXT){
                pdfItems.push({
                    path: item.path,
                    filename: path.basename(item.path),
                    size_bytes: item.stats.size,
                    size_human: humanSize(item.stats.size),
                    mtime: Math.floor(item.stats.mtimeMs / 1000),
                    mtime_human: new Date(item.stats.mtimeMs).toString()
                });
            } else if (ASSET_EXTS.has(ext)){
                assets.push({
                    path: item.path,
                    filename: path.basename(item.path),
                    ext,
                    size_bytes: item.stats.size,
                    size_human: humanSize(item.stats.size),
                    mtime: Math.floor(item.stats.mtimeMs / 1000),
                    mtime_human: new Date(item.stats.mtimeMs).toString(),
                    top_level: top,
                    inferred_topic: inferTopicFromPath(root, item.path)
                });
            }
        });

        walker.on('end', async () => {
            // enrich PDFs sequentially (simple, avoids too many parallel reads)
            const enriched = [];
            for(const it of pdfItems){
                try {
                    const info = await safePdfInfo(it.path, 3);
                    const sha = await sha1OfFile(it.path);
                    enriched.push(Object.assign({}, it, {
                        sha1: sha,
                        title_meta: info.title,
                        author_meta: info.author,
                        num_pages: info.num_pages,
                        sample_text: (info.sample_text || '').slice(0,2000),
                        top_level: topLevelFolder(root, it.path),
                        inferred_topic: inferTopicFromPath(root, it.path)
                    }));
                } catch (e) {
                    enriched.push(Object.assign({}, it, {
                        sha1: null,
                        title_meta: null,
                        author_meta: null,
                        num_pages: null,
                        sample_text: null,
                        top_level: topLevelFolder(root, it.path),
                        inferred_topic: inferTopicFromPath(root, it.path)
                    }));
                }
            }
            resolve({ pdfItems: enriched, assets, topCount });
        });

        walker.on('error', err => reject(err));
    });
}

function buildPdfDuplicates(pdfItems){
    const map = new Map();
    pdfItems.forEach(it => {
        const sha = it.sha1 || '__null__';
        if(!map.has(sha)) map.set(sha, []);
        map.get(sha).push(it);
    });
    const dupGroups = [];
    let gid = 0;
    for(const [sha, items] of map.entries()){
        if(sha === '__null__') continue;
        if(items.length > 1){
            gid++;
            dupGroups.push({
                group_id: `dup${gid}`,
                sha1: sha,
                count: items.length,
                paths: items.map(i => i.path),
                total_size_bytes: items.reduce((s,it) => s + (it.size_bytes || 0), 0)
            });
        }
    }
    return dupGroups;
}

function groupPdfsStrict(pdfItems){
    // Precompute normalized meta
    const meta = pdfItems.map(it => {
        const titleHint = it.title_meta || it.filename;
        return {
            item: it,
            norm_title: normalizeTitle(titleHint),
            norm_author: normalizeAuthor(it.author_meta || ''),
            top: it.top_level || '',
            sha1: it.sha1 || null
        };
    });

    // 1) exact sha groups
    const shaMap = new Map();
    meta.forEach((m, idx) => {
        if(!m.sha1) return;
        if(!shaMap.has(m.sha1)) shaMap.set(m.sha1, []);
        shaMap.get(m.sha1).push(idx);
    });

    const used = new Set();
    const groups = [];

    for(const [sha, idxs] of shaMap.entries()){
        if(idxs.length > 1){
            const g = idxs.map(i => meta[i].item);
            groups.push(g);
            idxs.forEach(i => used.add(i));
        }
    }

    // 2) greedy strict grouping for remaining items
    const n = meta.length;
    for(let i=0;i<n;i++){
        if(used.has(i)) continue;
        const base = meta[i];
        const group = [base.item];
        used.add(i);
        for(let j=i+1;j<n;j++){
            if(used.has(j)) continue;
            const other = meta[j];
            // same normalized title AND same normalized author (non-empty)
            if(base.norm_title && base.norm_title === other.norm_title && base.norm_author && base.norm_author === other.norm_author){
                group.push(other.item); used.add(j); continue;
            }
            // same top-level folder + high title similarity
            if(base.top && base.top === other.top){
                const sim = similarity(base.norm_title, other.norm_title);
                if(sim >= TITLE_SIM_THRESHOLD && base.norm_title){
                    group.push(other.item); used.add(j); continue;
                }
            }
        }
        groups.push(group);
    }

    // convert groups to product summaries
    const products = groups.map(g => {
        const titles = g.map(it => it.title_meta || it.filename);
        const authors = g.map(it => it.author_meta || '');
        const topLevels = g.map(it => it.top_level || topLevelFolder(ROOT, g[0].path));
        const mdTitles = titles.filter(t => t && t !== path.basename(g[0].path, path.extname(g[0].path)));
        let display_title = '';
        if(mdTitles.length){
            const counts = {};
            mdTitles.forEach(t => counts[t] = (counts[t]||0)+1);
            display_title = Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
        } else {
            const norms = titles.map(t => normalizeTitle(t));
            const counts2 = {};
            norms.forEach(t => counts2[t] = (counts2[t]||0)+1);
            display_title = Object.keys(counts2).sort((a,b)=>counts2[b]-counts[a])[0] || path.basename(g[0].path, path.extname(g[0].path));
        }
        const totalSize = g.reduce((s,it) => s + (it.size_bytes||0), 0);
        const latest = Math.max(...g.map(it => it.mtime || 0));
        return {
            display_title,
            paths: g.map(it => it.path).sort(),
            file_count: g.length,
            total_size_bytes: totalSize,
            total_size_human: humanSize(totalSize),
            authors: Array.from(new Set(authors.filter(Boolean))).sort(),
            top_levels: Array.from(new Set(topLevels.filter(Boolean))).sort(),
            latest_mtime: latest,
            latest_mtime_human: new Date(latest*1000).toString(),
            num_pages: g.reduce((s,it)=> s + (it.num_pages || 0), 0)
        };
    });

    return products;
}

function buildNestedAssetsIndex(assets, pdfItems, sampleLimitPerTopic = ASSET_SAMPLE_PER_TOPIC, imageSummaryThreshold = IMAGE_SUMMARY_THRESHOLD){
    const byTop = new Map(); // top -> topic -> {assets:[], pdfs:[]}
    function ensure(top, topic){
        if(!byTop.has(top)) byTop.set(top, new Map());
        const m = byTop.get(top);
        if(!m.has(topic)) m.set(topic, { assets: [], pdfs: [] });
        return m.get(topic);
    }

    // bucket assets
    for(const a of assets){
        const top = (a.top_level || 'root').trim() || 'root';
        const topic = (a.inferred_topic || 'root').trim() || 'root';
        ensure(top, topic).assets.push(a);
    }

    // bucket pdfs
    for(const p of pdfItems){
        const top = (p.top_level || 'root').trim() || 'root';
        const topic = (p.inferred_topic || 'root').trim() || 'root';
        ensure(top, topic).pdfs.push(p);
    }

    // convert to nested object
    const nested = {};
    const sortedTopKeys = Array.from(byTop.keys()).sort((a,b)=>a.localeCompare(b));
    for(const top of sortedTopKeys){
        nested[top] = {};
        const topicsMap = byTop.get(top);
        const sortedTopics = Array.from(topicsMap.keys()).sort((a,b)=>a.localeCompare(b));
        for(const topic of sortedTopics){
            const bucket = topicsMap.get(topic);
            const assetsList = bucket.assets.slice().sort((a,b)=> (b.mtime||0) - (a.mtime||0));
            const pdfList = bucket.pdfs.slice().sort((a,b)=> (b.mtime||0) - (a.mtime||0));
            const assetCount = assetsList.length;
            const pdfCount = pdfList.length;
            const imageCount = assetsList.reduce((c,it) => c + (IMAGE_EXTS.has((it.ext||'').toLowerCase()) ? 1 : 0), 0);
            const totalSize = assetsList.reduce((s,it) => s + (it.size_bytes||0), 0) + pdfList.reduce((s,it) => s + (it.size_bytes||0), 0);
            const sample_paths = (assetsList.concat(pdfList)).slice(0, sampleLimitPerTopic).map(it => it.path);
            const onlyImages = assetCount > 0 && imageCount === assetCount && pdfCount === 0;

            const topicObj = {
                count_assets: assetCount,
                count_pdfs: pdfCount,
                count_images: imageCount,
                total_size_bytes: totalSize,
                total_size_human: humanSize(totalSize),
                sample_paths
            };

            if(onlyImages && assetCount > imageSummaryThreshold){
                topicObj.note = `Topic contains only images and > ${imageSummaryThreshold} files — items collapsed for brevity`;
                topicObj.assets_summary = {
                    count: assetCount,
                    total_size_bytes: assetsList.reduce((s,it)=>s + (it.size_bytes||0), 0),
                    total_size_human: humanSize(assetsList.reduce((s,it)=>s + (it.size_bytes||0), 0)),
                    sample_paths: sample_paths.slice(0, Math.min(sampleLimitPerTopic, sample_paths.length))
                };
            } else {
                // expand assets and pdfs (cap to avoid huge JSON)
                const assets_serial = assetsList.slice(0,2000).map(it => {
                    const out = {
                        path: it.path,
                        filename: it.filename,
                        ext: it.ext,
                        size_bytes: it.size_bytes,
                        size_human: it.size_human,
                        mtime: it.mtime,
                        mtime_human: it.mtime_human
                    };
                    if(it.ext === '.zip'){
                        const members = inspectZipForPdfs(it.path, 10);
                        if(members && members.length) out.archive_members_sample = members.slice(0,10);
                    }
                    return out;
                });
                const pdfs_serial = pdfList.slice(0,2000).map(it => ({
                    path: it.path,
                    filename: it.filename,
                    size_bytes: it.size_bytes,
                    size_human: it.size_human,
                    mtime: it.mtime,
                    mtime_human: it.mtime_human,
                    title_meta: it.title_meta,
                    author_meta: it.author_meta,
                    num_pages: it.num_pages
                }));

                topicObj.assets = assets_serial;
                topicObj.pdfs = pdfs_serial;
            }

            nested[top][topic] = topicObj;
        }
    }

    return nested;
}

async function main(){
    // console.log(chalk.cyan('Starting crawl of:'), chalk.yellow(ROOT));
    chalk.cyan('Scanning for PDFs and assets...');
    if(!fs.existsSync(ROOT)){
        console.error(chalk.red('Root path not found:'), ROOT);
        process.exit(2);
    }

    try {
        const { pdfItems, assets, topCount } = await walkAndCollect(ROOT);
        console.log(chalk.green('Scan complete.'), `${pdfItems.length} PDFs, ${assets.length} assets indexed.`);

        console.log('Building duplicate groups...');
        const dupGroups = buildPdfDuplicates(pdfItems);

        console.log('Grouping PDFs (strict rules)...');
        const products = groupPdfsStrict(pdfItems);

        console.log('Building nested assets index (includes PDFs and inspects zip archives)...');
        const assetsByPublisher = buildNestedAssetsIndex(assets, pdfItems);

        const topLevelSummary = {};
        for(const [k,v] of topCount.entries()) topLevelSummary[k] = { file_count: v };

        const payload = {
            scanned_root: path.resolve(ROOT),
            scan_time: new Date().toString(),
            counts: {
                pdf_files: pdfItems.length,
                asset_files: assets.length,
                product_groups: products.length,
                duplicate_groups: dupGroups.length
            },
            top_level_summary: topLevelSummary,
            pdf_duplicates: dupGroups,
            pdf_products: products,
            assets_by_publisher: assetsByPublisher,
            assets_index_sample: assets.slice(0, 400)
        };

        // ensure parent dir exists
        const outDir = path.dirname(OUT);
        if(!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

        fs.writeFileSync(OUT, JSON.stringify(payload, null, 2), 'utf8');
        console.log(chalk.green('Wrote catalog to:'), chalk.yellow(OUT));
        console.log(chalk.green(`Products: ${products.length}, asset-publishers: ${Object.keys(assetsByPublisher).length}, duplicates: ${dupGroups.length}`));
    } catch (e){
        console.error(chalk.red('Error during crawl:'), e);
        process.exit(1);
    }
}

main();
