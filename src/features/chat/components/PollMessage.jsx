'use client';

import { BarChart2, CheckCircle2, Trash2 } from 'lucide-react';

export function PollMessage({ msg, user, isMe, onVote, onDelete }) {
  let poll = null;
  try {
    poll = JSON.parse(msg.content.slice(6));
  } catch {
    poll = null;
  }

  if (!poll) {
    return <p className="break-words text-xs">{msg.content}</p>;
  }

  const reactions = msg.reactions || [];
  const pollReactions = reactions.filter((r) => r.emoji?.startsWith('POLL_OPT_'));
  const totalVotes = pollReactions.length;
  const userHasVoted = pollReactions.some((r) => (r.userId || r.user?.id) === user?.id);

  return (
    <div className="min-w-[240px] max-w-[320px] sm:max-w-[360px] space-y-2.5 py-0.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-5 h-5 rounded-md flex items-center justify-center ${
              isMe ? 'bg-white/20 text-white' : 'bg-[#F0E5FF] text-[#873CE8]'
            }`}
          >
            <BarChart2 className="w-3 h-3" />
          </span>
          <span
            className={`text-[10px] font-bold uppercase tracking-wider ${
              isMe ? 'text-purple-100' : 'text-[#873CE8]'
            }`}
          >
            Poll
          </span>
        </div>

        {isMe && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(msg.id)}
            title="Delete poll"
            className="p-1 rounded-md text-white/70 hover:text-white hover:bg-white/15 transition cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Question */}
      <div className={`font-semibold text-xs leading-snug break-words ${isMe ? 'text-white' : 'text-[#211B2C]'}`}>
        {poll.question}
      </div>

      {/* Options */}
      <div className="space-y-1.5">
        {(poll.options || []).map((opt, idx) => {
          const key = `POLL_OPT_${idx}`;
          const optVotes = pollReactions.filter((r) => r.emoji === key);
          const iVoted = optVotes.some((r) => (r.userId || r.user?.id) === user?.id);
          const pct = totalVotes > 0 ? Math.round((optVotes.length / totalVotes) * 100) : 0;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onVote(msg.id, key)}
              className={`w-full text-left rounded-xl px-3 py-2 text-[11px] border transition relative overflow-hidden cursor-pointer ${
                isMe
                  ? iVoted
                    ? 'bg-white/25 border-white/70 text-white'
                    : 'bg-white/10 border-white/25 text-white/95 hover:bg-white/20'
                  : iVoted
                  ? 'bg-[#F0E5FF] border-[#873CE8] text-[#211B2C]'
                  : 'bg-[#F8F7FC] border-[#E9E5EF] text-[#211B2C] hover:bg-[#FAF7FF] hover:border-[#873CE8]/40'
              }`}
            >
              {/* Progress Bar */}
              <div
                className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                  isMe ? 'bg-white/15' : 'bg-[#873CE8]/10'
                }`}
                style={{ width: `${pct}%` }}
              />

              <div className="flex items-center justify-between gap-2 relative z-10 font-medium">
                <span className="flex items-center gap-1.5 min-w-0 break-words">
                  {iVoted && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{opt}</span>
                </span>
                <span className="font-bold shrink-0 text-[10px]">
                  {optVotes.length} ({pct}%)
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div
        className={`flex items-center justify-between text-[10px] pt-0.5 ${
          isMe ? 'text-purple-100' : 'text-[#777281]'
        }`}
      >
        <span>
          {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
          {poll.anon ? ' • Anonymous' : ''}
        </span>
        {userHasVoted && <span className="font-semibold">Voted</span>}
      </div>
    </div>
  );
}
