import { WeatherData } from '../types';

// Using Open-Meteo - completely free, no API key needed
const KENYA_REGIONS: Record<string, { lat: number; lon: number; name: string }> = {
  nairobi: { lat: -1.2921, lon: 36.8219, name: 'Nairobi' },
  meru: { lat: 0.0467, lon: 37.6493, name: 'Meru' },
  nakuru: { lat: -0.3031, lon: 36.0800, name: 'Nakuru' },
  kisumu: { lat: -0.0917, lon: 34.7680, name: 'Kisumu' },
  eldoret: { lat: 0.5143, lon: 35.2698, name: 'Eldoret' },
  mombasa: { lat: -4.0435, lon: 39.6682, name: 'Mombasa' },
  nyeri: { lat: -0.4167, lon: 36.9500, name: 'Nyeri' },
  thika: { lat: -1.0332, lon: 37.0693, name: 'Thika' },
  nyamira: { lat: -0.5667, lon: 34.9340, name: 'Nyamira' },
  machakos: { lat: -1.5177, lon: 37.2634, name: 'Machakos' },
};

export const getWeatherData = async (region: string = 'nairobi'): Promise<WeatherData> => {
  const loc = KENYA_REGIONS[region.toLowerCase()] || KENYA_REGIONS.nairobi;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&timezone=Africa%2FNairobi`;

    const response = await fetch(url);
    const data = await response.json();
    const current = data.current;

    const humidity = current.relative_humidity_2m;
    const temp = current.temperature_2m;
    const precip = current.precipitation;

    // Calculate disease risk based on weather
    let diseaseRisk = 'Low';
    if (humidity > 80 && temp > 18 && temp < 30) {
      diseaseRisk = 'Very High – Fungal disease conditions';
    } else if (humidity > 70 && temp > 15) {
      diseaseRisk = 'High – Monitor crops closely';
    } else if (humidity > 60) {
      diseaseRisk = 'Moderate – Some disease pressure';
    } else {
      diseaseRisk = 'Low – Favorable conditions';
    }

    return {
      temperature: Math.round(temp * 10) / 10,
      humidity: Math.round(humidity),
      windSpeed: Math.round(current.wind_speed_10m * 10) / 10,
      description: getWeatherDescription(current.weather_code),
      precipitation: Math.round(precip * 10) / 10,
      diseaseRisk,
    };
  } catch {
    // Return mock data if API fails
    return {
      temperature: 22,
      humidity: 65,
      windSpeed: 12,
      description: 'Partly Cloudy',
      precipitation: 0,
      diseaseRisk: 'Moderate – Some disease pressure',
    };
  }
};

const getWeatherDescription = (code: number): string => {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 9) return 'Foggy';
  if (code <= 19) return 'Drizzle';
  if (code <= 29) return 'Rain';
  if (code <= 39) return 'Snow';
  if (code <= 49) return 'Fog';
  if (code <= 59) return 'Drizzle';
  if (code <= 69) return 'Rain';
  if (code <= 79) return 'Snow';
  if (code <= 84) return 'Rain Showers';
  if (code <= 94) return 'Thunderstorm';
  return 'Severe Storm';
};

export const KENYA_REGION_LIST = Object.entries(KENYA_REGIONS).map(([key, val]) => ({
  key,
  name: val.name,
}));
