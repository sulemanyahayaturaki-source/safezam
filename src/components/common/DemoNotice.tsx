import { Info } from 'lucide-react';

interface DemoNoticeProps {
  title?: string;
  body: string;
  className?: string;
}

export function DemoNotice({
  title = 'Demonstration data notice',
  body,
  className = '',
}: DemoNoticeProps) {
  return (
    <div
      className={`rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-5 py-4 flex items-start gap-3 ${className}`}
    >
      <Info className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="text-sm leading-relaxed text-slate-700">
        <span className="font-semibold text-[#14532D]">{title}: </span>
        {body}
      </div>
    </div>
  );
}
