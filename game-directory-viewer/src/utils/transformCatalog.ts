import type { GameCatalog, FlatGame } from '../types';

/**
 * Transform nested game_library structure into a flat array of games
 */
export function flattenGameLibrary(catalog: GameCatalog): FlatGame[] {
    const games: FlatGame[] = [];
    
    for (const [publisher, publisherGames] of Object.entries(catalog.game_library)) {
        for (const [gameName, gameData] of Object.entries(publisherGames)) {
            // Flatten images from categorized structure to simple array
            const flatImages: Array<{ path: string; category: string; size: string }> = [];
            
            // First, get images from the main images object
            for (const [category, categoryData] of Object.entries(gameData.images || {})) {
                // Handle both array and object with items
                const items = Array.isArray(categoryData) ? categoryData : categoryData.items;
                if (items) {
                    for (const img of items) {
                        flatImages.push({
                            path: img.rel_path,
                            category: category,
                            size: img.size_human
                        });
                    }
                }
            }
            
            // Then, get images from ZIP archives
            if (gameData.archives) {
                for (const archive of gameData.archives) {
                    if (archive.contents && Array.isArray(archive.contents)) {
                        for (const contentPath of archive.contents) {
                            // Check if this content is an image file
                            const extension = contentPath.split('.').pop()?.toLowerCase() || '';
                            const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff', 'tif'];
                            if (imageExtensions.includes(extension)) {
                                // Mark as ZIP content since it's inside an archive
                                flatImages.push({
                                    path: contentPath,
                                    category: 'zip',
                                    size: 'Unknown' // Archive contents don't have size info
                                });
                            }
                        }
                    }
                }
            }
            
            games.push({
                game: gameName,
                publisher: publisher,
                genres: gameData.summary.genres,
                moods: gameData.summary.moods,
                pdf_count: gameData.summary.pdf_count,
                total_pages: gameData.summary.total_pages,
                image_count: gameData.summary.image_count,
                vtt_file_count: gameData.summary.vtt_file_count,
                archive_count: gameData.summary.archive_count,
                battle_ready: gameData.summary.battle_ready,
                vtt_ready: gameData.summary.vtt_ready,
                images: flatImages,
                pdfs: gameData.pdfs
            });
        }
    }
    
    // Add images from organizational_tasks.extracted_vs_archived.archives_section
    if (catalog.organizational_tasks?.extracted_vs_archived?.archives_section) {
        for (const archive of catalog.organizational_tasks.extracted_vs_archived.archives_section) {
            if (archive.contents && typeof archive.contents === 'object' && 'images' in archive.contents && Array.isArray(archive.contents.images)) {
                for (const contentPath of archive.contents.images) {
                    // Try to find which game this belongs to based on the archive path
                    const archiveName = archive.rel_path.split('/').pop()?.replace('.zip', '') || '';
                    let targetGame = null;
                    
                    // Look for a game that might match this archive
                    for (const game of games) {
                        if (game.game.toLowerCase().includes(archiveName.toLowerCase()) || 
                            archiveName.toLowerCase().includes(game.game.toLowerCase())) {
                            targetGame = game;
                            break;
                        }
                    }
                    
                    // If no specific game found, add to a general "Archive Contents" game
                    if (!targetGame) {
                        targetGame = games.find(g => g.game === 'Archive Contents');
                        if (!targetGame) {
                            targetGame = {
                                game: 'Archive Contents',
                                publisher: 'Various',
                                genres: [],
                                moods: [],
                                pdf_count: 0,
                                total_pages: 0,
                                image_count: 0,
                                vtt_file_count: 0,
                                archive_count: 0,
                                battle_ready: false,
                                vtt_ready: false,
                                images: [],
                                pdfs: []
                            };
                            games.push(targetGame);
                        }
                    }
                    
                        // Mark as ZIP content since it's inside an archive
                        targetGame.images.push({
                            path: contentPath,
                            category: 'zip',
                            size: 'Unknown'
                        });
                }
            }
        }
    }
    
    return games;
}

/**
 * Get unique publishers from catalog
 */
export function getPublishers(catalog: GameCatalog): string[] {
    return Object.keys(catalog.game_library);
}

/**
 * Get all games for a specific publisher
 */
export function getGamesByPublisher(catalog: GameCatalog, publisher: string): FlatGame[] {
    const allGames = flattenGameLibrary(catalog);
    return allGames.filter(game => game.publisher === publisher);
}

/**
 * Transform discovery lists (which use game names) into full game objects
 */
export function enrichDiscoveryList(catalog: GameCatalog, gameNames: string[]): FlatGame[] {
    const allGames = flattenGameLibrary(catalog);
    const gameMap = new Map(allGames.map(g => [g.game, g]));
    
    return gameNames
        .map(name => gameMap.get(name))
        .filter((g): g is FlatGame => g !== undefined);
}


