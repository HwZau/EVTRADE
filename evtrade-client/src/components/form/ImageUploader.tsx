import { useRef } from 'react';

export default function ImageUploader({
  images = [],
  onChange,
}: {
  images?: string[];
  onChange: (imgs: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const readers = Array.from(files).map((f) => {
      return new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(typeof r.result === 'string' ? r.result : '');
        r.onerror = () => reject();
        r.readAsDataURL(f);
      });
    });
    Promise.all(readers).then((results) => {
      onChange([...(images || []), ...results]);
    });
  }

  function removeAt(index: number) {
    const clone = [...images];
    clone.splice(index, 1);
    onChange(clone);
  }

  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-3">
        {(images || []).map((src, i) => (
          <div key={i} className="relative border rounded overflow-hidden">
            <img src={src} alt={`preview-${i}`} className="w-full h-28 object-cover" />
            <button
              onClick={() => removeAt(i)}
              className="absolute top-1 right-1 bg-white/80 p-1 rounded"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="text-sm text-gray-500 mt-2">
        Allowed: jpg, png, webp. Files will be converted to data URLs for the mock.
      </div>
    </div>
  );
}
