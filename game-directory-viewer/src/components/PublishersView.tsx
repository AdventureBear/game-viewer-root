import { useState } from 'react';
import type { FlatGame, GameCatalog } from '../types';
import { ViewToggle } from './ViewToggle.tsx';
import { PublisherCard } from './PublisherCard.tsx';

interface PublishersViewProps {
    flatGames: FlatGame[];
    catalog: GameCatalog;
    onNavigate: (view: string, publisherId?: string) => void;
}

export function PublishersView({ flatGames, catalog, onNavigate }: PublishersViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'games' | 'pdfs'>('games');
    const [view, setView] = useState<'list' | 'grid'>('grid');

    // Group all games by publisher
    const publisherMap = new Map<string, FlatGame[]>();
    
    flatGames.forEach(game => {
        if (!publisherMap.has(game.publisher)) {
            publisherMap.set(game.publisher, []);
        }
        publisherMap.get(game.publisher)!.push(game);
    });

    // Convert to array and prepare stats
    let publishers = Array.from(publisherMap.entries()).map(([name, games]) => {
        const totalPDFs = games.reduce((sum, g) => sum + g.pdf_count, 0);
        const totalImages = games.reduce((sum, g) => sum + g.image_count, 0);
        const totalPages = games.reduce((sum, g) => sum + (g.total_pages || 0), 0);
        
        return {
            name,
            games: games.length,
            pdfs: totalPDFs,
            images: totalImages,
            pages: totalPages,
            gamesList: games
        };
    });

    // Filter
    if (searchQuery) {
        publishers = publishers.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    // Sort
    publishers.sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'games':
                return b.games - a.games;
            case 'pdfs':
                return b.pdfs - a.pdfs;
            default:
                return 0;
        }
    });

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-5xl font-bold text-white mb-3">Publishers</h1>
                    <p className="text-xl text-slate-400">{publishers.length} publishers in your collection</p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <ViewToggle view={view} onChange={setView} />
                    <input
                        type="text"
                        placeholder="Search publishers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="px-6 py-4 bg-slate-800 text-white text-lg border-2 border-slate-700 rounded-xl focus:border-blue-500 focus:outline-none w-96 placeholder:text-slate-500"
                    />
                </div>
            </div>

            {/* Sorting */}
            <div className="flex gap-3 items-center bg-slate-800/30 p-4 rounded-xl">
                <span className="text-slate-300 font-semibold text-lg">Sort by:</span>
                {(['name', 'games', 'pdfs'] as const).map((sort) => (
                    <button
                        key={sort}
                        onClick={() => setSortBy(sort)}
                        className={`
                            px-6 py-3 rounded-lg font-semibold transition-all text-base
                            ${sortBy === sort
                                ? 'bg-blue-600 text-white shadow-lg'
                                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white'
                            }
                        `}
                    >
                        {sort.charAt(0).toUpperCase() + sort.slice(1)}
                    </button>
                ))}
            </div>

            {/* Publishers Content - List or Grid */}
            {view === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {publishers.map((publisher) => (
                        <PublisherCard
                            key={publisher.name}
                            publisher={publisher}
                            onClick={() => onNavigate('publisher-detail', publisher.name)}
                        />
                    ))}
                </div>
            ) : (
                <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-slate-800/80">
                            <tr>
                                <th className="text-left px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                    Publisher
                                </th>
                                <th className="text-center px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                    Games
                                </th>
                                <th className="text-center px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                    PDFs
                                </th>
                                <th className="text-center px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                    Images
                                </th>
                                <th className="text-center px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                    Pages
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/30">
                            {publishers.map((publisher) => (
                                <tr
                                    key={publisher.name}
                                    onClick={() => onNavigate('publisher-detail', publisher.name)}
                                    className="hover:bg-slate-700/20 transition-colors cursor-pointer group"
                                >
                                    <td className="px-8 py-6">
                                        <div className="font-bold text-white text-xl group-hover:text-blue-400 transition-colors">
                                            {publisher.name}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className="text-white font-bold text-2xl">{publisher.games}</div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className="text-white font-bold text-2xl">{publisher.pdfs}</div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className="text-white font-bold text-2xl">{publisher.images}</div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className="text-white font-bold text-2xl">{publisher.pages.toLocaleString()}</div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

