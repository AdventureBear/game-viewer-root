import type { FlatGame } from '../types';

interface PublisherDetailProps {
    flatGames: FlatGame[];
    publisher: string;
    onNavigate: (view: string) => void;
}

export function PublisherDetail({ flatGames, publisher, onNavigate }: PublisherDetailProps) {
    // Get all games from this publisher
    const publisherGames = flatGames.filter(g => g.publisher === publisher);

    // Calculate stats
    const totalPDFs = publisherGames.reduce((sum, g) => sum + g.pdf_count, 0);
    const totalImages = publisherGames.reduce((sum, g) => sum + g.image_count, 0);
    const totalPages = publisherGames.reduce((sum, g) => sum + (g.total_pages || 0), 0);
    
    // Collect all genres
    const allGenres = new Set<string>();
    publisherGames.forEach(game => game.genres.forEach(g => allGenres.add(g)));

    // Collect all images by category
    const imagesByCategory = {
        maps: publisherGames.reduce((sum, g) => sum + g.images.filter(img => img.category === 'maps').length, 0),
        tokens: publisherGames.reduce((sum, g) => sum + g.images.filter(img => img.category === 'tokens').length, 0),
        handouts: publisherGames.reduce((sum, g) => sum + g.images.filter(img => img.category === 'handouts').length, 0),
        other: publisherGames.reduce((sum, g) => sum + g.images.filter(img => img.category === 'other').length, 0),
    };

    return (
        <div className="space-y-8">
            {/* Back Button */}
            <button
                onClick={() => onNavigate('publishers')}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-lg"
            >
                <span>←</span>
                <span>Back to Publishers</span>
            </button>

            {/* Header */}
            <div>
                <div className="flex items-center gap-4 mb-4">
                    <span className="text-6xl">📚</span>
                    <h1 className="text-6xl font-bold text-white">{publisher}</h1>
                </div>
                <p className="text-2xl text-slate-400">{publisherGames.length} games in your collection</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="bg-blue-900/30 border-2 border-blue-700/50 rounded-2xl p-8">
                    <div className="text-5xl mb-4">🎮</div>
                    <div className="text-white text-4xl font-bold mb-2">{publisherGames.length}</div>
                    <div className="text-blue-200 text-lg font-semibold">Games</div>
                </div>
                <div className="bg-green-900/30 border-2 border-green-700/50 rounded-2xl p-8">
                    <div className="text-5xl mb-4">📄</div>
                    <div className="text-white text-4xl font-bold mb-2">{totalPDFs}</div>
                    <div className="text-green-200 text-lg font-semibold">PDFs</div>
                </div>
                <div className="bg-purple-900/30 border-2 border-purple-700/50 rounded-2xl p-8">
                    <div className="text-5xl mb-4">🖼️</div>
                    <div className="text-white text-4xl font-bold mb-2">{totalImages}</div>
                    <div className="text-purple-200 text-lg font-semibold">Images</div>
                </div>
                <div className="bg-amber-900/30 border-2 border-amber-700/50 rounded-2xl p-8">
                    <div className="text-5xl mb-4">📖</div>
                    <div className="text-white text-4xl font-bold mb-2">{totalPages.toLocaleString()}</div>
                    <div className="text-amber-200 text-lg font-semibold">Pages</div>
                </div>
            </div>

            {/* Genres */}
            {allGenres.size > 0 && (
                <div className="bg-slate-800/30 border-2 border-slate-700/50 rounded-2xl p-8">
                    <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                        <span>🎭</span>
                        Genres
                    </h2>
                    <div className="flex flex-wrap gap-3">
                        {Array.from(allGenres).map(genre => (
                            <span
                                key={genre}
                                className="px-6 py-3 bg-blue-900/50 text-blue-200 text-lg font-bold rounded-full border-2 border-blue-700/30"
                            >
                                {genre}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Image Categories */}
            {totalImages > 0 && (
                <div className="bg-slate-800/30 border-2 border-slate-700/50 rounded-2xl p-8">
                    <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                        <span>🖼️</span>
                        Image Assets
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {imagesByCategory.maps > 0 && (
                            <div className="bg-slate-700/30 rounded-xl p-6">
                                <div className="text-3xl mb-2">🗺️</div>
                                <div className="text-white text-3xl font-bold mb-1">{imagesByCategory.maps}</div>
                                <div className="text-slate-300 text-base">Maps</div>
                            </div>
                        )}
                        {imagesByCategory.tokens > 0 && (
                            <div className="bg-slate-700/30 rounded-xl p-6">
                                <div className="text-3xl mb-2">👾</div>
                                <div className="text-white text-3xl font-bold mb-1">{imagesByCategory.tokens}</div>
                                <div className="text-slate-300 text-base">Tokens</div>
                            </div>
                        )}
                        {imagesByCategory.handouts > 0 && (
                            <div className="bg-slate-700/30 rounded-xl p-6">
                                <div className="text-3xl mb-2">📄</div>
                                <div className="text-white text-3xl font-bold mb-1">{imagesByCategory.handouts}</div>
                                <div className="text-slate-300 text-base">Handouts</div>
                            </div>
                        )}
                        {imagesByCategory.other > 0 && (
                            <div className="bg-slate-700/30 rounded-xl p-6">
                                <div className="text-3xl mb-2">🖼️</div>
                                <div className="text-white text-3xl font-bold mb-1">{imagesByCategory.other}</div>
                                <div className="text-slate-300 text-base">Other</div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Games List */}
            <div className="bg-slate-800/30 border-2 border-slate-700/50 rounded-2xl p-8">
                <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                    <span>🎲</span>
                    All Games
                </h2>
                <div className="space-y-4">
                    {publisherGames.map((game, idx) => (
                        <div
                            key={`${game.game}-${idx}`}
                            className="bg-slate-700/20 hover:bg-slate-700/40 rounded-xl p-6 transition-colors"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-2xl font-bold text-white mb-2">{game.game}</h3>
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {game.genres.map(genre => (
                                            <span
                                                key={genre}
                                                className="px-4 py-2 bg-blue-900/50 text-blue-200 text-sm font-bold rounded-full border border-blue-700/30"
                                            >
                                                {genre}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    {game.battle_ready && (
                                        <span className="text-4xl" title="Battle Ready">⚔️</span>
                                    )}
                                    {game.vtt_ready && (
                                        <span className="text-4xl" title="VTT Ready">🗺️</span>
                                    )}
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-6 text-base">
                                <div>
                                    <div className="text-slate-400 mb-1">PDFs</div>
                                    <div className="text-white font-bold text-xl">{game.pdf_count}</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 mb-1">Pages</div>
                                    <div className="text-white font-bold text-xl">{game.total_pages || 0}</div>
                                </div>
                                <div>
                                    <div className="text-slate-400 mb-1">Images</div>
                                    <div className="text-white font-bold text-xl">{game.image_count}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

