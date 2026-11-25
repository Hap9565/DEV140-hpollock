
"use strict";

// ========================================
// 1. DOM INTERACTION: Toggle Projects
// ========================================

const toggleButton = document.querySelector("#toggle-projects");
const featuredProjects = document.querySelector("#interests");

if (toggleButton && featuredProjects) {
    toggleButton.addEventListener("click", function () {
        const isVisible = toggleButton.getAttribute("aria-expanded") === "true";

        featuredProjects.hidden = isVisible;
        toggleButton.setAttribute("aria-expanded", String(!isVisible));

        toggleButton.textContent = isVisible
            ? "Show Featured Projects"
            : "Hide Featured Projects";
    });
}

// ========================================
// 2. ACCESSIBLE CONTACT FORM VALIDATION
// ========================================

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
    const nameInput = document.querySelector("#name");
    const emailInput = document.querySelector("#email");
    const messageInput = document.querySelector("#message");
    const formStatus = document.querySelector("#form-status");

    const fields = [
        {
            input: nameInput,
            error: document.querySelector("#name-error"),
            message: "Please enter your name."
        },
        {
            input: emailInput,
            error: document.querySelector("#email-error"),
            message: "Please enter a valid email address."
        },
        {
            input: messageInput,
            error: document.querySelector("#message-error"),
            message: "Please enter a message."
        }
    ];

    function validateField(field) {
        const value = field.input.value.trim();
        let errorMessage = "";

        if (value === "") {
            errorMessage = field.message;
        } else if (
            field.input.type === "email" &&
            !field.input.validity.valid
        ) {
            errorMessage = "Please enter a valid email address.";
        }

        field.error.textContent = errorMessage;
        field.input.setAttribute(
            "aria-invalid",
            String(errorMessage !== "")
        );

        return errorMessage === "";
    }

    // Clear or update errors as the user edits each field.
    fields.forEach(function (field) {
        field.input.addEventListener("input", function () {
            validateField(field);
            formStatus.textContent = "";
        });

        field.input.addEventListener("blur", function () {
            if (field.input.value.trim() !== "") {
                validateField(field);
            }
        });
    });

    contactForm.addEventListener("submit", function (event) {

        const results = fields.map(validateField);
        const isValid = results.every(Boolean);

        if (!isValid) {
            formStatus.textContent =
                "Please correct the errors before continuing.";

            const firstInvalidField = fields.find(function (field) {
                return field.input.getAttribute("aria-invalid") === "true";
            });

            if (firstInvalidField) {
                firstInvalidField.input.focus();
            }

            return;
        }

        formStatus.textContent =
            "Message sent successfully! Thank you for reaching out.";
    });
}
const weatherForm = document.querySelector("#weather-form");
const cityInput = document.querySelector("#weather-city");
const weatherStatus = document.querySelector("#weather-status");
const weatherResults = document.querySelector("#weather-results");

const weatherLocation = document.querySelector("#weather-location");
const weatherCondition = document.querySelector("#weather-condition");
const weatherTemperature = document.querySelector("#weather-temperature");
const weatherHumidity = document.querySelector("#weather-humidity");
const weatherWind = document.querySelector("#weather-wind");

function getWeatherDescription(code) {
    const descriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Freezing fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Light rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Light snow",
        73: "Moderate snow",
        75: "Heavy snow",
        80: "Rain showers",
        81: "Moderate rain showers",
        82: "Heavy rain showers",
        95: "Thunderstorm",
        96: "Thunderstorm with hail",
        99: "Severe thunderstorm with hail"
    };

    return descriptions[code] ?? "Weather conditions unavailable";
}

weatherForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    weatherResults.hidden = true;

    if (!city) {
        weatherStatus.textContent = "Please enter a city name.";
        cityInput.focus();
        return;
    }

    weatherStatus.textContent = "Loading weather data...";

    try {
        // Step 1: Find the city's coordinates.
        const locationURL = new URL(
            "https://geocoding-api.open-meteo.com/v1/search"
        );

        locationURL.search = new URLSearchParams({
            name: city,
            count: "1",
            language: "en",
            format: "json"
        });

        const locationResponse = await fetch(locationURL);

        if (!locationResponse.ok) {
            throw new Error("Unable to search for that city.");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            throw new Error("City not found. Check the spelling and try again.");
        }

        const place = locationData.results[0];

        // Step 2: Get current weather for the selected location.
        const weatherURL = new URL(
            "https://api.open-meteo.com/v1/forecast"
        );

        weatherURL.search = new URLSearchParams({
            latitude: String(place.latitude),
            longitude: String(place.longitude),
            current: [
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "is_day",
                "precipitation",
                "weather_code",
                "wind_speed_10m"
            ].join(","),
            temperature_unit: "fahrenheit",
            wind_speed_unit: "mph",
            precipitation_unit: "inch",
            timezone: "auto"
        });

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to retrieve weather data.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        if (!current) {
            throw new Error("Current weather data is unavailable.");
        }

        // Step 3: Display the live API results.
        weatherLocation.textContent =
            `${place.name}, ${place.admin1 ?? place.country ?? ""}`;

        weatherCondition.textContent =
            `Conditions: ${getWeatherDescription(current.weather_code)}`;

        weatherTemperature.textContent =
            `Temperature: ${current.temperature_2m}°F`;

        weatherHumidity.textContent =
            `Humidity: ${current.relative_humidity_2m}%`;

        weatherWind.textContent =
            `Wind speed: ${current.wind_speed_10m} mph`;

        weatherResults.hidden = false;

        weatherStatus.textContent =
            `Weather loaded successfully. Updated at ${current.time}.`;

    } catch (error) {
        weatherStatus.textContent =
            error.message || "Something went wrong. Please try again.";
    }
});
