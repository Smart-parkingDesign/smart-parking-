import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

// FIREBASE CONFIGURATION

const firebaseConfig = {
  apiKey: "AIzaSyAMJ3XAoWna0aFJKRQMiBMwEbkQ__uUz5g",
  authDomain: "smartparking-with-payment.firebaseapp.com",
  projectId: "smartparking-with-payment",
  storageBucket: "smartparking-with-payment.firebasestorage.app",
  messagingSenderId: "551249442327",
  appId: "1:551249442327:web:da1f54011f4a71cb2c4e52"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// VARIABLES

let cars = [false, false, false, false, false, false];
let bikes = [false, false, false, false, false, false];

let selectedSlot = null;
let totalAmount = 0;
let paymentDone = false;

// PAGE ELEMENTS

const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginMessage = document.getElementById("loginMessage");

// REGISTER / LOGIN FORM SWITCH

window.showRegisterForm = function(event) {
  event.preventDefault();

  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");

  document.getElementById("formSubtitle").innerText =
    "Create your account";

  loginMessage.innerText = "";
};

window.showLoginForm = function(event) {
  event.preventDefault();

  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");

  document.getElementById("formSubtitle").innerText =
    "Login to continue";

  loginMessage.innerText = "";
};

// SHOW / HIDE PASSWORD

window.togglePassword = function(id, button) {
  const input = document.getElementById(id);

  if (input.type === "password") {
    input.type = "text";
    button.innerText = "Hide";
  } else {
    input.type = "password";
    button.innerText = "Show";
  }
};

// CREATE ACCOUNT - FIREBASE

registerForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("registerEmail")
    .value.trim().toLowerCase();

  const password = document.getElementById("registerPassword").value;
  const confirm = document.getElementById("confirmPassword").value;

  if (password.length < 6) {
    loginMessage.style.color = "red";
    loginMessage.innerText = "Password must be at least 6 characters!";
    return;
  }

  if (password !== confirm) {
    loginMessage.style.color = "red";
    loginMessage.innerText = "Passwords do not match!";
    return;
  }

  try {
    const userCredential =
      await createUserWithEmailAndPassword(auth, email, password);

    await sendEmailVerification(userCredential.user);

    await signOut(auth);

    registerForm.reset();

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    document.getElementById("formSubtitle").innerText =
      "Login to continue";

    loginMessage.style.color = "green";
    loginMessage.innerText =
      "Account created! Please verify your email before login.";

  } catch (error) {
    loginMessage.style.color = "red";

    if (error.code === "auth/email-already-in-use") {
      loginMessage.innerText = "Account already exists!";
    } else if (error.code === "auth/invalid-email") {
      loginMessage.innerText = "Invalid email address!";
    } else if (error.code === "auth/weak-password") {
      loginMessage.innerText = "Password is too weak!";
    } else {
      loginMessage.innerText = error.message;
    }
  }
});

// LOGIN - FIREBASE

loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail")
    .value.trim().toLowerCase();

  const password = document.getElementById("loginPassword").value;

  try {
    const userCredential =
      await signInWithEmailAndPassword(auth, email, password);

    const user = userCredential.user;

    if (!user.emailVerified) {
      await signOut(auth);

      loginMessage.style.color = "red";
      loginMessage.innerText =
        "Please verify your email before login. Check your inbox.";

      return;
    }

    loginMessage.style.color = "green";
    loginMessage.innerText = "Login Successful!";

    loginForm.reset();

    loginPage.classList.add("hidden");
    dashboardPage.classList.remove("hidden");

    displaySlots();

  } catch (error) {
    loginMessage.style.color = "red";

    if (
      error.code === "auth/invalid-credential" ||
      error.code === "auth/wrong-password" ||
      error.code === "auth/user-not-found"
    ) {
      loginMessage.innerText = "Invalid Email or Password!";
    } else {
      loginMessage.innerText = error.message;
    }
  }
});

// FORGOT PASSWORD - FIREBASE

window.forgotPassword = async function() {

  const email = document.getElementById("loginEmail")
    .value.trim().toLowerCase();

  if (!email) {
    alert("Please enter your registered email address first!");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    alert(
      "Password reset link sent successfully! Please check your email."
    );

  } catch (error) {
    if (error.code === "auth/invalid-email") {
      alert("Please enter a valid email address!");
    } else if (error.code === "auth/user-not-found") {
      alert("No account found with this email!");
    } else {
      alert(error.message);
    }
  }
};

// DISPLAY PARKING SLOTS

function displaySlots() {

  const carContainer = document.getElementById("carSlots");
  const bikeContainer = document.getElementById("bikeSlots");

  carContainer.innerHTML = "";
  bikeContainer.innerHTML = "";

  cars.forEach(function(occupied, index) {
    createSlot(carContainer, "car", index, occupied);
  });

  bikes.forEach(function(occupied, index) {
    createSlot(bikeContainer, "bike", index, occupied);
  });
}

function createSlot(container, type, index, occupied) {

  const slot = document.createElement("div");
  const slotName = type + "-" + index;

  slot.className = "slot " +
    (occupied ? "occupied" : "available");

  if (selectedSlot === slotName) {
    slot.classList.add("selected");
  }

  slot.innerText =
    (type === "car" ? "🚗 " : "🏍️ ") +
    type.toUpperCase() + " " + (index + 1) +
    (occupied ? "\nOccupied" : "\nAvailable");

  if (!occupied) {
    slot.addEventListener("click", function() {
      selectSlot(type, index);
    });
  }

  container.appendChild(slot);
}

// SELECT PARKING SLOT

function selectSlot(type, index) {

  if (paymentDone) {
    alert("Complete or release the current booking first!");
    return;
  }

  const vehicle = document.getElementById("vehicle");

  if (vehicle.value !== type) {
    alert("Please select " + type + " vehicle type first!");
    return;
  }

  selectedSlot = type + "-" + index;

  document.getElementById("selectedSlot").value =
    type.toUpperCase() + " " + (index + 1);

  totalAmount = 0;

  document.getElementById("amount").innerText = "Total: ₹0";
  document.getElementById("paymentAmount").innerText = "Amount: ₹0";

  document.getElementById("bookingMessage").innerText =
    "Parking slot selected successfully.";

  displaySlots();
}

// VEHICLE TYPE CHANGE

document.getElementById("vehicle").addEventListener("change", function() {

  if (!paymentDone) {
    selectedSlot = null;
    totalAmount = 0;

    document.getElementById("selectedSlot").value = "";
    document.getElementById("amount").innerText = "Total: ₹0";
    document.getElementById("paymentAmount").innerText = "Amount: ₹0";

    displaySlots();
  }
});

// CALCULATE AMOUNT

window.calculateAmount = function() {

  if (selectedSlot === null) {
    alert("Please select a parking slot!");
    return;
  }

  if (paymentDone) {
    alert("This slot is already booked!");
    return;
  }

  const entry = document.getElementById("entryTime").value;
  const exit = document.getElementById("exitTime").value;

  if (!entry || !exit) {
    alert("Please select entry and exit date & time!");
    return;
  }

  const entryDate = new Date(entry);
  const exitDate = new Date(exit);

  const difference = exitDate - entryDate;

  if (difference <= 0) {
    alert("Exit time must be after entry time!");
    return;
  }

  const hours = Math.ceil(difference / (1000 * 60 * 60));

  const type = selectedSlot.startsWith("car") ? "car" : "bike";

  const rate = type === "car" ? 40 : 20;

  totalAmount = hours * rate;

  document.getElementById("amount").innerText =
    "Total: ₹" + totalAmount;

  document.getElementById("paymentAmount").innerText =
    "Amount: ₹" + totalAmount;

  document.getElementById("bookingMessage").innerText =
    hours + " hour(s) × ₹" + rate + " = ₹" + totalAmount;
};

// PAYMENT

window.payNow = function() {

  if (selectedSlot === null || totalAmount <= 0) {
    alert("Please select a slot and calculate amount!");
    return;
  }

  if (paymentDone) {
    alert("Payment already completed!");
    return;
  }

  const confirmPayment = confirm(
    "Confirm payment of ₹" + totalAmount + "?"
  );

  if (!confirmPayment) return;

  const type = selectedSlot.startsWith("car") ? "car" : "bike";
  const index = Number(selectedSlot.split("-")[1]);

  if (type === "car") {
    if (cars[index]) {
      alert("Slot is already occupied!");
      return;
    }
    cars[index] = true;
  } else {
    if (bikes[index]) {
      alert("Slot is already occupied!");
      return;
    }
    bikes[index] = true;
  }

  paymentDone = true;

  document.getElementById("paymentStatus").innerText =
    "Payment Successful! Parking Slot Booked.";

  document.getElementById("bookingMessage").innerText =
    "Booking confirmed: " + selectedSlot.toUpperCase();

  displaySlots();
};

// CANCEL PAYMENT

window.cancelPayment = function() {

  if (paymentDone) {
    alert("Payment already completed. Use Emergency Exit to release slot.");
    return;
  }

  totalAmount = 0;
  selectedSlot = null;

  document.getElementById("selectedSlot").value = "";
  document.getElementById("amount").innerText = "Total: ₹0";
  document.getElementById("paymentAmount").innerText = "Amount: ₹0";

  document.getElementById("paymentStatus").innerText =
    "Payment Cancelled.";

  displaySlots();
};

// EMERGENCY EXIT

window.emergencyExit = function() {

  if (selectedSlot === null || !paymentDone) {
    alert("No confirmed parking booking found!");
    return;
  }

  const confirmExit = confirm(
    "Are you sure you want to release this parking slot?"
  );

  if (!confirmExit) return;

  const type = selectedSlot.startsWith("car") ? "car" : "bike";
  const index = Number(selectedSlot.split("-")[1]);

  if (type === "car") {
    cars[index] = false;
  } else {
    bikes[index] = false;
  }

  selectedSlot = null;
  totalAmount = 0;
  paymentDone = false;

  document.getElementById("selectedSlot").value = "";
  document.getElementById("amount").innerText = "Total: ₹0";
  document.getElementById("paymentAmount").innerText = "Amount: ₹0";
  document.getElementById("paymentStatus").innerText = "";

  document.getElementById("emergencyStatus").innerText =
    "Parking slot released successfully!";

  document.getElementById("bookingMessage").innerText = "";

  displaySlots();
};

// LOGOUT

window.logoutUser = async function() {

  const confirmLogout = confirm("Are you sure you want to logout?");

  if (!confirmLogout) return;

  try {
    await signOut(auth);

    dashboardPage.classList.add("hidden");
    loginPage.classList.remove("hidden");

    loginMessage.innerText = "";
    loginForm.reset();

    selectedSlot = null;
    totalAmount = 0;
    paymentDone = false;

    document.getElementById("selectedSlot").value = "";
    document.getElementById("amount").innerText = "Total: ₹0";
    document.getElementById("paymentAmount").innerText = "Amount: ₹0";

    document.getElementById("paymentStatus").innerText = "";
    document.getElementById("emergencyStatus").innerText = "";
    document.getElementById("bookingMessage").innerText = "";

    displaySlots();

  } catch (error) {
    alert(error.message);
  }
};

// INITIAL SETUP

displaySlots();
