import React, { useState } from 'react';
import { Calculator, ShieldCheck, Droplets, Sparkles, AlertCircle, Copy, Check } from 'lucide-react';

export const UniversalCalculatorScreen: React.FC = () => {
  const [meatGrams, setMeatGrams] = useState<number>(1000);
  const [sausageType, setSausageType] = useState<'cooked' | 'semi_dry' | 'dry_cure' | 'grill'>('cooked');
  const [copied, setCopied] = useState<boolean>(false);

  const presets = [500, 1000, 1500, 2000, 3000, 5000];
  const factor = Math.max(0.01, meatGrams / 1000.0);

  const sausageConfig = {
    cooked: {
      title: 'Вареные колбасы и сосиски',
      saltTotalGramsPerKg: 18,
      nitritePercent: 50, // 50% нитритная, 50% поваренная
      waterPercent: 18, // 180 мл на 1 кг
      phosphatesGramsPerKg: 3.0,
      description: 'Эмульгированные изделия (Докторская, сосиски, сардельки). Требуют ледяную воду и фосфат для связки влаги.'
    },
    semi_dry: {
      title: 'Полукопченые и сервелаты',
      saltTotalGramsPerKg: 20,
      nitritePercent: 100, // 100% нитритная
      waterPercent: 10, // 100 мл на 1 кг
      phosphatesGramsPerKg: 2.0,
      description: 'Краковская, Сервелат. Нитритная соль 100% для подавления ботулизма при длительной термообработке.'
    },
    dry_cure: {
      title: 'Сыровяленые колбасы и салями',
      saltTotalGramsPerKg: 25,
      nitritePercent: 100, // 100% нитритная или со смесью Curatec
      waterPercent: 0, // Без воды
      phosphatesGramsPerKg: 0, // Без фосфата!
      description: 'Салями, чоризо, сыровял. Вода категорически не добавляется! Нитритная соль 25-28 г/кг + стартовые культуры.'
    },
    grill: {
      title: 'Колбаски для гриля и жарки',
      saltTotalGramsPerKg: 16,
      nitritePercent: 0, // 0% нитритной соли! При жарке нитрит превращается в нитрозамины
      waterPercent: 15,
      phosphatesGramsPerKg: 0,
      description: 'Купаты, нюрнбергские колбаски. ВНИМАНИЕ: Нитритная соль ЗАПРЕЩЕНА под открытый огонь! Только поваренная соль.'
    }
  };

  const currentCfg = sausageConfig[sausageType];

  const totalSalt = currentCfg.saltTotalGramsPerKg * factor;
  const nitriteSalt = (totalSalt * currentCfg.nitritePercent) / 100;
  const tableSalt = totalSalt - nitriteSalt;
  const waterMl = ((meatGrams * currentCfg.waterPercent) / 100);
  const phosphates = currentCfg.phosphatesGramsPerKg * factor;

  const round1 = (val: number) => {
    const r = Math.round(val * 10) / 10;
    return r % 1 === 0 ? r.toString() : r.toFixed(1);
  };

  const copyResult = () => {
    let t = `🧮 КОЛБАСНЫЙ СПРАВОЧНИК · БАЗОВЫЙ РАСЧЁТ\n`;
    t += `Тип: ${currentCfg.title}\n`;
    t += `Вес мяса: ${meatGrams} г\n\n`;
    t += `🧂 Соль общая: ${round1(totalSalt)} г (${currentCfg.saltTotalGramsPerKg} г/кг)\n`;
    if (nitriteSalt > 0) t += `- Нитритная соль (0.6%): ${round1(nitriteSalt)} г\n`;
    if (tableSalt > 0) t += `- Поваренная соль: ${round1(tableSalt)} г\n`;
    if (waterMl > 0) t += `💧 Ледяная вода / лед: ${round1(waterMl)} мл\n`;
    if (phosphates > 0) t += `✨ Пищевой фосфат: ${round1(phosphates)} г\n`;
    navigator.clipboard.writeText(t);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col space-y-4 px-3 pb-4">
      {/* Top Banner */}
      <div className="pt-2 px-1">
        <h1 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
          <Calculator className="w-5 h-5 text-rose-500" />
          <span>Универсальный калькулятор</span>
        </h1>
        <p className="text-[11px] text-slate-400">
          Быстрый расчет технологических дозировок соли, воды и фосфатов
        </p>
      </div>

      {/* Sausage Type Selector */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1">
          Тип колбасного изделия
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(sausageConfig) as (keyof typeof sausageConfig)[]).map(typeKey => {
            const isSelected = sausageType === typeKey;
            return (
              <button
                key={typeKey}
                onClick={() => setSausageType(typeKey)}
                className={`p-2.5 rounded-xl border text-left transition touch-press ${
                  isSelected
                    ? 'bg-rose-950/70 border-rose-500 text-white shadow-md'
                    : 'bg-slate-800/70 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold leading-tight">{sausageConfig[typeKey].title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Meat Input */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300">Вес мясного фарша (сырья)</label>
          <span className="text-rose-400 font-mono text-sm font-bold">{meatGrams} г ({round1(meatGrams / 1000)} кг)</span>
        </div>

        <div className="relative">
          <input
            type="number"
            min="100"
            max="100000"
            step="100"
            value={meatGrams || ''}
            onChange={e => setMeatGrams(Math.max(0, parseInt(e.target.value) || 0))}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-base focus:outline-none focus:border-rose-500"
            placeholder="1000"
          />
          <span className="absolute right-3 top-2.5 text-xs text-slate-500">грамм</span>
        </div>

        {/* Presets */}
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-1">
          {presets.map(p => (
            <button
              key={p}
              onClick={() => setMeatGrams(p)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                meatGrams === p
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-700/60'
              }`}
            >
              {p >= 1000 ? `${p / 1000} кг` : `${p} г`}
            </button>
          ))}
        </div>
      </div>

      {/* Calculation Results Card */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Расчёт по массе сырья</span>
          </div>

          <button
            onClick={copyResult}
            className="flex items-center space-x-1 text-xs text-slate-300 hover:text-white bg-slate-700/60 px-2 py-1 rounded-lg transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="text-[11px]">{copied ? 'Скопировано!' : 'Копия'}</span>
          </button>
        </div>

        {/* Salt Rows */}
        <div className="space-y-2 pt-1 text-xs">
          <div className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
            <div>
              <div className="font-semibold text-slate-200">Нитритная соль (0.5–0.6%)</div>
              <div className="text-[10px] text-slate-400">
                {currentCfg.nitritePercent === 0
                  ? 'Запрещена при жарке на гриле!'
                  : `${currentCfg.nitritePercent}% от общего объема соли`}
              </div>
            </div>
            <div className="text-right font-mono font-bold text-blue-300 text-sm">
              {round1(nitriteSalt)} г
            </div>
          </div>

          <div className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
            <div>
              <div className="font-semibold text-slate-200">Поваренная пищевая соль</div>
              <div className="text-[10px] text-slate-400">Обычная каменная или Экстра</div>
            </div>
            <div className="text-right font-mono font-bold text-slate-300 text-sm">
              {round1(tableSalt)} г
            </div>
          </div>

          {currentCfg.waterPercent > 0 && (
            <div className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200 flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Ледяная вода / колотый лед</span>
                </div>
                <div className="text-[10px] text-slate-400">Строго от 0°C до +2°C для эмульсии</div>
              </div>
              <div className="text-right font-mono font-bold text-cyan-300 text-sm">
                {round1(waterMl)} мл
              </div>
            </div>
          )}

          {currentCfg.phosphatesGramsPerKg > 0 && (
            <div className="flex items-center justify-between p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Пищевой фосфат (ЕмКолбаски)</span>
                </div>
                <div className="text-[10px] text-slate-400">Для удержания влаги и предотвращения отека</div>
              </div>
              <div className="text-right font-mono font-bold text-amber-300 text-sm">
                {round1(phosphates)} г
              </div>
            </div>
          )}
        </div>

        {/* Explanation tip */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 leading-relaxed flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          <span>{currentCfg.description}</span>
        </div>
      </div>
    </div>
  );
};
