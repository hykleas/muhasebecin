export function Table({ className = "", ...props }) {
  return (
    <div className={`w-full overflow-x-auto scrollbar-thin ${className}`}>
      <table className="min-w-full text-sm text-left text-slate-300" {...props} />
    </div>
  );
}

export function THead(props) {
  return <thead className="bg-slate-900/60 text-xs uppercase text-slate-500" {...props} />;
}

export function TBody(props) {
  return <tbody className="divide-y divide-slate-800" {...props} />;
}

export function TR({ className = "", ...props }) {
  return <tr className={`hover:bg-slate-900/40 ${className}`} {...props} />;
}

export function TH({ className = "", ...props }) {
  return <th className={`px-3 py-2 font-medium ${className}`} {...props} />;
}

export function TD({ className = "", ...props }) {
  return <td className={`px-3 py-2 align-middle ${className}`} {...props} />;
}

