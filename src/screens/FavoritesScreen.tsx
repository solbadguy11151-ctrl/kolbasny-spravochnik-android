import React from 'react';
import type { Recipe } from '../types';
import { Bookmark, ChevronRight, Trash2 } from 'lucide-react';

interface FavoritesScreenProps {
  favoriteRecipes: Recipe[];
  onSelectRecipe: (slug: string) => void;
  onRemoveFavorite: (slug: string) => void;
  onGoToCatalog: () => void;
}

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  favoriteRecipes,
  onSelectRecipe,
  onRemoveFavorite,
  onGoToCatalog
}) => {
  return (
    <div className="flex-1 flex flex-col space-y-4 px-3 pb-4">
      {/* Header */}
      <div className="pt-2 px-1">
        <h1 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-amber-400 fill-current" />
          <span>Избранные рецепты</span>
        </h1>
        <p className="text-[11px] text-slate-400">
          Сохраненные рецепты для быстрого доступа на кухне
        </p>
      </div>

      {favoriteRecipes.length === 0 ? (
        <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-8 text-center space-y-3 my-auto">
          <div className="text-4xl">⭐</div>
          <h3 className="text-sm font-bold text-white">Список пуст</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Нажимайте на значок закладки в каталоге или карточке рецепта, чтобы добавить его сюда.
          </p>
          <button
            onClick={onGoToCatalog}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs shadow-md transition touch-press"
          >
            Перейти в каталог
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {favoriteRecipes.map(recipe => (
            <div
              key={recipe.slug}
              onClick={() => onSelectRecipe(recipe.slug)}
              className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 rounded-2xl p-3 shadow-md transition cursor-pointer flex space-x-3 group touch-press"
            >
              <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-900 flex-shrink-0 border border-slate-700/60">
                {recipe.image_url ? (
                  <img
                    src={recipe.image_url}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl">🥓</div>
                )}
              </div>

              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <h3 className="text-xs font-bold text-white line-clamp-1">{recipe.title}</h3>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">{recipe.subcategory || recipe.category_id}</div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-semibold text-rose-400 flex items-center gap-0.5">
                    <span>Открыть</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>

                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onRemoveFavorite(recipe.slug);
                    }}
                    className="p-1 rounded text-slate-500 hover:text-rose-400 transition"
                    title="Удалить из избранного"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
