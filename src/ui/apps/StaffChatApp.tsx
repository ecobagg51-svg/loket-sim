import { MessageCircle, X } from 'lucide-react';
import type { GroupChatReplyRecord } from '../../types/game';
import type { GroupChatMessage } from '../../systems/phoneAppsSystem';

interface StaffChatAppProps {
  messages: GroupChatMessage[];
  replies: GroupChatReplyRecord;
  onReply: (messageId: string, optionIndex: number) => void;
  onBack: () => void;
}

export function StaffChatApp({
  messages,
  replies,
  onReply,
  onBack,
}: StaffChatAppProps) {
  return (
    <div className="flex h-full flex-col bg-[#efe6d4] text-[#182620]">
      <div className="flex items-center justify-between bg-[#1e332b] px-3.5 py-2.5 text-[#f4efe4]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2f6e5c] text-[#f4efe4]">
            <MessageCircle className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold">Grup Rekan Stasiun</div>
            <div className="truncate text-[10px] text-[#bfd0c7]">
              Rina · Pak Wahyu · Bima · Bu Sari
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke beranda HP"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#15241e] text-[#f4efe4] active:scale-95"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#e6dcc8] p-3">
        {messages.map((msg) => {
          const pickedIdx = replies[msg.id];
          const pickedOption =
            pickedIdx !== undefined && msg.options ? msg.options[pickedIdx] : null;
          return (
            <div key={msg.id} className="space-y-1.5">
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[#d4c8b0] bg-[#fbf7ef] p-2.5 shadow-sm">
                <div className="mb-0.5 flex items-center justify-between gap-2">
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: msg.avatarColor }}
                  >
                    {msg.sender}
                  </span>
                  <span className="font-mono text-[9px] text-[#6d7872]">
                    {msg.timeLabel}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#22322b]">{msg.text}</p>
              </div>

              {msg.options && !pickedOption && (
                <div className="flex flex-wrap justify-end gap-1.5 pl-4">
                  {msg.options.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => onReply(msg.id, idx)}
                      className="min-h-[36px] rounded-xl border border-[#2b7352]/40 bg-[#1e332b] px-2.5 py-1.5 text-[10px] font-semibold text-[#f4efe4] shadow active:scale-95"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {pickedOption && (
                <div className="space-y-1.5">
                  <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#2b7352] px-3 py-1.5 text-[11px] font-medium text-[#f4efe4] shadow-sm">
                    {pickedOption.label}
                  </div>
                  <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#d4c8b0] bg-[#fbf7ef] px-2.5 py-1.5 text-[11px] text-[#22322b] shadow-sm">
                    <span className="font-bold text-[10px]" style={{ color: msg.avatarColor }}>
                      {msg.sender}:{' '}
                    </span>
                    {pickedOption.reply}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
