import React, { useRef } from 'react';
import { Button } from '../ui/Button.jsx';

export function Dropzone({ items = [], addFiles, removeFile, max = 5 }) {
  const inputRef = useRef(null);

  const onChange = (e) => {
    const res = addFiles(e.target.files);
    if (typeof res === 'string' && res) {
      // Basic feedback for validation errors during build/deploy; the app
      // already uses `react-hot-toast` elsewhere, but keeping this local
      // avoids adding another dependency here.
      // eslint-disable-next-line no-alert
      alert(res);
    }
    e.target.value = null;
  };

  return (
    <div>
      <input
        ref={inputRef}
        id="dropzone-input"
        type="file"
        multiple
        onChange={onChange}
        className="hidden"
      />

      <div className="flex items-center gap-3">
        <label htmlFor="dropzone-input">
          <Button variant="outline" size="md">Add files</Button>
        </label>
        <div className="text-sm text-slate-500">{items.length}/{max} files</div>
      </div>

      <div className="mt-3 space-y-2">
        {items.map((it) => (
          <div key={it.id} className="flex items-center justify-between rounded border p-2">
            <div className="flex items-center gap-3">
              {it.preview ? (
                <img src={it.preview} alt={it.file.name} className="h-12 w-12 object-cover rounded" />
              ) : null}
              <div>
                <div className="text-sm font-medium">{it.file.name}</div>
                <div className="text-xs text-slate-500">{Math.round(it.file.size / 1024)} KB</div>
              </div>
            </div>
            <div>
              <Button variant="ghost" size="sm" onClick={() => removeFile(it.id)}>Remove</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dropzone;
