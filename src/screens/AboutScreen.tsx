import React, { useState } from 'react';
import { catalogUrl, setCatalogUrl } from '../services/catalog';
import { APP_VERSION, BUILD_NUMBER } from '../version';
import { Info, ShieldCheck, WifiOff } from 'lucide-react';

export const AboutScreen: React.FC<{recipesCount: number; categoriesCount: number}> = ({recipesCount, categoriesCount}) => {
  const [url, setUrl] = useState(catalogUrl);
  const [message, setMessage] = useState('');
  return (
    <div className="flex-1 flex flex-col space-y-4 px-3 pb-4">
      {/* Top Banner */}
      <div className="pt-2 px-1">
        <h1 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
          <Info className="w-5 h-5 text-rose-500" />
          <span>О приложении</span>
        </h1>
        <p className="text-[11px] text-slate-400">Справочник и умный калькулятор колбасника</p>
      </div>

      {/* Main Brand Card */}
      <div className="bg-gradient-to-br from-rose-950/60 via-slate-900 to-slate-900 border border-rose-900/50 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center space-x-3">
          <div className="text-3xl">🥓</div>
          <div>
            <h2 className="text-sm font-black text-white">Колбасный справочник</h2>
            <p className="text-[11px] text-rose-300 font-medium">Справочник мясных изделий</p>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Выберите рецепт, укажите вес сырья и откройте этапы приготовления для своего оборудования.
        </p>
      </div>

      {/* Offline Status */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 space-y-2">
        <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400">
          <WifiOff className="w-4 h-4" />
          <span>Офлайн-каталог</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Приложению не требуется подключение к интернету для просмотра технологических карт, инструкций и работы калькулятора. Укажите адрес своего каталога и обновите его. Загруженные рецепты и фотографии будут доступны офлайн.
        </p>

        <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] font-mono">
          <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
            <span className="text-slate-400">Рецептов:</span>{' '}
            <span className="text-white font-bold">{recipesCount}</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
            <span className="text-slate-400">Категорий:</span>{' '}
            <span className="text-white font-bold">{categoriesCount}</span>
          </div>
        </div>
      </div>

      <form onSubmit={event => {
        event.preventDefault();
        try {
          const savedUrl = setCatalogUrl(url);
          setUrl(savedUrl);
          setMessage(savedUrl ? 'Адрес сохранён. Откройте каталог и нажмите «Обновить».' : 'Адрес каталога удалён.');
        }
        catch { setMessage('Введите HTTPS-адрес каталога или адрес локального эмулятора.'); }
      }} className="rounded-2xl bg-slate-800 p-4 space-y-2">
        <label htmlFor="catalog-url" className="block text-sm font-bold text-white">Адрес каталога</label>
        <input id="catalog-url" type="url" value={url} onChange={e => setUrl(e.target.value)}
          className="w-full rounded-lg bg-slate-900 p-2 text-xs text-white" />
        <button type="submit" className="text-xs font-semibold text-rose-300">Сохранить адрес</button>
        {message && <p role="status" className="text-xs text-slate-300">{message}</p>}
      </form>

      {/* Safety Rules */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center space-x-2 text-xs font-bold text-amber-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Технологические правила безопасности</span>
        </div>

        <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
          <li>
            <strong className="text-white">Соль зафиксирована:</strong> Пропорции нитритной и поваренной соли жестко заблокированы в калькуляторе для защиты от ботулизма и пересола.
          </li>
          <li>
            <strong className="text-white">Жарка без нитрита:</strong> Для колбасок гриль и купат используется исключительно чистая поваренная соль.
          </li>
          <li>
            <strong className="text-white">Контроль готовности:</strong> Окончание термообработки определяется строго термощупом в геометрическом центре изделия (68–71°C).
          </li>
        </ul>
      </div>

      <div className="text-center text-[11px] text-slate-500 pt-3 space-y-1">
        <p className="font-mono text-slate-400">Версия v{APP_VERSION} (сборка {BUILD_NUMBER}) • Оффлайн-база</p>
        <p>Сделано с любовью к колбасному делу ❤️</p>
      </div>
    </div>
  );
};
