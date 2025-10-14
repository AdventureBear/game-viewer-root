import { useState } from 'react';
import type { FlatGame } from '../types';
import { ViewToggle } from './ViewToggle.tsx';
import { GameCard } from './GameCard.tsx';

interface GamesTableProps {
    games: FlatGame[];
    filterType?: 'all' | 'battle-ready' | 'vtt-ready' | 'complete' | 'forgotten';
}

export function GamesTable({ games, filterType = 'all' }: GamesTableProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'publisher' | 'pdfs' | 'pages'>('name');
    const [view, setView] = useState<'list' | 'grid'>('list');

    // Apply filters
    let filteredGames = games;
    switch (filterType) {
        case 'battle-ready':
            filteredGames = games.filter(g => g.battle_ready);
            break;
        case 'vtt-ready':
            filteredGames = games.filter(g => g.vtt_ready);
            break;
        case 'complete':
            filteredGames = games.filter(g => g.pdf_count >= 3);
            break;
        case 'forgotten':
            filteredGames = games.filter(g => g.genres.length === 0 && g.moods.length === 0);
            break;
    }

    // Apply search
    if (searchQuery) {
        filteredGames = filteredGames.filter(g =>
            g.game.toLowerCase().includes(searchQuery.toLowerCase()) ||
            g.publisher.toLowerCase().includes(searchQuery.toLowerCase()) ||
            g.genres.some(genre => genre.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }

    // Apply sorting
    filteredGames.sort((a, b) => {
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

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-5xl font-bold text-white mb-3">All Games</h1>
                    <p className="text-xl text-slate-400">{filteredGames.length} games in your collection</p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <ViewToggle view={view} onChange={setView} />
                    <input
                        type="text"
                        placeholder="Search games..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="px-6 py-4 bg-slate-800 text-white text-lg border-2 border-slate-700 rounded-xl focus:border-blue-500 focus:outline-none w-96 placeholder:text-slate-500"
                    />
                </div>
            </div>

            {/* Sorting */}
            <div className="flex gap-3 items-center bg-slate-800/30 p-4 rounded-xl">
                <span className="text-slate-300 font-semibold text-lg">Sort by:</span>
                {(['name', 'publisher', 'pdfs', 'pages'] as const).map((sort) => (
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

            {/* Content - List or Grid */}
            {view === 'list' ? (
                <div className="bg-slate-800/30 border-2 border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl">
                    <table className="w-full">
                    <thead className="bg-slate-800/80">
                        <tr>
                            <th className="text-left px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                Game
                            </th>
                            <th className="text-left px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                Publisher
                            </th>
                            <th className="text-left px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                Genres
                            </th>
                            <th className="text-center px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                PDFs
                            </th>
                            <th className="text-center px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                Pages
                            </th>
                            <th className="text-center px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                Images
                            </th>
                            <th className="text-center px-8 py-5 text-base font-bold text-slate-200 uppercase tracking-wide">
                                Status
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/30">
                        {filteredGames.map((game, idx) => (
                            <tr
                                key={`${game.publisher}-${game.game}-${idx}`}
                                className="hover:bg-slate-700/20 transition-colors group"
                            >
                                <td className="px-8 py-6">
                                    <div className="font-bold text-white text-xl group-hover:text-blue-400 transition-colors">
                                        {game.game}
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="text-slate-300 font-medium text-base">{game.publisher}</div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex flex-wrap gap-2">
                                        {game.genres.slice(0, 2).map(genre => (
                                            <span
                                                key={genre}
                                                className="px-4 py-2 bg-blue-900/50 text-blue-200 text-sm font-bold rounded-full border border-blue-700/30"
                                            >
                                                {genre}
                                            </span>
                                        ))}
                                        {game.genres.length > 2 && (
                                            <span className="text-slate-400 text-base font-medium">+{game.genres.length - 2}</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-8 py-6 text-center">
                                    <div className="text-white font-bold text-2xl">{game.pdf_count}</div>
                                </td>
                                <td className="px-8 py-6 text-center">
                                    <div className="text-white font-bold text-2xl">{game.total_pages || 0}</div>
                                </td>
                                <td className="px-8 py-6 text-center">
                                    <div className="text-white font-bold text-2xl">{game.image_count}</div>
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex gap-3 justify-center">
                                        {game.battle_ready && (
                                            <span className="text-3xl" title="Battle Ready">⚔️</span>
                                        )}
                                        {game.vtt_ready && (
                                            <span className="text-3xl" title="VTT Ready">🗺️</span>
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
                    {filteredGames.map((game, idx) => (
                        <GameCard
                            key={`${game.publisher}-${game.game}-${idx}`}
                            game={game}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

