import recipesData from '../data/recipes.json';
import categoriesData from '../data/categories.json';
import type { Recipe, Category, ProfileKey, BatchItem } from '../types';

const BUNDLE_RECIPES: Recipe[] = recipesData as Recipe[];
const BUNDLE_CATEGORIES: Category[] = categoriesData as Category[];

const FAVORITES_KEY = 'emkolbaski_favorites';
const RECENT_KEY = 'emkolbaski_recent';
const BATCHES_KEY = 'emkolbaski_batches';
const CACHED_RECIPES_KEY = 'emkolbaski_cached_recipes';
const CACHED_CATEGORIES_KEY = 'emkolbaski_cached_categories';

function legacyName(key: string, value: unknown) {
  if (typeof value !== 'string' || !['name', 'title', 'source_video_title', 'subcategory', 'type'].includes(key)) return value;
  return value.replace(/(?<![\p{L}\p{N}_])(?:по\s+)?ГОСТ(?:ами|ам|ах|ов|ом|у|а|е|ы)?(?![\p{L}\p{N}_])/giu, '')
    .replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim() || 'Без названия';

}

export const RecipeService = {
  withFishCategory(categories: Category[], recipes: Recipe[]): Category[] {
    const fish = BUNDLE_CATEGORIES.find(category => category.id === '10_ryba');
    if (!fish || categories.some(category => category.id === fish.id)) return categories;
    const count = recipes.filter(recipe => recipe.category_id === fish.id).length;
    return [...categories, { ...fish, recipes_count: count }];
  },

  getCategories(): Category[] {
    try {
      const cached = localStorage.getItem(CACHED_CATEGORIES_KEY);
      if (cached) return JSON.parse(cached, legacyName);
    } catch {}
    return BUNDLE_CATEGORIES;
  },

  getCategoryById(id: string): Category | undefined {
    return this.getCategories().find(c => c.id === id);
  },

  getAllRecipes(): Recipe[] {
    try {
      const cached = localStorage.getItem(CACHED_RECIPES_KEY);
      if (cached) return JSON.parse(cached, legacyName);
    } catch {}
    return BUNDLE_RECIPES;
  },

  getRecipeBySlug(slug: string): Recipe | undefined {
    return this.getAllRecipes().find(r => r.slug === slug);
  },

  filterRecipes(recipes: Recipe[], params: {
    categoryId?: string | null;
    equipment?: ProfileKey | null;
    searchQuery?: string;
    difficulty?: string | null;
  }): Recipe[] {
    let list = recipes;

    if (params.categoryId) {
      list = list.filter(r => r.category_id === params.categoryId);
    }

    if (params.equipment) {
      list = list.filter(r => r.cooking_profiles?.[params.equipment!]?.available === true);
    }

    if (params.difficulty) {
      list = list.filter(r => r.difficulty.toLowerCase() === params.difficulty!.toLowerCase());
    }

    if (params.searchQuery && params.searchQuery.trim()) {
      const q = params.searchQuery.toLowerCase().trim();
      list = list.filter(r => {
        const titleMatch = r.title.toLowerCase().includes(q);
        const descMatch = r.description?.toLowerCase().includes(q);
        const subMatch = r.subcategory?.toLowerCase().includes(q);
        const meatMatch = r.ingredients.raw_meat.some(m => m.name.toLowerCase().includes(q));
        const blendMatch = r.ingredients.functional_blends?.some(b => b.name.toLowerCase().includes(q));
        const spiceMatch = r.ingredients.spices?.some(s => s.name.toLowerCase().includes(q));
        return titleMatch || descMatch || subMatch || meatMatch || blendMatch || spiceMatch;
      });
    }

    return list;
  },

  // Favorites
  getFavorites(): string[] {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  isFavorite(slug: string): boolean {
    const favs = this.getFavorites();
    return favs.includes(slug);
  },

  toggleFavorite(slug: string): boolean {
    let favs = this.getFavorites();
    let isNowFav = false;
    if (favs.includes(slug)) {
      favs = favs.filter(s => s !== slug);
      isNowFav = false;
    } else {
      favs.unshift(slug);
      isNowFav = true;
    }
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
    } catch (e) {
      console.error('Error saving favorite', e);
    }
    return isNowFav;
  },

  // Recents
  getRecentSlugs(): string[] {
    try {
      const stored = localStorage.getItem(RECENT_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  addRecent(slug: string): void {
    try {
      let recents = this.getRecentSlugs().filter(s => s !== slug);
      recents.unshift(slug);
      if (recents.length > 20) recents = recents.slice(0, 20);
      localStorage.setItem(RECENT_KEY, JSON.stringify(recents));
    } catch (e) {
      console.error('Error saving recent', e);
    }
  },

  // Batches
  getBatches(): BatchItem[] {
    try {
      const stored = localStorage.getItem(BATCHES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  addBatch(batch: Omit<BatchItem, 'id' | 'startDate'>): BatchItem {
    const batches = this.getBatches();
    const newBatch: BatchItem = {
      ...batch,
      id: Date.now().toString(),
      startDate: new Date().toISOString()
    };
    batches.unshift(newBatch);
    try {
      localStorage.setItem(BATCHES_KEY, JSON.stringify(batches));
    } catch (e) {
      console.error('Error saving batch', e);
    }
    return newBatch;
  },

  deleteBatch(id: string): void {
    const batches = this.getBatches().filter(b => b.id !== id);
    try {
      localStorage.setItem(BATCHES_KEY, JSON.stringify(batches));
    } catch (e) {
      console.error('Error deleting batch', e);
    }
  }
};
