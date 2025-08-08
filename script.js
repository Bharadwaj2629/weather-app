class WeatherApp {
    constructor() {
        // Replace with your OpenWeather API key
        this.API_KEY = '32c395d3116ca5e63436f0dedc8d11f4';
        this.BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
        this.isCelsius = true;
        this.currentWeatherData = null;
        this.init();
    }

    init() {
        this.bindEvents();
        // Load default city (London) on startup
        this.searchWeather('London');
    }

    bindEvents() {
        const searchBtn = document.getElementById('searchBtn');
        const cityInput = document.getElementById('cityInput');
        const unitToggle = document.getElementById('unitToggle');

        searchBtn.addEventListener('click', () => this.handleSearch());
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });
        unitToggle.addEventListener('click', () => this.toggleUnits());
    }

    handleSearch() {
        const city = document.getElementById('cityInput').value.trim();
        if (city) {
            this.searchWeather(city);
        } else {
            this.showError('Please enter a city name');
        }
    }

    async searchWeather(city) {
        this.showLoading(true);
        this.hideError();
        this.hideWeatherCard();

        try {
            const units = this.isCelsius ? 'metric' : 'imperial';
            const url = `${this.BASE_URL}?q=${encodeURIComponent(city)}&appid=${this.API_KEY}&units=${units}`;
            
            const response = await fetch(url);

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`City "${city}" not found. Please check the spelling.`);
                } else if (response.status === 401) {
                    throw new Error('Invalid API key. Please check your OpenWeather API key.');
                } else {
                    throw new Error('Failed to fetch weather data. Please try again.');
                }
            }

            const data = await response.json();
            this.currentWeatherData = data;
            this.displayWeather(data);
            this.clearSearchInput();
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }

    displayWeather(data) {
        const tempUnit = this.isCelsius ? '°C' : '°F';
        const windUnit = this.isCelsius ? 'm/s' : 'mph';

        // Update DOM elements
        document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
        document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}${tempUnit}`;
        document.getElementById('description').textContent = data.weather[0].description;
        document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}${tempUnit}`;
        document.getElementById('humidity').textContent = `${data.main.humidity}%`;
        document.getElementById('windSpeed').textContent = `${Math.round(data.wind.speed)} ${windUnit}`;

        this.showWeatherCard();
        this.updateToggleButton();
    }

    toggleUnits() {
        if (!this.currentWeatherData) return;
        
        this.isCelsius = !this.isCelsius;
        // Re-fetch data with new units
        this.searchWeather(this.currentWeatherData.name);
    }

    updateToggleButton() {
        const button = document.getElementById('unitToggle');
        button.textContent = this.isCelsius ? 'Switch to °F' : 'Switch to °C';
    }

    clearSearchInput() {
        document.getElementById('cityInput').value = '';
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        loading.className = show ? 'loading show' : 'loading';
    }

    showError(message) {
        const error = document.getElementById('error');
        error.textContent = message;
        error.className = 'error show';
    }

    hideError() {
        const error = document.getElementById('error');
        error.className = 'error';
    }

    showWeatherCard() {
        const card = document.getElementById('weatherCard');
        card.className = 'weather-card show';
    }

    hideWeatherCard() {
        const card = document.getElementById('weatherCard');
        card.className = 'weather-card';
    }
}

// Initialize the weather app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});