import { useState } from 'react';
import type { FlatGame } from '../types';

interface ImageBrowserProps {
    games: FlatGame[];
}

export function ImageBrowser({ games }: ImageBrowserProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'maps' | 'tokens' | 'handouts' | 'other'>('all');

    // Collect all images from all games
    const allImages = games.flatMap(game =>
        game.images.map(img => ({
            ...img,
            game: game.game,
            publisher: game.publisher
        }))
    );

    // Filter
    let filteredImages = allImages;

    if (searchQuery) {
        filteredImages = filteredImages.filter(img =>
            img.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
            img.game.toLowerCase().includes(searchQuery.toLowerCase()) ||
            img.publisher.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    if (filterType !== 'all') {
        filteredImages = filteredImages.filter(img => img.category === filterType);
    }

    // Group by category for stats
    const categoryStats = {
        maps: allImages.filter(img => img.category === 'maps').length,
        tokens: allImages.filter(img => img.category === 'tokens').length,
        handouts: allImages.filter(img => img.category === 'handouts').length,
        other: allImages.filter(img => img.category === 'other').length,
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-5xl font-bold text-white mb-3">Image Browser</h1>
                <p className="text-xl text-slate-400">{allImages.length} images across all games</p>
            </div>

            {/* Search & Filter */}
            <div className="space-y-4">
                <input
                    type="text"
                    placeholder="Search by filename, game, or publisher..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-6 py-4 bg-slate-800 text-white text-lg border-2 border-slate-700 rounded-xl focus:border-blue-500 focus:outline-none placeholder:text-slate-500"
                />

                <div className="flex gap-3 items-center bg-slate-800/30 p-4 rounded-xl flex-wrap">
                    <span className="text-slate-300 font-semibold text-lg">Filter:</span>
                    {(['all', 'maps', 'tokens', 'handouts', 'other'] as const).map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`
                                px-6 py-3 rounded-lg font-semibold transition-all text-base
                                ${filterType === type
                                    ? 'bg-blue-600 text-white shadow-lg'
                                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white'
                                }
                            `}
                        >
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                            {type !== 'all' && (
                                <span className="ml-2 text-sm opacity-75">
                                    ({categoryStats[type]})
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-900/30 border-2 border-blue-700/50 rounded-xl p-6">
                    <div className="text-blue-200 text-sm font-bold mb-2">🗺️ Maps</div>
                    <div className="text-white text-3xl font-bold">{categoryStats.maps}</div>
                </div>
                <div className="bg-green-900/30 border-2 border-green-700/50 rounded-xl p-6">
                    <div className="text-green-200 text-sm font-bold mb-2">👾 Tokens</div>
                    <div className="text-white text-3xl font-bold">{categoryStats.tokens}</div>
                </div>
                <div className="bg-purple-900/30 border-2 border-purple-700/50 rounded-xl p-6">
                    <div className="text-purple-200 text-sm font-bold mb-2">📄 Handouts</div>
                    <div className="text-white text-3xl font-bold">{categoryStats.handouts}</div>
                </div>
                <div className="bg-slate-800/50 border-2 border-slate-700/50 rounded-xl p-6">
                    <div className="text-slate-300 text-sm font-bold mb-2">🖼️ Other</div>
                    <div className="text-white text-3xl font-bold">{categoryStats.other}</div>
                </div>
            </div>

            {/* Results */}
            <div className="bg-slate-800/30 border-2 border-slate-700/50 rounded-2xl p-8">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-white">
                        {filteredImages.length} {filterType !== 'all' ? filterType : 'images'}
                    </h2>
                </div>

                {/* Image Grid */}
                <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {filteredImages.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-lg">
                            No images found matching your criteria
                        </div>
                    ) : (
                        filteredImages.map((img, idx) => (
                            <div
                                key={`${img.path}-${idx}`}
                                className="flex items-center gap-4 p-4 bg-slate-700/20 hover:bg-slate-700/40 rounded-xl transition-colors"
                            >
                                <div className="flex-shrink-0 w-16 h-16 bg-slate-700 rounded-lg flex items-center justify-center text-2xl">
                                    {img.category === 'maps' && '🗺️'}
                                    {img.category === 'tokens' && '👾'}
                                    {img.category === 'handouts' && '📄'}
                                    {img.category === 'other' && '🖼️'}
                                </div>
                                
                                <div className="flex-1 min-w-0">
                                    <div className="font-bold text-white text-lg truncate">{img.path.split('/').pop()}</div>
                                    <div className="text-slate-400 text-sm">
                                        {img.game} • {img.publisher}
                                    </div>
                                    <div className="text-slate-500 text-xs font-mono mt-1 truncate">
                                        {img.path}
                                    </div>
                                </div>

                                <div className="flex-shrink-0">
                                    <span className="px-4 py-2 bg-slate-700 text-slate-300 rounded-lg text-sm font-semibold capitalize">
                                        {img.category}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

