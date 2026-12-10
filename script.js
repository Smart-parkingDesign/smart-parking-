<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Smart Parking System</title>
<link rel="stylesheet" href="style.css">
</head>
<body>

<!-- LOGIN PAGE -->
<section id="loginPage" class="page">
<div class="login-card">

<div class="logo">🅿️</div>
<h1>SMART PARKING</h1>
<p id="formSubtitle">Login to continue</p>

<p id="loginMessage"></p>

<form id="loginForm">
<label>Email Address</label>
<input type="email" id="loginEmail" placeholder="Enter email" required>

<label>Password</label>
<div class="password-box">
<input type="password" id="loginPassword" placeholder="Password" required>
<button type="button" class="small-btn" onclick="togglePassword('loginPassword',this)">Show</button>
</div>

<button type="submit">Login</button>

<p>Don't have an account?
<a href="#" onclick="showRegisterForm(event)">Create an account</a>
</p>

<button type="button" class="forgot" onclick="forgotPassword()">Forgot Password?</button>
</form>

<!-- REGISTER -->
<form id="registerForm" class="hidden">
<h2>Create an Account</h2>

<label>Email ID</label>
<input type="email" id="registerEmail" placeholder="Enter email" required>

<label>Create Password</label>
<input type="password" id="registerPassword" placeholder="Minimum 6 characters" minlength="6" required>

<label>Confirm Password</label>
<input type="password" id="confirmPassword" placeholder="Confirm password" required>

<button type="submit">Create Account</button>

<p>Already have an account?
<a href="#" onclick="showLoginForm(event)">Login</a>
</p>
</form>

</div>
</section>

<!-- DASHBOARD -->
<section id="dashboardPage" class="page hidden">

<header>
<h2>🅿️ SMART PARKING</h2>
<p>Parking Management Dashboard</p>
<button onclick="logoutUser()">Logout</button>
</header>

<main>

<h2>Parking Availability</h2>

<div class="vehicle-section">
<h3>🚗 Car Parking</h3>
<div id="carSlots" class="slots"></div>
</div>

<div class="vehicle-section">
<h3>🏍️ Bike Parking</h3>
<div id="bikeSlots" class="slots"></div>
</div>

<div class="vehicle-section">
<h3>Booking & Amount Calculation</h3>

<label>Vehicle Type</label>
<select id="vehicle">
<option value="bike">Bike</option>
<option value="car">Car</option>
</select>

<label>Selected Slot</label>
<input id="selectedSlot" readonly placeholder="Select a parking slot">

<label>Entry Date & Time</label>
<input type="datetime-local" id="entryTime" required>

<label>Exit Date & Time</label>
<input type="datetime-local" id="exitTime" required>

<button onclick="calculateAmount()">Calculate Amount</button>

<h2 id="amount">Total: ₹0</h2>
<p id="bookingMessage"></p>
</div>

<div class="vehicle-section">
<h3>Payment</h3>
<p id="paymentAmount">Amount: ₹0</p>

<button onclick="payNow()">Pay Now</button>
<button class="cancel" onclick="cancelPayment()">Cancel Payment</button>

<p id="paymentStatus"></p>
</div>

<div class="vehicle-section">
<h3>Emergency Exit</h3>
<button class="emergency" onclick="emergencyExit()">Emergency Exit</button>
<p id="emergencyStatus"></p>
</div>

</main>
</section>

<script type="module" src="script.js"></script>
</body>
</html>
