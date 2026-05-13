import { motion } from 'framer-motion';
import { createContext, useContext, useState } from 'react';

import { cn } from '../../utils/cn.js';

const TabsContext = createContext(null);

export const Tabs = ({ value, defaultValue, onChange, children, className }) => {
  const [internal, setInternal] = useState(defaultValue ?? '');
  const current = value ?? internal;
  const setValue = (v) => {
    setInternal(v);
    onChange?.(v);
  };
  return (
    <TabsContext.Provider value={{ current, setValue }}>
      <div className={cn('w-full', className)}>{children}</div>
    </TabsContext.Provider>
  );
};

export const TabList = ({ children, className }) => (
  <div
    role="tablist"
    className={cn('relative inline-flex gap-1 rounded-lg bg-surface-2 p-1', className)}
  >
    {children}
  </div>
);

export const Tab = ({ value, children, className }) => {
  const ctx = useContext(TabsContext);
  const active = ctx.current === value;
  return (
    <button
      role="tab"
      type="button"
      aria-selected={active}
      onClick={() => ctx.setValue(value)}
      className={cn(
        'relative z-10 rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-fast ease-soft',
        active ? 'text-fg' : 'text-fg-muted hover:text-fg',
        className,
      )}
    >
      {active && (
        <motion.span
          layoutId="tabs-indicator"
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          className="absolute inset-0 -z-10 rounded-md bg-surface shadow-sm"
        />
      )}
      {children}
    </button>
  );
};

export const TabPanel = ({ value, children, className }) => {
  const ctx = useContext(TabsContext);
  if (ctx.current !== value) return null;
  return <div className={cn('animate-fade-up', className)}>{children}</div>;
};
