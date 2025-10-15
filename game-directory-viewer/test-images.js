const catalog = JSON.parse(require('fs').readFileSync('src/game-catalog.json', 'utf8'));

function flattenGameLibrary(catalog) {
    const games = [];
    
    for (const [publisher, publisherGames] of Object.entries(catalog.game_library)) {
        for (const [gameName, gameData] of Object.entries(publisherGames)) {
            // Flatten images from categorized structure to simple array
            const flatImages = [];
            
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
                                // Determine category based on path or filename
                                let category = 'other';
                                const filename = contentPath.split('/').pop()?.toLowerCase() || '';
                                if (filename.includes('map') || filename.includes('dungeon') || filename.includes('terrain')) {
                                    category = 'map';
                                } else if (filename.includes('character') || filename.includes('token') || filename.includes('monster')) {
                                    category = 'character';
                                } else if (filename.includes('handout') || filename.includes('sheet')) {
                                    category = 'handout';
                                }
                                
                                flatImages.push({
                                    path: contentPath,
                                    category: category,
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
                images: flatImages
            });
        }
    }
    
    return games;
}

const games = flattenGameLibrary(catalog);
const totalImages = games.reduce((sum, game) => sum + game.images.length, 0);
console.log(`Total games: ${games.length}`);
console.log(`Total images: ${totalImages}`);

// Show category breakdown
const categoryStats = {};
games.forEach(game => {
  game.images.forEach(img => {
    categoryStats[img.category] = (categoryStats[img.category] || 0) + 1;
  });
});
console.log('Category breakdown:', categoryStats);
