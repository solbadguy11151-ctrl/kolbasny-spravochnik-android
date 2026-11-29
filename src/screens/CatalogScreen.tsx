import React, { useState, useMemo } from 'react';
import type { Recipe, Category, ProfileKey } from '../types';
import { RecipeService } from '../services/recipeService';
import { Search, Flame, Waves, Wind, Snowflake, Bookmark, ChevronRight, X, RefreshCw } from 'lucide-react';

interface CatalogScreenProps {
  onSelectRecipe: (slug: string) => void;
  onRefresh: () => void;
  updating: boolean;
  updateMessage: string;
  categories: Category[];
  recipes: Recipe[];
  favorites: string[];
  onToggleFavorite: (slug: string) => void;
}

export const CatalogScreen: React.FC<CatalogScreenProps> = ({
  onSelectRecipe,
  categories,
  onRefresh, updating, updateMessage,
  recipes,
  favorites,
  onToggleFavorite
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<ProfileKey | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const equipmentFilters: { key: ProfileKey | null; label: string; icon: any }[] = [
    { key: null, label: 'Все', icon: null },
    { key: 'oven', label: 'Духовка', icon: Flame },
    { key: 'sous_vide', label: 'Су-вид', icon: Waves },
    { key: 'thermal_chamber', label: 'Термокамера', icon: Wind },
    { key: 'dry_cure', label: 'Вялка / Сушка', icon: Snowflake }
  ];

  const filteredRecipes = useMemo(() => {
    return RecipeService.filterRecipes(recipes, {
      categoryId: selectedCategory,
      equipment: selectedEquipment,
      searchQuery: searchQuery
    });
  }, [recipes, selectedCategory, selectedEquipment, searchQuery]);

  const activeCategoryObj = categories.find(c => c.id === selectedCategory);

  return (
    <div className="flex-1 flex flex-col space-y-4 px-3 pb-4">
      {/* Top Banner */}
      <div className="pt-2 px-1">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
              <span>Колбасный справочник</span>
              <span className="text-xs bg-rose-600/30 text-rose-400 border border-rose-500/40 px-2 py-0.5 rounded-full font-semibold">
                Рецепты
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">Технологические карты мясных изделий</p>
          </div>
          <button type="button" disabled={updating} onClick={onRefresh}
            className="flex items-center gap-1.5 rounded-xl border border-slate-600 px-3 py-2 text-xs text-white disabled:opacity-60">
            <RefreshCw className={updating ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} />
            {updating ? 'Обновляем…' : 'Обновить'}
          </button>
        </div>
        {updateMessage && <p role="status" className="mt-2 text-xs text-slate-300">{updateMessage}</p>}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Поиск рецепта, мяса, смеси..."
          className="w-full bg-slate-800/90 border border-slate-700/80 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 transition shadow-inner"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Equipment Chips */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          Оборудование
        </div>
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-0.5">
          {equipmentFilters.map(filter => {
            const isSelected = selectedEquipment === filter.key;
            const Icon = filter.icon;
            return (
              <button
                key={filter.key || 'all'}
                onClick={() => setSelectedEquipment(filter.key)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition touch-press ${
                  isSelected
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category filters */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          <span>Категории ({categories.length})</span>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-rose-400 hover:text-rose-300 capitalize lowercase"
            >
              Сбросить
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {categories.map(cat => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
                className={`p-2 rounded-xl text-left border transition relative overflow-hidden touch-press ${
                  isSelected
                    ? 'bg-rose-950/70 border-rose-500 text-white ring-1 ring-rose-500'
                    : 'bg-slate-800/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-xl mb-1">{cat.icon}</div>
                <div className="text-[11px] font-bold leading-tight line-clamp-2">{cat.title}</div>
                <div className="text-[9px] text-slate-400 mt-1 font-mono">
                  {cat.recipes_count || 0} рец.
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Category filter tag if active */}
      {activeCategoryObj && (
        <div className="flex items-center justify-between bg-rose-950/40 border border-rose-800/40 p-2.5 rounded-xl text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-lg">{activeCategoryObj.icon}</span>
            <span className="font-semibold text-rose-200">{activeCategoryObj.title}</span>
          </div>
          <button
            onClick={() => setSelectedCategory(null)}
            className="p-1 rounded bg-rose-900/40 text-rose-300 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Recipe List */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          <span>Рецепты ({filteredRecipes.length})</span>
        </div>

        {filteredRecipes.length === 0 ? (
          <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-6 text-center space-y-2">
            <div className="text-3xl">🔍</div>
            <div className="text-xs font-semibold text-white">Рецепты не найдены</div>
            <p className="text-[11px] text-slate-400">
              Попробуйте изменить категорию или поисковый запрос
            </p>
            <button
              onClick={() => {
                setSelectedCategory(null);
                setSelectedEquipment(null);
                setSearchQuery('');
              }}
              className="text-xs text-rose-400 underline font-medium pt-1"
            >
              Сбросить все фильтры
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredRecipes.map(recipe => {
              const isFav = favorites.includes(recipe.slug);

              // Available equipment icons
              const hasOven = recipe.cooking_profiles?.oven?.available;
              const hasSousVide = recipe.cooking_profiles?.sous_vide?.available;
              const hasThermal = recipe.cooking_profiles?.thermal_chamber?.available;
              const hasDryCure = recipe.cooking_profiles?.dry_cure?.available;

              return (
                <div
                  key={recipe.slug}
                  onClick={() => onSelectRecipe(recipe.slug)}
                  className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 rounded-2xl p-3 shadow-md transition cursor-pointer flex space-x-3 group touch-press"
                >
                  {/* Thumbnail */}
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-900 flex-shrink-0 border border-slate-700/60">
                    {recipe.image_url ? (
                      <img
                        src={recipe.image_url}
                        alt={recipe.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">
                        🥓
                      </div>
                    )}

                    {recipe.difficulty && (
                      <span
                        className={`absolute bottom-1 left-1 text-[8px] font-bold px-1.5 py-0.5 rounded shadow ${
                          recipe.difficulty === 'Легкий'
                            ? 'bg-emerald-600 text-white'
                            : recipe.difficulty === 'Средний'
                            ? 'bg-amber-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {recipe.difficulty}
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h3 className="text-xs font-bold text-white leading-snug line-clamp-2">
                          {recipe.title}
                        </h3>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            onToggleFavorite(recipe.slug);
                          }}
                          className={`p-1 rounded-full transition ${
                            isFav ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {recipe.subcategory && (
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">
                          {recipe.subcategory}
                        </div>
                      )}
                    </div>

                    {/* Bottom Metadata & Equipment Badges */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center space-x-1.5 text-slate-400">
                        {hasOven && <span title="Духовка"><Flame className="w-3 h-3 text-amber-400" /></span>}
                        {hasSousVide && <span title="Су-вид"><Waves className="w-3 h-3 text-blue-400" /></span>}
                        {hasThermal && <span title="Термокамера"><Wind className="w-3 h-3 text-orange-400" /></span>}
                        {hasDryCure && <span title="Вялка"><Snowflake className="w-3 h-3 text-teal-400" /></span>}
                      </div>

                      <div className="flex items-center space-x-1 text-[11px] text-rose-400 font-semibold group-hover:translate-x-0.5 transition">
                        <span>Открыть</span>
                        <ChevronRight className="w-3 h-3" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
