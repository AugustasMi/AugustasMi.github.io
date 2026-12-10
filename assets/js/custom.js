document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  const clearBtn = document.getElementById("clearBtn");
  const resultBox = document.getElementById("formResult");

  if (!form || !submitBtn || !resultBox) return;

  const firstNameInput = document.getElementById("firstName");
  const lastNameInput = document.getElementById("lastName");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");
  const addressInput = document.getElementById("address");
  const q1Input = document.getElementById("q1");
  const q2Input = document.getElementById("q2");
  const q3Input = document.getElementById("q3");

  const allFields = [
    firstNameInput,
    lastNameInput,
    emailInput,
    phoneInput,
    addressInput,
    q1Input,
    q2Input,
    q3Input,
  ].filter(Boolean);

  const errorEls = {
    firstName: document.getElementById("firstNameError"),
    lastName: document.getElementById("lastNameError"),
    email: document.getElementById("emailError"),
    phone: document.getElementById("phoneError"),
    address: document.getElementById("addressError"),
    q1: document.getElementById("q1Error"),
    q2: document.getElementById("q2Error"),
    q3: document.getElementById("q3Error"),
  };

  // Leidžia įvesti tik skaitmenis ir suformuoja "+370 6xx xxxxx" (8 skaitmenys po 370)
  function formatLithuanianPhone(rawValue) {
    let digits = String(rawValue || "").replace(/\D/g, "");

    if (digits.startsWith("370")) {
      digits = digits.slice(3);
    } else if (digits.startsWith("86")) {
      digits = digits.slice(1);
    }

    digits = digits.slice(0, 8);

    if (digits.length === 0) {
      return "";
    }

    const part1 = digits.slice(0, 3);
    const part2 = digits.slice(3, 8);

    return part2.length > 0 ? `+370 ${part1} ${part2}` : `+370 ${part1}`;
  }

  function isValidLtPhoneFormatted(formattedValue) {
    return /^\+370 6\d{2} \d{5}$/.test(formattedValue.trim());
  }

  function isValidLettersOnly(value) {
    return /^[A-Za-zÀ-ž\s-]+$/.test(value.trim()) && /[A-Za-zÀ-ž]/.test(value);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  function isValidScoreValue(rawValue) {
    const raw = String(rawValue || "").trim();
    if (raw === "") return false;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 1 && num <= 10;
  }

  function setFieldState(input, errorEl, message) {
    if (!input) return;
    if (message) {
      input.classList.add("is-invalid-field");
      if (errorEl) errorEl.textContent = message;
    } else {
      input.classList.remove("is-invalid-field");
      if (errorEl) errorEl.textContent = "";
    }
  }

  function validateScore(input, errorEl) {
    const raw = input.value.trim();
    if (raw === "") {
      setFieldState(input, errorEl, "Šis laukas privalomas (įveskite skaičių 1–10).");
      return false;
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 1 || num > 10) {
      setFieldState(input, errorEl, "Vertė turi būti nuo 1 iki 10.");
      return false;
    }
    setFieldState(input, errorEl, "");
    return true;
  }

  function validateField(field) {
    const val = field.value.trim();

    if (field === firstNameInput) {
      if (val === "") {
        setFieldState(field, errorEls.firstName, "Vardas yra privalomas.");
        return false;
      }
      if (!isValidLettersOnly(val)) {
        setFieldState(field, errorEls.firstName, "Vardą gali sudaryti tik raidės.");
        return false;
      }
      setFieldState(field, errorEls.firstName, "");
      return true;
    }

    if (field === lastNameInput) {
      if (val === "") {
        setFieldState(field, errorEls.lastName, "Pavardė yra privaloma.");
        return false;
      }
      if (!isValidLettersOnly(val)) {
        setFieldState(field, errorEls.lastName, "Pavardę gali sudaryti tik raidės.");
        return false;
      }
      setFieldState(field, errorEls.lastName, "");
      return true;
    }

    if (field === emailInput) {
      if (val === "") {
        setFieldState(field, errorEls.email, "El. paštas yra privalomas.");
        return false;
      }
      if (!isValidEmail(val)) {
        setFieldState(field, errorEls.email, "Įveskite tinkamą el. pašto adresą (pvz., vardas@pastas.lt).");
        return false;
      }
      setFieldState(field, errorEls.email, "");
      return true;
    }

    if (field === phoneInput) {
      if (val === "") {
        setFieldState(field, errorEls.phone, "Telefono numeris yra privalomas.");
        return false;
      }
      if (!isValidLtPhoneFormatted(val)) {
        setFieldState(field, errorEls.phone, "Numeris turi būti formato +370 6xx xxxxx.");
        return false;
      }
      setFieldState(field, errorEls.phone, "");
      return true;
    }

    if (field === addressInput) {
      if (val === "") {
        setFieldState(field, errorEls.address, "Adresas yra privalomas.");
        return false;
      }
      setFieldState(field, errorEls.address, "");
      return true;
    }

    if (field === q1Input) return validateScore(q1Input, errorEls.q1);
    if (field === q2Input) return validateScore(q2Input, errorEls.q2);
    if (field === q3Input) return validateScore(q3Input, errorEls.q3);

    return true;
  }

  function isFieldQuietlyValid(field) {
    const val = field.value.trim();
    if (field === firstNameInput || field === lastNameInput) {
      return val !== "" && isValidLettersOnly(val);
    }
    if (field === emailInput) return val !== "" && isValidEmail(val);
    if (field === phoneInput) return val !== "" && isValidLtPhoneFormatted(val);
    if (field === addressInput) return val !== "";
    if (field === q1Input || field === q2Input || field === q3Input) {
      return isValidScoreValue(val);
    }
    return false;
  }

  function validateAll(showErrors) {
    let allValid = true;

    allFields.forEach((field) => {
      const hasInteracted = field.dataset.touched === "true";
      if (showErrors || hasInteracted) {
        const valid = validateField(field);
        if (!valid) allValid = false;
      } else {
        const valid = isFieldQuietlyValid(field);
        if (!valid) allValid = false;
      }
    });

    submitBtn.disabled = !allValid;
    return allValid;
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      phoneInput.dataset.touched = "true";
      phoneInput.value = formatLithuanianPhone(phoneInput.value);
      validateAll(false);
    });

    phoneInput.addEventListener("blur", () => {
      phoneInput.dataset.touched = "true";
      validateAll(false);
    });
  }

  [
    firstNameInput,
    lastNameInput,
    emailInput,
    addressInput,
    q1Input,
    q2Input,
    q3Input,
  ]
    .filter(Boolean)
    .forEach((field) => {
      field.addEventListener("input", () => {
        field.dataset.touched = "true";
        validateAll(false);
      });
      field.addEventListener("change", () => {
        field.dataset.touched = "true";
        validateAll(false);
      });
      field.addEventListener("blur", () => {
        field.dataset.touched = "true";
        validateAll(false);
      });
    });

  validateAll(false);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    allFields.forEach((field) => {
      field.dataset.touched = "true";
    });

    const isValid = validateAll(true);
    if (!isValid) {
      submitBtn.disabled = true;
      return;
    }

    const score1 = Number(q1Input.value);
    const score2 = Number(q2Input.value);
    const score3 = Number(q3Input.value);
    const average = Number(((score1 + score2 + score3) / 3).toFixed(1));

    const submissionData = {
      vardas: firstNameInput.value.trim(),
      pavarde: lastNameInput.value.trim(),
      elPastas: emailInput.value.trim(),
      telefonoNumeris: phoneInput.value.trim(),
      adresas: addressInput.value.trim(),
      klausimas1: score1,
      klausimas2: score2,
      klausimas3: score3,
      vidurkis: average,
    };

    console.log("Formos duomenys:", submissionData);

    const safeEmail = escapeHtml(submissionData.elPastas);

    resultBox.innerHTML = `
      <p><strong>Vardas:</strong> ${escapeHtml(submissionData.vardas)}</p>
      <p><strong>Pavardė:</strong> ${escapeHtml(submissionData.pavarde)}</p>
      <p><strong>El. paštas:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
      <p><strong>Tel. Numeris:</strong> ${escapeHtml(submissionData.telefonoNumeris)}</p>
      <p><strong>Adresas:</strong> ${escapeHtml(submissionData.adresas)}</p>
      <p><strong>Įvertinimai (1–10):</strong> ${score1}, ${score2}, ${score3}</p>
      <p class="result-average">${escapeHtml(submissionData.vardas)} ${escapeHtml(submissionData.pavarde)}: ${average}</p>
    `;
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      form.reset();
      resultBox.innerHTML = "";

      allFields.forEach((field) => {
        field.value = "";
        delete field.dataset.touched;
        field.classList.remove("is-invalid-field");
      });

      Object.values(errorEls).forEach((el) => {
        if (el) el.textContent = "";
      });

      submitBtn.disabled = true;
    });
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
});