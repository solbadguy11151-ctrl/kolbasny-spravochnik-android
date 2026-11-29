import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const records = [{
  slug: 'sample',
  title: 'Тестовая карточка',
  description: '',
  category_id: '1_sosiski_sardelki',
  difficulty: 'Легкий',
  ingredients: {
    raw_meat: [{ name: 'Тестовое сырьё', percentage: 100, grams_per_kg: 1000 }],
    functional_blends: [{ name: 'Тестовая смесь', grams_per_kg: 1 }],
  },
  cooking_profiles: {},
}];
const entries = new Map();
let vite, service, catalog, about, list, detail, calculator;

before(async () => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, String(value)),
    removeItem: key => entries.delete(key),
  } });
  vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const load = (path) => vite.ssrLoadModule('/src/' + path);
  service = (await load('services/recipeService.ts')).RecipeService;
  catalog = await load('services/catalog.ts');
  about = (await load('screens/AboutScreen.tsx')).AboutScreen;
  list = (await load('screens/CatalogScreen.tsx')).CatalogScreen;
  detail = (await load('screens/RecipeDetailScreen.tsx')).RecipeDetailScreen;
  calculator = (await load('screens/UniversalCalculatorScreen.tsx')).UniversalCalculatorScreen;
});
beforeEach(() => { entries.clear(); catalog.setCatalogUrl('https://catalog.example.org/mobile-catalog.json'); });
after(async () => { await vite?.close(); });

const render = (component, props = {}) => renderToStaticMarkup(createElement(component, props));
const purchase = /купить|в корзину|интернет-магазин|href="[^"]*(?:emkolbaski|емколбаски)\.(?:ru|com)/iu;

test('the endpoint is optional and HTTPS overrides are supported', () => {
  assert.equal(catalog.setCatalogUrl(''), '');
  assert.equal(catalog.catalogUrl(), '');
  assert.equal(catalog.setCatalogUrl('https://catalog.example.org/mobile-catalog.json'), 'https://catalog.example.org/mobile-catalog.json');
  assert.throws(() => catalog.setCatalogUrl('http://catalog.example.org'));
  assert.equal(catalog.setCatalogUrl('http://10.0.2.2:8000'), 'http://10.0.2.2:8000/api/mobile/bundle');
});

test('launcher, web title, catalog and about identify the independent application', () => {
  assert.match(read('../android/app/src/main/res/values/strings.xml'), /name="app_name">Колбасный справочник</u);
  assert.match(read('../index.html'), /<title>Колбасный справочник/u);
  for (const html of [
    render(about, { recipesCount: records.length, categoriesCount: 1 }),
    render(list, { recipes: [], categories: [], favorites: [], updateMessage: '' }),
  ]) {
    assert.match(html, /Колбасный справочник/u);
    assert.doesNotMatch(html, /ЕмКолбаски|Агапкин/iu);
    assert.doesNotMatch(html, purchase);
  }
});

test('the source edition bundles no recipes and preserves loaded ingredients', () => {
  assert.deepEqual(service.getAllRecipes(), []);
  const recipe = records[0];
  entries.set('emkolbaski_cached_recipes', JSON.stringify([recipe]));
  const shown = service.getRecipeBySlug(recipe.slug);
  assert.deepEqual(shown.ingredients, recipe.ingredients);
  const name = recipe.ingredients.functional_blends[0].name;
  assert.ok(service.filterRecipes([shown], {searchQuery: name}).length);
  assert.ok(render(detail, { recipe: shown, isFavorite: false }).includes(name));
});

test('catalog cards and calculator expose no purchase action', () => {
  for (const recipe of records) {
    const html = render(detail, {recipe});
    assert.doesNotMatch(html, purchase);
    for (const [, url] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      assert.match(url, /^https:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?|shorts\/)|youtu\.be\/)/);
    }
  }
  const html = render(calculator);
  assert.doesNotMatch(html, purchase);
  assert.match(html, /Пищевой фосфат \(ЕмКолбаски\)/u);
});

test('recipe detail renders only HTTPS links to YouTube videos', () => {
  const htmlFor = source_video_url => render(detail, { recipe: { ...records[0], source_video_url } });
  for (const url of [
    'https://www.youtube.com/watch?v=a1B2c3D4e5F',
    'https://m.youtube.com/shorts/a1B2c3D4e5F',
    'https://youtu.be/a1B2c3D4e5F?t=12',
  ]) assert.ok(htmlFor(url).includes(`href="${url}"`));

  for (const url of [
    'http://youtube.com/watch?v=a1B2c3D4e5F',
    'https://youtube.com.example.org/watch?v=a1B2c3D4e5F',
    'https://youtube.com@example.org/watch?v=a1B2c3D4e5F',
    'https://youtube.com/redirect?q=https://example.org/',
    'https://youtube.com/watch',
    '/watch?v=a1B2c3D4e5F',
    '',
  ]) assert.doesNotMatch(htmlFor(url), /Смотреть ролик на YouTube/u);
});

test('recipe salt rows preserve ingredient names without a nitrite badge', () => {
  const names = ['Поваренная соль', 'Беконная соль', 'Нитритная соль 0.6%', 'Морская соль', 'Каменная соль'];
  const recipe = {
    ...records[0],
    ingredients: {
      ...records[0].ingredients,
      salt: names.map(name => ({ name, grams_per_kg: 1, is_critical: true })),
    },
  };
  const html = render(detail, { recipe });
  for (const name of names) assert.ok(html.includes(name));
  assert.doesNotMatch(html, />Нитрит</u);
});

test('the raw ingredient calculator distinguishes zero, unknown and positive shares', () => {
  const recipe = {
    ...records[0],
    ingredients: {
      ...records[0].ingredients,
      raw_meat: [
        { name: 'Явный ноль', percentage: 0, grams_per_kg: 0 },
        { name: 'Пустая доля', percentage: null, grams_per_kg: null },
        { name: 'Старый пустой ввод', percentage: '', grams_per_kg: 0 },
        { name: 'Указанная доля', percentage: 25, grams_per_kg: 250 },
      ],
    },
  };
  const html = render(detail, { recipe });
  assert.match(html, /Явный ноль<\/div><\/div><div[^>]*><div[^>]*>0 г</u);
  assert.match(html, /Пустая доля<\/div><\/div><div[^>]*><div[^>]*>Количество не указано</u);
  assert.match(html, /Старый пустой ввод<\/div><\/div><div[^>]*><div[^>]*>Количество не указано</u);
  assert.match(html, /Указанная доля<\/div><\/div><div[^>]*><div[^>]*>250 г</u);
});

test('salt, liquids and additives retain unknown amounts instead of displaying zero', () => {
  const recipe = {
    ...records[0],
    ingredients: {
      raw_meat: [],
      salt: [{name: 'Неизвестная соль', grams_per_kg: null}, {name: 'Явный ноль', grams_per_kg: 0}],
      functional_blends: [{name: 'Неизвестная смесь', grams_per_kg: ''}],
      spices: [{name: 'Неизвестная пряность'}],
      starter_cultures: [{name: 'Неизвестная культура', grams_per_kg: null}],
      water: [{name: 'Неизвестная вода', ml_per_kg: null}, {name: 'Известная вода', ml_per_kg: 125}],
      other_liquids: [{name: 'Неизвестная жидкость', ml_per_kg: null}],
    },
  };
  const html = render(detail, { recipe });
  const amount = (name, text) => assert.match(html, new RegExp(`${name}</div></div><div[^>]*><div[^>]*>${text}</div>`, 'u'));
  for (const name of ['Неизвестная соль', 'Неизвестная смесь', 'Неизвестная пряность',
    'Неизвестная культура', 'Неизвестная вода', 'Неизвестная жидкость']) {
    amount(name, 'Количество не указано');
  }
  amount('Явный ноль', '0 г');
  amount('Известная вода', '125 мл');
});

test('fish is visible and filterable even with old category data', () => {
  const bundled = service.getCategories();
  const fishCategory = bundled.find(category => category.id === '10_ryba');
  assert.equal(fishCategory?.title, 'Рыба');
  const legacy = bundled.filter(category => category.id !== '10_ryba');
  const recipe = { ...records[0], category_id: '10_ryba' };
  const categories = service.withFishCategory(legacy, [recipe]);
  assert.equal(categories.at(-1).recipes_count, 1);
  assert.equal(service.withFishCategory(categories, [recipe]), categories);
  assert.deepEqual(service.filterRecipes([records[0], recipe], { categoryId: '10_ryba' }), [recipe]);
  assert.match(render(list, { categories, recipes: [recipe], favorites: [] }), />Рыба</u);
  assert.match(render(detail, { recipe }), /Вес рыбного сырья/u);
});

test('cooking profiles use Russian plural forms for stage counts', () => {
  for (const [count, label] of [[1, '1 этап'], [2, '2 этапа'], [5, '5 этапов'], [11, '11 этапов'], [21, '21 этап']]) {
    const stages = Array.from({ length: count }, (_, index) => ({
      step_order: index + 1, name: 'Подготовка', user_instruction: '',
    }));
    const recipe = { ...records[0], cooking_profiles: { oven: { available: true, stages } } };
    assert.ok(render(detail, { recipe }).includes(`>${label}</div>`));
  }
});

test('favorites keep existing identifiers across an app update', () => {
  const slug = records[0].slug;
  entries.set('emkolbaski_favorites', JSON.stringify([slug]));
  assert.equal(service.isFavorite(slug), true);
  assert.equal(service.toggleFavorite(slug), false);
  assert.equal(service.toggleFavorite(slug), true);
  assert.deepEqual(service.getFavorites(), [slug]);
});

test('a failed or incomplete catalog update is rejected without replacing local recipes', async t => {
  const original = JSON.stringify(records);
  entries.set('emkolbaski_cached_recipes', original);
  for (const response of [new Response(null, {status: 503}), Response.json({recipes: []})]) {
    const fetch = t.mock.method(globalThis, 'fetch', async () => response);
    try {
      await assert.rejects(catalog.downloadCatalog(), catalog.CatalogUpdateError);
      assert.equal(entries.get('emkolbaski_cached_recipes'), original);
    } finally { fetch.mock.restore(); }
  }
});
