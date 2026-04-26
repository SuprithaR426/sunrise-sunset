// =====================
// LOCATION DATA
// =====================
const BASE_URL = "https://api.sunrisesunset.io/json";

// =====================
// DOM REFERENCES
// =====================
const locationSelect = document.getElementById("locationSelect");
const getDataBtn     = document.getElementById("getDataBtn");
const geoBtn         = document.getElementById("geoBtn");
const errorMsg       = document.getElementById("errorMsg");

// =====================
// HELPER: Show/Hide Error
// =====================
function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove("hidden");
}

function clearError() {
  errorMsg.textContent = "";
  errorMsg.classList.add("hidden");
}
function clearCards() {
  const fields = [
    "todaySunrise", "todaySunset", "todayDawn", "todayDusk", "todayNoon", "todayLength", "todayTZ",
    "tomorrowSunrise", "tomorrowSunset", "tomorrowDawn", "tomorrowDusk", "tomorrowNoon", "tomorrowLength", "tomorrowTZ"
  ];

  fields.forEach((id) => {
    document.getElementById(id).textContent = "--";
  });

  document.getElementById("todayDate").textContent = "--";
  document.getElementById("tomorrowDate").textContent = "--";
}

// =====================
// HELPER: Populate one card
// =====================
function populateCard(prefix, data, dateLabel) {
  document.getElementById(`${prefix}Date`).textContent    = dateLabel;
  document.getElementById(`${prefix}Sunrise`).textContent = data.sunrise;
  document.getElementById(`${prefix}Sunset`).textContent  = data.sunset;
  document.getElementById(`${prefix}Dawn`).textContent    = data.dawn;
  document.getElementById(`${prefix}Dusk`).textContent    = data.dusk;
  document.getElementById(`${prefix}Noon`).textContent    = data.solar_noon;
  document.getElementById(`${prefix}Length`).textContent  = data.day_length;
  document.getElementById(`${prefix}TZ`).textContent      = data.timezone;
}

// =====================
// CORE: Fetch both days
// =====================
async function fetchSolarData(lat, lng, timezone) {
  clearError();
  getDataBtn.textContent = "Loading...";
  getDataBtn.disabled = true;

  try {
    // Build URLs for today and tomorrow
    const todayURL    = `${BASE_URL}?lat=${lat}&lng=${lng}&timezone=${timezone}&date=today`;
    const tomorrowURL = `${BASE_URL}?lat=${lat}&lng=${lng}&timezone=${timezone}&date=tomorrow`;

    // Fetch both in parallel
    const [todayRes, tomorrowRes] = await Promise.all([
      fetch(todayURL),
      fetch(tomorrowURL)
    ]);

    // Check HTTP errors
    if (!todayRes.ok || !tomorrowRes.ok) {
      throw new Error("Network response was not OK. Please try again.");
    }

    const todayData    = await todayRes.json();
    const tomorrowData = await tomorrowRes.json();

    // Check API-level status
    if (todayData.status !== "OK" || tomorrowData.status !== "OK") {
      throw new Error("The API returned an error. Check your location data.");
    }

    // Use date directly from API response
    const todayLabel    = new Date(todayData.results.date + "T12:00:00")
                            .toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    const tomorrowLabel = new Date(tomorrowData.results.date + "T12:00:00")
                            .toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

    populateCard("today",    todayData.results,    todayLabel);
    populateCard("tomorrow", tomorrowData.results, tomorrowLabel);
 } catch (err) {
    clearCards();
    showError(`⚠️ Error: ${err.message}`);
  } finally {
    getDataBtn.textContent = "Get Solar Times";
    getDataBtn.disabled = false;
  }
}

// =====================
// EVENT: Select List Button
// =====================
getDataBtn.addEventListener("click", () => {
  clearError();
  const val = locationSelect.value;
  if (!val) {
    showError("Please select a location from the list.");
    return;
  }
  const [lat, lng, tz] = val.split(",");
  fetchSolarData(lat, lng, tz);
});

// =====================
// EVENT: Geolocation Button (541 students)
// =====================
geoBtn.addEventListener("click", () => {
  clearError();
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      // Use Intl API to get local timezone name
      const tz  = Intl.DateTimeFormat().resolvedOptions().timeZone;
      fetchSolarData(lat, lng, tz);
    },
    () => {
      showError("Unable to retrieve your location. Please allow location access.");
    }
  );
});