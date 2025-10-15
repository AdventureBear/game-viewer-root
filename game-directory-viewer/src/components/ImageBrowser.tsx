import { useState } from 'react';
import type { FlatGame } from '../types';
import { useTheme } from '../hooks/useTheme.ts';

interface ImageBrowserProps {
    games: FlatGame[];
}

interface ImageWithMetadata {
    path: string;
    category: string;
    game: string;
    publisher: string;
    size_human?: string;
}

export function ImageBrowser({ games }: ImageBrowserProps) {
    const { theme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'maps' | 'tokens' | 'handouts' | 'other'>('all');
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [showPreview, setShowPreview] = useState(true);
    const [sortBy, setSortBy] = useState<'name' | 'game' | 'category'>('name');

    // Collect all images from all games
    const allImages: ImageWithMetadata[] = games.flatMap(game =>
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

    // Sort
    const sortedImages = [...filteredImages].sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.path.split('/').pop()!.localeCompare(b.path.split('/').pop()!);
            case 'game':
                return a.game.localeCompare(b.game);
            case 'category':
                return a.category.localeCompare(b.category);
            default:
                return 0;
        }
    });

    // Group by category for stats
    const categoryStats = {
        maps: allImages.filter(img => img.category === 'maps').length,
        tokens: allImages.filter(img => img.category === 'tokens').length,
        handouts: allImages.filter(img => img.category === 'handouts').length,
        other: allImages.filter(img => img.category === 'other').length,
    };

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'maps': return '🗺️';
            case 'tokens': return '👾';
            case 'handouts': return '📄';
            default: return '🖼️';
        }
    };

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'maps': return theme === 'dark' ? 'bg-blue-900/50 text-blue-300 border-blue-700/50' : 'bg-blue-100 text-blue-700 border-blue-200';
            case 'tokens': return theme === 'dark' ? 'bg-green-900/50 text-green-300 border-green-700/50' : 'bg-green-100 text-green-700 border-green-200';
            case 'handouts': return theme === 'dark' ? 'bg-purple-900/50 text-purple-300 border-purple-700/50' : 'bg-purple-100 text-purple-700 border-purple-200';
            default: return theme === 'dark' ? 'bg-slate-700/50 text-slate-300 border-slate-600/50' : 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const [imageCache, setImageCache] = useState<Map<string, string>>(new Map());
    const [loadingImages, setLoadingImages] = useState<Set<string>>(new Set());

    const loadImage = async (imagePath: string) => {
        if (imageCache.has(imagePath)) {
            return imageCache.get(imagePath);
        }

        if (loadingImages.has(imagePath)) {
            return null; // Already loading
        }

        setLoadingImages(prev => new Set(prev).add(imagePath));

        try {
            // Use the Express server to serve the image
            const imageUrl = `http://localhost:3001/gaming/${imagePath}`;
            
            // Test if the image loads by creating an Image object
            const img = new Image();
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
                img.src = imageUrl;
            });

            // Cache the successful URL
            setImageCache(prev => new Map(prev).set(imagePath, imageUrl));
            return imageUrl;
        } catch (error) {
            console.warn(`Failed to load image: ${imagePath}`, error);
            return null;
        } finally {
            setLoadingImages(prev => {
                const newSet = new Set(prev);
                newSet.delete(imagePath);
                return newSet;
            });
        }
    };

    const getImagePreview = (imagePath: string) => {
        return imageCache.get(imagePath) || null;
    };

    const isImageLoading = (imagePath: string) => {
        return loadingImages.has(imagePath);
    };

    const copyImagePath = async (imagePath: string) => {
        const basePath = '/Users/suzanne2022/Documents/Personal/Gaming';
        const fullPath = `${basePath}/${imagePath}`;
        
        try {
            // Copy path to clipboard
            await navigator.clipboard.writeText(fullPath);
            alert(`Image path copied to clipboard:\n${fullPath}\n\nYou can paste this into Finder to open the image.`);
        } catch (err) {
            // Fallback: show the path in an alert
            alert(`Image path:\n${fullPath}\n\nCopy this path and paste this into Finder to open the image.`);
        }
    };

    const getImageInfo = (imagePath: string) => {
        const filename = imagePath.split('/').pop() || '';
        const extension = filename.split('.').pop()?.toLowerCase() || '';
        
        // Determine if it's likely an image based on extension
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff', 'tif'];
        const isImage = imageExtensions.includes(extension);
        
        return {
            filename,
            extension,
            isImage,
            fullPath: `/Users/suzanne2022/Documents/Personal/Gaming/${imagePath}`
        };
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className={`text-3xl font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                        Image Browser
                    </h1>
                    <p className={`text-xl ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {allImages.length} images • {categoryStats.maps} maps • {categoryStats.tokens} tokens • {categoryStats.handouts} handouts • {categoryStats.other} other
                    </p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <input
                        type="text"
                        placeholder="Search images..."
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

            {/* Filter Pills */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                        {(['all', 'maps', 'tokens', 'handouts', 'other'] as const).map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                    filterType === type
                                        ? theme === 'dark'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-blue-500 text-white'
                                        : theme === 'dark'
                                            ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white'
                                            : 'bg-slate-200 text-slate-700 hover:bg-slate-300 hover:text-slate-900'
                                }`}
                            >
                                {getCategoryIcon(type)} {type.charAt(0).toUpperCase() + type.slice(1)}
                                {type !== 'all' && (
                                    <span className="ml-1 opacity-75">({categoryStats[type]})</span>
                                )}
                            </button>
                        ))}
                    </div>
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
                    {(['name', 'game', 'category'] as const).map((sort) => (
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
                
                <div className="flex gap-4 items-center">
                    {/* Preview Toggle */}
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                            Preview
                        </span>
                        <button
                            onClick={() => setShowPreview(!showPreview)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                showPreview
                                    ? theme === 'dark' ? 'bg-green-600' : 'bg-green-500'
                                    : theme === 'dark' ? 'bg-slate-600' : 'bg-slate-300'
                            }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    showPreview ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                        </button>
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
            </div>

            {/* Images Content - List or Grid */}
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
                                    Images
                                </th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700/30' : 'divide-slate-200'}`}>
                            {sortedImages.length === 0 ? (
                                <tr>
                                    <td className="px-8 py-12 text-center">
                                        <div className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                            No images found matching your criteria
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                sortedImages.map((img, idx) => (
                                    <tr
                                        key={`${img.path}-${idx}`}
                                        className={`transition-colors group ${
                                            theme === 'dark' ? 'hover:bg-slate-700/20' : 'hover:bg-slate-50'
                                        }`}
                                    >
                                        <td className="px-8 py-6">
                                            <div className="space-y-3">
                                                {/* Row 1: Image Name and Category */}
                                                <div className="flex items-center gap-4">
                                                    <div className="text-2xl">{getCategoryIcon(img.category)}</div>
                                                    <div className={`font-bold text-2xl group-hover:text-blue-400 transition-colors ${
                                                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                                                    }`}>
                                                        {img.path.split('/').pop()}
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-full text-sm font-medium border ${getCategoryColor(img.category)}`}>
                                                        {img.category}
                                                    </span>
                                                </div>

                                                {/* Row 2: Game and Publisher */}
                                                <div className="flex items-center gap-6">
                                                    <div className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                                        {img.game}
                                                    </div>
                                                    <div className={`text-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                                        by {img.publisher}
                                                    </div>
                                                </div>

                                                {/* Row 3: File Path */}
                                                <div className={`text-sm font-mono ${
                                                    theme === 'dark' ? 'text-slate-500' : 'text-slate-500'
                                                }`}>
                                                    {img.path}
                                                </div>

                                                {/* Row 4: Image Preview (if enabled) */}
                                                {showPreview && (
                                                    <div className={`text-sm ${
                                                        theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                                                    }`}>
                                                        <div className="flex items-center gap-4">
                                                            <div className="flex-shrink-0">
                                                                {(() => {
                                                                    const imageUrl = getImagePreview(img.path);
                                                                    const isLoading = isImageLoading(img.path);
                                                                    const imageInfo = getImageInfo(img.path);
                                                                    
                                                                    if (isLoading) {
                                                                        return (
                                                                            <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                                                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                                                            </div>
                                                                        );
                                                                    }
                                                                    
                                                                    if (imageUrl && imageInfo.isImage) {
                                                                        return (
                                                                            <img
                                                                                src={imageUrl}
                                                                                alt={img.path.split('/').pop()}
                                                                                className="w-16 h-16 object-cover rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer hover:opacity-80 transition-opacity"
                                                                                onClick={() => loadImage(img.path)}
                                                                                onError={() => {
                                                                                    // Remove from cache if it fails to load
                                                                                    setImageCache(prev => {
                                                                                        const newCache = new Map(prev);
                                                                                        newCache.delete(img.path);
                                                                                        return newCache;
                                                                                    });
                                                                                }}
                                                                            />
                                                                        );
                                                                    }
                                                                    
                                                                    return (
                                                                        <button
                                                                            onClick={() => imageInfo.isImage ? loadImage(img.path) : copyImagePath(img.path)}
                                                                            className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-lg flex flex-col items-center justify-center hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors group"
                                                                            title={imageInfo.isImage ? `Click to load preview` : `Click to copy path: ${imageInfo.fullPath}`}
                                                                        >
                                                                            <span className="text-2xl">{getCategoryIcon(img.category)}</span>
                                                                            <span className="text-xs text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300">
                                                                                {imageInfo.extension.toUpperCase()}
                                                                            </span>
                                                                        </button>
                                                                    );
                                                                })()}
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="italic">
                                                                    {img.size_human ? `Size: ${img.size_human}` : (getImageInfo(img.path).isImage ? 'Click to load preview' : 'Click to copy path')}
                                                                </div>
                                                                <div className="text-xs text-slate-500 mt-1">
                                                                    {getImageInfo(img.path).isImage ? 'Image file' : 'File'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sortedImages.length === 0 ? (
                        <div className={`col-span-full text-center py-12 text-lg ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                        }`}>
                            No images found matching your criteria
                        </div>
                    ) : (
                        sortedImages.map((img, idx) => (
                            <div
                                key={`${img.path}-${idx}`}
                                className={`border rounded-xl p-6 transition-all group ${
                                    theme === 'dark'
                                        ? 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60 hover:border-slate-600'
                                        : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-blue-300'
                                }`}
                            >
                                <div className="space-y-4">
                                    {/* Image Icon and Name */}
                                    <div className="flex items-center gap-3">
                                        <div className="text-3xl">{getCategoryIcon(img.category)}</div>
                                        <div className="flex-1 min-w-0">
                                            <div className={`font-bold text-lg group-hover:text-blue-400 transition-colors truncate ${
                                                theme === 'dark' ? 'text-white' : 'text-slate-900'
                                            }`}>
                                                {img.path.split('/').pop()}
                                            </div>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(img.category)}`}>
                                                {img.category}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Game and Publisher */}
                                    <div className="space-y-1">
                                        <div className={`font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                                            {img.game}
                                        </div>
                                        <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                            by {img.publisher}
                                        </div>
                                    </div>

                                    {/* File Path */}
                                    <div className={`text-xs font-mono truncate ${
                                        theme === 'dark' ? 'text-slate-500' : 'text-slate-500'
                                    }`}>
                                        {img.path}
                                    </div>

                                    {/* Preview Info */}
                                    {showPreview && (
                                        <div className={`text-sm ${
                                            theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                                        }`}>
                                            <div className="flex items-center gap-3">
                                                <div className="flex-shrink-0">
                                                    {(() => {
                                                        const imageUrl = getImagePreview(img.path);
                                                        const isLoading = isImageLoading(img.path);
                                                        const imageInfo = getImageInfo(img.path);
                                                        
                                                        if (isLoading) {
                                                            return (
                                                                <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                                                </div>
                                                            );
                                                        }
                                                        
                                                        if (imageUrl && imageInfo.isImage) {
                                                            return (
                                                                <img
                                                                    src={imageUrl}
                                                                    alt={img.path.split('/').pop()}
                                                                    className="w-12 h-12 object-cover rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer hover:opacity-80 transition-opacity"
                                                                    onClick={() => loadImage(img.path)}
                                                                    onError={() => {
                                                                        setImageCache(prev => {
                                                                            const newCache = new Map(prev);
                                                                            newCache.delete(img.path);
                                                                            return newCache;
                                                                        });
                                                                    }}
                                                                />
                                                            );
                                                        }
                                                        
                                                        return (
                                                            <button
                                                                onClick={() => imageInfo.isImage ? loadImage(img.path) : copyImagePath(img.path)}
                                                                className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-lg flex flex-col items-center justify-center hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors group"
                                                                title={imageInfo.isImage ? `Click to load preview` : `Click to copy path: ${imageInfo.fullPath}`}
                                                            >
                                                                <span className="text-lg">{getCategoryIcon(img.category)}</span>
                                                                <span className="text-xs text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300">
                                                                    {imageInfo.extension.toUpperCase()}
                                                                </span>
                                                            </button>
                                                        );
                                                    })()}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="italic">
                                                        {img.size_human ? `Size: ${img.size_human}` : (getImageInfo(img.path).isImage ? 'Click to load preview' : 'Click to copy path')}
                                                    </div>
                                                    <div className="text-xs text-slate-500 mt-1">
                                                        {getImageInfo(img.path).isImage ? 'Image file' : 'File'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

