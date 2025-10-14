import { useState } from 'react';
import type { FlatGame, GameCatalog } from '../types';
import { useTheme } from '../hooks/useTheme.ts';
import { ViewToggle } from './ViewToggle.tsx';
import { GameCard } from './GameCard.tsx';
import { GameDetailModal } from './GameDetailModal.tsx';

interface FilteredGamesViewProps {
    games: FlatGame[];
    catalog: GameCatalog;
    filterType: 'genre' | 'mood';
    filterValue: string;
    onNavigate: (view: string) => void;
}

export function FilteredGamesView({ games, catalog, filterType, filterValue, onNavigate }: FilteredGamesViewProps) {
    const { theme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'publisher' | 'pdfs' | 'pages'>('name');
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [showPreviewText, setShowPreviewText] = useState(true);
    const [selectedGame, setSelectedGame] = useState<FlatGame | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleGameClick = (game: FlatGame) => {
        setSelectedGame(game);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedGame(null);
    };

    // Apply search filter
    const filteredGames = games.filter(game => 
        game.game.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.publisher.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort games
    const sortedGames = [...filteredGames].sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.game.localeCompare(b.game);
            case 'publisher':
                return a.publisher.localeCompare(b.publisher);
            case 'pdfs':
                return b.pdf_count - a.pdf_count;
            case 'pages':
                return b.total_pages - a.total_pages;
            default:
                return 0;
        }
    });

    const displayName = filterValue.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <div className="flex items-center gap-4 mb-2">
                        <button
                            onClick={() => onNavigate('overview')}
                            className={`text-sm font-medium transition-colors ${
                                theme === 'dark' 
                                    ? 'text-slate-400 hover:text-white' 
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            ← Back to Overview
                        </button>
                    </div>
                    <h1 className={`text-5xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        {displayName} Games
                    </h1>
                    <p className={`text-xl ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {sortedGames.length} games with {filterType === 'genre' ? 'genre' : 'mood'} "{displayName}"
                    </p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <button
                        onClick={() => setShowPreviewText(!showPreviewText)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            showPreviewText
                                ? theme === 'dark'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-blue-500 text-white'
                                : theme === 'dark'
                                    ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        }`}
                    >
                        {showPreviewText ? 'Hide' : 'Show'} Preview
                    </button>
                    <ViewToggle view={view} onChange={setView} />
                    <input
                        type="text"
                        placeholder="Search games..."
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
                {[
                    { key: 'name', label: 'Name' },
                    { key: 'publisher', label: 'Publisher' },
                    { key: 'pdfs', label: 'PDFs' },
                    { key: 'pages', label: 'Pages' }
                ].map(({ key, label }) => (
                    <button
                        key={key}
                        onClick={() => setSortBy(key as any)}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            sortBy === key
                                ? theme === 'dark'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-blue-500 text-white'
                                : theme === 'dark'
                                    ? 'text-slate-400 hover:text-white hover:bg-slate-700'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                        }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {/* Content - List or Grid */}
            {view === 'list' ? (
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
                                    Game
                                </th>
                                <th className={`text-left px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Publisher
                                </th>
                                <th className={`text-left px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Genres
                                </th>
                                <th className={`text-left px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Preview
                                </th>
                                <th className={`text-center px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    PDFs
                                </th>
                                <th className={`text-center px-8 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700/30' : 'divide-slate-200'}`}>
                            {sortedGames.map((game, idx) => (
                                <tr
                                    key={`${game.publisher}-${game.game}-${idx}`}
                                    onClick={() => handleGameClick(game)}
                                    className={`transition-colors group cursor-pointer ${
                                        theme === 'dark' ? 'hover:bg-slate-700/20' : 'hover:bg-slate-50'
                                    }`}
                                >
                                    <td className="px-8 py-6">
                                        <div className={`font-bold text-xl group-hover:text-blue-400 transition-colors ${
                                            theme === 'dark' ? 'text-white' : 'text-slate-900'
                                        }`}>
                                            {game.game}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className={`text-lg ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                                            {game.publisher}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-wrap gap-2">
                                            {game.genres.slice(0, 2).map((genre, genreIdx) => (
                                                <span
                                                    key={genreIdx}
                                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                        theme === 'dark'
                                                            ? 'bg-blue-900/50 text-blue-300 border border-blue-700/50'
                                                            : 'bg-blue-100 text-blue-700 border border-blue-200'
                                                    }`}
                                                >
                                                    {genre}
                                                </span>
                                            ))}
                                            {game.genres.length > 2 && (
                                                <span className="text-slate-400 text-base font-medium">+{game.genres.length - 2}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className={`text-sm max-w-xs ${
                                            theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                                        }`}>
                                            {showPreviewText ? (
                                                game.pdfs.length > 0 && game.pdfs[0].preview_text ? (
                                                    <div className="italic line-clamp-2">
                                                        {game.pdfs[0].preview_text}
                                                    </div>
                                                ) : (
                                                    <div className="text-slate-500 italic">
                                                        {game.pdfs[0]?.pages ? `${game.pdfs[0].pages} pages` : 'Image-based PDF'}
                                                    </div>
                                                )
                                            ) : (
                                                <div className="text-slate-500 italic">
                                                    {game.pdfs[0]?.pages ? `${game.pdfs[0].pages} pages` : 'No preview'}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className={`font-bold text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                            {game.pdf_count}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <div className="flex justify-center gap-2">
                                            {game.battle_ready && (
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    theme === 'dark'
                                                        ? 'bg-green-900/50 text-green-300'
                                                        : 'bg-green-100 text-green-700'
                                                }`}>
                                                    Battle Ready
                                                </span>
                                            )}
                                            {game.vtt_ready && (
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    theme === 'dark'
                                                        ? 'bg-purple-900/50 text-purple-300'
                                                        : 'bg-purple-100 text-purple-700'
                                                }`}>
                                                    VTT Ready
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sortedGames.map((game, idx) => (
                        <GameCard
                            key={`${game.publisher}-${game.game}-${idx}`}
                            game={game}
                            onClick={() => handleGameClick(game)}
                            showPreviewText={showPreviewText}
                        />
                    ))}
                </div>
            )}
            
            {/* Game Detail Modal */}
            <GameDetailModal
                game={selectedGame}
                isOpen={isModalOpen}
                onClose={handleCloseModal}
            />
        </div>
    );
}
