// Indian states and their capitals
const indianStates = {
  'Andhra Pradesh': 'Amaravati',
  'Arunachal Pradesh': 'Itanagar',
  'Assam': 'Dispur',
  'Bihar': 'Patna',
  'Chhattisgarh': 'Raipur',
  'Goa': 'Panaji',
  'Gujarat': 'Gandhinagar',
  'Haryana': 'Chandigarh',
  'Himachal Pradesh': 'Shimla',
  'Jharkhand': 'Ranchi',
  'Karnataka': 'Bangalore',
  'Kerala': 'Thiruvananthapuram',
  'Madhya Pradesh': 'Bhopal',
  'Maharashtra': 'Mumbai',
  'Manipur': 'Imphal',
  'Meghalaya': 'Shillong',
  'Mizoram': 'Aizawl',
  'Nagaland': 'Kohima',
  'Odisha': 'Bhubaneswar',
  'Punjab': 'Chandigarh',
  'Rajasthan': 'Jaipur',
  'Sikkim': 'Gangtok',
  'Tamil Nadu': 'Chennai',
  'Telangana': 'Hyderabad',
  'Tripura': 'Agartala',
  'Uttar Pradesh': 'Lucknow',
  'Uttarakhand': 'Dehradun',
  'West Bengal': 'Kolkata',
  'Delhi': 'New Delhi',
  'Jammu and Kashmir': 'Srinagar',
  'Ladakh': 'Leh',
  'Puducherry': 'Puducherry',
  'Chandigarh': 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu': 'Daman',
  'Lakshadweep': 'Kavaratti',
  'Andaman and Nicobar Islands': 'Port Blair'
};

// Populate state dropdown
const stateSelect = document.getElementById('stateSelect');
Object.keys(indianStates).sort().forEach(state => {
  const option = document.createElement('option');
  option.value = indianStates[state];
  option.textContent = state;
  stateSelect.appendChild(option);
});

// Get weather emoji based on condition
function getWeatherEmoji(condition) {
  const conditionLower = condition.toLowerCase();
  if (conditionLower.includes('clear') || conditionLower.includes('sunny')) return '☀️';
  if (conditionLower.includes('cloud')) return '☁️';
  if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) return '🌧️';
  if (conditionLower.includes('thunder') || conditionLower.includes('storm')) return '⛈️';
  if (conditionLower.includes('snow')) return '❄️';
  if (conditionLower.includes('mist') || conditionLower.includes('fog') || conditionLower.includes('haze')) return '🌫️';
  return '🌤️';
}

// Fetch weather data from Open-Meteo API (free, no API key needed)
async function getWeatherData(city) {
  try {
    // First, get coordinates using geocoding
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error('City not found');
    }

    const location = geoData.results[0];
    const lat = location.latitude;
    const lon = location.longitude;

    // Get weather data
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&timezone=Asia/Kolkata`
    );
    const weatherData = await weatherResponse.json();

    // Convert weather code to description
    const weatherCode = weatherData.current.weather_code;
    const weatherDescription = getWeatherDescription(weatherCode);

    return {
      city: location.name,
      country: location.country,
      state: location.admin1 || '',
      temp: Math.round(weatherData.current.temperature_2m),
      feels_like: Math.round(weatherData.current.apparent_temperature),
      humidity: weatherData.current.relative_humidity_2m,
      wind_speed: Math.round(weatherData.current.wind_speed_10m),
      wind_direction: weatherData.current.wind_direction_10m,
      description: weatherDescription,
      precipitation: weatherData.current.precipitation
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    throw error;
  }
}

// Convert WMO weather code to description
function getWeatherDescription(code) {
  const weatherCodes = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
  };
  return weatherCodes[code] || 'Unknown';
}

// Get wind direction
function getWindDirection(degrees) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

// Display weather card
function createWeatherCard(data, animate = false) {
  const emoji = getWeatherEmoji(data.description);
  const windDir = getWindDirection(data.wind_direction);

  return `
    <div class="weather-card${animate ? ' animate-in' : ''}">
      <div class="city-name">
        <span>${data.city}${data.state ? ', ' + data.state : ''}</span>
        <span>${emoji}</span>
      </div>
      <div class="temp-main">${data.temp}°C</div>
      <div class="condition">${data.description}</div>
      
      <div class="weather-details">
        <div class="detail-item">
          <div class="detail-label">Feels Like</div>
          <div class="detail-value">${data.feels_like}°C</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Humidity</div>
          <div class="detail-value">${data.humidity}%</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Wind Speed</div>
          <div class="detail-value">${data.wind_speed} km/h ${windDir}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Precipitation</div>
          <div class="detail-value">${data.precipitation} mm</div>
        </div>
      </div>
    </div>
  `;
}

// Search weather
async function searchWeather() {
  const city = document.getElementById('cityInput').value.trim();
  const selectedCapital = document.getElementById('stateSelect').value;

  const searchCity = city || selectedCapital;

  if (!searchCity) {
    alert('Please enter a city name or select a state');
    return;
  }

  const resultsDiv = document.getElementById('weatherResults');
  resultsDiv.innerHTML = '<div class="loading">🔍 Fetching weather data...</div>';

  try {
    const data = await getWeatherData(searchCity);
    resultsDiv.innerHTML = `
      <div class="weather-grid">
        ${createWeatherCard(data)}
      </div>
      <div class="timestamp">Last updated: ${new Date().toLocaleString('en-IN')}</div>
    `;
  } catch (error) {
    resultsDiv.innerHTML = `
      <div class="error">
        ❌ Unable to fetch weather data for "${searchCity}"<br>
        Please check the city name and try again.
      </div>
    `;
  }
}

// Quick search
function quickSearch(city) {
  document.getElementById('cityInput').value = city;
  searchWeather();
}

// Load all state capitals
async function loadAllStates() {
  const resultsDiv = document.getElementById('weatherResults');
  resultsDiv.innerHTML = '<div class="loading">🔍 Loading weather data for all state capitals... This may take a moment.</div>';

  const weatherData = [];
  const cities = Object.values(indianStates);

  // Fetch weather data for all cities with delay to avoid rate limiting
  for (let i = 0; i < cities.length; i++) {
    try {
      const data = await getWeatherData(cities[i]);
      weatherData.push(data);

      // Update display progressively - existing cards without animation, new card with animation
      const existingCards = weatherData.slice(0, -1).map(d => createWeatherCard(d, false)).join('');
      const newCard = createWeatherCard(weatherData[weatherData.length - 1], true);

      resultsDiv.innerHTML = `
        <div class="loading">Loading ${i + 1}/${cities.length} cities...</div>
        <div class="weather-grid">
          ${existingCards}${newCard}
        </div>
      `;

      // Add small delay between requests
      if (i < cities.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    } catch (error) {
      console.error(`Error loading ${cities[i]}:`, error);
    }
  }

  resultsDiv.innerHTML = `
    <div class="state-header">All State Capitals - Current Weather</div>
    <div class="weather-grid">
      ${weatherData.map(d => createWeatherCard(d, false)).join('')}
    </div>
    <div class="timestamp">Last updated: ${new Date().toLocaleString('en-IN')}</div>
  `;
}

// Enter key support
document.getElementById('cityInput').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') {
    searchWeather();
  }
});

// Load initial data
window.addEventListener('load', () => {
  quickSearch('Mumbai');
});
