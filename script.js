
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyAMJ3XAoWna0aFJKRQMiBMwEbkQ__uUz5g",
  authDomain: "smartparking-with-payment.firebaseapp.com",
  projectId: "smartparking-with-payment",
  storageBucket: "smartparking-with-payment.firebasestorage.app",
  messagingSenderId: "551249442327",
  appId: "1:551249442327:web:b49c841c43eae1832c4e52"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// GLOBAL VARIABLES
let totalAmount = 0;
let paymentDone = false;
let selectedSlot = null;

let cars = [false, true, false, false, true, false];
let bikes = [false, false, true, false, false, false];

// DASHBOARD
function showDashboard() {
  document.getElementById("welcomePage").classList.add("hidden");
  document.getElementById("dashboardPage").classList.remove("hidden");
  displaySlots();
}

// DISPLAY PARKING SLOTS
function displaySlots() {
  let carHTML = "";
  let bikeHTML = "";

  cars.forEach((occupied, i) => {
    carHTML += `
      <div class="slot ${occupied ? 'occupied' : 'available'}
      ${selectedSlot === 'car-' + i ? 'selected' : ''}"
      onclick="selectSlot('car', ${i})">
        Car ${i + 1}<br>
        ${occupied ? 'Occupied' : 'Available'}
        ${selectedSlot === 'car-' + i ? '<br>✓ Selected' : ''}
      </div>`;
  });

  bikes.forEach((occupied, i) => {
    bikeHTML += `
      <div class="slot ${occupied ? 'occupied' : 'available'}
      ${selectedSlot === 'bike-' + i ? 'selected' : ''}"
      onclick="selectSlot('bike', ${i})">
        Bike ${i + 1}<br>
        ${occupied ? 'Occupied' : 'Available'}
        ${selectedSlot === 'bike-' + i ? '<br>✓ Selected' : ''}
      </div>`;
  });

  document.getElementById("carSlots").innerHTML = carHTML;
  document.getElementById("bikeSlots").innerHTML = bikeHTML;
}

// SELECT SLOT
function selectSlot(type, index) {
  let slots = type === "car" ? cars : bikes;

  if (slots[index]) {
    alert("This slot is already occupied!");
    return;
  }

  selectedSlot = type + "-" + index;
  document.getElementById("vehicle").value = type;

  displaySlots();
}

// CALCULATE PARKING AMOUNT
function calculateAmount() {
  if (selectedSlot === null) {
    alert("Please select a parking slot first!");
    return;
  }

  let vehicle = document.getElementById("vehicle").value;
  let entryValue = document.getElementById("entryTime").value;
  let exitValue = document.getElementById("exitTime").value;

  if (!entryValue || !exitValue) {
    alert("Select entry and exit date/time");
    return;
  }

  let entry = new Date(entryValue);
  let exit = new Date(exitValue);

  let hours = (exit - entry) / 3600000;

  if (hours <= 0) {
    alert("Invalid date or time");
    return;
  }

  let startingRate = vehicle === "bike" ? 20 : 25;
  let extraRate = vehicle === "bike" ? 5 : 10;

  let totalHours = Math.ceil(hours);

  totalAmount = startingRate +
    Math.max(0, totalHours - 1) * extraRate;

  paymentDone = false;

  document.getElementById("amount").innerText =
    "Total: ₹" + totalAmount;

  document.getElementById("paymentAmount").innerText =
    "Amount: ₹" + totalAmount;

  document.getElementById("paymentStatus").innerText = "";
}

// DEMO PAYMENT
function payNow() {
  if (selectedSlot === null || totalAmount <= 0) {
    alert("Select slot and calculate amount first");
    return;
  }

  document.getElementById("paymentStatus").innerText =
    "Payment Successful! (Demo Only)";

  paymentDone = true;
}

// CANCEL PAYMENT
function cancelPayment() {
  totalAmount = 0;
  paymentDone = false;

  document.getElementById("amount").innerText = "Total: ₹0";
  document.getElementById("paymentAmount").innerText = "Amount: ₹0";
  document.getElementById("paymentStatus").innerText =
    "Payment Cancelled";
}

// EMERGENCY EXIT
function emergencyExit() {
  document.getElementById("emergencyStatus").innerText =
    "Emergency exit requested. Contact parking staff.";
}

// FIREBASE LOGIN
async function loginUser(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const message = document.getElementById("loginMessage");

  if (!email || !password) {
    message.innerText = "Enter email and password";
    return;
  }

  try {
    message.innerText = "Please wait...";

    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    message.innerText = "Login Successful!";

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("welcomePage").classList.remove("hidden");

  } catch (error) {
    message.innerText = error.message;
  }
}

// FIREBASE REGISTER
async function registerUser(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  const message = document.getElementById("loginMessage");

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    message.innerText = "Account created successfully!";

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("welcomePage").classList.remove("hidden");

  } catch (error) {
    message.innerText = error.message;
  }
}

// MAKE FUNCTIONS AVAILABLE TO HTML
window.showDashboard = showDashboard;
window.displaySlots = displaySlots;
window.selectSlot = selectSlot;
window.calculateAmount = calculateAmount;
window.payNow = payNow;
window.cancelPayment = cancelPayment;
window.emergencyExit = emergencyExit;
window.loginUser = loginUser;
window.registerUser = registerUser;
