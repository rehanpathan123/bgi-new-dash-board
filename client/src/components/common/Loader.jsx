import { Spinner } from '../ui/Spinner.jsx';

export const Loader = ({ label = 'Loading...' }) => (
  <div className="flex h-full w-full items-center justify-center py-16">
    <div className="flex items-center gap-3 text-fg-muted">
      <Spinner />
      <span className="text-sm">{label}</span>
    </div>
  </div>
);
