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


