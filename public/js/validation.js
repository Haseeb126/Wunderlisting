// Bootstrap Form Validation Script
// This script handles form validation using Bootstrap's built-in validation styles

(function () {
  "use strict";

  // Get all forms with the needs-validation class
  const forms = document.querySelectorAll(".needs-validation");

  // Loop through each form and add validation event listener
  Array.from(forms).forEach(function (form) {
    form.addEventListener(
      "submit",
      function (event) {
        // Prevent form submission if validation fails
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }

        // Add Bootstrap validation feedback class
        form.classList.add("was-validated");
      },
      false
    );
  });

  // Real-time validation feedback for individual fields
  const inputs = document.querySelectorAll(
    '.form-control, input[type="number"], input[type="url"], input[type="text"], textarea'
  );

  inputs.forEach(function (input) {
    input.addEventListener("blur", function () {
      validateField(this);
    });

    input.addEventListener("input", function () {
      // Remove was-validated class from parent form on input to allow dynamic feedback
      const form = this.closest("form");
      if (form && form.classList.contains("was-validated")) {
        validateField(this);
      }
    });
  });

  /**
   * Validate individual field and show/hide feedback message
   * @param {HTMLElement} field - The input field to validate
   */
  function validateField(field) {
    const feedbackElement = field.nextElementSibling;

    if (!field.validity.valid) {
      field.classList.add("is-invalid");
      field.classList.remove("is-valid");

      // Show specific error messages based on validation type
      if (
        feedbackElement &&
        feedbackElement.classList.contains("invalid-feedback")
      ) {
        if (field.validity.valueMissing) {
          feedbackElement.textContent = `${
            field.name.charAt(0).toUpperCase() + field.name.slice(1)
          } is required.`;
        } else if (field.validity.typeMismatch) {
          if (field.type === "email") {
            feedbackElement.textContent =
              "Please provide a valid email address.";
          } else if (field.type === "url") {
            feedbackElement.textContent = "Please provide a valid URL.";
          } else if (field.type === "number") {
            feedbackElement.textContent = "Please provide a valid number.";
          }
        } else if (field.validity.rangeUnderflow) {
          feedbackElement.textContent = `Value must be greater than ${field.min}.`;
        } else if (field.validity.rangeOverflow) {
          feedbackElement.textContent = `Value must be less than ${field.max}.`;
        } else if (field.validity.patternMismatch) {
          feedbackElement.textContent = "Please match the requested format.";
        } else if (field.validity.tooShort) {
          feedbackElement.textContent = `Minimum length is ${field.minLength} characters.`;
        } else if (field.validity.tooLong) {
          feedbackElement.textContent = `Maximum length is ${field.maxLength} characters.`;
        }
      }
    } else {
      field.classList.remove("is-invalid");
      field.classList.add("is-valid");
    }
  }

  /**
   * Custom validation functions can be added here for specific business logic
   */

  // Example: Validate price is greater than 0
  const priceInput = document.getElementById("price");
  if (priceInput) {
    priceInput.addEventListener("blur", function () {
      if (this.value && parseFloat(this.value) <= 0) {
        this.classList.add("is-invalid");
        const feedback = this.nextElementSibling;
        if (feedback) {
          feedback.textContent = "Price must be greater than 0.";
        }
      }
    });
  }

  // Example: Validate title length
  const titleInput = document.getElementById("title");
  if (titleInput) {
    titleInput.addEventListener("blur", function () {
      if (this.value && this.value.length < 3) {
        this.classList.add("is-invalid");
        const feedback = this.nextElementSibling;
        if (feedback) {
          feedback.textContent = "Title must be at least 3 characters long.";
        }
      } else if (this.value && this.value.length > 100) {
        this.classList.add("is-invalid");
        const feedback = this.nextElementSibling;
        if (feedback) {
          feedback.textContent = "Title cannot exceed 100 characters.";
        }
      }
    });
  }

  // Example: Validate description length
  const descriptionInput = document.getElementById("description");
  if (descriptionInput) {
    descriptionInput.addEventListener("blur", function () {
      if (this.value && this.value.length < 10) {
        this.classList.add("is-invalid");
        const feedback = this.nextElementSibling;
        if (feedback) {
          feedback.textContent =
            "Description must be at least 10 characters long.";
        }
      } else if (this.value && this.value.length > 5000) {
        this.classList.add("is-invalid");
        const feedback = this.nextElementSibling;
        if (feedback) {
          feedback.textContent = "Description cannot exceed 5000 characters.";
        }
      }
    });
  }
})();
