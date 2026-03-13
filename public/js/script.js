// ============================================================
// public/js/script.js — Client-Side Bootstrap Validation & Flash Alerts
// ============================================================
// 1. Prevents form submission if Bootstrap validation fails
//    (adds 'was-validated' class to show error messages)
// 2. Auto-dismisses flash alert messages after 5 seconds
//    with a fade-out animation.
// Loaded on every page via boilerplate.ejs.
// ============================================================

// --- Bootstrap Form Validation ---
// Disables default form submission for forms with '.needs-validation'
// and shows validation feedback (red borders + error messages)
(() => {
  'use strict'

  // Select all forms that have the 'needs-validation' class
  const forms = document.querySelectorAll('.needs-validation')

  // Attach a submit event listener to each form
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {    // If form has invalid fields...
        event.preventDefault()         // ...prevent the form from submitting
        event.stopPropagation()        // ...stop the event from bubbling
      }

      form.classList.add('was-validated')  // Add class to trigger Bootstrap validation styles
    }, false)
  })
})()

// --- Auto-Dismiss Flash Alerts ---
// After 5 seconds, fade out and remove flash messages from the DOM.
document.addEventListener('DOMContentLoaded', () => {
  const alerts = document.querySelectorAll('.alert');
  
  alerts.forEach(alert => {
    setTimeout(() => {
      if (alert) {
        alert.style.animation = 'alertFadeOut 0.4s ease forwards'; // Play fade-out animation
        setTimeout(() => alert.remove(), 400);                      // Remove from DOM after animation
      }
    }, 5000); // Wait 5 seconds before starting fade-out
  });
});