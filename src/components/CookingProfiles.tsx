import React, { useState } from 'react';
import type { Recipe, ProfileKey, CookingProfile } from '../types';
import { Flame, Waves, Wind, Snowflake, Thermometer, Clock, Droplets, CheckCircle2, Gauge, Cpu } from 'lucide-react';

interface CookingProfilesProps {
  recipe: Recipe;
}

const stagePlural = new Intl.PluralRules('ru');

function formatStageCount(count: number): string {
  const form = stagePlural.select(count);
  const noun = form === 'one' ? 'этап' : form === 'few' ? 'этапа' : 'этапов';
  return `${count} ${noun}`;
}

export const CookingProfiles: React.FC<CookingProfilesProps> = ({ recipe }) => {
  const profileConfig: Record<ProfileKey, { title: string; icon: any; color: string }> = {
    oven: { title: 'Духовка', icon: Flame, color: 'text-amber-400' },
    thermal_chamber: { title: 'Термокамера', icon: Wind, color: 'text-orange-400' },
    sous_vide: { title: 'Су-вид', icon: Waves, color: 'text-blue-400' },
    dry_cure: { title: 'Вялка / Сушка', icon: Snowflake, color: 'text-teal-400' }
  };

  // Find first available profile
  const availableKeys = (Object.keys(recipe.cooking_profiles) as ProfileKey[]).filter(
    k => recipe.cooking_profiles[k]?.available && recipe.cooking_profiles[k]?.stages?.length > 0
  );

  const [activeProfile, setActiveProfile] = useState<ProfileKey>(availableKeys[0] || 'oven');
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (stepIdx: number) => {
    const key = `${activeProfile}_${stepIdx}`;
    setCompletedSteps(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const currentProfileData: CookingProfile | undefined = recipe.cooking_profiles?.[activeProfile];

  if (!availableKeys.length) {
    return (
      <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 text-center text-xs text-slate-400">
        Для данного рецепта профили термообработки не указаны.
      </div>
    );
  }

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Профиль термообработки</h3>
            <p className="text-[11px] text-slate-400">Выберите оборудование для приготовления</p>
          </div>
        </div>
      </div>

      {/* Equipment Profile Tabs */}
      <div className="grid grid-cols-2 gap-1.5">
        {(Object.keys(profileConfig) as ProfileKey[]).map(key => {
          const cfg = profileConfig[key];
          const isAvail = recipe.cooking_profiles?.[key]?.available;
          const isSelected = activeProfile === key;
          const IconComponent = cfg.icon;

          if (!isAvail) return null;

          return (
            <button
              key={key}
              onClick={() => setActiveProfile(key)}
              className={`p-2.5 rounded-xl border flex items-center space-x-2 transition touch-press ${
                isSelected
                  ? 'bg-rose-950/60 border-rose-500 text-white shadow-md'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <IconComponent className={`w-4 h-4 ${isSelected ? 'text-rose-400' : cfg.color}`} />
              <div className="text-left">
                <div className="text-xs font-semibold leading-tight">{cfg.title}</div>
                <div className="text-[10px] text-slate-400">
                  {formatStageCount(recipe.cooking_profiles?.[key]?.stages?.length ?? 0)}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Profile Stages Timeline */}
      <div className="space-y-3 pt-1">
        {currentProfileData?.stages?.map((stage, idx) => {
          const isDone = !!completedSteps[`${activeProfile}_${idx}`];

          return (
            <div
              key={idx}
              className={`relative pl-7 pb-3 border-l-2 transition-all ${
                isDone ? 'border-emerald-500/60 opacity-60' : 'border-rose-500/80'
              } ${idx === currentProfileData.stages.length - 1 ? 'border-transparent' : ''}`}
            >
              {/* Step indicator node */}
              <button
                onClick={() => toggleStep(idx)}
                className={`absolute -left-[13px] top-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-md ${
                  isDone
                    ? 'bg-emerald-500 text-white ring-2 ring-emerald-950'
                    : 'bg-rose-600 text-white ring-2 ring-slate-900 hover:scale-105'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : stage.step_order}
              </button>

              {/* Stage Card */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    <span className={isDone ? 'line-through text-slate-400' : ''}>{stage.name}</span>
                  </h4>
                  <button
                    onClick={() => toggleStep(idx)}
                    className="text-[10px] text-slate-400 hover:text-slate-200 transition"
                  >
                    {isDone ? 'Отменить' : 'Отметить готовность'}
                  </button>
                </div>

                {/* Badges / Metrics */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {stage.chamber_temp !== null && stage.chamber_temp !== undefined && (
                    <div className="bg-slate-800 text-amber-300 px-2 py-0.5 rounded-md border border-amber-900/40 flex items-center gap-1 font-mono">
                      <Thermometer className="w-3 h-3 text-amber-400" />
                      <span>Камера: {stage.chamber_temp}°C</span>
                    </div>
                  )}

                  {stage.target_internal_temp !== null && stage.target_internal_temp !== undefined && (
                    <div className="bg-rose-950/80 text-rose-300 font-bold px-2 py-0.5 rounded-md border border-rose-800/60 flex items-center gap-1 font-mono">
                      <Gauge className="w-3 h-3 text-rose-400" />
                      <span>{recipe.category_id === '10_ryba' ? 'Внутри рыбы' : 'Внутри мяса'}: {stage.target_internal_temp}°C</span>
                    </div>
                  )}

                  {stage.duration_hours !== null && stage.duration_hours !== undefined && (
                    <div className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700/60 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3 text-blue-400" />
                      <span>
                        {stage.duration_hours < 1
                          ? `${Math.round(stage.duration_hours * 60)} мин`
                          : `${stage.duration_hours} ч`}
                      </span>
                    </div>
                  )}

                  {stage.humidity_percent !== null && stage.humidity_percent !== undefined && (
                    <div className="bg-slate-800 text-cyan-300 px-2 py-0.5 rounded-md border border-cyan-900/40 flex items-center gap-1 font-mono">
                      <Droplets className="w-3 h-3 text-cyan-400" />
                      <span>Влажность: {stage.humidity_percent}%</span>
                    </div>
                  )}
                </div>

                {/* Instruction */}
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                  {stage.user_instruction}
                </p>

                {/* Smart chamber preset if available */}
                {stage.smart_chamber_preset && (
                  <div className="bg-slate-950/80 rounded-lg p-2 border border-slate-800 text-[10px] space-y-1">
                    <div className="text-slate-400 font-medium flex items-center gap-1">
                      <Cpu className="w-3 h-3 text-purple-400" />
                      <span>Автоматика термокамеры:</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-slate-300 font-mono">
                      <div>
                        ТЭН:{' '}
                        <span className={stage.smart_chamber_preset.heater ? 'text-emerald-400' : 'text-slate-500'}>
                          {stage.smart_chamber_preset.heater ? 'ВКЛ' : 'ВЫКЛ'}
                        </span>
                      </div>
                      <div>
                        Пар:{' '}
                        <span className={stage.smart_chamber_preset.humidifier ? 'text-cyan-400' : 'text-slate-500'}>
                          {stage.smart_chamber_preset.humidifier ? 'ВКЛ' : 'ВЫКЛ'}
                        </span>
                      </div>
                      <div>
                        Заслонка:{' '}
                        <span className={stage.smart_chamber_preset.exhaust_valve ? 'text-amber-400' : 'text-slate-500'}>
                          {stage.smart_chamber_preset.exhaust_valve ? 'ОТКР' : 'ЗАКР'}
                        </span>
                      </div>
                      <div>
                        Вентилятор: <span className="text-rose-400">{stage.smart_chamber_preset.fan_speed || 'авто'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
