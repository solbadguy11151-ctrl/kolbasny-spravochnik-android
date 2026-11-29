import React, { useState } from 'react';
import type { Recipe } from '../types';
import { Scale, Lock, ShieldCheck, Copy, Check, Droplets, Sparkles, Layers } from 'lucide-react';

interface MeatCalculatorProps {
  recipe: Recipe;
}

function hasQuantity(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export const MeatCalculator: React.FC<MeatCalculatorProps> = ({ recipe }) => {
  const [meatGrams, setMeatGrams] = useState<number>(1000);
  const [copied, setCopied] = useState<boolean>(false);
  const isFish = recipe.category_id === '10_ryba';

  // Multiplier relative to 1000g base
  const factor = Math.max(0.01, meatGrams / 1000.0);

  const quickPresets = [500, 1000, 1500, 2000, 3000, 5000];

  const round1 = (val: number) => {
    const r = Math.round(val * 10) / 10;
    return r % 1 === 0 ? r.toString() : r.toFixed(1);
  };

  const formatAmount = (value: number | null | undefined, scale: number, unit: 'г' | 'мл') =>
    hasQuantity(value)
      ? `${round1(value * scale)} ${unit}`
      : 'Количество не указано';

  const copyToClipboard = () => {
    let text = `📋 РЕЦЕПТ: ${recipe.title}\n`;
    text += `Общий вес сырья: ${meatGrams} г\n\n`;

    text += isFish ? '🐟 РЫБНОЕ СЫРЬЁ\n' : '🥩 МЯСНОЕ СЫРЬЕ:\n';
    recipe.ingredients.raw_meat.forEach(m => {
      const share = hasQuantity(m.percentage) ? ` (${m.percentage}%)` : '';
      text += `- ${m.name}: ${formatAmount(m.percentage, meatGrams / 100, 'г')}${share}\n`;
    });

    if (recipe.ingredients.salt?.length > 0) {
      text += `\n🧂 СОЛЬ:\n`;
      recipe.ingredients.salt.forEach(s => {
        text += `- ${s.name}: ${formatAmount(s.grams_per_kg, factor, 'г')}\n`;
      });
    }

    if (recipe.ingredients.functional_blends?.length > 0) {
      text += `\n✨ СМЕСИ ЕМКОЛБАСКИ:\n`;
      recipe.ingredients.functional_blends.forEach(b => {
        text += `- ${b.name}: ${formatAmount(b.grams_per_kg, factor, 'г')}\n`;
      });
    }

    if (recipe.ingredients.spices?.length > 0) {
      text += `\n🌶️ СПЕЦИИ:\n`;
      recipe.ingredients.spices.forEach(s => {
        text += `- ${s.name}: ${formatAmount(s.grams_per_kg, factor, 'г')}\n`;
      });
    }

    if (recipe.ingredients.starter_cultures?.length > 0) {
      text += '\nСТАРТОВЫЕ КУЛЬТУРЫ И САХАРА:\n';
      recipe.ingredients.starter_cultures.forEach(culture => {
        text += `- ${culture.name}: ${formatAmount(culture.grams_per_kg, factor, 'г')}\n`;
      });
    }

    const liquids = [...(recipe.ingredients.water ?? []), ...(recipe.ingredients.other_liquids ?? [])];
    if (liquids.length > 0) {
      text += `\n💧 ЖИДКОСТЬ:\n`;
      liquids.forEach(liquid => {
        text += `- ${liquid.name}: ${formatAmount(liquid.ml_per_kg, factor, 'мл')}\n`;
      });
    }

    if (recipe.ingredients.casing) {
      const c = recipe.ingredients.casing;
      const meters = c.meters_per_kg ? `${round1(c.meters_per_kg * factor)} м` : 'по потребности';
      text += `\n🌭 ОБОЛОЧКА: ${c.type} (${meters})\n`;
    }

    text += `\nИсточник: ЕмКолбаски (Павел Агапкин)`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Header & Controls */}
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>Калькулятор сырья</span>
              <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-0.5">
                <ShieldCheck className="w-2.5 h-2.5" /> Замок соли
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Пропорции специй и соли пересчитываются по рецепту</p>
          </div>
        </div>

        <button
          onClick={copyToClipboard}
          className="p-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-700 text-slate-300 transition flex items-center text-xs space-x-1"
          title="Скопировать рецептуру"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span className="text-[11px]">{copied ? 'Готово!' : 'Копия'}</span>
        </button>
      </div>

      {/* Input Weight */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
          <span>{isFish ? 'Вес рыбного сырья (всего)' : 'Вес мясного сырья (всего)'}</span>
          <span className="text-rose-400 font-mono text-sm">{meatGrams} г ({round1(meatGrams / 1000)} кг)</span>
        </label>

        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <input
              type="number"
              min="100"
              max="50000"
              step="50"
              value={meatGrams || ''}
              onChange={e => setMeatGrams(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-base focus:outline-none focus:border-rose-500"
              placeholder="1000"
            />
            <span className="absolute right-3 top-2.5 text-xs text-slate-500">грамм</span>
          </div>
        </div>

        {/* Quick Chips */}
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-1">
          {quickPresets.map(preset => (
            <button
              key={preset}
              onClick={() => setMeatGrams(preset)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                meatGrams === preset
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-700/60'
              }`}
            >
              {preset >= 1000 ? `${preset / 1000} кг` : `${preset} г`}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Raw Meat Section */}
      <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            {isFish ? 'Рыбное сырьё (100%)' : 'Мясное сырье (100%)'}
          </span>
          <span className="text-slate-400 font-mono">{meatGrams} г</span>
        </div>

        <div className="space-y-1.5 pt-1">
          {recipe.ingredients.raw_meat.map((m, idx) => (
            <div key={idx} className="flex items-start justify-between text-xs bg-slate-800/50 p-2 rounded-lg border border-slate-700/40">
              <div className="space-y-0.5 pr-2">
                <div className="font-medium text-slate-200">{m.name}</div>
                {m.notes && <div className="text-[10px] text-slate-400 leading-tight">{m.notes}</div>}
              </div>
              <div className="text-right whitespace-nowrap">
                <div className="font-mono font-bold text-rose-300">{formatAmount(m.percentage, meatGrams / 100, 'г')}</div>
                {hasQuantity(m.percentage) && <div className="text-[10px] text-slate-400">{m.percentage}%</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Salt Section (Safe Ratios) */}
      {recipe.ingredients.salt && recipe.ingredients.salt.length > 0 && (
        <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              Посолочная группа
            </span>
            <span className="text-[10px] text-emerald-400 flex items-center gap-0.5">
              <Lock className="w-2.5 h-2.5" /> Заблокировано
            </span>
          </div>

          <div className="space-y-1.5 pt-1">
            {recipe.ingredients.salt.map((s, idx) => (
              <div key={idx} className="flex items-start justify-between text-xs bg-slate-800/50 p-2 rounded-lg border border-slate-700/40">
                <div className="space-y-0.5 pr-2">
                  <div className="font-medium text-slate-200">{s.name}</div>
                  {s.notes && <div className="text-[10px] text-slate-400 leading-tight">{s.notes}</div>}
                </div>
                <div className="text-right whitespace-nowrap">
                  <div className="font-mono font-bold text-blue-300">{formatAmount(s.grams_per_kg, factor, 'г')}</div>
                  {hasQuantity(s.grams_per_kg) && <div className="text-[10px] text-slate-400">({s.grams_per_kg} г/кг)</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Functional Blends (ЕмКолбаски) */}
      {recipe.ingredients.functional_blends && recipe.ingredients.functional_blends.length > 0 && (
        <div className="bg-slate-900/70 rounded-xl p-3 border border-amber-900/40 bg-gradient-to-br from-slate-900/80 to-amber-950/20 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Фирменные смеси «ЕмКолбаски»
            </span>
            <span className="text-[10px] text-amber-400/80">Оригинальные смеси</span>
          </div>

          <div className="space-y-1.5 pt-1">
            {recipe.ingredients.functional_blends.map((b, idx) => (
              <div key={idx} className="flex items-start justify-between text-xs bg-slate-800/60 p-2 rounded-lg border border-amber-800/40">
                <div className="space-y-0.5 pr-2">
                  <div className="font-medium text-amber-200">{b.name}</div>
                  {b.notes && <div className="text-[10px] text-slate-300 leading-tight">{b.notes}</div>}
                </div>
                <div className="text-right whitespace-nowrap">
                  <div className="font-mono font-bold text-amber-300">{formatAmount(b.grams_per_kg, factor, 'г')}</div>
                  {hasQuantity(b.grams_per_kg) && <div className="text-[10px] text-slate-400">({b.grams_per_kg} г/кг)</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Spices */}
      {recipe.ingredients.spices && recipe.ingredients.spices.length > 0 && (
        <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Пряности и специи
          </div>
          <div className="space-y-1.5 pt-1">
            {recipe.ingredients.spices.map((s, idx) => (
              <div key={idx} className="flex items-start justify-between text-xs bg-slate-800/50 p-2 rounded-lg border border-slate-700/40">
                <div className="space-y-0.5 pr-2">
                  <div className="font-medium text-slate-200">{s.name}</div>
                  {s.notes && <div className="text-[10px] text-slate-400">{s.notes}</div>}
                </div>
                <div className="text-right whitespace-nowrap">
                  <div className="font-mono font-bold text-emerald-300">{formatAmount(s.grams_per_kg, factor, 'г')}</div>
                  {hasQuantity(s.grams_per_kg) && <div className="text-[10px] text-slate-400">({s.grams_per_kg} г/кг)</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Starter Cultures */}
      {recipe.ingredients.starter_cultures && recipe.ingredients.starter_cultures.length > 0 && (
        <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            Стартовые культуры и сахара
          </div>
          <div className="space-y-1.5 pt-1">
            {recipe.ingredients.starter_cultures.map((sc, idx) => (
              <div key={idx} className="flex items-start justify-between text-xs bg-slate-800/50 p-2 rounded-lg border border-slate-700/40">
                <div className="space-y-0.5 pr-2">
                  <div className="font-medium text-slate-200">{sc.name}</div>
                  {sc.notes && <div className="text-[10px] text-slate-400">{sc.notes}</div>}
                </div>
                <div className="text-right whitespace-nowrap">
                  <div className="font-mono font-bold text-purple-300">{formatAmount(sc.grams_per_kg, factor, 'г')}</div>
                  {hasQuantity(sc.grams_per_kg) && <div className="text-[10px] text-slate-400">({sc.grams_per_kg} г/кг)</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Water / Liquids */}
      {((recipe.ingredients.water && recipe.ingredients.water.length > 0) ||
        (recipe.ingredients.other_liquids && recipe.ingredients.other_liquids.length > 0)) && (
        <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-cyan-400" />
            Жидкость
          </div>
          <div className="space-y-1.5 pt-1">
            {recipe.ingredients.water?.map((w, idx) => (
              <div key={`w-${idx}`} className="flex items-start justify-between text-xs bg-slate-800/50 p-2 rounded-lg border border-slate-700/40">
                <div className="space-y-0.5 pr-2">
                  <div className="font-medium text-slate-200">{w.name}</div>
                  {w.notes && <div className="text-[10px] text-slate-400">{w.notes}</div>}
                </div>
                <div className="text-right whitespace-nowrap">
                  <div className="font-mono font-bold text-cyan-300">{formatAmount(w.ml_per_kg, factor, 'мл')}</div>
                  {hasQuantity(w.ml_per_kg) && <div className="text-[10px] text-slate-400">({w.ml_per_kg} мл/кг)</div>}
                </div>
              </div>
            ))}
            {recipe.ingredients.other_liquids?.map((l, idx) => (
              <div key={`l-${idx}`} className="flex items-start justify-between text-xs bg-slate-800/50 p-2 rounded-lg border border-slate-700/40">
                <div className="space-y-0.5 pr-2">
                  <div className="font-medium text-slate-200">{l.name}</div>
                  {l.notes && <div className="text-[10px] text-slate-400">{l.notes}</div>}
                </div>
                <div className="text-right whitespace-nowrap">
                  <div className="font-mono font-bold text-cyan-300">{formatAmount(l.ml_per_kg, factor, 'мл')}</div>
                  {hasQuantity(l.ml_per_kg) && <div className="text-[10px] text-slate-400">({l.ml_per_kg} мл/кг)</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Casing Info */}
      {recipe.ingredients.casing && (
        <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 space-y-1.5">
          <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-orange-400" />
              Оболочка / Форма
            </span>
            {recipe.ingredients.casing.caliber_mm && (
              <span className="text-[10px] text-slate-400">Калибр: {recipe.ingredients.casing.caliber_mm} мм</span>
            )}
          </div>
          <div className="text-xs text-slate-200 font-medium">
            {recipe.ingredients.casing.type}
          </div>
          {recipe.ingredients.casing.meters_per_kg && (
            <div className="text-xs text-orange-300 font-mono">
              Потребуется: ~{round1(recipe.ingredients.casing.meters_per_kg * factor)} м
            </div>
          )}
          {recipe.ingredients.casing.notes && (
            <div className="text-[11px] text-slate-400 leading-snug">
              {recipe.ingredients.casing.notes}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
