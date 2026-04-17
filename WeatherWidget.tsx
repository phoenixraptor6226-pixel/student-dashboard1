import { useState, useEffect, useRef } from "react";
import {
  Cloud, CloudRain, CloudSnow, Sun, CloudLightning,
  Wind, Droplets, Umbrella, Thermometer, Eye, MapPin, Search, X
} from "lucide-react";

interface WeatherData {
  temp: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  visibility: number;
  city: string;
}

interface ForecastDay {
  date: string;
  day: string;
  maxTemp: number;
  minTemp: number;
  condition: string;
}

interface GeoResult {
  display_name: string;
  lat: string;
  lon: string;
}

function getWeatherIcon(condition: string, size = 24) {
  const lower = condition.toLowerCase();
  if (lower.includes("rain") || lower.includes("drizzle")) return <CloudRain size={size} />;
  if (lower.includes("snow")) return <CloudSnow size={size} />;
  if (lower.includes("thunder") || lower.includes("lightning")) return <CloudLightning size={size} />;
  if (lower.includes("cloud")) return <Cloud size={size} />;
  return <Sun size={size} />;
}

function getWeatherSuggestion(condition: string, temp: number): string {
  const lower = condition.toLowerCase();
  if (lower.includes("rain") || lower.includes("drizzle")) return "It's rainy today — don't forget your umbrella!";
  if (lower.includes("thunder")) return "Thunderstorm alert! Stay indoors if possible.";
  if (lower.includes("snow")) return "Snowy conditions — wear warm boots and a heavy coat.";
  if (lower.includes("wind") || temp < 41) return "It's quite windy/cold — layer up before heading out.";
  if (temp > 86) return "It's hot outside! Stay hydrated and wear sunscreen.";
  if (lower.includes("cloud")) return "Cloudy skies today — might want a light jacket.";
  return "Nice weather today — great day to get some fresh air!";
}

function wmoCodeToCondition(code: number): string {
  if (code === 0) return "Clear sky";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code <= 49) return "Foggy";
  if (code <= 55) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  if (code <= 99) return "Thunderstorm";
  return "Unknown";
}

async function fetchWeatherByCoords(lat: number, lon: number): Promise<{ weather: WeatherData; forecast: ForecastDay[]; city: string }> {
  const [currentRes, forecastRes, geoRes] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,visibility,weather_code&wind_speed_unit=kmh&temperature_unit=fahrenheit`),
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3&temperature_unit=fahrenheit`),
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`),
  ]);
  const currentData = await currentRes.json();
  const forecastData = await forecastRes.json();
  const geoData = await geoRes.json();
  const city = geoData.address?.city || geoData.address?.town || geoData.address?.village || "Your Location";
  const code = currentData.current.weather_code;
  const weather: WeatherData = {
    temp: Math.round(currentData.current.temperature_2m),
    feelsLike: Math.round(currentData.current.apparent_temperature),
    condition: wmoCodeToCondition(code),
    humidity: currentData.current.relative_humidity_2m,
    windSpeed: Math.round(currentData.current.wind_speed_10m),
    visibility: Math.round((currentData.current.visibility || 10000) / 1000),
    city,
  };
  const forecast: ForecastDay[] = forecastData.daily.time.slice(1, 3).map((dateStr: string, i: number) => ({
    date: dateStr,
    day: i === 0 ? "Tomorrow" : new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" }),
    maxTemp: Math.round(forecastData.daily.temperature_2m_max[i + 1]),
    minTemp: Math.round(forecastData.daily.temperature_2m_min[i + 1]),
    condition: wmoCodeToCondition(forecastData.daily.weather_code[i + 1]),
  }));
  return { weather, forecast, city };
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GeoResult[]>([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const loadWeather = async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const { weather: w, forecast: f } = await fetchWeatherByCoords(lat, lon);
      setWeather(w);
      setForecast(f);
    } catch {
      setError("Could not load weather data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather(pos.coords.latitude, pos.coords.longitude),
        () => loadWeather(40.7128, -74.006)
      );
    } else {
      loadWeather(40.7128, -74.006);
    }
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=5`
      );
      const data: GeoResult[] = await res.json();
      setSearchResults(data);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const selectLocation = (result: GeoResult) => {
    setShowSearch(false);
    setSearchQuery("");
    setSearchResults([]);
    loadWeather(parseFloat(result.lat), parseFloat(result.lon));
  };

  if (loading) {
    return (
      <div className="bg-card border border-card-border rounded-xl p-5 animate-pulse">
        <div className="h-5 bg-muted rounded w-1/3 mb-4" />
        <div className="h-12 bg-muted rounded w-1/2 mb-3" />
        <div className="h-4 bg-muted rounded w-2/3" />
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-card border border-card-border rounded-xl p-5">
        <p className="text-muted-foreground text-sm">{error || "Weather unavailable"}</p>
        <button onClick={() => loadWeather(40.7128, -74.006)} className="text-xs text-primary mt-2 hover:underline">
          Retry
        </button>
      </div>
    );
  }

  const suggestion = getWeatherSuggestion(weather.condition, weather.temp);
  const isRainy = weather.condition.toLowerCase().includes("rain") || weather.condition.toLowerCase().includes("drizzle");

  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden shadow-sm">
      <div className="bg-primary p-5 text-primary-foreground">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <MapPin size={13} className="opacity-70 shrink-0" />
              <p className="text-sm font-medium opacity-90 truncate">{weather.city}</p>
              <button
                onClick={() => { setShowSearch(!showSearch); setSearchResults([]); setSearchQuery(""); }}
                data-testid="button-change-location"
                title="Change location"
                className="ml-1 opacity-70 hover:opacity-100 transition-opacity shrink-0"
              >
                <Search size={13} />
              </button>
            </div>
            <div className="flex items-end gap-3 mt-1">
              <span className="text-5xl font-light">{weather.temp}°</span>
              <span className="text-lg opacity-80 mb-2">{weather.condition}</span>
            </div>
            <p className="text-sm opacity-70 mt-1">Feels like {weather.feelsLike}°F</p>
          </div>
          <div className="opacity-80 mt-1 shrink-0">
            {getWeatherIcon(weather.condition, 48)}
          </div>
        </div>

        <div className="flex gap-4 mt-4 pt-4 border-t border-white/20 text-sm">
          <div className="flex items-center gap-1.5 opacity-80">
            <Droplets size={14} /><span>{weather.humidity}%</span>
          </div>
          <div className="flex items-center gap-1.5 opacity-80">
            <Wind size={14} /><span>{weather.windSpeed} km/h</span>
          </div>
          <div className="flex items-center gap-1.5 opacity-80">
            <Eye size={14} /><span>{weather.visibility} km</span>
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="p-3 border-b border-border bg-muted/30">
          <div className="flex gap-2">
            <input
              ref={searchRef}
              type="text"
              placeholder="Search city or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              autoFocus
              data-testid="input-location-search"
              className="flex-1 bg-card border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              onClick={handleSearch}
              disabled={searching}
              data-testid="button-search-location"
              className="px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              {searching ? "..." : <Search size={15} />}
            </button>
            <button
              onClick={() => { setShowSearch(false); setSearchResults([]); }}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <X size={15} />
            </button>
          </div>
          {searchResults.length > 0 && (
            <div className="mt-2 bg-card border border-border rounded-lg overflow-hidden shadow-lg">
              {searchResults.map((r, i) => (
                <button
                  key={i}
                  onClick={() => selectLocation(r)}
                  data-testid={`button-location-result-${i}`}
                  className="w-full text-left px-3 py-2.5 text-sm hover:bg-muted transition-colors border-b border-border last:border-0 truncate"
                >
                  {r.display_name}
                </button>
              ))}
            </div>
          )}
          {searchResults.length === 0 && searchQuery && !searching && (
            <p className="text-xs text-muted-foreground mt-2 px-1">Press Enter or click search</p>
          )}
        </div>
      )}

      <div className="p-4">
        <div className={`flex items-start gap-2.5 p-3 rounded-lg text-sm ${
          isRainy ? "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300" : "bg-secondary text-secondary-foreground"
        }`}>
          {isRainy ? <Umbrella size={16} className="mt-0.5 shrink-0" /> : <Thermometer size={16} className="mt-0.5 shrink-0" />}
          <span>{suggestion}</span>
        </div>

        {forecast.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Upcoming</p>
            <div className="space-y-2.5">
              {forecast.map((day) => (
                <div key={day.date} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-primary opacity-70">{getWeatherIcon(day.condition, 16)}</span>
                    <span className="text-sm font-medium">{day.day}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold">{day.maxTemp}°</span>
                    <span className="text-muted-foreground">{day.minTemp}°</span>
                    <span className="text-xs text-muted-foreground hidden sm:inline">{day.condition}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
