// ================= FIREBASE SETUP =================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
  getFirestore, doc, setDoc, getDoc, updateDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDg9aObjjV_K7HMY7AZKh1NaLLf9i5b-KM",
  authDomain: "skycast-7a49c.firebaseapp.com",
  projectId: "skycast-7a49c",
  storageBucket: "skycast-7a49c.firebasestorage.app",
  messagingSenderId: "1049784052046",
  appId: "1:1049784052046:web:0153071cbc7225a883561f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// ================= DOM ELEMENTS =================

const usernameDisplay = document.getElementById("usernameDisplay");
const profileImage = document.getElementById("profileImage");
const logoutBtn = document.getElementById("logoutBtn");

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");

const addToFavBtn = document.getElementById("addToFavBtn");
const favoritesList = document.getElementById("favoritesList");

let currentCity = "";
let userId = "";


// ================= CHECK AUTH STATUS =================

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "./login.html";
    return;
  }

  userId = user.uid;
  usernameDisplay.textContent = `Welcome Back, ${user.displayName || "User"}`;
  // 100% working fallback avatar (no error)
  profileImage.src = user.photoURL || "https://ui-avatars.com/api/?name=User&background=random";
  await loadFavorites();
});


// ================= WEATHER API =================

const API_KEY = "b4bfeff8422ed12081496bea1994b959";

async function fetchWeather(city) {
  try {
    const url =
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    const res = await fetch(url);
    console.log("API Response Status:", res.status);

    if (!res.ok) {
      if (res.status === 401) {
        alert("Error fetching weather. Please try again.");
      } else if (res.status === 401) {
        alert("City not found. Check spelling.");
      } else {
        alert("Error fetching weather. Please try again.");
      }
      return;
    }

    const data = await res.json();

    currentCity = data.name;
    cityName.textContent = data.name;
    temperature.textContent = `Temperature: ${data.main.temp}°C`;
    condition.textContent = `Condition: ${data.weather[0].description}`;
    humidity.textContent = `Humidity: ${data.main.humidity}%`;
    wind.textContent = `Wind: ${data.wind.speed} km/h`;

    weatherIcon.src =
      `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  } catch (err) {
    console.error(err);
    alert("Error fetching weather. Check your network connection.");
  }
}


// ================= SEARCH BUTTON =================

searchBtn.addEventListener("click", () => {
  const city = searchInput.value.trim();
  if (!city) return alert("Enter a city name first.");
  fetchWeather(city);
});


// ================= FAVORITES SYSTEM =================

async function loadFavorites() {
  const ref = doc(db, "favorites", userId);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, { cities: [] });
    return;
  }

  renderFavorites(snap.data().cities);
}


function renderFavorites(cities) {
  favoritesList.innerHTML = "";

  cities.forEach((city) => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${city}
      <button class="remove-btn" data-city="${city}">Remove</button>
    `;
    favoritesList.appendChild(li);
  });

  document.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      removeFavorite(btn.dataset.city);
    });
  });
}

addToFavBtn.addEventListener("click", async () => {
  if (!currentCity) return alert("Search a city first!");

  const ref = doc(db, "favorites", userId);
  const snap = await getDoc(ref);

  let cities = snap.data()?.cities || [];

  if (cities.includes(currentCity)) {
    alert("City already added!");
    return;
  }

  cities.push(currentCity);

  await updateDoc(ref, { cities });
  renderFavorites(cities);

  alert("Added to favorites!");
});

async function removeFavorite(city) {
  const ref = doc(db, "favorites", userId);
  const snap = await getDoc(ref);

  let cities = snap.data().cities || [];
  cities = cities.filter((c) => c !== city);

  await updateDoc(ref, { cities });
  renderFavorites(cities);
}


// ================= HAMBURGER MENU =================

const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('active');
  hamburger.classList.toggle('toggle');
});

// Close menu when a link is clicked
const links = navLinks.querySelectorAll('a');
links.forEach(link => {
  link.addEventListener('click', () => {
    if (navLinks.classList.contains('active')) {
      navLinks.classList.remove('active');
      hamburger.classList.remove('toggle');
    }
  });
});

// ================= LOGOUT =================

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "./login.html";
});
