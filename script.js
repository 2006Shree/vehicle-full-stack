"use strict";

/* =========================================
   DRIVE EASE VEHICLE RENTAL SYSTEM
   OOP: Vehicle and Booking classes
========================================= */

// ---------- Utility Functions ----------

function todayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day));
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    return parseDate(dateString).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
}

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 4000);
}

function readStorage(key, fallback = []) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch (error) {
        console.error(`Unable to read ${key}`, error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`Unable to save ${key}`, error);
        showToast("Browser storage is unavailable. Please try again.");
        return false;
    }
}


// ---------- Vehicle Class ----------

class Vehicle {
    constructor(
        id,
        name,
        type,
        category,
        price,
        image,
        seats,
        transmission,
        fuel,
        year,
        description,
        tags
    ) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.category = category;
        this.price = price;
        this.image = image;
        this.seats = seats;
        this.transmission = transmission;
        this.fuel = fuel;
        this.year = year;
        this.description = description;
        this.tags = tags;
    }

    getFormattedPrice() {
        return formatCurrency(this.price);
    }

    matchesCategory(category) {
        return category === "All" || this.tags.includes(category);
    }

    getCardHTML() {
        return `
            <article class="vehicle-card">
                <div class="vehicle-image">
                    <img
                        src="${this.image}"
                        alt="${this.name}"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='https://placehold.co/900x600/f0f4f0/315b45?text=Vehicle+Image';"
                    >
                    <span class="vehicle-badge">${this.type}</span>
                </div>

                <div class="vehicle-content">
                    <span class="vehicle-category">${this.category}</span>

                    <div class="vehicle-title-row">
                        <h3>${this.name}</h3>
                        <span class="vehicle-year">${this.year}</span>
                    </div>

                    <p class="vehicle-description">${this.description}</p>

                    <div class="vehicle-specs">
                        <span>👥 ${this.seats} ${this.type === "Two-Wheeler" ? "Rider" : "Seats"}</span>
                        <span>⚙️ ${this.transmission}</span>
                        <span>⛽ ${this.fuel}</span>
                    </div>

                    <div class="vehicle-footer">
                        <div class="vehicle-price">
                            <strong>${this.getFormattedPrice()}</strong>
                            <span>per day</span>
                        </div>

                        <button
                            type="button"
                            class="book-button"
                            data-book="${this.id}"
                        >
                            Book Now →
                        </button>
                    </div>
                </div>
            </article>
        `;
    }
}


// ---------- Booking Class ----------

class Booking {
    constructor(details, vehicle) {
        this.reference = this.generateReference();
        this.customerName = details.name;
        this.customerEmail = details.email;
        this.customerPhone = details.phone;

        this.vehicleId = vehicle.id;
        this.vehicleName = vehicle.name;
        this.vehicleType = vehicle.type;

        this.pickupDate = details.pickup;
        this.returnDate = details.returnDate;
        this.location = details.location;

        this.paymentMethod = details.paymentMethod;
        this.paymentProvider = details.paymentProvider || "Not applicable";

        this.days = this.calculateDays();
        this.dailyPrice = vehicle.price;
        this.totalPrice = this.days * this.dailyPrice;

        this.ageConfirmed = details.ageConfirmed;
        this.termsAccepted = details.termsAccepted;
        this.status = "Booking Submitted";
        this.createdAt = new Date().toISOString();
    }

    generateReference() {
        return "DE" + Date.now().toString().slice(-8);
    }

    calculateDays() {
        const start = parseDate(this.pickupDate);
        const end = parseDate(this.returnDate);

        return Math.round((end - start) / 86400000);
    }

    getSummary() {
        return {
            reference: this.reference,
            customerName: this.customerName,
            vehicleName: this.vehicleName,
            vehicleType: this.vehicleType,
            pickupDate: this.pickupDate,
            returnDate: this.returnDate,
            location: this.location,
            days: this.days,
            dailyPrice: this.dailyPrice,
            totalPrice: this.totalPrice,
            paymentMethod: this.paymentMethod,
            paymentProvider: this.paymentProvider,
            status: this.status
        };
    }

    save() {
        // Demo booking storage. A real system needs a secure backend.
        const bookings = readStorage("driveEaseBookings", []);
        bookings.push(this.getSummary());

        return saveStorage("driveEaseBookings", bookings);
    }
}


// ---------- Vehicle Inventory ----------

const vehicleImages = {
    swift:
        "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80",

    i20:
        "https://commons.wikimedia.org/wiki/Special:FilePath/Hyundai_i20_(17047257240).jpg?width=900",

    seltos:
        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80",

    fortuner:
        "https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Fortuner_India.jpg?width=900",

    bmw:
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80",

    tesla:
        "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=900&q=80",

    bike:
        "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80",

    scooter:
        "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80"
};

const vehicles = [
    new Vehicle(
        1,
        "Maruti Swift",
        "Car",
        "Hatchback",
        1500,
        vehicleImages.swift,
        5,
        "Manual",
        "Petrol",
        2024,
        "An economical and practical choice for city journeys.",
        ["Hatchback"]
    ),

    new Vehicle(
        2,
        "Hyundai i20",
        "Car",
        "Premium Hatchback",
        1800,
        vehicleImages.i20,
        5,
        "Manual",
        "Petrol",
        2024,
        "A stylish hatchback with a comfortable cabin.",
        ["Hatchback"]
    ),

    new Vehicle(
        3,
        "Kia Seltos",
        "Car",
        "SUV",
        3000,
        vehicleImages.seltos,
        5,
        "Automatic",
        "Petrol",
        2024,
        "A versatile SUV for family trips and longer drives.",
        ["SUV"]
    ),

    new Vehicle(
        4,
        "Toyota Fortuner",
        "Car",
        "Luxury SUV",
        5500,
        vehicleImages.fortuner,
        7,
        "Automatic",
        "Diesel",
        2024,
        "A spacious SUV for premium road trips.",
        ["SUV", "Luxury"]
    ),

    new Vehicle(
        5,
        "BMW 3 Series",
        "Car",
        "Luxury Sedan",
        7000,
        vehicleImages.bmw,
        5,
        "Automatic",
        "Petrol",
        2024,
        "A premium sedan for a refined driving experience.",
        ["Luxury"]
    ),

    new Vehicle(
        6,
        "Tesla Model 3",
        "Car",
        "Electric Car",
        6000,
        vehicleImages.tesla,
        5,
        "Automatic",
        "Electric",
        2024,
        "A modern electric car with a quiet driving experience.",
        ["Electric"]
    ),

    new Vehicle(
        7,
        "Royal Enfield Classic 350",
        "Two-Wheeler",
        "Motorcycle",
        900,
        vehicleImages.bike,
        1,
        "Manual",
        "Petrol",
        2024,
        "A classic-style motorcycle for comfortable rides.",
        ["Two-Wheeler"]
    ),

    new Vehicle(
        8,
        "Honda Activa",
        "Two-Wheeler",
        "Scooter",
        500,
        vehicleImages.scooter,
        1,
        "Automatic",
        "Petrol",
        2024,
        "A convenient scooter for everyday city travel.",
        ["Two-Wheeler"]
    )
];


// ---------- Application State ----------

let selectedCategory = "All";
let selectedVehicle = null;
let searchLocation = "";
let authMode = "login";
let loggedInUser = null;

const vehicleGrid = document.getElementById("vehicleGrid");
const vehicleCount = document.getElementById("vehicleCount");
const emptyMessage = document.getElementById("emptyMessage");
const sortSelect = document.getElementById("sortSelect");


// ---------- Vehicle Display ----------

function renderVehicles() {
    let list = vehicles.filter(vehicle =>
        vehicle.matchesCategory(selectedCategory)
    );

    const sort = sortSelect.value;

    if (sort === "low") {
        list.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
        list.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
        list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
        list.sort((a, b) => a.id - b.id);
    }

    vehicleGrid.innerHTML = list
        .map(vehicle => vehicle.getCardHTML())
        .join("");

    vehicleCount.textContent =
        `${list.length} vehicle${list.length === 1 ? "" : "s"} available`;

    emptyMessage.hidden = list.length > 0;
}

sortSelect.addEventListener("change", renderVehicles);


// ---------- Category Buttons ----------

document.querySelectorAll(".category-card").forEach(button => {
    button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;

        document.querySelectorAll(".category-card").forEach(card => {
            card.classList.toggle("active", card === button);
        });

        renderVehicles();

        document.getElementById("vehicles").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
});


// ---------- Reset Filters ----------

document.getElementById("resetFilters").addEventListener("click", () => {
    selectedCategory = "All";
    sortSelect.value = "recommended";

    document.querySelectorAll(".category-card").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === "All"
        );
    });

    renderVehicles();
    showToast("All vehicle filters have been reset.");
});


// ---------- Search ----------

const pickupDate = document.getElementById("pickupDate");
const returnDate = document.getElementById("returnDate");

pickupDate.min = todayString();
returnDate.min = todayString();

pickupDate.addEventListener("change", () => {
    returnDate.min = pickupDate.value || todayString();

    if (returnDate.value && returnDate.value <= pickupDate.value) {
        returnDate.value = "";
    }
});

document.getElementById("searchForm").addEventListener("submit", event => {
    event.preventDefault();

    const location = document.getElementById("location").value.trim();
    const start = pickupDate.value;
    const end = returnDate.value;

    if (!location) {
        showToast("Please enter your pickup location.");
        return;
    }

    if (!start || !end) {
        showToast("Please select pickup and return dates.");
        return;
    }

    if (start < todayString()) {
        showToast("Pickup date cannot be in the past.");
        return;
    }

    if (end <= start) {
        showToast("Return date must be after pickup date.");
        return;
    }

    searchLocation = location;
    selectedCategory = "All";

    document.querySelectorAll(".category-card").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === "All"
        );
    });

    renderVehicles();

    showToast(`Vehicles listed for pickup in ${location}. Select a vehicle to book.`);

    document.getElementById("vehicles").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});


// ---------- Modal Helpers ----------

function openModal(id) {
    const modal = document.getElementById(id);

    if (!modal) return;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
}

function closeModal(id) {
    const modal = document.getElementById(id);

    if (!modal) return;

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");

    const anotherModalOpen = [...document.querySelectorAll(".modal")]
        .some(item => item.classList.contains("open"));

    document.body.classList.toggle("modal-open", anotherModalOpen);
}

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.dataset.close);
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal.open").forEach(modal => {
            closeModal(modal.id);
        });
    }
});


// ---------- Login / Signup UI ----------

const authModal = document.getElementById("authModal");
const authForm = document.getElementById("authForm");
const authNameField = document.getElementById("authNameField");
const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");

function setAuthMode(mode) {
    authMode = mode;

    const isSignup = mode === "signup";

    document.getElementById("showLogin").classList.toggle("active", !isSignup);
    document.getElementById("showSignup").classList.toggle("active", isSignup);

    authNameField.hidden = !isSignup;
    authName.required = isSignup;

    document.getElementById("authTitle").textContent =
        isSignup ? "Create your account" : "Welcome back!";

    document.getElementById("authDescription").textContent =
        isSignup
            ? "Sign up to get started with DriveEase."
            : "Log in to your DriveEase account.";

    document.getElementById("authSubmit").textContent =
        isSignup ? "Create Account" : "Login";

    authPassword.autocomplete =
        isSignup ? "new-password" : "current-password";
}

function openAuth(mode) {
    setAuthMode(mode);
    authForm.reset();
    openModal("authModal");
}

document.getElementById("loginButton").addEventListener("click", () => {
    openAuth("login");
});

document.getElementById("signupButton").addEventListener("click", () => {
    openAuth("signup");
});

document.getElementById("footerLogin").addEventListener("click", () => {
    openAuth("login");
});

document.getElementById("showLogin").addEventListener("click", () => {
    setAuthMode("login");
});

document.getElementById("showSignup").addEventListener("click", () => {
    setAuthMode("signup");
});


// ---------- Demo Authentication ----------

function updateAuthButtons() {
    const loginButton = document.getElementById("loginButton");
    const signupButton = document.getElementById("signupButton");

    if (loggedInUser) {
        loginButton.textContent = loggedInUser.name.split(" ")[0];
        loginButton.title = `Signed in as ${loggedInUser.email}`;
        signupButton.textContent = "Logout";

        signupButton.onclick = () => {
            loggedInUser = null;

            try {
                localStorage.removeItem("driveEaseSession");
            } catch (error) {
                console.warn("Session storage could not be cleared.");
            }

            updateAuthButtons();
            showToast("You have logged out.");
        };
    } else {
        loginButton.textContent = "Login";
        loginButton.title = "Log in to your account";
        signupButton.textContent = "Sign Up";
        signupButton.onclick = () => openAuth("signup");
    }
}

try {
    loggedInUser = JSON.parse(
        localStorage.getItem("driveEaseSession") || "null"
    );
} catch (error) {
    loggedInUser = null;
}

updateAuthButtons();

authForm.addEventListener("submit", event => {
    event.preventDefault();

    const email = authEmail.value.trim().toLowerCase();
    const password = authPassword.value;

    if (!email || !password) {
        showToast("Please enter your email and password.");
        return;
    }

    const users = readStorage("driveEaseUsers", []);

    if (authMode === "signup") {
        const name = authName.value.trim();

        if (!name) {
            showToast("Please enter your full name.");
            return;
        }

        if (password.length < 6) {
            showToast("Password must contain at least 6 characters.");
            return;
        }

        if (users.some(user => user.email === email)) {
            showToast("An account with this email already exists.");
            return;
        }

        /*
         * Demonstration only.
         * Never store plain-text passwords in a real application.
         * Use a secure server with password hashing and authentication.
         */
        users.push({
            name,
            email,
            password
        });

        if (!saveStorage("driveEaseUsers", users)) {
            return;
        }

        loggedInUser = { name, email };

        if (!saveStorage("driveEaseSession", loggedInUser)) {
            loggedInUser = null;
            updateAuthButtons();
            return;
        }

        updateAuthButtons();
        closeModal("authModal");
        authForm.reset();

        showToast(`Welcome to DriveEase, ${name}!`);
        return;
    }

    const matchingUser = users.find(user =>
        user.email === email && user.password === password
    );

    if (!matchingUser) {
        showToast("Incorrect email or password. Please try again.");
        return;
    }

    loggedInUser = {
        name: matchingUser.name,
        email: matchingUser.email
    };

    if (!saveStorage("driveEaseSession", loggedInUser)) {
        loggedInUser = null;
        updateAuthButtons();
        return;
    }

    updateAuthButtons();
    closeModal("authModal");
    authForm.reset();

    showToast(`Welcome back, ${matchingUser.name}!`);
});


// ---------- Booking Elements ----------

const bookingForm = document.getElementById("bookingForm");
const bookingModal = document.getElementById("bookingModal");

const bookingPickup = document.getElementById("bookingPickup");
const bookingReturn = document.getElementById("bookingReturn");
const bookingLocation = document.getElementById("bookingLocation");

const estimatedTotal = document.getElementById("estimatedTotal");
const priceBreakdown = document.getElementById("priceBreakdown");

const onlinePaymentField = document.getElementById("onlinePaymentField");
const onlineProvider = document.getElementById("onlineProvider");


// ---------- Open Booking ----------

function openBookingModal(vehicleId) {
    selectedVehicle = vehicles.find(vehicle => vehicle.id === vehicleId);

    if (!selectedVehicle) {
        showToast("Vehicle not found.");
        return;
    }

    const today = todayString();

    const start = pickupDate.value && pickupDate.value >= today
        ? pickupDate.value
        : today;

    const end = returnDate.value && returnDate.value > start
        ? returnDate.value
        : "";

    document.getElementById("bookingVehicle").innerHTML = `
        <img
            src="${selectedVehicle.image}"
            alt="${selectedVehicle.name}"
            onerror="this.onerror=null;this.src='https://placehold.co/300x200/f0f4f0/315b45?text=Vehicle';"
        >
        <div>
            <strong>${selectedVehicle.name}</strong>
            <span>${selectedVehicle.category}</span>
            <span>${selectedVehicle.getFormattedPrice()} per day</span>
        </div>
    `;

    document.getElementById("customerName").value =
        loggedInUser?.name || "";

    document.getElementById("customerEmail").value =
        loggedInUser?.email || "";

    document.getElementById("customerPhone").value = "";

    bookingPickup.min = today;
    bookingPickup.value = start;

    bookingReturn.min = start;
    bookingReturn.value = end;

    bookingLocation.value = searchLocation;

    // Reset consent for each new booking.
    document.getElementById("ageConfirm").checked = false;
    document.getElementById("termsConfirm").checked = false;

    // Default payment method is Cash.
    document.querySelector('input[name="paymentMethod"][value="Cash"]').checked = true;

    onlineProvider.value = "";
    onlinePaymentField.hidden = true;
    onlineProvider.required = false;

    updateBookingPrice();
    openModal("bookingModal");
}

vehicleGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-book]");

    if (!button) return;

    openBookingModal(Number(button.dataset.book));
});


// ---------- Booking Date Validation ----------

bookingPickup.min = todayString();
bookingReturn.min = todayString();

bookingPickup.addEventListener("change", () => {
    bookingReturn.min = bookingPickup.value || todayString();

    if (bookingReturn.value && bookingReturn.value <= bookingPickup.value) {
        bookingReturn.value = "";
    }

    updateBookingPrice();
});

bookingReturn.addEventListener("change", updateBookingPrice);


// ---------- Payment Selection ----------

document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
    radio.addEventListener("change", () => {
        const onlineSelected =
            document.querySelector('input[name="paymentMethod"]:checked').value === "Online";

        onlinePaymentField.hidden = !onlineSelected;
        onlineProvider.required = onlineSelected;

        if (!onlineSelected) {
            onlineProvider.value = "";
        }
    });
});


// ---------- Booking Price ----------

function updateBookingPrice() {
    if (!selectedVehicle) {
        estimatedTotal.textContent = formatCurrency(0);
        priceBreakdown.textContent = "Select your dates to calculate the cost.";
        return;
    }

    const start = bookingPickup.value;
    const end = bookingReturn.value;

    if (!start || !end || end <= start) {
        estimatedTotal.textContent = formatCurrency(0);
        priceBreakdown.textContent =
            "Return date must be after the pickup date.";
        return;
    }

    const days = Math.round(
        (parseDate(end) - parseDate(start)) / 86400000
    );

    const total = days * selectedVehicle.price;

    estimatedTotal.textContent = formatCurrency(total);
    priceBreakdown.textContent =
        `${days} day${days === 1 ? "" : "s"} × ${formatCurrency(selectedVehicle.price)} per day`;
}


// ---------- Terms and Conditions ----------

document.getElementById("viewTerms").addEventListener("click", () => {
    openModal("termsModal");
});

document.getElementById("acceptTerms").addEventListener("click", () => {
    document.getElementById("termsConfirm").checked = true;
    closeModal("termsModal");
});


// ---------- Submit Booking ----------

bookingForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!selectedVehicle) {
        showToast("Please select a vehicle.");
        return;
    }

    const name = document.getElementById("customerName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();

    const start = bookingPickup.value;
    const end = bookingReturn.value;
    const location = bookingLocation.value.trim();

    const ageConfirmed = document.getElementById("ageConfirm").checked;
    const termsAccepted = document.getElementById("termsConfirm").checked;

    const paymentMethod =
        document.querySelector('input[name="paymentMethod"]:checked')?.value;

    const paymentProvider =
        paymentMethod === "Online" ? onlineProvider.value : "";

    if (!name || !email || !phone || !start || !end || !location) {
        showToast("Please complete all required booking fields.");
        return;
    }

    if (start < todayString()) {
        showToast("Pickup date cannot be in the past.");
        return;
    }

    if (end <= start) {
        showToast("Return date must be after pickup date.");
        return;
    }

    if (!ageConfirmed) {
        showToast("You must confirm that you are at least 18 years old.");
        document.getElementById("ageConfirm").focus();
        return;
    }

    if (!termsAccepted) {
        showToast("Please read and accept the Terms and Conditions.");
        document.getElementById("termsConfirm").focus();
        return;
    }

    if (!paymentMethod) {
        showToast("Please select a payment method.");
        return;
    }

    if (paymentMethod === "Online" && !paymentProvider) {
        showToast("Please select PhonePe or Google Pay.");
        onlineProvider.focus();
        return;
    }

    const booking = new Booking({
        name,
        email,
        phone,
        pickup: start,
        returnDate: end,
        location,
        paymentMethod,
        paymentProvider,
        ageConfirmed,
        termsAccepted
    }, selectedVehicle);

    if (!booking.save()) {
        return;
    }

    closeModal("bookingModal");
    bookingForm.reset();

    onlinePaymentField.hidden = true;
    onlineProvider.required = false;

    showToast(
        `Booking submitted! Ref: ${booking.reference}. Total: ${formatCurrency(booking.totalPrice)}. Payment: ${paymentMethod}${paymentProvider ? " (" + paymentProvider + ")" : ""}.`
    );

    console.log("DriveEase demo booking:", booking.getSummary());
});


// ---------- Mobile Navigation ----------

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
        "aria-label",
        open ? "Close navigation" : "Open navigation"
    );

    menuToggle.textContent = open ? "×" : "☰";
});

navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
        menuToggle.textContent = "☰";
    });
});


// ---------- Footer Year ----------

document.getElementById("currentYear").textContent =
    new Date().getFullYear();


// ---------- Initial Setup ----------

setAuthMode("login");
renderVehicles();