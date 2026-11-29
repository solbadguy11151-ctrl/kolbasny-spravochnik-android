import React from 'react';
import type { Recipe } from '../types';
import { MeatCalculator } from '../components/MeatCalculator';
import { CookingProfiles } from '../components/CookingProfiles';
import { ArrowLeft, Bookmark, ShieldAlert, Play } from 'lucide-react';

interface RecipeDetailScreenProps {
  recipe: Recipe;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: (slug: string) => void;
}

function youtubeVideoUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return;

  let videoId: string | null | undefined;
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
    videoId = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/shorts\/([\w-]+)\/?$/)?.[1];
  } else if (url.hostname === 'youtu.be') {
    videoId = url.pathname.match(/^\/([\w-]+)\/?$/)?.[1];
  }
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) return;
  return url.href;
}

export const RecipeDetailScreen: React.FC<RecipeDetailScreenProps> = ({
  recipe,
  onBack,
  isFavorite,
  onToggleFavorite
}) => {
  const videoUrl = youtubeVideoUrl(recipe.source_video_url);
  return (
    <div className="flex-1 flex flex-col pb-24 overflow-y-auto no-scrollbar">
      {/* Sticky Top Bar over image */}
      <div className="sticky top-0 z-30 flex items-center justify-between p-3 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-slate-800 text-slate-200 hover:text-white hover:bg-slate-700 transition flex items-center space-x-1 text-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Назад</span>
        </button>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => onToggleFavorite(recipe.slug)}
            className={`p-2 rounded-xl bg-slate-800 transition ${
              isFavorite ? 'text-amber-400 bg-amber-950/40 border border-amber-500/40' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative w-full h-56 bg-slate-950 overflow-hidden">
        {recipe.image_url ? (
          <img
            src={recipe.image_url}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            🥓
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>

        {/* Hero Badges */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <div className="space-y-1">
            <div className="flex items-center space-x-1.5">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white shadow">
                {recipe.difficulty}
              </span>
              {recipe.target_weight_loss_percent && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-600 text-white shadow">
                  Усушка: {recipe.target_weight_loss_percent}%
                </span>
              )}
            </div>
            <h1 className="text-base sm:text-lg font-black text-white leading-snug drop-shadow-md">
              {recipe.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-4 space-y-4">
        {/* Experiment Warning if failed */}
        {recipe.experiment_status === 'failed_experiment' && (
          <div className="p-3.5 rounded-2xl bg-rose-950/80 border border-rose-500/80 text-rose-200 space-y-1.5 shadow-lg">
            <div className="flex items-center space-x-2 text-xs font-bold text-rose-300">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>ВНИМАНИЕ: Отрицательный результат эксперимента!</span>
            </div>
            <p className="text-[11px] leading-relaxed text-rose-100/90">
              {recipe.failure_reason || 'Павел Агапкин не рекомендует повторять данный способ без исправлений в технологии.'}
            </p>
          </div>
        )}

        {/* Description */}
        {recipe.description && (
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-3.5 text-xs text-slate-300 leading-relaxed">
            <p>{recipe.description}</p>
          </div>
        )}

        {/* 1. Calculator */}
        <MeatCalculator recipe={recipe} />

        {/* 2. Cooking Profiles Switcher */}
        <CookingProfiles recipe={recipe} />

        {/* Source Video Link */}
        {videoUrl && (
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-3.5 space-y-2">
            <div className="text-xs font-semibold text-slate-300 flex items-center space-x-2">
              <div className="w-5 h-5 rounded-md bg-red-600 flex items-center justify-center text-white">
                <Play className="w-3 h-3 fill-current ml-0.5" />
              </div>
              <span>Видео-источник</span>
            </div>
            <p className="text-[11px] text-slate-400 line-clamp-1">
              {recipe.source_video_title || recipe.title}
            </p>
            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 transition"
            >
              <span>Смотреть ролик на YouTube</span>
              <span>→</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
