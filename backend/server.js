const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const weatherCache = {};
const CACHE_DURATION = 5 * 60 * 1000; 

const API_KEY = '8e1f1d0b66f37260e02fb8814ea45f7a'; 

const shouldThrowError = () => Math.random() < 0.3;

app.get('/api/weather', async (req, res) => {
  try {
    const { city } = req.query;

    if (!city) {
      return res.status(400).json({ error: 'City parameter is required' });
    }

  
    if (shouldThrowError()) {
      console.log(`Simulated 500 error for city: ${city}`);
      return res.status(500).json({ error: 'Oops, try again' });
    }

    const cityLower = city.toLowerCase();
    const now = Date.now();

 
    if (weatherCache[cityLower]) {
      const cached = weatherCache[cityLower];
      const age = now - cached.timestamp;

      if (age < CACHE_DURATION) {
        console.log(`Serving cached data for ${city} (age: ${Math.round(age/1000)}s)`);
        return res.json({
          ...cached.data,
          cached: true,
          cacheAge: Math.round(age / 1000)
        });
      }
    }
 
   
    console.log(`Fetching fresh data for ${city}`);
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          q: city,
          appid: API_KEY,
          units: 'metric' 
        }
      }
    );

    const weatherData = {
      city: response.data.name,
      country: response.data.sys.country,
      temperature: Math.round(response.data.main.temp),
      feelsLike: Math.round(response.data.main.feels_like),
      description: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      humidity: response.data.main.humidity,
      windSpeed: response.data.wind.speed,
      cached: false
    };

  
    weatherCache[cityLower] = {
      data: weatherData,
      timestamp: now
    };

    res.json(weatherData);

  } catch (error) {
    console.error('Error fetching weather:', error.message);
    
    if (error.response?.status === 404) {
      return res.status(404).json({ error: 'City not found' });
    }
    
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});


app.get('/health', (req, res) => {
  res.json({ status: 'ok', cache_size: Object.keys(weatherCache).length });
});

app.listen(PORT, () => {
  console.log(`Weather API server running!!!!!! on http://localhost:${PORT}`);

});