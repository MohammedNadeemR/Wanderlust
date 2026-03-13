// ============================================================
// public/js/booking.js — Booking Date Picker & Price Calculator
// ============================================================
// Provides a check-in / check-out date picker on the listing
// show page. Calculates the total cost including:
//   - Base price (price per night × number of nights)
//   - Service fee (5% of base price)
//   - GST (18% of subtotal)
//
// Uses the Flatpickr library for date selection.
//
// Depends on global variable set in show.ejs:
//   - listingPrice: the listing’s price per night
// ============================================================

const pricePerNight = listingPrice;    // Price per night from the listing (set in show.ejs)
let checkinDate = null;                 // Selected check-in date
let checkoutDate = null;                // Selected check-out date

// --- Check-In Date Picker ---
// Minimum date is today; when a date is picked, update the checkout
// picker’s minimum to be the day after check-in.
const checkinPicker = flatpickr("#checkin", {
    minDate: "today",
    dateFormat: "M d, Y",
    onChange: function (selectedDates) {
        checkinDate = selectedDates[0];
        // Checkout must be at least 1 day after check-in
        checkoutPicker.set("minDate", new Date(checkinDate.getTime() + 86400000));
        // If existing checkout is before new checkin, clear it
        if (checkoutDate && checkoutDate <= checkinDate) {
            checkoutPicker.clear();
            checkoutDate = null;
        }
        updateSummary();  // Recalculate totals
    }
});

// --- Check-Out Date Picker ---
// Minimum date is tomorrow by default (updated when check-in changes).
const checkoutPicker = flatpickr("#checkout", {
    minDate: new Date(Date.now() + 86400000),  // Tomorrow
    dateFormat: "M d, Y",
    onChange: function (selectedDates) {
        checkoutDate = selectedDates[0];
        updateSummary();  // Recalculate totals
    }
});

// --- Update Booking Summary ---
// Calculates and displays the price breakdown when both dates are selected.
// Breakdown: base price + 5% service fee + 18% GST = grand total
function updateSummary() {
    const summary = document.getElementById("booking-summary");
    if (checkinDate && checkoutDate) {
        const nights = Math.round((checkoutDate - checkinDate) / 86400000);  // Number of nights
        const basePrice = pricePerNight * nights;                             // Price × nights
        const serviceFee = Math.round(basePrice * 0.05);                      // 5% service fee
        const subtotal = basePrice + serviceFee;
        const gst = Math.round(subtotal * 0.18);                              // 18% GST
        const grandTotal = subtotal + gst;

        // Update the DOM with calculated values (formatted in Indian locale)
        document.getElementById("num-nights").textContent = nights;
        document.getElementById("base-price").textContent = "₹" + basePrice.toLocaleString("en-IN");
        document.getElementById("service-fee").textContent = "₹" + serviceFee.toLocaleString("en-IN");
        document.getElementById("gst-amount").textContent = "₹" + gst.toLocaleString("en-IN");
        document.getElementById("total-price").textContent = "₹" + subtotal.toLocaleString("en-IN");
        document.getElementById("total-final").textContent = "₹" + grandTotal.toLocaleString("en-IN");
        summary.style.display = "block";                                      // Show the summary section
    } else {
        summary.style.display = "none";                                       // Hide if dates incomplete
    }
}

// --- Reserve Button ---
// Opens the date picker if dates haven’t been selected yet;
// otherwise shows a placeholder alert (reservation not yet implemented).
document.getElementById("reserve-btn").addEventListener("click", function () {
    if (!checkinDate || !checkoutDate) {
        checkinPicker.open();  // Prompt user to pick dates first
    } else {
        alert("Reservation feature coming soon! Your dates: " +
            checkinDate.toLocaleDateString() + " → " + checkoutDate.toLocaleDateString());
    }
});
