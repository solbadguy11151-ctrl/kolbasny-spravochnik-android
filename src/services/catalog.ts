import { Capacitor, CapacitorHttp } from '@capacitor/core';
import type { Recipe, Category } from '../types';

export interface Catalog {
  recipes: Recipe[];
  categories: Category[];
  total_recipes: number;
  published_at: string;
}

const native = Capacitor.isNativePlatform();
const endpointKey = 'emkolbaski_catalog_endpoint';
const defaultUrl = import.meta.env.VITE_CATALOG_URL || '';

export function catalogUrl(): string {
  return localStorage.getItem(endpointKey) || defaultUrl;
}

export function setCatalogUrl(value: string) {
  const address = value.trim() || defaultUrl;
  if (!address) {
    localStorage.removeItem(endpointKey);
    return '';
  }
  const url = new URL(address);
  const local = ['127.0.0.1', 'localhost', '10.0.2.2'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
    throw new Error('Введите HTTPS-адрес опубликованного каталога.');
  }
  if (url.pathname === '/') url.pathname = '/api/mobile/bundle';
  localStorage.setItem(endpointKey, url.href);
  return url.href;
}

export class CatalogUpdateError extends Error {}

function validRecipe(r: Recipe): boolean {
  if (!r || typeof r.slug !== 'string' || !r.slug || typeof r.title !== 'string' ||
      !r.ingredients || !Array.isArray(r.ingredients.raw_meat) ||
      !r.cooking_profiles || typeof r.cooking_profiles !== 'object' || Array.isArray(r.cooking_profiles)) return false;
  const ingredients = r.ingredients;
  const groups = [ingredients.raw_meat, ingredients.salt, ingredients.functional_blends, ingredients.spices,
    ingredients.starter_cultures, ingredients.water, ingredients.other_liquids];
  return groups.every(group => group == null || (Array.isArray(group) &&
    group.every(item => item && typeof item.name === 'string'))) &&
    [r.description, r.subcategory, r.difficulty].every(value => value == null || typeof value === 'string') &&
    Object.values(r.cooking_profiles).every(profile => profile == null ||
      (typeof profile === 'object' && (!profile.available && profile.stages == null ||
        Array.isArray(profile.stages) && profile.stages.every(stage => stage && typeof stage.name === 'string'))));
}

function valid(value: Catalog | undefined): value is Catalog {
  return !!value && Array.isArray(value.recipes) && Array.isArray(value.categories) &&
    value.total_recipes === value.recipes.length && typeof value.published_at === 'string' &&
    value.recipes.every(validRecipe) && new Set(value.recipes.map(r => r.slug)).size === value.recipes.length &&
    value.categories.every(c => c && typeof c.id === 'string' && typeof c.title === 'string');
}

// Store recipes, photos and categories in a single transaction.
function offlineCatalog(snapshot?: Catalog): Promise<Catalog | undefined> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('emkolbaski-catalog', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('catalog');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('catalog', snapshot ? 'readwrite' : 'readonly');
      const store = tx.objectStore('catalog');
      const request = snapshot ? store.put(snapshot, 'published') : store.get('published');
      tx.oncomplete = () => { db.close(); resolve(snapshot ?? request.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

export async function readOfflineCatalog() {
  const cached = await offlineCatalog();
  return valid(cached) ? cached : undefined;
}

export async function downloadCatalog(): Promise<Catalog> {
  const url = catalogUrl();
  if (!url) throw new CatalogUpdateError('Сначала укажите адрес каталога в разделе «О приложении».');
  let data: Catalog;
  if (native) {
    const response = await CapacitorHttp.get({ url, responseType: 'json', connectTimeout: 8000, readTimeout: 20000 });
    if (response.status !== 200) throw new CatalogUpdateError('Сервер не выдал каталог. Попробуйте обновить позже.');
    data = response.data;
  } else {
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new CatalogUpdateError('Сервер не выдал каталог. Попробуйте обновить позже.');
    data = await response.json();
  }
  if (!valid(data)) throw new CatalogUpdateError('Сервер вернул неполный каталог. Предыдущие рецепты сохранены.');
  try {
    await offlineCatalog(data);
  } catch {
    throw new CatalogUpdateError('Не удалось сохранить обновление на устройстве. Проверьте свободное место.');
  }
  return data;
}
