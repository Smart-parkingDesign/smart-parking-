// =====================================
// SMART PARKING SYSTEM - FIREBASE
// =====================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

// =====================================
// FIREBASE CONFIGURATION
// =====================================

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
const db = getFirestore(app);

// =====================================
// VARIABLES
// =====================================

let cars = [false, false, false, false, false, false];
let bikes = [false, false, false, false, false, false];

let selectedSlot = null;
let totalAmount = 0;
let paymentDone = false;

let bookedVehicleNumber = "";
let bookingId = null;

let extraAmountValue = 0;
let extraPaymentDone = false;

// Existing rates in your current script
const BIKE_RATE = 25;
const CAR_RATE = 35;

// =====================================
// PAGE ELEMENTS
// =====================================

const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginMessage = document.getElementById("loginMessage");

// =====================================
// HELPER
// =====================================

function resetExtraPayment() {
  extraAmountValue = 0;
  extraPaymentDone = false;

  document.getElementById("extraAmount").innerText =
    "Extra Amount: ₹0";

  document.getElementById("extraPaymentStatus").innerText = "";
}

function setGateStatus(status, message) {
  document.getElementById("gateStatus").innerText =
    "Gate: " + status;

  document.getElementById("gateMessage").innerText = message;
}

// =====================================
// SHOW REGISTER FORM
// =====================================

window.showRegisterForm = function(event) {
  event.preventDefault();

  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");

  document.getElementById("formSubtitle").innerText =
    "Create your account";

  loginMessage.innerText = "";
};

// =====================================
// SHOW LOGIN FORM
// =====================================

window.showLoginForm = function(event) {
  event.preventDefault();

  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");

  document.getElementById("formSubtitle").innerText =
    "Login to continue";

  loginMessage.innerText = "";
};

// =====================================
// SHOW / HIDE PASSWORD
// =====================================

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

// =====================================
// FIREBASE ERROR MESSAGE
// =====================================

function showError(error) {
  const messages = {
    "auth/email-already-in-use": "Email already registered.",
    "auth/invalid-email": "Invalid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/user-not-found": "Account not found.",
    "auth/network-request-failed": "Check your internet connection.",
    "auth/too-many-requests": "Too many attempts. Try again later.",
    "auth/unauthorized-domain": "Website domain is not authorized in Firebase."
  };

  loginMessage.style.color = "red";
  loginMessage.innerText =
    messages[error.code] || error.message;
}

// =====================================
// CREATE ACCOUNT
// =====================================

registerForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("registerEmail")
    .value.trim().toLowerCase();

  const password = document.getElementById("registerPassword").value;
  const confirm = document.getElementById("confirmPassword").value;

  if (password.length < 6) {
    loginMessage.innerText =
      "Password must be at least 6 characters.";
    loginMessage.style.color = "red";
    return;
  }

  if (password !== confirm) {
    loginMessage.innerText = "Passwords do not match.";
    loginMessage.style.color = "red";
    return;
  }

  try {
    loginMessage.style.color = "blue";
    loginMessage.innerText = "Creating account...";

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
      "Account created! Verify your email before login.";

  } catch (error) {
    showError(error);
  }
});

// =====================================
// LOGIN
// =====================================

loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail")
    .value.trim().toLowerCase();

  const password = document.getElementById("loginPassword").value;

  try {
    loginMessage.style.color = "blue";
    loginMessage.innerText = "Checking login...";

    const userCredential =
      await signInWithEmailAndPassword(auth, email, password);

    const user = userCredential.user;

    if (!user.emailVerified) {
      await signOut(auth);

      loginMessage.style.color = "red";
      loginMessage.innerText =
        "Please verify your email first. Check your inbox.";

      return;
    }

    loginMessage.style.color = "green";
    loginMessage.innerText = "Login successful!";

    loginForm.reset();

    setTimeout(function() {
      loginPage.classList.add("hidden");
      dashboardPage.classList.remove("hidden");
      displaySlots();
    }, 500);

  } catch (error) {
    showError(error);
  }
});

// =====================================
// FORGOT PASSWORD
// =====================================

window.forgotPassword = async function() {
  const email = document.getElementById("loginEmail")
    .value.trim().toLowerCase();

  if (!email) {
    loginMessage.style.color = "red";
    loginMessage.innerText =
      "Please enter your registered email address first.";

    document.getElementById("loginEmail").focus();
    return;
  }

  try {
    loginMessage.style.color = "blue";
    loginMessage.innerText = "Sending password reset email...";

    await sendPasswordResetEmail(auth, email);

    loginMessage.style.color = "green";
    loginMessage.innerText =
      "Password reset link sent! Check your email.";

  } catch (error) {
    showError(error);
  }
};

// =====================================
// DISPLAY PARKING SLOTS
// =====================================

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

// =====================================
// CREATE SLOT
// =====================================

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

// =====================================
// SELECT SLOT
// =====================================

function selectSlot(type, index) {
  if (paymentDone) {
    alert("Release your current booking first!");
    return;
  }

  const vehicle = document.getElementById("vehicle");

  if (vehicle.value !== type) {
    alert("Please select " + type + " vehicle first!");
    return;
  }

  selectedSlot = type + "-" + index;

  document.getElementById("selectedSlot").value =
    type.toUpperCase() + " " + (index + 1);

  totalAmount = 0;
  bookedVehicleNumber = "";

  document.getElementById("amount").innerText = "Total: ₹0";
  document.getElementById("paymentAmount").innerText = "Amount: ₹0";
  document.getElementById("bookingMessage").innerText =
    "Parking slot selected successfully.";

  document.getElementById("paymentStatus").innerText = "";

  resetExtraPayment();
  setGateStatus("CLOSED", "Complete booking and payment to request gate access.");

  displaySlots();
}

// =====================================
// VEHICLE CHANGE
// =====================================

document.getElementById("vehicle").addEventListener("change", function() {
  if (!paymentDone) {
    selectedSlot = null;
    totalAmount = 0;
    bookedVehicleNumber = "";

    document.getElementById("selectedSlot").value = "";
    document.getElementById("amount").innerText = "Total: ₹0";
    document.getElementById("paymentAmount").innerText = "Amount: ₹0";

    displaySlots();
  }
});

// =====================================
// CALCULATE BOOKING AMOUNT
// =====================================

window.calculateAmount = function() {
  if (!selectedSlot) {
    alert("Please select a parking slot!");
    return;
  }

  if (paymentDone) {
    alert("Booking already completed!");
    return;
  }

  const plateInput = document.getElementById("vehicleNumber");

  const plate = plateInput.value
    .toUpperCase()
    .replace(/\s+/g, "");

  if (!/^[A-Z0-9]{6,13}$/.test(plate)) {
    alert("Please enter a valid vehicle number.");
    plateInput.focus();
    return;
  }

  const entry = document.getElementById("entryTime").value;
  const exit = document.getElementById("exitTime").value;

  if (!entry || !exit) {
    alert("Select entry and planned exit date/time!");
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
  const rate = type === "bike" ? BIKE_RATE : CAR_RATE;

  bookedVehicleNumber = plate;
  totalAmount = hours * rate;

  resetExtraPayment();

  document.getElementById("amount").innerText =
    "Total: ₹" + totalAmount;

  document.getElementById("paymentAmount").innerText =
    "Amount: ₹" + totalAmount;

  document.getElementById("bookingMessage").innerText =
    hours + " hour(s) × ₹" + rate + " = ₹" + totalAmount;
};

// =====================================
// DEMO PAYMENT + SAVE BOOKING
// =====================================

window.payNow = async function() {
  if (!selectedSlot || totalAmount <= 0 || !bookedVehicleNumber) {
    alert("Select a slot, enter vehicle number and calculate amount first!");
    return;
  }

  if (paymentDone) {
    alert("Payment already completed!");
    return;
  }

  const user = auth.currentUser;

  if (!user) {
    alert("Please login first!");
    return;
  }

  const currentPlate = document.getElementById("vehicleNumber")
    .value.toUpperCase().replace(/\s+/g, "");

  if (currentPlate !== bookedVehicleNumber) {
    alert("Vehicle number changed. Calculate amount again.");
    return;
  }

  const type = selectedSlot.startsWith("car") ? "car" : "bike";
  const index = Number(selectedSlot.split("-")[1]);

  if ((type === "car" && cars[index]) ||
      (type === "bike" && bikes[index])) {
    alert("Slot already occupied!");
    return;
  }

  const confirmed = confirm(
    "DEMO PAYMENT: Confirm ₹" + totalAmount + "?"
  );

  if (!confirmed) return;

  try {
    document.getElementById("paymentStatus").innerText =
      "Saving booking...";

    const bookingData = {
      userId: user.uid,
      email: user.email,
      vehicleNumber: bookedVehicleNumber,
      vehicleType: type,
      slot: selectedSlot,
      entryTime: document.getElementById("entryTime").value,
      exitTime: document.getElementById("exitTime").value,
      amount: totalAmount,
      paymentStatus: "demo_success",
      bookingStatus: "active",
      createdAt: serverTimestamp()
    };

    const bookingRef = await addDoc(
      collection(db, "bookings"),
      bookingData
    );

    bookingId = bookingRef.id;

    if (type === "car") {
      cars[index] = true;
    } else {
      bikes[index] = true;
    }

    paymentDone = true;

    document.getElementById("paymentStatus").innerText =
      "Demo payment successful! Booking saved in Firebase.";

    document.getElementById("bookingMessage").innerText =
      "Booking confirmed: " + selectedSlot.toUpperCase() +
      " | Vehicle: " + bookedVehicleNumber;

    setGateStatus("CLOSED", "Booking confirmed. Request gate access when the vehicle arrives.");

    displaySlots();

  } catch (error) {
    console.error("Booking save error:", error);

    document.getElementById("paymentStatus").innerText =
      "Could not save booking. Please try again.";

    alert("Booking save failed: " + error.message);
  }
};

// =====================================
// CALCULATE EXTRA TIME AMOUNT
// =====================================

window.calculateExtraAmount = function() {
  if (!paymentDone) {
    alert("Please complete your booking first!");
    return;
  }

  const plannedExitValue = document.getElementById("exitTime").value;
  const actualExitValue = document.getElementById("actualExitTime").value;

  if (!plannedExitValue || !actualExitValue) {
    alert("Enter the actual exit date and time!");
    return;
  }

  const plannedExit = new Date(plannedExitValue);
  const actualExit = new Date(actualExitValue);

  if (actualExit <= plannedExit) {
    extraAmountValue = 0;
    extraPaymentDone = true;

    document.getElementById("extraAmount").innerText =
      "Extra Amount: ₹0";

    document.getElementById("extraPaymentStatus").innerText =
      "No extra time charge.";

    return;
  }

  const extraHours = Math.ceil(
    (actualExit - plannedExit) / (1000 * 60 * 60)
  );

  const type = selectedSlot.startsWith("car") ? "car" : "bike";
  const rate = type === "bike" ? BIKE_RATE : CAR_RATE;

  extraAmountValue = extraHours * rate;
  extraPaymentDone = false;

  document.getElementById("extraAmount").innerText =
    "Extra Amount: ₹" + extraAmountValue;

  document.getElementById("extraPaymentStatus").innerText =
    extraHours + " extra hour(s) × ₹" + rate +
    " = ₹" + extraAmountValue;

  setGateStatus("CLOSED", "Extra payment is required before exit.");
};

// =====================================
// DEMO EXTRA PAYMENT
// =====================================

window.payExtraAmount = function() {
  if (!paymentDone) {
    alert("No active booking found!");
    return;
  }

  if (extraAmountValue <= 0) {
    alert("No extra amount is due. Calculate extra amount first.");
    return;
  }

  if (extraPaymentDone) {
    alert("Extra payment already completed!");
    return;
  }

  const confirmed = confirm(
    "DEMO EXTRA PAYMENT: Pay ₹" + extraAmountValue + "?"
  );

  if (!confirmed) return;

  extraPaymentDone = true;

  document.getElementById("extraPaymentStatus").innerText =
    "Demo extra payment successful!";

  setGateStatus("CLOSED", "Extra payment recorded in this demo. Request gate access.");
};

// =====================================
// GATE REQUEST - WEBSITE DEMO ONLY
// =====================================

window.requestGateOpen = function() {
  if (!paymentDone) {
    alert("Please complete booking and payment first!");
    return;
  }

  const currentPlate = document.getElementById("vehicleNumber")
    .value.toUpperCase().replace(/\s+/g, "");

  if (currentPlate !== bookedVehicleNumber) {
    alert("Vehicle number does not match the booking!");
    setGateStatus("CLOSED", "Vehicle number mismatch. Access denied.");
    return;
  }

  if (extraAmountValue > 0 && !extraPaymentDone) {
    alert("Please pay the extra amount before exit!");
    setGateStatus("CLOSED", "Extra payment pending.");
    return;
  }

  setGateStatus(
    "OPEN - DEMO",
    "Demo access approved for vehicle " + bookedVehicleNumber +
    ". No physical gate is connected."
  );
};

// =====================================
// CANCEL PAYMENT
// =====================================

window.cancelPayment = function() {
  if (paymentDone) {
    alert("Booking already confirmed. Use Emergency Exit.");
    return;
  }

  totalAmount = 0;
  bookedVehicleNumber = "";
  selectedSlot = null;

  document.getElementById("vehicleNumber").value = "";
  document.getElementById("selectedSlot").value = "";

  document.getElementById("amount").innerText = "Total: ₹0";
  document.getElementById("paymentAmount").innerText = "Amount: ₹0";

  document.getElementById("paymentStatus").innerText =
    "Payment Cancelled.";

  document.getElementById("bookingMessage").innerText = "";

  resetExtraPayment();
  setGateStatus("CLOSED", "No active booking.");

  displaySlots();
};

// =====================================
// EMERGENCY EXIT
// =====================================

window.emergencyExit = function() {
  if (!selectedSlot || !paymentDone) {
    alert("No confirmed booking found!");
    return;
  }

  if (!confirm("Release this parking slot?")) return;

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
  bookedVehicleNumber = "";
  bookingId = null;

  document.getElementById("vehicleNumber").value = "";
  document.getElementById("selectedSlot").value = "";

  document.getElementById("amount").innerText = "Total: ₹0";
  document.getElementById("paymentAmount").innerText = "Amount: ₹0";
  document.getElementById("paymentStatus").innerText = "";

  document.getElementById("actualExitTime").value = "";

  resetExtraPayment();

  document.getElementById("emergencyStatus").innerText =
    "Demo parking slot released.";

  document.getElementById("bookingMessage").innerText = "";

  setGateStatus("CLOSED", "No active booking.");

  displaySlots();
};

// =====================================
// LOGOUT
// =====================================

window.logoutUser = async function() {
  if (!confirm("Are you sure you want to logout?")) return;

  try {
    await signOut(auth);

    dashboardPage.classList.add("hidden");
    loginPage.classList.remove("hidden");

    loginMessage.innerText = "";
    loginForm.reset();

    selectedSlot = null;
    totalAmount = 0;
    paymentDone = false;
    bookedVehicleNumber = "";
    bookingId = null;

    loginMessage.innerText = "";
    loginForm.reset();

  } catch (error) {
    console.error("Logout error:", error);
    alert("Logout failed: " + error.message);
  }
};
