import { useState, useMemo } from 'react';
import type { GameCatalog } from './types';
import { Sidebar } from './components/Sidebar.tsx';
import { Overview } from './components/Overview.tsx';
import { GamesTable } from './components/GamesTable.tsx';
import { OrganizationalView } from './components/OrganizationalView.tsx';
import { PublishersView } from './components/PublishersView.tsx';
import { PublisherDetail } from './components/PublisherDetail.tsx';
import { ImageBrowser } from './components/ImageBrowser.tsx';
import { flattenGameLibrary } from './utils/transformCatalog.ts';

// Import the catalog data
import catalogData from './game-catalog.json';

const catalog = catalogData as unknown as GameCatalog;

export default function App() {
    const [activeView, setActiveView] = useState('overview');
    const [selectedPublisher, setSelectedPublisher] = useState<string | null>(null);

    // Transform nested data to flat array for UI components
    const flatGames = useMemo(() => flattenGameLibrary(catalog), []);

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
            <div className="flex min-h-screen bg-slate-950 items-center justify-center">
                <div className="text-white text-2xl">Error: Catalog data not loaded</div>
            </div>
        );
    }

    if (flatGames.length === 0) {
        return (
            <div className="flex min-h-screen bg-slate-950 items-center justify-center">
                <div className="text-center">
                    <div className="text-white text-4xl mb-4">🎲</div>
                    <div className="text-white text-2xl">No games found</div>
                    <div className="text-slate-400 mt-2">Check browser console for errors</div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-slate-950">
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
