
"use strict";

// =========================
// CONTACT FORM VALIDATION
// =========================

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

const fields = [
    {
        input: document.getElementById("name"),
        error: document.getElementById("nameError"),
        label: "Full name"
    },
    {
        input: document.getElementById("email"),
        error: document.getElementById("emailError"),
        label: "Email address"
    },
    {
        input: document.getElementById("subject"),
        error: document.getElementById("subjectError"),
        label: "Subject"
    },
    {
        input: document.getElementById("message"),
        error: document.getElementById("messageError"),
        label: "Message"
    }
];

// Display or clear an individual field's error.
function setFieldError(field, message) {
    field.error.textContent = message;

    if (message) {
        field.input.setAttribute("aria-invalid", "true");
    } else {
        field.input.removeAttribute("aria-invalid");
    }
}

// Validate a field and return whether it is valid.
function validateField(field) {
    const value = field.input.value.trim();

    if (value === "") {
        setFieldError(field, `${field.label} is required.`);
        return false;
    }

    if (field.input.type === "email") {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(value)) {
            setFieldError(
                field,
                "Please enter a valid email address, such as name@example.com."
            );
            return false;
        }
    }

    setFieldError(field, "");
    return true;
}

// Clear errors as users correct their entries.
fields.forEach((field) => {
    field.input.addEventListener("input", () => {
        validateField(field);
        formStatus.textContent = "";
        formStatus.className = "status-message";
    });

    field.input.addEventListener("blur", () => {
        if (field.input.value.trim() !== "") {
            validateField(field);
        }
    });
});

// Process the form without reloading the page.
contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    formStatus.textContent = "";
    formStatus.className = "status-message";

    let formIsValid = true;

    fields.forEach((field) => {
        if (!validateField(field)) {
            formIsValid = false;
        }
    });

    if (!formIsValid) {
        formStatus.textContent =
            "Please correct the errors above before submitting.";
        formStatus.classList.add("failure");

        const firstInvalidField = fields.find(
            (field) =>
                field.input.getAttribute("aria-invalid") === "true"
        );

        if (firstInvalidField) {
            firstInvalidField.input.focus();
        }

        return;
    }

    // Demo submission: no message is sent to a server.
    const formData = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        subject: document.getElementById("subject").value.trim(),
        message: document.getElementById("message").value.trim()
    };

    console.log("Validated form data:", formData);

    formStatus.textContent =
        "Success! Your form passed validation. Connect a submission service to send it.";
    formStatus.classList.add("success");

    contactForm.reset();

    fields.forEach((field) => {
        setFieldError(field, "");
    });
});

// =========================
// PUBLIC API WITH FETCH()
// =========================

const apiButton = document.getElementById("apiButton");
const apiResult = document.getElementById("apiResult");

apiButton.addEventListener("click", async () => {
    apiButton.disabled = true;
    apiResult.setAttribute("aria-busy", "true");
    apiResult.replaceChildren();

    const loadingMessage = document.createElement("p");
    loadingMessage.textContent = "Loading data from the API...";
    apiResult.appendChild(loadingMessage);

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/posts/1"
        );

        // fetch() does not automatically reject HTTP error statuses.
        if (!response.ok) {
            throw new Error(
                `Request failed with status ${response.status}`
            );
        }

        const data = await response.json();

        // Build the result safely using textContent.
        const heading = document.createElement("h3");
        heading.textContent = data.title;

        const paragraph = document.createElement("p");
        paragraph.textContent = data.body;

        const id = document.createElement("p");
        id.textContent = `Post ID: ${data.id}`;

        apiResult.replaceChildren(heading, paragraph, id);
    } catch (error) {
        const errorMessage = document.createElement("p");
        errorMessage.textContent =
            "Unable to load the API data. Check your internet connection and try again.";

        apiResult.replaceChildren(errorMessage);
        console.error("API request error:", error);
    } finally {
        apiButton.disabled = false;
        apiResult.setAttribute("aria-busy", "false");
    }
});

