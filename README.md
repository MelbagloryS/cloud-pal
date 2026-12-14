# Cloud Pal | Weather App

A cute weather app built with plain HTML, CSS and JavaScript. Search for any city to see its current temperature, humidity and a 5-day forecast. A cloud mascot changes its face to match the weather.

**Live app:** https://melbaglorys.github.io/cloud-pal/

## Features

- Search any city and see the temperature (°C), weather description and humidity
- 5-day forecast with the high and low temperature for each day
- A friendly error message when the city name is wrong
- Last 5 searches saved in the browser, click one to search it again
- Mascot mood changes for clear, cloudy, rain, storm and snow weather
- Responsive layout that works on phones and laptops

## How the API call works

The app uses the free [OpenWeatherMap](https://openweathermap.org/api) API. One search makes **three API calls**:

**1. Geocoding API: city name to coordinates**

```
https://api.openweathermap.org/geo/1.0/direct?q=Chennai&limit=1&appid=YOUR_API_KEY
```

The weather endpoints work best with latitude and longitude, so the app first converts the city name into coordinates. If the city does not exist, this call returns an **empty list**, and the app shows the error message "Oops! I could not find a city...".

**2. Current weather API**

```
https://api.openweathermap.org/data/2.5/weather?lat=13.08&lon=80.27&units=metric&appid=YOUR_API_KEY
```

Returns the current temperature (`main.temp`), humidity (`main.humidity`) and weather description (`weather[0].description`).

**3. 5-day forecast API**

```
https://api.openweathermap.org/data/2.5/forecast?lat=13.08&lon=80.27&units=metric&appid=YOUR_API_KEY
```

Returns one entry for every 3 hours over 5 days. The app groups these entries by date and takes the highest and lowest temperature of each day.

Calls 2 and 3 are sent at the same time with `Promise.all`, so the results appear faster.

**Parts of every request**

| Part | Meaning |
|---|---|
| `q` | The city name typed by the user |
| `lat`, `lon` | Latitude and longitude of the city |
| `units=metric` | Temperature in °C instead of Kelvin |
| `appid` | My API key |

**Status codes the app handles**

| Result | What the app does |
|---|---|
| Empty list from Geocoding | Shows a "city not found" message |
| 401 Unauthorized | Shows a message that the API key is not working (new keys can take a few hours to activate) |
| Network failure or any other error | Shows a "something went wrong" message |

## Last 5 searches

Every successful search saves the city name in the browser's `localStorage`. Only the 5 most recent cities are kept, and searching the same city again moves it to the front instead of adding a duplicate.

## Folder structure

```
├── index.html   page structure
├── style.css    styles and mascot moods
├── app.js       search, API calls and display
└── README.md
```

## Run it locally

1. Clone the repository:
   ```bash
   git clone https://github.com/MelbagloryS/cloud-pal.git
   ```
2. Get a free API key from [openweathermap.org](https://openweathermap.org/api).
3. Open `app.js` and replace `PASTE-YOUR-OPENWEATHERMAP-KEY` with your key.
4. Open `index.html` in a browser (or use the Live Server extension in VS Code).

## Built with

- HTML5, CSS3 (custom properties, Grid, Flexbox)
- JavaScript (`fetch`, `async/await`, `Promise.all`, `localStorage`)
- OpenWeatherMap Geocoding, Current Weather and 5-day Forecast APIs
- Google Fonts: Fredoka and Nunito
- GitHub Pages for hosting

## Author

**Mohana Prasath J**

- GitHub: [MelbagolryS](https://github.com/MelbagloryS)
- LinkedIn: [Melbaglory S](https://www.linkedin.com/in/melbaglory-s-384571386/)