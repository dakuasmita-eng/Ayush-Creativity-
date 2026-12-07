import { useState } from 'react';
import { BookOpen, Download, Maximize2, Paintbrush, Trash2, X } from 'lucide-react';
import { ScrapbookItem } from '../types/studio';

interface ScrapbookGalleryProps {
  items: ScrapbookItem[];
  onDeleteItem: (id: string) => void;
  onJumpToSketch: () => void;
}

type FilterType = 'all' | 'drawing' | 'story';

export function ScrapbookGallery({
  items,
  onDeleteItem,
  onJumpToSketch,
}: ScrapbookGalleryProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [previewItem, setPreviewItem] = useState<ScrapbookItem | null>(null);

  const visibleItems = items.filter((item) =>
    filter === 'all' ? true : item.type === filter
  );

  const formatTimestamp = (iso: string) => {
    const date = new Date(iso);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  const downloadImage = (item: ScrapbookItem) => {
    if (!item.imageDataUrl) return;
    const link = document.createElement('a');
    link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.href = item.imageDataUrl;
    link.click();
  };

  return (
    <section id="scrapbook-shelf" className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-16">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>My Scrapbook</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{items.length} saved locally</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Your Collected Drawings &amp; Stories
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            {(
              [
                { id: 'all', label: 'All Works' },
                { id: 'drawing', label: 'Drawings' },
                { id: 'story', label: 'Stories' },
              ] as { id: FilterType; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 mx-auto flex items-center justify-center text-blue-600">
              {filter === 'story' ? (
                <BookOpen className="w-5 h-5" />
              ) : (
                <Paintbrush className="w-5 h-5" />
              )}
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <p className="font-display text-lg font-bold text-slate-900">
                Your scrapbook shelf is ready
              </p>
              <p className="text-sm text-slate-600">
                Save a sketch from the drawing canvas or tuck away a 3-sentence tale from the Story Dice to keep it on your shelf.
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToSketch}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              Start a Sketch
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                {item.type === 'drawing' && item.imageDataUrl ? (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="relative group aspect-[16/9] bg-white border-b border-slate-200 overflow-hidden text-left cursor-pointer"
                  >
                    <img
                      src={item.imageDataUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ) : (
                  <div className="p-5 bg-white border-b border-slate-200 flex-1">
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {item.storyText}
                    </p>
                    {item.diceTags && item.diceTags.length > 0 && (
                      <p className="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100">
                        {item.diceTags.join(' · ')}
                      </p>
                    )}
                  </div>
                )}

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {item.type === 'drawing' ? 'Drawing' : 'Story'} ·{' '}
                      {formatTimestamp(item.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {item.type === 'drawing' && (
                      <button
                        type="button"
                        onClick={() => downloadImage(item)}
                        aria-label={`Download ${item.title}`}
                        className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="p-2 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal for Enlarged Drawing View */}
      {previewItem && previewItem.imageDataUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {previewItem.title}
                </h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  {formatTimestamp(previewItem.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close drawing preview"
                className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-100 p-4">
              <img
                src={previewItem.imageDataUrl}
                alt={previewItem.title}
                className="w-full h-auto max-h-[70vh] object-contain rounded-lg bg-white border border-slate-200"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
