import { useState } from 'react';

interface ImageGalleryProps {
  currentImage: string;
  baselineImage?: string;
  diffImage?: string;
}

export default function ImageGallery({ currentImage, baselineImage, diffImage }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<'current' | 'baseline' | 'diff'>('current');

  const images = [
    { key: 'current', label: 'Current', src: currentImage },
    ...(baselineImage ? [{ key: 'baseline' as const, label: 'Baseline', src: baselineImage }] : []),
    ...(diffImage ? [{ key: 'diff' as const, label: 'Difference', src: diffImage }] : []),
  ];

  return (
    <div className="image-gallery">
      <div className="gallery-controls">
        {images.map((img) => (
          <button
            key={img.key}
            className={`gallery-btn ${selectedImage === img.key ? 'active' : ''}`}
            onClick={() => setSelectedImage(img.key)}
          >
            {img.label}
          </button>
        ))}
      </div>

      <div className="gallery-display">
        {images.map((img) => (
          <div
            key={img.key}
            className={`gallery-image-container ${selectedImage === img.key ? 'active' : 'hidden'}`}
          >
            <img src={img.src} alt={img.label} className="gallery-image" />
            <p className="image-label">{img.label} Image</p>
          </div>
        ))}
      </div>
    </div>
  );
}
