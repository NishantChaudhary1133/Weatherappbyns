import { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Droplets, 
  Wind, 
  Thermometer, 
  AlertCircle, 
  RefreshCw 
} from 'lucide-react';
import './App.css';

function App() {
  
  
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [debouncedCity, setDebouncedCity] = useState('');
  

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCity(city);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [city]);
  
  
  useEffect(() => {
    if (debouncedCity.trim().length > 2) {
      fetchWeather(debouncedCity);
    }
  }, [debouncedCity]);
  

  
  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `http://localhost:3001/api/weather?city=${encodeURIComponent(cityName)}`
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch weather');
      }
      
      const data = await response.json();
      setWeather(data);
      
    } catch (err) {
      setError(err.message);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };
  

  
  const handleRetry = () => {
    if (debouncedCity.trim()) {
      fetchWeather(debouncedCity);
    }
  };
  
 
  
  const getWeatherIconUrl = (icon) => {
    return `https://openweathermap.org/img/wn/${icon}@4x.png`;
  };

  return (
    <div className="app-container">
      <div className="content-wrapper">
        
      
        <header className="app-header">
          <h1 className="app-title">Weather Smart</h1>
          <p className="app-subtitle">
            Real-time weather with intelligent caching by nishant
          </p>
        </header>
        
     
        <section className="search-section">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search for a city..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="search-input"
            />
          </div>
          
       
          {loading && (
            <div className="loading-container">
              <RefreshCw className="loading-spinner" size={20} />
              <span>Loading weather data...</span>
            </div>
          )}
        </section>
        
    
        {error && (
          <section className="error-container">
            <div className="error-content">
              <AlertCircle className="error-icon" size={24} />
              <div className="error-details">
                <h3 className="error-title">Error</h3>
                <p className="error-message">{error}</p>
                <button onClick={handleRetry} className="retry-button">
                  <RefreshCw size={16} />
                  Retry
                </button>
              </div>
            </div>
          </section>
        )}
        
      
        {weather && !loading && (
          <article className="weather-card">
            
          
            <div className="weather-header">
              <div className="weather-header-content">
                <div className="location-info">
                  <MapPin className="location-icon" size={24} />
                  <div>
                    <h2 className="city-name">{weather.city}</h2>
                    <p className="country-code">{weather.country}</p>
                  </div>
                </div>
                
                {weather.cached && (
                  <div className="cache-badge">
                    Cached ({weather.cacheAge}s ago)
                  </div>
                )}
              </div>
            </div>
            
        
            <div className="weather-content">
              <div className="weather-main">
                <div className="weather-icon-temp">
                  <img
                    src={getWeatherIconUrl(weather.icon)}
                    alt={weather.description}
                    className="weather-icon"
                  />
                  <div>
                    <div className="temperature-display">
                      {weather.temperature}°C
                    </div>
                    <div className="weather-description">
                      {weather.description}
                    </div>
                  </div>
                </div>
              </div>
              
        
              <div className="weather-details">
            
                <div className="weather-detail-card">
                  <div className="detail-header">
                    <Thermometer className="detail-icon" size={20} />
                    <span className="detail-label">Feels Like</span>
                  </div>
                  <div className="detail-value">
                    {weather.feelsLike}°C
                  </div>
                </div>
                
            
                <div className="weather-detail-card">
                  <div className="detail-header">
                    <Droplets className="detail-icon" size={20} />
                    <span className="detail-label">Humidity</span>
                  </div>
                  <div className="detail-value">
                    {weather.humidity}%
                  </div>
                </div>
                
              
                <div className="weather-detail-card">
                  <div className="detail-header">
                    <Wind className="detail-icon" size={20} />
                    <span className="detail-label">Wind Speed</span>
                  </div>
                  <div className="detail-value">
                    {weather.windSpeed} m/s
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}
        
        
        {!weather && !loading && !error && (
          <div className="empty-state">
            <Search size={48} />
            <p>Enter a city name to get started</p>
          </div>
        )}
        
      </div>
    </div>
  );
}

export default App;