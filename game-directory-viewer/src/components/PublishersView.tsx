import { useState } from 'react';
import type { FlatGame, GameCatalog } from '../types';
import { useTheme } from '../hooks/useTheme.ts';
import { ViewToggle } from './ViewToggle.tsx';
import { PublisherCard } from './PublisherCard.tsx';

interface PublishersViewProps {
    flatGames: FlatGame[];
    catalog: GameCatalog;
    onNavigate: (view: string, publisherId?: string) => void;
}

export function PublishersView({ flatGames, catalog, onNavigate }: PublishersViewProps) {
    const { theme } = useTheme();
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
                    <h1 className={`text-3xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        Publishers
                    </h1>
                    <p className={`text-xl ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {publishers.length} publishers in your collection
                    </p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <input
                        type="text"
                        placeholder="Search publishers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`px-3 py-2 text-lg border-2 rounded-xl focus:border-blue-500 focus:outline-none w-96 ${
                            theme === 'dark'
                                ? 'bg-slate-800 text-white border-slate-700 placeholder:text-slate-500'
                                : 'bg-white text-slate-900 border-slate-300 placeholder:text-slate-400'
                        }`}
                    />
                </div>
            </div>

            {/* Sorting and Controls */}
            <div className={`flex gap-3 items-center justify-between p-4 rounded-xl ${
                theme === 'dark' ? 'bg-slate-800/30' : 'bg-slate-100'
            }`}>
                <div className="flex gap-3 items-center">
                    <span className={`font-semibold text-lg ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                        Sort by:
                    </span>
                    {(['name', 'games', 'pdfs'] as const).map((sort) => (
                        <button
                            key={sort}
                            onClick={() => setSortBy(sort)}
                            className={`
                                px-4 py-2 rounded-lg font-medium transition-all text-sm
                                ${sortBy === sort
                                    ? 'bg-blue-600 text-white shadow-lg'
                                    : theme === 'dark'
                                        ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white'
                                        : 'bg-white text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                                }
                            `}
                        >
                            {sort.charAt(0).toUpperCase() + sort.slice(1)}
                        </button>
                    ))}
                </div>
                
                {/* View Toggle Icons */}
                <div className="flex gap-1">
                    <button
                        onClick={() => setView('list')}
                        className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center ${
                            view === 'list'
                                ? theme === 'dark'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-blue-500 text-white'
                                : theme === 'dark'
                                    ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                    </button>
                    <button
                        onClick={() => setView('grid')}
                        className={`px-4 py-2 rounded-lg transition-colors flex items-center justify-center ${
                            view === 'grid'
                                ? theme === 'dark'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-blue-500 text-white'
                                : theme === 'dark'
                                    ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                        }`}
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                    </button>
                </div>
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
                <div className={`border-2 rounded-2xl overflow-hidden ${
                    theme === 'dark'
                        ? 'bg-slate-800/30 border-slate-700/50'
                        : 'bg-white border-slate-200'
                }`}>
                    <table className="w-full">
                        <thead className={theme === 'dark' ? 'bg-slate-800/80' : 'bg-slate-50'}>
                            <tr>
                                <th className={`text-left px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Publishers
                                </th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700/30' : 'divide-slate-200'}`}>
                            {publishers.map((publisher) => (
                                <tr
                                    key={publisher.name}
                                    onClick={() => onNavigate('publisher-detail', publisher.name)}
                                    className={`transition-colors cursor-pointer group ${
                                        theme === 'dark' ? 'hover:bg-slate-700/20' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <td className="px-8 py-6">
                                        <div className="space-y-3">
                                            {/* Row 1: Publisher Name */}
                                            <div className="flex items-center gap-4">
                                                <div className={`font-bold text-2xl group-hover:text-blue-400 transition-colors ${
                                                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                                                }`}>
                                                    {publisher.name}
                                                </div>
                                            </div>

                                            {/* Row 2: Stats */}
                                            <div className="flex items-center gap-6">
                                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                                    {publisher.games} games
                                                </div>
                                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                                    {publisher.pdfs} PDFs
                                                </div>
                                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                                    {publisher.images} images
                                                </div>
                                                <div className={`text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                                    {publisher.pages.toLocaleString()} pages
                                                </div>
                                            </div>
                                        </div>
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

