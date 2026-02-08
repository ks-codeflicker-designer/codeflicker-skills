import type { VideoEffect } from '../types';

interface EffectsPanelProps {
  effects: VideoEffect[];
  onEffectChange: (effects: VideoEffect[]) => void;
}

export function EffectsPanel({ effects, onEffectChange }: EffectsPanelProps) {
  const effectPresets = [
    { name: 'brightness', label: 'Brightness', min: 0, max: 200, default: 100 },
    { name: 'contrast', label: 'Contrast', min: 0, max: 200, default: 100 },
    { name: 'saturate', label: 'Saturation', min: 0, max: 200, default: 100 },
    { name: 'grayscale', label: 'Grayscale', min: 0, max: 100, default: 0 },
    { name: 'sepia', label: 'Sepia', min: 0, max: 100, default: 0 },
    { name: 'blur', label: 'Blur', min: 0, max: 20, default: 0 },
  ];

  const getEffectValue = (name: string): number => {
    const effect = effects.find(e => e.name === name);
    if (effect) return Number(effect.value);
    const preset = effectPresets.find(p => p.name === name);
    return preset?.default || 0;
  };

  const updateEffect = (name: string, value: number) => {
    const newEffects = effects.filter(e => e.name !== name);
    const preset = effectPresets.find(p => p.name === name);
    
    if (value !== preset?.default) {
      newEffects.push({
        type: 'filter',
        name,
        value
      });
    }
    
    onEffectChange(newEffects);
  };

  const resetAllEffects = () => {
    onEffectChange([]);
  };

  const hasActiveEffects = effects.length > 0;

  return (
    <div className="border-l border-border w-80 bg-background p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium">Effects</h3>
        {hasActiveEffects && (
          <button
            onClick={resetAllEffects}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Reset All
          </button>
        )}
      </div>
      
      <div className="space-y-6">
        {effectPresets.map(preset => {
          const value = getEffectValue(preset.name);
          const isActive = value !== preset.default;
          
          return (
            <div key={preset.name} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={`text-sm ${isActive ? 'font-medium' : 'text-muted-foreground'}`}>
                  {preset.label}
                </label>
                <span className={`text-sm ${isActive ? '' : 'text-muted-foreground'}`}>
                  {value}
                  {preset.name === 'blur' ? 'px' : '%'}
                </span>
              </div>
              
              <div className="relative">
                <input
                  type="range"
                  min={preset.min}
                  max={preset.max}
                  value={value}
                  onChange={(e) => updateEffect(preset.name, Number(e.target.value))}
                  className="w-full h-px bg-border appearance-none cursor-pointer
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-3
                    [&::-webkit-slider-thumb]:h-3
                    [&::-webkit-slider-thumb]:bg-foreground
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-moz-range-thumb]:appearance-none
                    [&::-moz-range-thumb]:w-3
                    [&::-moz-range-thumb]:h-3
                    [&::-moz-range-thumb]:bg-foreground
                    [&::-moz-range-thumb]:border-0
                    [&::-moz-range-thumb]:cursor-pointer"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-border">
        <h4 className="text-sm font-medium mb-3">Quick Presets</h4>
        <div className="space-y-2">
          <button
            onClick={() => onEffectChange([
              { type: 'filter', name: 'brightness', value: 110 },
              { type: 'filter', name: 'contrast', value: 110 },
              { type: 'filter', name: 'saturate', value: 120 }
            ])}
            className="w-full text-left px-3 py-2 text-sm border border-border hover:bg-secondary transition-colors"
          >
            Vibrant
          </button>
          <button
            onClick={() => onEffectChange([
              { type: 'filter', name: 'grayscale', value: 100 }
            ])}
            className="w-full text-left px-3 py-2 text-sm border border-border hover:bg-secondary transition-colors"
          >
            Black & White
          </button>
          <button
            onClick={() => onEffectChange([
              { type: 'filter', name: 'sepia', value: 100 },
              { type: 'filter', name: 'contrast', value: 90 }
            ])}
            className="w-full text-left px-3 py-2 text-sm border border-border hover:bg-secondary transition-colors"
          >
            Vintage
          </button>
        </div>
      </div>
    </div>
  );
}
