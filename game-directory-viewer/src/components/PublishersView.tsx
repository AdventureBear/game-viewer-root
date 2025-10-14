import { useState } from 'react';
import type { FlatGame, GameCatalog } from '../types';
import { useTheme } from '../context/ThemeContext.tsx';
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
                    <h1 className={`text-5xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        Publishers
                    </h1>
                    <p className={`text-xl ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {publishers.length} publishers in your collection
                    </p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <ViewToggle view={view} onChange={setView} />
                    <input
                        type="text"
                        placeholder="Search publishers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`px-6 py-4 text-lg border-2 rounded-xl focus:border-blue-500 focus:outline-none w-96 ${
                            theme === 'dark'
                                ? 'bg-slate-800 text-white border-slate-700 placeholder:text-slate-500'
                                : 'bg-white text-slate-900 border-slate-300 placeholder:text-slate-400'
                        }`}
                    />
                </div>
            </div>

            {/* Sorting */}
            <div className={`flex gap-3 items-center p-4 rounded-xl ${
                theme === 'dark' ? 'bg-slate-800/30' : 'bg-slate-100'
            }`}>
                <span className={`font-semibold text-lg ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                    Sort by:
                </span>
                {(['name', 'games', 'pdfs'] as const).map((sort) => (
                    <button
                        key={sort}
                        onClick={() => setSortBy(sort)}
                        className={`
                            px-6 py-3 rounded-lg font-semibold transition-all text-base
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
                <div className={`border rounded-xl overflow-hidden ${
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
                                    Publisher
                                </th>
                                <th className={`text-center px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Games
                                </th>
                                <th className={`text-center px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    PDFs
                                </th>
                                <th className={`text-center px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Images
                                </th>
                                <th className={`text-center px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Pages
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
                                        <div className={`font-bold text-xl group-hover:text-blue-400 transition-colors ${
                                            theme === 'dark' ? 'text-white' : 'text-slate-900'
                                        }`}>
                                            {publisher.name}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className={`font-bold text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                            {publisher.games}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className={`font-bold text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                            {publisher.pdfs}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className={`font-bold text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                            {publisher.images}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className={`font-bold text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                            {publisher.pages.toLocaleString()}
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

