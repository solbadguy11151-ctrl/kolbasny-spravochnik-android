import React, { useState, useEffect, useCallback, useEffectEvent } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import type { BackButtonListenerEvent } from '@capacitor/app';
import { CatalogUpdateError, downloadCatalog, readOfflineCatalog } from './services/catalog';
import type { Catalog } from './services/catalog';
import { CatalogScreen } from './screens/CatalogScreen';
import { RecipeDetailScreen } from './screens/RecipeDetailScreen';
import { UniversalCalculatorScreen } from './screens/UniversalCalculatorScreen';
import { FavoritesScreen } from './screens/FavoritesScreen';
import { AboutScreen } from './screens/AboutScreen';
import { RecipeService } from './services/recipeService';
import type { Recipe, Category } from './types';
import { BookOpen, Calculator, Bookmark, Info } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'catalog' | 'calculator' | 'favorites' | 'about'>('catalog');
  const [selectedRecipeSlug, setSelectedRecipeSlug] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  const [updating, setUpdating] = useState(true);
  const [updateMessage, setUpdateMessage] = useState('');
  const catalogCategories = RecipeService.withFishCategory(categories, recipes);
  const applyCatalog = useCallback((catalog: Catalog) => {
    setRecipes(catalog.recipes);
    setCategories(catalog.categories);
    setSelectedRecipeSlug(slug => slug && catalog.recipes.some(recipe => recipe.slug === slug) ? slug : null);
  }, []);

  useEffect(() => {
    setRecipes(RecipeService.getAllRecipes());
    setCategories(RecipeService.getCategories());
    setFavorites(RecipeService.getFavorites());
    let active = true;
    readOfflineCatalog().then(cached => {
      if (active && cached) {
        applyCatalog(cached);
      }
    }).catch(() => {}).finally(() => { if (active) setUpdating(false); });
    return () => { active = false; };
  }, [applyCatalog]);

  async function refresh() {
    if (updating) return;
    setUpdating(true);
    setUpdateMessage('');
    try {
      const catalog = await downloadCatalog();
      applyCatalog(catalog);
      setUpdateMessage('Каталог обновлён. Рецептов: ' + catalog.recipes.length);
    } catch (error) {
      setUpdateMessage(error instanceof CatalogUpdateError ? error.message : 'Не удалось обновить каталог. Проверьте подключение и адрес в разделе «О приложении».');
    } finally {
      setUpdating(false);
    }
  }

  const handleSelectRecipe = (slug: string) => {
    setSelectedRecipeSlug(slug);
    RecipeService.addRecent(slug);
  };

  const handleBackToCatalog = () => {
    setSelectedRecipeSlug(null);
  };

  const handleToggleFavorite = (slug: string) => {
    RecipeService.toggleFavorite(slug);
    setFavorites(RecipeService.getFavorites());
  };

  const activeRecipe = selectedRecipeSlug
    ? recipes.find(r => r.slug === selectedRecipeSlug)
    : null;

  const handleAndroidBack = useEffectEvent(({ canGoBack }: BackButtonListenerEvent) => {
    if (activeRecipe) {
      handleBackToCatalog();
    } else if (canGoBack) {
      window.history.back();
    } else {
      void CapacitorApp.minimizeApp();
    }
  });

  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return;
    const listener = CapacitorApp.addListener('backButton', event => handleAndroidBack(event));
    return () => { void listener.then(handle => handle.remove()); };
  }, []);

  const catalogVisible = !activeRecipe && activeTab === 'catalog';
  const favoriteRecipes = recipes.filter(r => favorites.includes(r.slug));

  return (
    <div className="app-shell w-full bg-slate-900 text-slate-100 flex flex-col overflow-hidden pt-safe">
      <main className="min-h-0 flex-1 flex flex-col overflow-hidden">
        <div hidden={!catalogVisible} className={catalogVisible ? 'min-h-0 flex-1 overflow-y-auto no-scrollbar' : 'hidden'}>
          <CatalogScreen
            onSelectRecipe={handleSelectRecipe}
            onRefresh={refresh} updating={updating} updateMessage={updateMessage}
            categories={catalogCategories}
            recipes={recipes}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        </div>
        {activeRecipe ? (
          <RecipeDetailScreen
            recipe={activeRecipe}
            onBack={handleBackToCatalog}
            isFavorite={favorites.includes(activeRecipe.slug)}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : activeTab !== 'catalog' && (
          <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
            {activeTab === 'calculator' && (
              <UniversalCalculatorScreen />
            )}

            {activeTab === 'favorites' && (
              <FavoritesScreen
                favoriteRecipes={favoriteRecipes}
                onSelectRecipe={handleSelectRecipe}
                onRemoveFavorite={handleToggleFavorite}
                onGoToCatalog={() => setActiveTab('catalog')}
              />
            )}

            {activeTab === 'about' && (
              <AboutScreen recipesCount={recipes.length} categoriesCount={catalogCategories.length} />
            )}
          </div>
        )}
      </main>

      {/* Bottom Tab Bar (hidden when inside a recipe detail for full immersion) */}
      {!activeRecipe && (
        <nav aria-label="Основные разделы" className="shrink-0 bg-slate-900 border-t border-slate-800/90 px-4 pt-2 pb-safe flex items-center justify-around">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex flex-col items-center space-y-1 transition touch-press ${
              activeTab === 'catalog' ? 'text-rose-500 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px]">Каталог</span>
          </button>

          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex flex-col items-center space-y-1 transition touch-press ${
              activeTab === 'calculator' ? 'text-rose-500 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calculator className="w-5 h-5" />
            <span className="text-[10px]">Калькулятор</span>
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex flex-col items-center space-y-1 transition relative touch-press ${
              activeTab === 'favorites' ? 'text-rose-500 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${favorites.length > 0 && activeTab === 'favorites' ? 'fill-current' : ''}`} />
            {favorites.length > 0 && (
              <span className="absolute -top-1 right-2 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[9px] font-black flex items-center justify-center">
                {favorites.length}
              </span>
            )}
            <span className="text-[10px]">Избранное</span>
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`flex flex-col items-center space-y-1 transition touch-press ${
              activeTab === 'about' ? 'text-rose-500 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Info className="w-5 h-5" />
            <span className="text-[10px]">Инфо</span>
          </button>
        </nav>
      )}

    </div>
  );
};

export default App;
