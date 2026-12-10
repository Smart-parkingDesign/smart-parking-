import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

// =====================================
// 1. FIREBASE CONFIGURATION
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

// =====================================
// 2. VARIABLES
// =====================================

let cars = [false, false, false, false, false, false];
let bikes = [false, false, false, false, false, false];

let selectedSlot = null;
let totalAmount = 0;
let paymentDone = false;

// =====================================
// 3. PAGE ELEMENTS
// =====================================

const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginMessage = document.getElementById("loginMessage");

const carContainer = document.getElementById("carSlots");
const bikeContainer = document.getElementById("bikeSlots");

// =====================================
// 4. MESSAGE FUNCTION
// =====================================

function showMessage(message, color = "red") {
  loginMessage.innerText = message;
  loginMessage.style.color = color;
}

// =====================================
// 5. REGISTER / LOGIN FORM SWITCH
// =====================================

window.showRegisterForm = function(event) {
  event.preventDefault();

  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");

  document.getElementById("formSubtitle").innerText =
    "Create your account";

  showMessage("");
};

window.showLoginForm = function(event) {
  event.preventDefault();

  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");

  document.getElementById("formSubtitle").innerText =
    "Login to continue";

  showMessage("");
};

// =====================================
// 6. SHOW / HIDE PASSWORD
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
// 7. USER REGISTRATION
// =====================================

registerForm.addEventListener("submit", async function(event) {

  event.preventDefault();

  const email = document.getElementById("registerEmail")
    .value.trim();

  const password = document.getElementById("registerPassword").value;

  const confirmPassword =
    document.getElementById("confirmPassword").value;

  if (password.length < 6) {
    showMessage("Password must contain at least 6 characters!");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Passwords do not match!");
    return;
  }

  try {

    showMessage("Creating account...", "blue");

    const userCredential =
      await createUserWithEmailAndPassword(auth, email, password);

    await sendEmailVerification(userCredential.user);

    await signOut(auth);

    registerForm.reset();

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    document.getElementById("formSubtitle").innerText =
      "Login to continue";

    showMessage(
      "Account created! Please verify your email before login.",
      "green"
    );

  } catch (error) {

    console.error(error);

    if (error.code === "auth/email-already-in-use") {
      showMessage("This email is already registered.");
    } else if (error.code === "auth/invalid-email") {
      showMessage("Please enter a valid email address.");
    } else if (error.code === "auth/weak-password") {
      showMessage("Please use a stronger password.");
    } else {
      showMessage(error.message);
    }
  }
});

// =====================================
// 8. USER LOGIN
// =====================================

loginForm.addEventListener("submit", async function(event) {

  event.preventDefault();

  const email = document.getElementById("loginEmail")
    .value.trim();

  const password =
    document.getElementById("loginPassword").value;

  try {

    showMessage("Checking login...", "blue");

    const userCredential =
      await signInWithEmailAndPassword(auth, email, password);

    const user = userCredential.user;

    await user.reload();

    if (!user.emailVerified) {

      await sendEmailVerification(user);

      await signOut(auth);

      showMessage(
        "Email not verified! Please check your inbox and verify your email. A new verification link has been sent.",
        "red"
      );

      return;
    }

    showMessage("Login successful!", "green");

    loginForm.reset();

    setTimeout(function() {
