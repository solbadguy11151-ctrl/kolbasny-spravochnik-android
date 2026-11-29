export interface RawMeatIngredient {
  name: string;
  percentage: number | null;
  grams_per_kg: number | null;
  notes?: string;
}

export interface SaltIngredient {
  name: string;
  grams_per_kg?: number | null;
  is_critical?: boolean;
  notes?: string;
}

export interface FunctionalBlendIngredient {
  name: string;
  grams_per_kg?: number | null;
  version_year?: string | null;
  notes?: string;
}

export interface SpiceIngredient {
  name: string;
  grams_per_kg?: number | null;
  notes?: string;
}

export interface StarterCultureIngredient {
  name: string;
  grams_per_kg?: number | null;
  notes?: string;
}

export interface LiquidIngredient {
  name: string;
  ml_per_kg?: number | null;
  notes?: string;
}

export interface CasingIngredient {
  type: string;
  caliber_mm?: number | null;
  meters_per_kg?: number | null;
  notes?: string;
}

export interface RecipeIngredients {
  raw_meat: RawMeatIngredient[];
  salt: SaltIngredient[];
  functional_blends: FunctionalBlendIngredient[];
  spices: SpiceIngredient[];
  starter_cultures: StarterCultureIngredient[];
  water: LiquidIngredient[];
  other_liquids: LiquidIngredient[];
  casing?: CasingIngredient;
}

export interface SmartChamberPreset {
  heater?: boolean | string;
  humidifier?: boolean | string;
  exhaust_valve?: boolean | string;
  fan_speed?: string;
}

export interface CookingStage {
  step_order: number;
  name: string;
  chamber_temp?: number | null;
  target_internal_temp?: number | null;
  humidity_percent?: number | null;
  duration_hours?: number | null;
  user_instruction: string;
  smart_chamber_preset?: SmartChamberPreset | null;
}

export interface CookingProfile {
  available: boolean;
  stages: CookingStage[];
}

export type ProfileKey = 'oven' | 'sous_vide' | 'thermal_chamber' | 'dry_cure';

export interface Recipe {
  slug: string;
  title: string;
  category_id: string;
  subcategory?: string;
  difficulty: string;
  experiment_status: 'standard' | 'successful_experiment' | 'failed_experiment';
  failure_reason?: string | null;
  target_weight_loss_percent?: number | null;
  description: string;
  ingredients: RecipeIngredients;
  cooking_profiles: Record<ProfileKey, CookingProfile>;
  source_video_id?: string;
  source_video_url?: string;
  source_video_title?: string;
  thumbnail_url?: string;
  local_image_path?: string;
  image_url?: string;
}

export interface Category {
  id: string;
  title: string;
  icon: string;
  description: string;
  color?: string;
  recipes_count?: number;
}

export interface BatchItem {
  id: string;
  recipeSlug: string;
  recipeTitle: string;
  meatWeightGrams: number;
  startDate: string;
  notes?: string;
}
