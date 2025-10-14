import { useState } from 'react';
import type { OrganizationalTasks } from '../types';

interface OrganizationalViewProps {
    tasks: OrganizationalTasks;
}

type SectionType = 'duplicates' | 'archives' | 'extracted';

export function OrganizationalView({ tasks }: OrganizationalViewProps) {
    const [activeSection, setActiveSection] = useState<SectionType>('duplicates');
    const [expandedDuplicates, setExpandedDuplicates] = useState<Set<number>>(new Set());

    const { duplicates, redundant_archives, extracted_vs_archived } = tasks;

    const toggleDuplicate = (index: number) => {
        const newExpanded = new Set(expandedDuplicates);
        if (newExpanded.has(index)) {
            newExpanded.delete(index);
        } else {
            newExpanded.add(index);
        }
        setExpandedDuplicates(newExpanded);
    };

    return (
        <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-6">
                    <div className="text-4xl mb-2">🔄</div>
                    <div className="text-2xl font-bold text-white mb-1">
                        {duplicates.pdf_duplicates.length}
                    </div>
                    <div className="text-sm text-slate-300">Duplicate Groups</div>
                    <div className="text-xs text-red-400 mt-2">
                        Wasted: {duplicates.total_wasted_space}
                    </div>
                </div>

                <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-6">
                    <div className="text-4xl mb-2">📦</div>
                    <div className="text-2xl font-bold text-white mb-1">
                        {redundant_archives.length}
                    </div>
                    <div className="text-sm text-slate-300">Redundant Archives</div>
                    <div className="text-xs text-amber-400 mt-2">
                        Files already extracted
                    </div>
                </div>

                <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-6">
                    <div className="text-4xl mb-2">📂</div>
                    <div className="text-2xl font-bold text-white mb-1">
                        {extracted_vs_archived.archives_section.length}
                    </div>
                    <div className="text-sm text-slate-300">Non-Redundant Archives</div>
                    <div className="text-xs text-blue-400 mt-2">
                        Contents not extracted
                    </div>
                </div>
            </div>

            {/* Section Navigation */}
            <div className="bg-slate-800/40 rounded-lg border border-slate-700/50 p-1 flex gap-1">
                <button
                    onClick={() => setActiveSection('duplicates')}
                    className={`
                        flex-1 px-4 py-3 rounded transition-all font-medium
                        ${activeSection === 'duplicates'
                            ? 'bg-red-900/40 text-white'
                            : 'text-slate-400 hover:text-white'
                        }
                    `}
                >
                    🔄 Duplicate PDFs ({duplicates.pdf_duplicates.length})
                </button>
                <button
                    onClick={() => setActiveSection('archives')}
                    className={`
                        flex-1 px-4 py-3 rounded transition-all font-medium
                        ${activeSection === 'archives'
                            ? 'bg-amber-900/40 text-white'
                            : 'text-slate-400 hover:text-white'
                        }
                    `}
                >
                    📦 Redundant Archives ({redundant_archives.length})
                </button>
                <button
                    onClick={() => setActiveSection('extracted')}
                    className={`
                        flex-1 px-4 py-3 rounded transition-all font-medium
                        ${activeSection === 'extracted'
                            ? 'bg-blue-900/40 text-white'
                            : 'text-slate-400 hover:text-white'
                        }
                    `}
                >
                    📂 Non-Redundant Archives ({extracted_vs_archived.archives_section.length})
                </button>
            </div>

            {/* Content Sections */}
            {activeSection === 'duplicates' && (
                <div className="space-y-4">
                    <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/50">
                        <h3 className="text-lg font-bold text-white mb-2">
                            PDF Duplicates
                        </h3>
                        <p className="text-sm text-slate-400 mb-4">
                            These PDFs are identical (based on SHA1 hash). Consider keeping only one copy.
                            Total wasted space: <span className="text-red-400 font-semibold">{duplicates.total_wasted_space}</span>
                        </p>
                    </div>

                    {duplicates.pdf_duplicates.length === 0 ? (
                        <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-12 text-center">
                            <div className="text-6xl mb-4">✅</div>
                            <p className="text-slate-300">No duplicate PDFs found!</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {duplicates.pdf_duplicates.map((dup, index) => {
                                const isExpanded = expandedDuplicates.has(index);
                                
                                return (
                                    <div
                                        key={index}
                                        className="bg-slate-800/40 rounded-lg border border-red-700/30 overflow-hidden"
                                    >
                                        <button
                                            onClick={() => toggleDuplicate(index)}
                                            className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800/60 transition-colors"
                                        >
                                            <div className="flex items-center gap-3 text-left flex-1">
                                                <span className="text-xl">🔄</span>
                                                <div>
                                                    <div className="font-semibold text-white">
                                                        {dup.title}
                                                    </div>
                                                    <div className="text-sm text-slate-400">
                                                        {dup.count} copies • Wasted: {dup.wasted_space}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-slate-400 text-xl ml-2">
                                                {isExpanded ? '▲' : '▼'}
                                            </span>
                                        </button>

                                        {isExpanded && (
                                            <div className="px-4 pb-4 space-y-3">
                                                <div className="bg-amber-900/20 border border-amber-700/30 rounded p-3">
                                                    <div className="text-sm text-amber-200 font-medium mb-1">
                                                        💡 Suggestion
                                                    </div>
                                                    <div className="text-sm text-slate-300">
                                                        {dup.suggestion}
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    {dup.files
                                                        .sort((a, b) => b.mtime - a.mtime) // Sort by newest first
                                                        .map((file, idx) => (
                                                            <div
                                                                key={idx}
                                                                className={`
                                                                    p-3 rounded text-sm
                                                                    ${idx === 0
                                                                        ? 'bg-green-900/20 border border-green-700/30'
                                                                        : 'bg-slate-700/30 border border-slate-600/30'
                                                                    }
                                                                `}
                                                            >
                                                                {idx === 0 && (
                                                                    <div className="text-xs text-green-400 font-semibold mb-1">
                                                                        ✓ NEWEST - Consider keeping this one
                                                                    </div>
                                                                )}
                                                                <div className="text-slate-300 font-mono text-xs mb-1">
                                                                    {file.rel_path}
                                                                </div>
                                                                <div className="text-slate-500 text-xs">
                                                                    {file.size_human} • Modified: {new Date(file.mtime * 1000).toLocaleDateString()}
                                                                </div>
                                                            </div>
                                                        ))
                                                    }
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {activeSection === 'archives' && (
                <div className="space-y-4">
                    <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/50">
                        <h3 className="text-lg font-bold text-white mb-2">
                            Redundant Archives
                        </h3>
                        <p className="text-sm text-slate-400">
                            These archives contain files that have already been extracted to the same directory.
                            You may want to delete these ZIP files to save space.
                        </p>
                    </div>

                    {redundant_archives.length === 0 ? (
                        <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-12 text-center">
                            <div className="text-6xl mb-4">✅</div>
                            <p className="text-slate-300">No redundant archives found!</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {redundant_archives.map((archive, index) => (
                                <div
                                    key={index}
                                    className="bg-slate-800/40 rounded-lg border border-amber-700/30 p-4"
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">📦</span>
                                        <div className="flex-1">
                                            <div className="font-semibold text-white mb-1">
                                                {archive.rel_path.split('/').pop()}
                                            </div>
                                            <div className="text-sm text-slate-400 mb-2">
                                                {archive.size_human} • {archive.extraction_ratio} extracted
                                            </div>
                                            <div className="text-xs text-slate-500 font-mono mb-3">
                                                {archive.rel_path}
                                            </div>
                                            <div className="bg-amber-900/20 border border-amber-700/30 rounded p-2">
                                                <div className="text-xs text-amber-200">
                                                    💡 {archive.suggestion}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeSection === 'extracted' && (
                <div className="space-y-4">
                    <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/50">
                        <h3 className="text-lg font-bold text-white mb-2">
                            Non-Redundant Archives
                        </h3>
                        <p className="text-sm text-slate-400">
                            {extracted_vs_archived.note}. These archives contain files that are not extracted or are in different directories.
                        </p>
                    </div>

                    {extracted_vs_archived.archives_section.length === 0 ? (
                        <div className="bg-slate-800/40 rounded-lg p-12 text-center border border-slate-700/50">
                            <div className="text-6xl mb-4">📂</div>
                            <p className="text-slate-400">All archives have been extracted!</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {extracted_vs_archived.archives_section.map((archive, index) => (
                                <div
                                    key={index}
                                    className="bg-slate-800/40 rounded-lg border border-blue-700/30 p-4"
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">📦</span>
                                        <div className="flex-1">
                                            <div className="font-semibold text-white mb-1">
                                                {archive.rel_path.split('/').pop()}
                                            </div>
                                            <div className="text-xs text-slate-500 font-mono mb-3">
                                                {archive.rel_path}
                                            </div>
                                            <div className="grid grid-cols-3 gap-2 text-xs">
                                                {archive.contents.pdfs.length > 0 && (
                                                    <div className="bg-slate-700/30 rounded p-2">
                                                        <div className="text-slate-400">PDFs</div>
                                                        <div className="text-white font-semibold">
                                                            {archive.contents.pdfs.length}
                                                        </div>
                                                    </div>
                                                )}
                                                {archive.contents.images.length > 0 && (
                                                    <div className="bg-slate-700/30 rounded p-2">
                                                        <div className="text-slate-400">Images</div>
                                                        <div className="text-white font-semibold">
                                                            {archive.contents.images.length}
                                                        </div>
                                                    </div>
                                                )}
                                                {archive.contents.other.length > 0 && (
                                                    <div className="bg-slate-700/30 rounded p-2">
                                                        <div className="text-slate-400">Other</div>
                                                        <div className="text-white font-semibold">
                                                            {archive.contents.other.length}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

