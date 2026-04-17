import { Moon, Sun, Palette } from "lucide-react";
import { COLOR_THEMES, useTheme } from "@/context/ThemeContext";

export default function ThemeSwitcher() {
  const { colorTheme, setColorTheme, mode, toggleMode } = useTheme();

  return (
    <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Palette size={16} className="text-primary" />
        <h3 className="font-semibold text-sm">Theme</h3>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        {COLOR_THEMES.map((theme) => (
          <button
            key={theme.name}
            onClick={() => setColorTheme(theme)}
            data-testid={`button-theme-${theme.name}`}
            title={theme.label}
            className={`group flex flex-col items-center gap-1.5 p-2 rounded-lg transition-all ${
              colorTheme.name === theme.name
                ? "bg-primary/10 ring-2 ring-primary"
                : "hover:bg-muted"
            }`}
          >
            <div
              className="w-6 h-6 rounded-full shadow-sm border-2 border-white/30"
              style={{ backgroundColor: theme.swatch }}
            />
            <span className="text-xs text-muted-foreground font-medium">{theme.label}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <span className="text-sm text-muted-foreground">
          {mode === "light" ? "Light mode" : "Dark mode"}
        </span>
        <button
          onClick={toggleMode}
          data-testid="button-toggle-mode"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-muted hover:bg-muted/80 rounded-lg text-sm font-medium transition-colors"
        >
          {mode === "light" ? <Moon size={14} /> : <Sun size={14} />}
          {mode === "light" ? "Dark" : "Light"}
        </button>
      </div>
    </div>
  );
}
