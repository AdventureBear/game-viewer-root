interface PublisherCardProps {
    publisher: {
        name: string;
        games: number;
        pdfs: number;
        images: number;
        pages: number;
    };
    onClick?: () => void;
}

export function PublisherCard({ publisher, onClick }: PublisherCardProps) {
    return (
        <button
            onClick={onClick}
            className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-8 text-left hover:bg-slate-800/50 hover:border-blue-500/50 transition-all group"
        >
            <div className="flex items-start justify-between mb-6">
                <span className="text-5xl">📚</span>
                <div className="text-right">
                    <div className="text-4xl font-bold text-white mb-1">{publisher.games}</div>
                    <div className="text-sm text-slate-400">Games</div>
                </div>
            </div>
            
            <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-blue-400 transition-colors">
                {publisher.name}
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <div className="text-slate-400 mb-1">PDFs</div>
                    <div className="text-white font-bold text-xl">{publisher.pdfs}</div>
                </div>
                <div>
                    <div className="text-slate-400 mb-1">Images</div>
                    <div className="text-white font-bold text-xl">{publisher.images}</div>
                </div>
            </div>
            
            {publisher.pages > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-700">
                    <div className="text-slate-400 text-sm">{publisher.pages.toLocaleString()} total pages</div>
                </div>
            )}
        </button>
    );
}

