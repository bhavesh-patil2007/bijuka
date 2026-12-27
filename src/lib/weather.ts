import type { Language } from './i18n';

export interface DistrictCoords {
  id: string;
  district: string;
  state: string;
  lat: number;
  lon: number;
}

export const DISTRICTS: DistrictCoords[] = [
  { id: 'pune', district: 'Pune', state: 'Maharashtra', lat: 18.5204, lon: 73.8567 },
  { id: 'nashik', district: 'Nashik', state: 'Maharashtra', lat: 19.9975, lon: 73.7898 },
  { id: 'nagpur', district: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lon: 79.0882 },
  { id: 'chhatrapati-sambhajinagar', district: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', lat: 19.8762, lon: 75.3433 },
  { id: 'kolhapur', district: 'Kolhapur', state: 'Maharashtra', lat: 16.705, lon: 74.2433 },
  { id: 'indore', district: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lon: 75.8577 },
  { id: 'ludhiana', district: 'Ludhiana', state: 'Punjab', lat: 30.901, lon: 75.8573 },
  { id: 'lucknow', district: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lon: 80.9462 },
  { id: 'patna', district: 'Patna', state: 'Bihar', lat: 25.5941, lon: 85.1376 },
  { id: 'bengaluru-rural', district: 'Bengaluru Rural', state: 'Karnataka', lat: 13.2846, lon: 77.6078 },
];

export interface WeatherAdvisory {
  district: string;
  state: string;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  precipitationMm: number;
  weatherCode: number;
  fetchedAt: string;
  source: string;
  advisory: string;
}

function buildAdvisory(temp: number, humidity: number, wind: number, rain: number, lang: Language): string {
  const alerts: Record<Language, string[]> = { en: [], hi: [], mr: [] };

  if (rain > 2) {
    alerts.en.push('Rain expected/occurring: postpone foliar pesticide sprays and ensure field drainage.');
    alerts.hi.push('बारिश की संभावना: कीटनाशक छिड़काव स्थगित करें और खेत में जल निकासी सुनिश्चित करें।');
    alerts.mr.push('पावसाची शक्यता: कीटकनाशक फवारणी पुढे ढकला आणि शेतात पाण्याचा निचरा करा.');
  } else {
    alerts.en.push('Dry conditions: schedule light irrigation in early morning or evening to reduce evaporation.');
    alerts.hi.push('मौसम शुष्क: वाष्पीकरण कम करने के लिए सुबह जल्दी या शाम को हल्की सिंचाई करें।');
    alerts.mr.push('कोरडे हवामान: बाष्पीभवन कमी करण्यासाठी सकाळी लवकर किंवा संध्याकाळी हलके पाणी द्या.');
  }

  if (wind > 18) {
    alerts.en.push('High wind speed: avoid spraying to prevent chemical drift.');
    alerts.hi.push('तेज हवा: दवा के बहाव से बचने के लिए छिड़काव न करें।');
    alerts.mr.push('जोरदार वारा: औषधाचे वहन टाळण्यासाठी फवारणी करू नका.');
  }

  if (humidity > 78 && temp >= 20 && temp <= 32) {
    alerts.en.push('Elevated humidity: monitor crops closely for fungal blight/mildew symptoms.');
    alerts.hi.push('अधिक नमी: फसलों में फफूंद जनित रोगों के लक्षणों की निगरानी रखें।');
    alerts.mr.push('जास्त आर्द्रता: पिकांवरील बुरशीजन्य रोगांच्या लक्षणांवर लक्ष ठेवा.');
  }

  if (temp >= 36) {
    alerts.en.push('Heat stress risk: apply mulching and avoid midday transplanting.');
    alerts.hi.push('अधिक गर्मी: मल्चिंग का उपयोग करें और दोपहर में रोपाई से बचें।');
    alerts.mr.push('उष्णतेचा ताण: आच्छादन (मल्चिंग) वापरा आणि दुपारी लागवड टाळा.');
  }

  return alerts[lang].join(' ');
}

export async function fetchLiveWeatherAdvisory(
  districtId: string,
  lang: Language
): Promise<WeatherAdvisory> {
  const loc = DISTRICTS.find((d) => d.id === districtId) || DISTRICTS[0];
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FKolkata`;

  const res = await fetch(url, {
    next: { revalidate: 600 },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) {
    throw new Error(`Weather API failed with status ${res.status}`);
  }
  const data = await res.json();
  const c = data.current || {};
  const temp = Number(c.temperature_2m ?? 28);
  const humidity = Number(c.relative_humidity_2m ?? 55);
  const wind = Number(c.wind_speed_10m ?? 10);
  const rain = Number(c.precipitation ?? 0);
  const code = Number(c.weather_code ?? 0);

  return {
    district: loc.district,
    state: loc.state,
    temperatureC: Math.round(temp * 10) / 10,
    humidityPct: Math.round(humidity),
    windKmh: Math.round(wind * 10) / 10,
    precipitationMm: Math.round(rain * 10) / 10,
    weatherCode: code,
    fetchedAt: c.time ? `${c.time} IST` : new Date().toISOString(),
    source: 'Open-Meteo Live Weather Feed (Agromet advisory synthesized; IMD district integration planned per FR-009)',
    advisory: buildAdvisory(temp, humidity, wind, rain, lang),
  };
}
