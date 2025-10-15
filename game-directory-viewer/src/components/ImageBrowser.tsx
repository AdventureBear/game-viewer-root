import React, { useState, useEffect } from 'react';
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

// Image preview component with auto-loading
function ImagePreview({ 
    img, 
    size = 'large', 
    onClick 
}: { 
    img: ImageWithMetadata; 
    size?: 'small' | 'large' | 'card'; 
    onClick?: () => void;
}) {
    const { theme } = useTheme();
    const [imageCache, setImageCache] = useState<Map<string, string>>(new Map());
    const [loadingImages, setLoadingImages] = useState<Set<string>>(new Set());

    const loadImage = async (imagePath: string) => {
        if (imageCache.has(imagePath)) {
            return imageCache.get(imagePath);
        }

        if (loadingImages.has(imagePath)) {
            return null;
        }

        setLoadingImages(prev => new Set(prev).add(imagePath));

        try {
            const imageUrl = `http://localhost:3001/gaming/${imagePath}`;
            
            const imgElement = new Image();
            await new Promise((resolve, reject) => {
                imgElement.onload = resolve;
                imgElement.onerror = reject;
                imgElement.src = imageUrl;
            });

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

    const getImageInfo = (imagePath: string) => {
        const filename = imagePath.split('/').pop() || '';
        const extension = filename.split('.').pop()?.toLowerCase() || '';
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff', 'tif'];
        const isImage = imageExtensions.includes(extension);
        
        return {
            filename,
            extension,
            isImage,
            fullPath: `/Users/suzanne2022/Documents/Personal/Gaming/${imagePath}`
        };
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
            case 'maps': return theme === 'dark' ? 'bg-green-900/50 text-green-300 border-green-700/50' : 'bg-green-100 text-green-700 border-green-200';
            case 'tokens': return theme === 'dark' ? 'bg-blue-900/50 text-blue-300 border-blue-700/50' : 'bg-blue-100 text-blue-700 border-blue-200';
            case 'handouts': return theme === 'dark' ? 'bg-purple-900/50 text-purple-300 border-purple-700/50' : 'bg-purple-100 text-purple-700 border-purple-200';
            default: return theme === 'dark' ? 'bg-slate-700/50 text-slate-300 border-slate-600/50' : 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    // Auto-load image when component mounts
    useEffect(() => {
        const imageInfo = getImageInfo(img.path);
        if (imageInfo.isImage) {
            loadImage(img.path);
        }
    }, [img.path]);

    const imageUrl = getImagePreview(img.path);
    const isLoading = isImageLoading(img.path);
    const imageInfo = getImageInfo(img.path);
    
    const sizeClasses = size === 'large' ? 'w-40 h-40' : size === 'card' ? 'w-full h-full' : 'w-32 h-32';
    const iconSize = size === 'large' ? 'text-4xl' : size === 'card' ? 'text-6xl' : 'text-3xl';
    
    if (isLoading) {
        return (
            <div className={`${sizeClasses} bg-slate-200 dark:bg-slate-700 ${size === 'card' ? 'rounded-none' : 'rounded-lg'} flex items-center justify-center`}>
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }
    
    if (imageUrl && imageInfo.isImage) {
        return (
            <img
                src={imageUrl}
                alt={img.path.split('/').pop()}
                className={`${sizeClasses} object-cover ${size === 'card' ? 'rounded-none' : 'rounded-lg'} cursor-pointer hover:opacity-80 transition-opacity hover:scale-105`}
                onClick={onClick}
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
            onClick={onClick}
            className={`${sizeClasses} bg-slate-200 dark:bg-slate-700 ${size === 'card' ? 'rounded-none' : 'rounded-lg'} flex flex-col items-center justify-center hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors group hover:scale-105`}
            title={imageInfo.isImage ? `Click to view full size` : `Click to copy path: ${imageInfo.fullPath}`}
        >
            <span className={iconSize}>{getCategoryIcon(img.category)}</span>
            <span className="text-sm text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 mt-2">
                {imageInfo.extension.toUpperCase()}
            </span>
        </button>
    );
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
    const [selectedImage, setSelectedImage] = useState<ImageWithMetadata | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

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

    // Auto-load images when they come into view
    const autoLoadImage = async (imagePath: string) => {
        if (!imageCache.has(imagePath) && !loadingImages.has(imagePath)) {
            await loadImage(imagePath);
        }
    };

    // Open full-screen modal
    const openImageModal = async (img: ImageWithMetadata) => {
        console.log('Opening modal for image:', img.path);
        setSelectedImage(img);
        setIsModalOpen(true);
        // Pre-load the full image if not already loaded
        await autoLoadImage(img.path);
    };

    // Close modal
    const closeImageModal = () => {
        setIsModalOpen(false);
        setSelectedImage(null);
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
                                <th className={`text-left px-4 py-5 text-base font-bold uppercase tracking-wide w-32 ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Preview
                                </th>
                                <th className={`text-left px-4 py-5 text-base font-bold uppercase tracking-wide ${
                                    theme === 'dark' ? 'text-slate-200' : 'text-slate-700'
                                }`}>
                                    Images
                                </th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700/30' : 'divide-slate-200'}`}>
                            {sortedImages.length === 0 ? (
                                <tr>
                                    <td colSpan={2} className="px-8 py-12 text-center">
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
                                        {/* Thumbnail column */}
                                        <td className="px-4 py-6 w-32">
                                            {showPreview ? (
                                                <ImagePreview 
                                                    img={img} 
                                                    size="small" 
                                                    onClick={() => openImageModal(img)}
                                                />
                                            ) : (
                                                <div 
                                                    className="w-24 h-24 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center cursor-pointer hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                                                    onClick={() => openImageModal(img)}
                                                >
                                                    <span className="text-2xl">{getCategoryIcon(img.category)}</span>
                                                </div>
                                            )}
                                        </td>
                                        
                                        {/* Text content column */}
                                        <td className="px-4 py-6">
                                            <div className="space-y-2">
                                                {/* Image Name and Category */}
                                                <div className="flex items-center justify-between">
                                                    <div className={`font-bold text-xl group-hover:text-blue-400 transition-colors ${
                                                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                                                    }`}>
                                                        {img.path.split('/').pop()?.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')}
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCategoryColor(img.category)}`}>
                                                        {img.category}
                                                    </span>
                                                </div>

                                                {/* Game and Publisher */}
                                                <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                                    <div className="font-semibold">{img.game}</div>
                                                    <div>by {img.publisher}</div>
                                                </div>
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
                        sortedImages.map((img, idx) => {
                            // Format filename: remove extension, replace underscores and hyphens with spaces
                            const filename = img.path.split('/').pop() || '';
                            const nameWithoutExt = filename.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
                            
                            return (
                                <div key={`${img.path}-${idx}`} className="space-y-2">
                                    {/* Text above the card - left justified with fixed height */}
                                    <div className="text-left h-16 flex flex-col justify-center">
                                        <div className={`font-bold text-lg line-clamp-2 ${
                                            theme === 'dark' ? 'text-white' : 'text-slate-900'
                                        }`}>
                                            {nameWithoutExt}
                                        </div>
                                        <div className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                                            <span className="font-semibold">{img.game}</span> by {img.publisher}
                                        </div>
                                    </div>

                                    {/* Image card - image fills the entire card with box shadow */}
                                    <div
                                        className={`rounded-xl overflow-hidden transition-all group cursor-pointer shadow-lg hover:shadow-xl ${
                                            theme === 'dark'
                                                ? 'bg-slate-800/40 hover:bg-slate-800/60'
                                                : 'bg-white hover:bg-slate-50'
                                        }`}
                                        onClick={() => openImageModal(img)}
                                    >
                                        {showPreview ? (
                                            <div className="aspect-square">
                                                <ImagePreview 
                                                    img={img} 
                                                    size="card" 
                                                    onClick={() => openImageModal(img)}
                                                />
                                            </div>
                                        ) : (
                                            <div 
                                                className="aspect-square flex items-center justify-center bg-slate-100 dark:bg-slate-700 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                                                onClick={() => openImageModal(img)}
                                            >
                                                <span className="text-4xl">{getCategoryIcon(img.category)}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* Full-screen Image Modal */}
            {isModalOpen && selectedImage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={closeImageModal}>
                    <div className="relative bg-white rounded-lg shadow-2xl max-w-6xl max-h-[95vh] p-6" onClick={(e) => e.stopPropagation()}>
                        {/* Close button */}
                        <button
                            onClick={closeImageModal}
                            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        
                        {/* Image - Initially fits in modal, click to open full size */}
                        <div className="relative max-h-[80vh] overflow-auto">
                            {(() => {
                                const imageUrl = getImagePreview(selectedImage.path);
                                const isLoading = isImageLoading(selectedImage.path);
                                
                                if (isLoading) {
                                    return (
                                        <div className="w-full h-96 bg-slate-100 rounded-lg flex items-center justify-center">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                                        </div>
                                    );
                                }
                                
                                if (imageUrl) {
                                    return (
                                        <img
                                            src={imageUrl}
                                            alt={selectedImage.path.split('/').pop()}
                                            className="max-w-full max-h-[80vh] w-auto h-auto object-contain cursor-pointer hover:opacity-90 transition-opacity"
                                            onClick={() => {
                                                // Open the actual file in a new browser window
                                                const basePath = '/Users/suzanne2022/Documents/Personal/Gaming';
                                                const fullPath = `${basePath}/${selectedImage.path}`;
                                                const fileUrl = `http://localhost:3001/gaming/${selectedImage.path}`;
                                                window.open(fileUrl, '_blank');
                                            }}
                                            title="Click to open full size in new window"
                                        />
                                    );
                                }
                                
                                return (
                                    <div className="w-full h-96 bg-slate-100 rounded-lg flex items-center justify-center">
                                        <div className="text-center">
                                            <div className="text-6xl mb-4">{getCategoryIcon(selectedImage.category)}</div>
                                            <div className="text-lg text-slate-600">Image could not be loaded</div>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                        
                        {/* Image info */}
                        <div className="mt-4 text-center text-slate-700">
                            <div className="text-xl font-bold">
                                {selectedImage.path.split('/').pop()?.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')}
                            </div>
                            <div className="text-sm text-slate-600">
                                <span className="font-semibold">{selectedImage.game}</span> by {selectedImage.publisher}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">{selectedImage.path}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

