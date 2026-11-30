"use strict";

// BUTTON 1: Update the inspiration message.

const inspirationButton = document.querySelector("#inspire-button");
const inspirationMessage = document.querySelector("#inspiration-message");

const inspirationIdeas = [
  "Small experiments lead to big discoveries.",
  "Every expert was once a beginner.",
  "Debugging is detective work with a keyboard.",
  "Build it, test it, learn from it, improve it.",
  "Progress beats perfection. Keep going."
];

let inspirationIndex = 0;

inspirationButton.addEventListener("click", () => {
  inspirationIndex =
    (inspirationIndex + 1) % inspirationIdeas.length;

  inspirationMessage.textContent =
    inspirationIdeas[inspirationIndex];
});


// BUTTON 2: Change the displayed quote.

const quoteButton = document.querySelector("#quote-button");
const quoteText = document.querySelector("#quote-text");
const quoteAuthor = document.querySelector("#quote-author");

const quotes = [
  {
    text: '"The secret of getting ahead is getting started."',
    author: "— Mark Twain (attributed)"
  },
  {
    text: '"Great things are done by a series of small things brought together."',
    author: "— Vincent van Gogh"
  },
  {
    text: '"It always seems impossible until it is done."',
    author: "— Nelson Mandela (attributed)"
  },
  {
    text: '"The best way to learn is by doing."',
    author: "— A useful developer motto"
  }
];

let quoteIndex = 0;

quoteButton.addEventListener("click", () => {
  quoteIndex = (quoteIndex + 1) % quotes.length;

  quoteText.textContent = quotes[quoteIndex].text;
  quoteAuthor.textContent = quotes[quoteIndex].author;
});


// LIVE STYLING: Change the accent color as the user types.

const root = document.documentElement;
const accentInput = document.querySelector("#accent-input");
const colorSwatch = document.querySelector("#color-swatch");
const colorFeedback = document.querySelector("#color-feedback");

function applyAccentColor(colorValue) {
  const probe = document.createElement("span").style;

  probe.color = colorValue.trim();

  if (!colorValue.trim() || !probe.color) {
    colorFeedback.textContent =
      "Color not recognized. Try a color name or hex code.";

    colorFeedback.style.color = "#fda4af";
    return;
  }

  const normalizedColor = probe.color;

  root.style.setProperty("--accent", normalizedColor);
  colorSwatch.style.backgroundColor = normalizedColor;

  colorFeedback.textContent =
    `Current accent: ${colorValue.trim()}`;

  colorFeedback.style.color = "var(--muted)";

  // Convert the selected color into RGB values for CSS effects.

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  context.fillStyle = normalizedColor;

  const hexColor = context.fillStyle;

  let red = 167;
  let green = 139;
  let blue = 250;

  if (hexColor.startsWith("#")) {
    let hex = hexColor.slice(1);

    if (hex.length === 3) {
      hex = hex
        .split("")
        .map(character => character + character)
        .join("");
    }

    if (hex.length === 6) {
      red = parseInt(hex.slice(0, 2), 16);
      green = parseInt(hex.slice(2, 4), 16);
      blue = parseInt(hex.slice(4, 6), 16);
    }
  }

  root.style.setProperty(
    "--accent-rgb",
    `${red}, ${green}, ${blue}`
  );
}

accentInput.addEventListener("input", () => {
  applyAccentColor(accentInput.value);
});

document.querySelectorAll(".color-preset").forEach(button => {
  button.addEventListener("click", () => {
    accentInput.value = button.dataset.color;
    applyAccentColor(accentInput.value);
  });
});


// DYNAMIC LIST: Add, complete, and remove learning goals.

const goalForm = document.querySelector("#goal-form");
const goalInput = document.querySelector("#goal-input");
const goalList = document.querySelector("#goal-list");
const listCount = document.querySelector("#list-count");

function updateGoalCount() {
  const goals = Array.from(
    goalList.querySelectorAll(".goal-item")
  );

  const completedGoals = goals.filter(goal => {
    return goal.querySelector("input[type='checkbox']").checked;
  }).length;

  listCount.textContent =
    `${completedGoals} of ${goals.length} goals complete`;
}

function createGoalItem(goalText) {
  const listItem = document.createElement("li");
  listItem.className = "goal-item";

  const goalLabel = document.createElement("label");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";

  const goalSpan = document.createElement("span");
  goalSpan.textContent = goalText;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-goal";
  removeButton.textContent = "×";

  removeButton.setAttribute(
    "aria-label",
    `Remove ${goalText}`
  );

  goalLabel.appendChild(checkbox);
  goalLabel.appendChild(goalSpan);

  listItem.appendChild(goalLabel);
  listItem.appendChild(removeButton);

  // Required dynamic DOM insertion.
  goalList.appendChild(listItem);
}

goalForm.addEventListener("submit", event => {
  event.preventDefault();

  const goalText = goalInput.value.trim();

  if (!goalText) {
    goalInput.focus();
    return;
  }

  createGoalItem(goalText);

  goalInput.value = "";
  goalInput.focus();

  updateGoalCount();
});

// Handle checkbox changes for both existing and new goals.

goalList.addEventListener("change", event => {
  if (event.target.matches("input[type='checkbox']")) {
    const listItem = event.target.closest(".goal-item");

    listItem.classList.toggle(
      "completed",
      event.target.checked
    );

    updateGoalCount();
  }
});

// Handle removal for both existing and new goals.

goalList.addEventListener("click", event => {
  const removeButton = event.target.closest(".remove-goal");

  if (removeButton) {
    removeButton.closest(".goal-item").remove();
    updateGoalCount();
  }
});

updateGoalCount();


// WEATHER API: Use Open-Meteo to retrieve current weather.

const weatherForm = document.querySelector("#weather-form");
const cityInput = document.querySelector("#city-input");
const weatherResult = document.querySelector("#weather-result");

function getWeatherDescription(code) {
  const descriptions = {
    0: ["Clear sky", "☀"],
    1: ["Mainly clear", "🌤"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁"],
    45: ["Fog", "🌫"],
    48: ["Rime fog", "🌫"],
    51: ["Light drizzle", "🌦"],
    53: ["Drizzle", "🌦"],
    55: ["Heavy drizzle", "🌧"],
    56: ["Freezing drizzle", "🌧"],
    57: ["Heavy freezing drizzle", "🌧"],
    61: ["Light rain", "🌦"],
    63: ["Rain", "🌧"],
    65: ["Heavy rain", "🌧"],
    66: ["Freezing rain", "🌧"],
    67: ["Heavy freezing rain", "🌧"],
    71: ["Light snow", "🌨"],
    73: ["Snow", "🌨"],
    75: ["Heavy snow", "❄"],
    77: ["Snow grains", "🌨"],
    80: ["Rain showers", "🌦"],
    81: ["Rain showers", "🌧"],
    82: ["Heavy rain showers", "⛈"],
    85: ["Snow showers", "🌨"],
    86: ["Heavy snow showers", "❄"],
    95: ["Thunderstorm", "⛈"],
    96: ["Thunderstorm with hail", "⛈"],
    99: ["Severe thunderstorm with hail", "⛈"]
  };

  return descriptions[code] || [
    "Conditions unavailable",
    "🌡"
  ];
}

function showWeatherError(message) {
  weatherResult.replaceChildren();

  const error = document.createElement("p");
  error.className = "error-message";
  error.textContent = message;

  weatherResult.appendChild(error);
}

function createWeatherDetail(label, value) {
  const detail = document.createElement("div");
  detail.className = "weather-detail";

  const detailLabel = document.createElement("span");
  detailLabel.textContent = label;

  const detailValue = document.createElement("strong");
  detailValue.textContent = value;

  detail.appendChild(detailLabel);
  detail.appendChild(detailValue);

  return detail;
}

async function loadWeather(city) {
  weatherResult.textContent = "Loading weather...";

  try {
    // First API request: find the city's coordinates.

    const geocodingUrl = new URL(
      "https://geocoding-api.open-meteo.com/v1/search"
    );

    geocodingUrl.search = new URLSearchParams({
      name: city,
      count: "1",
      language: "en",
      format: "json"
    });

    const geocodingResponse = await fetch(geocodingUrl);

    if (!geocodingResponse.ok) {
      throw new Error(
        "The city search service is unavailable. Try again."
      );
    }

    const geocodingData = await geocodingResponse.json();

    const place = geocodingData.results?.[0];

    if (!place) {
      throw new Error(
        "City not found. Check the spelling and try again."
      );
    }

    // Second API request: retrieve weather for those coordinates.

    const forecastUrl = new URL(
      "https://api.open-meteo.com/v1/forecast"
    );

    forecastUrl.search = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
      daily:
        "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      temperature_unit: "fahrenheit",
      wind_speed_unit: "mph",
      timezone: "auto",
      forecast_days: "1"
    });

    const forecastResponse = await fetch(forecastUrl);

    if (!forecastResponse.ok) {
      throw new Error(
        "Weather data could not be loaded. Please try again."
      );
    }

    const forecastData = await forecastResponse.json();

    renderWeather(place, forecastData);

  } catch (error) {
    showWeatherError(
      error.message ||
      "Something went wrong while loading the weather."
    );
  }
}

function renderWeather(place, data) {
  const current = data.current;
  const daily = data.daily;

  const [description, symbol] =
    getWeatherDescription(current.weather_code);

  const locationName = [
    place.name,
    place.admin1,
    place.country
  ].filter(Boolean).join(", ");

  weatherResult.replaceChildren();

  // Current conditions.

  const main = document.createElement("div");
  main.className = "weather-main";

  const icon = document.createElement("span");
  icon.className = "weather-symbol";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = symbol;

  const summary = document.createElement("div");

  const location = document.createElement("h3");
  location.textContent = locationName;

  const temperature = document.createElement("div");
  temperature.className = "weather-temperature";
  temperature.textContent =
    `${Math.round(current.temperature_2m)}°F`;

  const conditions = document.createElement("p");
  conditions.textContent =
    `${description} · Feels like ${Math.round(
      current.apparent_temperature
    )}°F`;

  summary.appendChild(location);
  summary.appendChild(temperature);
  summary.appendChild(conditions);

  main.appendChild(icon);
  main.appendChild(summary);

  weatherResult.appendChild(main);

  // Today's high, low, and wind speed.

  const details = document.createElement("div");
  details.className = "weather-details";

  details.appendChild(
    createWeatherDetail(
      "Today's high",
      `${Math.round(daily.temperature_2m_max[0])}°F`
    )
  );

  details.appendChild(
    createWeatherDetail(
      "Today's low",
      `${Math.round(daily.temperature_2m_min[0])}°F`
    )
  );

  details.appendChild(
    createWeatherDetail(
      "Wind",
      `${Math.round(current.wind_speed_10m)} mph`
    )
  );

  weatherResult.appendChild(details);

  // Additional conditions.

  const humidity = document.createElement("p");
  humidity.className = "muted";
  humidity.style.margin = "12px 0 0";

  humidity.textContent =
    `Humidity ${current.relative_humidity_2m}% · ` +
    `Precipitation chance ${
      daily.precipitation_probability_max[0] ?? "—"
    }%`;

  weatherResult.appendChild(humidity);
}

// Search for weather when the user submits the form.

weatherForm.addEventListener("submit", event => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (city) {
    loadWeather(city);
  }
});

// Automatically load the default city on page startup.

loadWeather(cityInput.value.trim());
