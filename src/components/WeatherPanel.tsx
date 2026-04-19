import { useState, useEffect } from 'react';
import { Cloud, Droplets, Wind, Thermometer, AlertTriangle, MapPin, RefreshCw } from 'lucide-react';
import { WeatherData } from '../types';
import { getWeatherData, KENYA_REGION_LIST } from '../services/weatherService';

export default function WeatherPanel() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [region, setRegion] = useState('nairobi');
  const [loading, setLoading] = useState(false);

  const fetchWeather = async (r: string) => {
    setLoading(true);
    try {
      const data = await getWeatherData(r);
      setWeather(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(region);
  }, [region]);

  const riskColor = weather?.diseaseRisk.startsWith('Very High')
    ? 'text-red-400 bg-red-500/10 border-red-500/30'
    : weather?.diseaseRisk.startsWith('High')
    ? 'text-orange-400 bg-orange-500/10 border-orange-500/30'
    : weather?.diseaseRisk.startsWith('Moderate')
    ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30'
    : 'text-green-400 bg-green-500/10 border-green-500/30';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-xl">Weather & Disease Risk</h2>
          <p className="text-gray-400 text-sm">Real-time agricultural weather for Kenya</p>
        </div>
        <button
          onClick={() => fetchWeather(region)}
          disabled={loading}
          className="w-9 h-9 bg-gray-800 border border-white/10 rounded-xl flex items-center justify-center text-gray-400 hover:text-white transition-all"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Region Selector */}
      <div className="flex items-center gap-2">
        <MapPin size={14} className="text-green-400 flex-shrink-0" />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-green-500"
        >
          {KENYA_REGION_LIST.map((r) => (
            <option key={r.key} value={r.key}>{r.name}</option>
          ))}
        </select>
      </div>

      {/* Weather Data */}
      {weather && (
        <>
          {/* Main Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-orange-900/30 to-orange-800/20 border border-orange-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Thermometer size={16} className="text-orange-400" />
                <span className="text-gray-400 text-xs">Temperature</span>
              </div>
              <p className="text-white font-bold text-3xl">{weather.temperature}°C</p>
              <p className="text-gray-400 text-xs mt-1">{weather.description}</p>
            </div>
            <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 border border-blue-500/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Droplets size={16} className="text-blue-400" />
                <span className="text-gray-400 text-xs">Humidity</span>
              </div>
              <p className="text-white font-bold text-3xl">{weather.humidity}%</p>
              <p className="text-gray-400 text-xs mt-1">{weather.precipitation}mm precip.</p>
            </div>
          </div>

          <div className="bg-gray-800/50 border border-white/5 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wind size={14} className="text-gray-400" />
              <span className="text-gray-400 text-sm">Wind Speed</span>
            </div>
            <span className="text-white font-medium">{weather.windSpeed} km/h</span>
          </div>

          {/* Disease Risk */}
          <div className={`border rounded-xl p-4 ${riskColor}`}>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={16} />
              <span className="font-semibold text-sm">Disease Pressure Index</span>
            </div>
            <p className="text-sm leading-relaxed">{weather.diseaseRisk}</p>
          </div>

          {/* Agricultural Advisories */}
          <div className="bg-gray-800/50 rounded-xl border border-white/5 p-4">
            <h4 className="text-white text-sm font-semibold mb-3 flex items-center gap-2">
              <Cloud size={14} className="text-green-400" />
              Agricultural Advisories
            </h4>
            <div className="space-y-2">
              {weather.humidity > 75 && (
                <div className="text-xs text-orange-300 bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-2">
                  🍄 <strong>High humidity alert:</strong> Fungal diseases like late blight and downy mildew are likely. Inspect crops daily.
                </div>
              )}
              {weather.temperature > 30 && (
                <div className="text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                  🌡️ <strong>Heat stress warning:</strong> Water crops early morning and evening. Watch for wilting.
                </div>
              )}
              {weather.temperature < 12 && (
                <div className="text-xs text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2">
                  🧊 <strong>Cool conditions:</strong> Risk of frost damage in highland areas. Protect seedlings.
                </div>
              )}
              {weather.precipitation > 10 && (
                <div className="text-xs text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2">
                  🌧️ <strong>Heavy rainfall:</strong> Good for soil moisture but watch for waterlogging and soil-borne diseases.
                </div>
              )}
              {weather.windSpeed > 30 && (
                <div className="text-xs text-yellow-300 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2">
                  💨 <strong>High winds:</strong> Delay spraying operations. Secure young plants and greenhouses.
                </div>
              )}
              <div className="text-xs text-green-300 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
                📍 <strong>Powered by Open-Meteo</strong> – Real-time weather data, no API key required.
              </div>
            </div>
          </div>

          {/* Seasonal Calendar */}
          <div className="bg-gray-800/50 rounded-xl border border-white/5 p-4">
            <h4 className="text-white text-sm font-semibold mb-3">Kenya Planting Calendar</h4>
            <div className="space-y-2">
              {[
                { crop: 'Maize', season: 'Long rains: Mar–Jul | Short rains: Oct–Jan', status: 'active' },
                { crop: 'Tomatoes', season: 'Year-round in highlands', status: 'active' },
                { crop: 'Tea', season: 'Harvest year-round', status: 'active' },
                { crop: 'Coffee', season: 'Main harvest: Oct–Dec', status: 'upcoming' },
                { crop: 'Potatoes', season: 'Plant: Jan–Feb | Aug–Sep', status: 'upcoming' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-white font-medium w-20">{item.crop}</span>
                  <span className="text-gray-400 flex-1">{item.season}</span>
                  <span className={`px-2 py-0.5 rounded-full ${item.status === 'active' ? 'bg-green-500/20 text-green-300' : 'bg-gray-700 text-gray-400'}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {loading && !weather && (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw size={24} className="text-green-400 animate-spin" />
            <p className="text-gray-400 text-sm">Fetching weather data...</p>
          </div>
        </div>
      )}
    </div>
  );
}
