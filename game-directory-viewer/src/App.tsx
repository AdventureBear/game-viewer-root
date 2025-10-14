import { useState, useMemo } from 'react';
import type { GameCatalog } from './types';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { useTheme } from './hooks/useTheme';
import { Sidebar } from './components/Sidebar.tsx';
import { Overview } from './components/Overview.tsx';
import { GamesTable } from './components/GamesTable.tsx';
import { OrganizationalView } from './components/OrganizationalView.tsx';
import { PublishersView } from './components/PublishersView.tsx';
import { PublisherDetail } from './components/PublisherDetail.tsx';
import { ImageBrowser } from './components/ImageBrowser.tsx';
import { GenreMoodBrowser } from './components/GenreMoodBrowser.tsx';
import { flattenGameLibrary } from './utils/transformCatalog.ts';

// Import the catalog data
import catalogData from './game-catalog.json';

const catalog = catalogData as unknown as GameCatalog;

function AppContent() {
    const [activeView, setActiveView] = useState('overview');
    const [selectedPublisher, setSelectedPublisher] = useState<string | null>(null);
    const [currentFilter, setCurrentFilter] = useState<{ type: 'genre' | 'mood', value: string } | null>(null);
    const { theme } = useTheme();

    // Transform nested data to flat array for UI components
    const flatGames = useMemo(() => flattenGameLibrary(catalog), []);

    // Filter games by genre or mood
    const getFilteredGames = (filterType: 'genre' | 'mood', filterValue: string) => {
        const normalizedValue = filterValue.replace(/-/g, ' ').toLowerCase();
        return flatGames.filter(game => {
            if (filterType === 'genre') {
                return game.genres.some(genre => 
                    genre.toLowerCase().replace(/\s+/g, ' ') === normalizedValue
                );
            } else {
                return game.moods.some(mood => 
                    mood.toLowerCase().replace(/\s+/g, ' ') === normalizedValue
                );
            }
        });
    };

    const handleNavigate = (view: string, data?: string) => {
        if (view === 'publisher-detail' && data) {
            setSelectedPublisher(data);
            setActiveView('publisher-detail');
        } else {
            setSelectedPublisher(null);
            setActiveView(view);
        }
    };

    const renderContent = () => {
        switch (activeView) {
            case 'overview':
                return <Overview catalog={catalog} flatGames={flatGames} onNavigate={handleNavigate} />;
            case 'all-games':
                return <GamesTable games={flatGames} filterType="all" />;
            case 'publishers':
                return <PublishersView flatGames={flatGames} catalog={catalog} onNavigate={handleNavigate} />;
            case 'images':
                return <ImageBrowser games={flatGames} />;
            case 'battle-ready':
                return <GamesTable games={flatGames} filterType="battle-ready" />;
            case 'vtt-ready':
                return <GamesTable games={flatGames} filterType="vtt-ready" />;
            case 'complete':
                return <GamesTable games={flatGames} filterType="complete" />;
            case 'forgotten':
                return <GamesTable games={flatGames} filterType="forgotten" />;
            case 'duplicates':
            case 'archives':
                return <OrganizationalView tasks={catalog.organizational_tasks} />;
            case 'genres':
                return <GenreMoodBrowser games={flatGames} catalog={catalog} type="genre" onNavigate={handleNavigate} />;
            case 'moods':
                return <GenreMoodBrowser games={flatGames} catalog={catalog} type="mood" onNavigate={handleNavigate} />;
            case 'publisher-detail':
                if (selectedPublisher) {
                    return <PublisherDetail flatGames={flatGames} publisher={selectedPublisher} onNavigate={handleNavigate} />;
                }
                return <Overview catalog={catalog} flatGames={flatGames} onNavigate={handleNavigate} />;
            default:
                return <Overview catalog={catalog} flatGames={flatGames} onNavigate={handleNavigate} />;
        }
    };

    // Error handling
    if (!catalog || !catalog.game_library) {
        return (
            <div className={`flex min-h-screen items-center justify-center ${
                theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'
            }`}>
                <div className={theme === 'dark' ? 'text-white' : 'text-slate-900'}>
                    Error: Catalog data not loaded
                </div>
            </div>
        );
    }

    if (flatGames.length === 0) {
        return (
            <div className={`flex min-h-screen items-center justify-center ${
                theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'
            }`}>
                <div className="text-center">
                    <div className="text-4xl mb-4">🎲</div>
                    <div className={`text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        No games found
                    </div>
                    <div className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>
                        Check browser console for errors
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`flex min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}>
            {/* Sidebar */}
            <Sidebar 
                catalog={catalog}
                activeView={activeView}
                onNavigate={handleNavigate}
            />

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <div className="max-w-[1600px] mx-auto px-20 py-16">
                    {renderContent()}
                </div>
            </main>
        </div>
    );
}

export default function App() {
    return (
        <ThemeProvider>
            <AppContent />
        </ThemeProvider>
    );
}
