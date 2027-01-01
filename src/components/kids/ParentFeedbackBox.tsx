'use client';

import { useState } from 'react';
import { MessageSquareHeart, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';

export function ParentFeedbackBox({ lessonId }: { lessonId: string }) {
  const [parentName, setParentName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    setStatus('saving');
    const { error } = await supabase.from('parent_feedback').insert({
      lesson_id: lessonId.startsWith('demo-') ? null : lessonId,
      parent_name: parentName.trim() || null,
      rating,
      comment: comment.trim(),
    });
    if (error) {
      setStatus('error');
    } else {
      setStatus('saved');
      setComment('');
    }
  }

  return (
    <div className="bg-slate-50 border-2 border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center gap-2 text-slate-700 font-bold">
        <MessageSquareHeart className="w-5 h-5 text-rose-600" />
        <span>දෙමාපියන්ගේ අදහස් (Parent Feedback)</span>
      </div>

      {status === 'saved' ? (
        <p className="text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
          ඔබේ වටිනා අදහසට බොහොම ස්තූතියි! 💚
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-wrap gap-3 items-center">
            <input
              type="text"
              placeholder="ඔබේ නම (අත්‍යවශ්‍ය නැත)"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              className="flex-1 min-w-[180px] bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-xl cursor-pointer transition-transform hover:scale-110 ${
                    star <= rating ? 'opacity-100' : 'opacity-30'
                  }`}
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>
          <textarea
            rows={2}
            required
            placeholder="දරුවා මේ පාඩමට කැමති වුණාද? ඔබේ අදහස ලියන්න..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={status === 'saving'}
            className="inline-flex items-center gap-2 bg-rose-800 hover:bg-rose-900 text-white text-sm font-bold px-4 py-2 rounded-xl cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {status === 'saving' ? 'යවමින්...' : 'අදහස යවන්න'}
          </button>
          {status === 'error' && (
            <p className="text-xs text-amber-700">
              දැනට database tables සකසා නැති නිසා feedback save කිරීමට පෙර Supabase schema එක run කරන්න.
            </p>
          )}
        </form>
      )}
    </div>
  );
}
