import { useMemo, useState } from 'react';
import { Images } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SeoHead } from '../components/shared/SeoHead';
import { Lightbox } from '../components/shared/Lightbox';
import { cn } from '../lib/utils';

export function GalleryPage() {
  const { data } = usePortfolio();
  const [albumId, setAlbumId] = useState<string>('all');
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  const albums = useMemo(
    () =>
      data.galleryAlbums
        .filter((a) => a.is_published)
        .sort((a, b) => a.sort_order - b.sort_order),
    [data.galleryAlbums]
  );

  const images = useMemo(() => {
    const pub = data.galleryImages
      .filter((img) => img.is_published)
      .sort((a, b) => a.sort_order - b.sort_order);
    return albumId === 'all' ? pub : pub.filter((img) => img.album_id === albumId);
  }, [albumId, data.galleryImages]);

  return (
    <div className="pt-28 pb-24 editorial-container min-h-[75vh]">
      <SeoHead
        title={`Photo Gallery | ${data.profile.display_name}`}
        description="Personal photographs, campus events, hackathons, workshops, and project highlights."
      />

      <div className="max-w-2xl mb-12">
        <p className="section-eyebrow text-accent mb-3">Moments</p>
        <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight text-ink">
          Photo Gallery
        </h1>
        <p className="text-base text-muted mt-4 leading-relaxed">
          Photographs from campus life, hackathons, workshops, conferences, and builds.
        </p>
      </div>

      {/* Album Filter */}
      <div className="flex flex-wrap gap-2 mb-10">
        <button
          type="button"
          onClick={() => setAlbumId('all')}
          className={cn(
            'rounded-full px-4 py-1.5 text-xs border transition-colors',
            albumId === 'all'
              ? 'bg-accent text-accent-ink border-accent font-medium'
              : 'bg-surface text-muted border-line hover:text-ink'
          )}
        >
          All Photos
        </button>
        {albums.map((alb) => (
          <button
            key={alb.id}
            type="button"
            onClick={() => setAlbumId(alb.id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs border transition-colors',
              albumId === alb.id
                ? 'bg-accent text-accent-ink border-accent font-medium'
                : 'bg-surface text-muted border-line hover:text-ink'
            )}
          >
            {alb.title}
          </button>
        ))}
      </div>

      {images.length === 0 ? (
        <div className="editorial-card rounded-3xl p-14 text-center">
          <Images className="w-8 h-8 text-muted mx-auto mb-3" />
          <p className="font-display text-xl text-ink">No photos in this album yet</p>
          <p className="text-sm text-muted mt-2">
            Upload and organize albums from Admin → Gallery.
          </p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setPreviewIdx(i)}
              className="group break-inside-avoid block w-full editorial-card rounded-2xl overflow-hidden text-left"
            >
              <img
                src={img.image_url}
                alt={img.title || 'Gallery photograph'}
                loading="lazy"
                className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              {(img.title || img.caption) && (
                <div className="p-4">
                  {img.title && (
                    <p className="font-display text-sm font-medium text-ink">{img.title}</p>
                  )}
                  {img.caption && (
                    <p className="text-xs text-muted mt-1 leading-relaxed">{img.caption}</p>
                  )}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      <Lightbox
        items={images.map((img) => ({
          url: img.image_url,
          title: img.title,
          caption: img.caption,
          type: 'image',
        }))}
        index={previewIdx}
        onClose={() => setPreviewIdx(null)}
        onChangeIndex={setPreviewIdx}
      />
    </div>
  );
}
