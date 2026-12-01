const state = {
  authEmail: localStorage.getItem("guestBookingAuthEmail") || "",
  authToken: localStorage.getItem("guestBookingAuthToken") || "",
  authMode: localStorage.getItem("guestBookingAuthMode") || "verification",
  wizardStep: 1,
  isVietnamese: false,
  branchId: "D7",
  checkIn: "",
  checkOut: "",
  bioSex: "",
  selectedBed: null,
  availability: null,
  pricingConfig: null,
  cancellationPolicy: "cancellable",
  stripeConfigured: false,
  gallery: null,
  galleryIndex: 0,
  galleryBranchId: "D7",
  closedBranches: [],
  branchClosureNotice: null,
  recentGuestProfileLoaded: false,
  donationCouponValid: false,
  promoCodeValid: false,
  promoDiscountVnd: 0,
  myBookings: [],
  myBookingsExpanded: false,
  loginCardOpen: false
};

let recentGuestProfileSaveTimer = null;
let promoQuoteRequestId = 0;

const els = {
  authEmail: document.getElementById("authEmail"),
  authWebsite: document.getElementById("authWebsite"),
  authCode: document.getElementById("authCode"),
  authStatus: document.getElementById("authStatus"),
  accountSetupPanel: document.getElementById("accountSetupPanel"),
  accountPassword: document.getElementById("accountPassword"),
  accountPasswordConfirm: document.getElementById("accountPasswordConfirm"),
  accountStatus: document.getElementById("accountStatus"),
  createAccountBtn: document.getElementById("createAccountBtn"),
  sendCodeBtn: document.getElementById("sendCodeBtn"),
  verifyCodeBtn: document.getElementById("verifyCodeBtn"),
  heroLoginBtn: document.getElementById("heroLoginBtn"),
  heroSignedIn: document.getElementById("heroSignedIn"),
  heroSignedInLabel: document.getElementById("heroSignedInLabel"),
  heroLogoutBtn: document.getElementById("heroLogoutBtn"),
  heroLoginHint: document.getElementById("heroLoginHint"),
  loginCard: document.getElementById("loginCard"),
  loginEmail: document.getElementById("loginEmail"),
  loginPassword: document.getElementById("loginPassword"),
  loginSubmitBtn: document.getElementById("loginSubmitBtn"),
  loginStatus: document.getElementById("loginStatus"),
  myBookingsCard: document.getElementById("myBookingsCard"),
  myBookingsToggle: document.getElementById("myBookingsToggle"),
  myBookingsBody: document.getElementById("myBookingsBody"),
  myBookingsList: document.getElementById("myBookingsList"),
  myBookingsSummary: document.getElementById("myBookingsSummary"),
  siteTitle: document.getElementById("siteTitle"),
  wizardCard: document.getElementById("wizardCard"),
  stepOneCard: document.getElementById("stepOneCard"),
  searchCard: document.getElementById("searchCard"),
  roomsCard: document.getElementById("roomsCard"),
  authCard: document.getElementById("authCard"),
  bookingCard: document.getElementById("bookingCard"),
  profileStatus: document.getElementById("profileStatus"),
  wizardSteps: Array.from(document.querySelectorAll("[data-step]")),
  galleryImage: document.getElementById("galleryImage"),
  galleryBranchLabel: document.getElementById("galleryBranchLabel"),
  galleryCounter: document.getElementById("galleryCounter"),
  galleryTitle: document.getElementById("galleryTitle"),
  galleryCaption: document.getElementById("galleryCaption"),
  galleryDots: document.getElementById("galleryDots"),
  galleryShell: document.getElementById("galleryShell"),
  galleryD2Btn: document.getElementById("galleryD2Btn"),
  galleryD7Btn: document.getElementById("galleryD7Btn"),
  galleryPrevBtn: document.getElementById("galleryPrevBtn"),
  galleryNextBtn: document.getElementById("galleryNextBtn"),
  isVietnamese: document.getElementById("isVietnamese"),
  branchId: document.getElementById("branchId"),
  branchLabel: document.getElementById("branchLabel"),
  checkIn: document.getElementById("checkIn"),
  checkOut: document.getElementById("checkOut"),
  bioSex: document.getElementById("bioSex"),
  idPhoto: document.getElementById("idPhoto"),
  idPhotoWrap: document.getElementById("idPhotoWrap"),
  bioSexWrap: document.querySelector('label[for="bioSex"]') || document.getElementById("bioSex").closest("label"),
  refreshBtn: document.getElementById("refreshBtn"),
  roomsGrid: document.getElementById("roomsGrid"),
  selectedBedLabel: document.getElementById("selectedBedLabel"),
  priceSummary: document.getElementById("priceSummary"),
  priceDetails: document.getElementById("priceDetails"),
  statusMessage: document.getElementById("statusMessage"),
  guestName: document.getElementById("guestName"),
  guestEmail: document.getElementById("guestEmail"),
  guestPhone: document.getElementById("guestPhone"),
  cancellationPolicy: document.getElementById("cancellationPolicy"),
  cancellationPolicyNote: document.getElementById("cancellationPolicyNote"),
  notes: document.getElementById("notes"),
  bookBtn: document.getElementById("bookBtn"),
  referralCode: document.getElementById("referralCode"),
  donationCouponCode: document.getElementById("donationCouponCode"),
  donationCouponStatus: document.getElementById("donationCouponStatus"),
  promoCode: document.getElementById("promoCode"),
  promoCodeStatus: document.getElementById("promoCodeStatus"),
  referralHostelBanner: document.getElementById("referralHostelBanner"),
  referralHostelBody: document.getElementById("referralHostelBody"),
  branchClosureBanner: document.getElementById("branchClosureBanner")
};

function setDefaultDates() {
  const dates = window.CozoroBusinessDates;
  const today = dates ? dates.businessTodayKey() : new Date().toISOString().slice(0, 10);
  const checkIn = dates ? dates.addBusinessDays(today, 1) : today;
  const checkOut = dates ? dates.addBusinessDays(today, 4) : today;
  state.checkIn = checkIn;
  state.checkOut = checkOut;
  els.checkIn.value = state.checkIn;
  els.checkOut.value = state.checkOut;
  els.checkIn.min = today;
  els.checkOut.min = checkIn;
}

function setMessage(messageKey, params = {}) {
  els.statusMessage.textContent = window.t(messageKey, params);
}

function getMaxStayNights() {
  return Number(state.pricingConfig?.maxStayNights) > 0
    ? Math.floor(Number(state.pricingConfig.maxStayNights))
    : 60;
}

function getLongTermRegistrationUrl() {
  return String(state.pricingConfig?.longTermRegistrationUrl || "https://app.cozorohome.com/register").trim();
}

function getStayNightsFromInputs() {
  if (!els.checkIn.value || !els.checkOut.value) {
    return 0;
  }

  if (window.CozoroBusinessDates) {
    return window.CozoroBusinessDates.nightsBetween(els.checkIn.value, els.checkOut.value);
  }

  const start = new Date(`${els.checkIn.value}T12:00:00.000Z`);
  const end = new Date(`${els.checkOut.value}T12:00:00.000Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || !(start < end)) {
    return 0;
  }

  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

function stayExceedsMaxLimit(nights = getStayNightsFromInputs()) {
  return nights > getMaxStayNights();
}

function longTermRegistrationLinkHtml() {
  const url = getLongTermRegistrationUrl();
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${window.t("longTermRegistrationLink")}</a>`;
}

function setMaxStayBlockedMessage(nights = getStayNightsFromInputs()) {
  const maxNights = getMaxStayNights();
  els.statusMessage.innerHTML = `${window.t("maxStayError", { nights, max: maxNights })} ${longTermRegistrationLinkHtml()}`;
}

function setAuthMessage(messageKey, params = {}) {
  els.authStatus.textContent = window.t(messageKey, params);
}

function setAccountMessage(messageKey, params = {}) {
  if (els.accountStatus) {
    els.accountStatus.textContent = messageKey ? window.t(messageKey, params) : "";
  }
}

function setLoginStatus(messageKey, params = {}) {
  if (!els.loginStatus) return;
  els.loginStatus.textContent = messageKey ? window.t(messageKey, params) : "";
}

function isSignedInWithAccount() {
  return Boolean(state.authMode === "account" && state.authToken && state.authEmail);
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatCurrencyVnd(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function normalizeCancellationPolicy(value) {
  return String(value || "").trim().toLowerCase() === "non_refundable" ? "non_refundable" : "cancellable";
}

function getCancellationPolicyDiscountPercent(policy) {
  return normalizeCancellationPolicy(policy) === "non_refundable" ? 10 : 0;
}

function updateCancellationPolicyNote() {
  const policy = normalizeCancellationPolicy(els.cancellationPolicy.value || state.cancellationPolicy);
  state.cancellationPolicy = policy;

  if (!els.cancellationPolicyNote) {
    return;
  }

  els.cancellationPolicyNote.textContent = policy === "non_refundable"
    ? window.t("cancellationNoteNonRefundable")
    : window.t("cancellationNoteCancellable");
}

function getFieldWrapper(element) {
  if (!element || typeof element.closest !== "function") {
    return null;
  }

  return element.closest("label");
}

function clearValidationHighlights() {
  Array.from(document.querySelectorAll(".field-invalid")).forEach((element) => {
    element.classList.remove("field-invalid");
  });
  Array.from(document.querySelectorAll(".validation-target-invalid")).forEach((element) => {
    element.classList.remove("validation-target-invalid");
  });
}

function markInvalid(element, options = {}) {
  if (!element) {
    return;
  }

  const wrapper = options.wrapper || getFieldWrapper(element);
  element.classList.add("field-invalid");
  element.setAttribute("aria-invalid", "true");
  if (wrapper) {
    wrapper.classList.add("field-invalid");
  }
}

function markInvalidTarget(element) {
  if (!element) {
    return;
  }

  element.classList.add("validation-target-invalid");
}

function clearFieldInvalidState(element) {
  if (!element) {
    return;
  }

  element.classList.remove("field-invalid");
  element.removeAttribute("aria-invalid");
  const wrapper = getFieldWrapper(element);
  if (wrapper) {
    wrapper.classList.remove("field-invalid");
  }
}

function validateBookingBeforeCheckout() {
  clearValidationHighlights();

  const missing = [];
  const addMissing = (element, label, options = {}) => {
    if (options.target) {
      markInvalidTarget(options.target);
    } else {
      markInvalid(element, options);
    }
    missing.push({ element: options.scrollElement || element || options.target, label: window.t(`validation${label}`) });
  };

  if (els.isVietnamese.value === "") {
    addMissing(els.isVietnamese, "Nationality");
  }

  if (!els.bioSex.value) {
    addMissing(els.bioSex, "BioSex", { wrapper: els.bioSexWrap });
  }

  if (!els.branchId.value) {
    addMissing(els.branchId, "Branch");
  }

  if (!els.checkIn.value) {
    addMissing(els.checkIn, "CheckIn");
  }

  if (!els.checkOut.value) {
    addMissing(els.checkOut, "CheckOut");
  }

  if (els.checkIn.value && els.checkOut.value && stayExceedsMaxLimit()) {
    markInvalid(els.checkOut);
    markInvalid(els.checkIn);
    setMaxStayBlockedMessage();
    return false;
  }

  if (!state.selectedBed) {
    addMissing(null, "BedSelection", { target: els.roomsCard, scrollElement: els.roomsCard });
  }

  if (!String(els.guestName.value || "").trim()) {
    addMissing(els.guestName, "GuestName");
  }

  if (!String(els.guestEmail.value || "").trim()) {
    addMissing(els.guestEmail, "GuestEmail");
  }

  if (!String(els.guestPhone.value || "").trim()) {
    addMissing(els.guestPhone, "GuestPhone");
  }

  if (state.branchId === "D2" && !els.idPhoto.files.length) {
    addMissing(els.idPhoto, "IdPhoto", { wrapper: els.idPhotoWrap });
  }

  if (!hasValidBookingSession()) {
    addMissing(els.authEmail, "Account", { scrollElement: els.authCard });
  }

  if (!missing.length) {
    return true;
  }

  const firstMissing = missing[0];
  if (firstMissing && firstMissing.element && typeof firstMissing.element.scrollIntoView === "function") {
    firstMissing.element.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const labels = missing.map((entry) => entry.label);
  setMessage("pleaseCompleteFields", {
    plural: labels.length > 1 ? (localStorage.getItem("cozoroGuestLanguage") === "vi" ? " các" : "s") : "",
    labels: labels.join(", ")
  });
  return false;
}

function collectRecentGuestProfile() {
  return {
    guestName: String(els.guestName.value || "").trim(),
    guestEmail: String(els.guestEmail.value || "").trim(),
    guestPhone: String(els.guestPhone.value || "").trim(),
    notes: String(els.notes.value || "").trim(),
    isVietnamese: els.isVietnamese.value === "yes",
    bioSex: String(els.bioSex.value || "").trim(),
    branchId: String(els.branchId.value || "").trim(),
    cancellationPolicy: normalizeCancellationPolicy(els.cancellationPolicy.value || state.cancellationPolicy)
  };
}

function applyRecentGuestProfile(profile, options = {}) {
  const force = options.force === true;
  if (!profile || typeof profile !== "object") {
    state.recentGuestProfileLoaded = true;
    return;
  }

  if ((force || !els.guestName.value.trim()) && profile.guestName) {
    els.guestName.value = profile.guestName;
  }

  if ((force || !els.guestEmail.value.trim()) && profile.guestEmail) {
    els.guestEmail.value = profile.guestEmail;
  }

  if ((force || !els.guestPhone.value.trim()) && profile.guestPhone) {
    els.guestPhone.value = profile.guestPhone;
  }

  if ((force || !els.notes.value.trim()) && profile.notes) {
    els.notes.value = profile.notes;
  }

  if ((force || !els.authEmail.value.trim()) && profile.guestEmail) {
    els.authEmail.value = profile.guestEmail;
  }

  if (force || profile.cancellationPolicy) {
    els.cancellationPolicy.value = normalizeCancellationPolicy(profile.cancellationPolicy);
  }

  if ((force || !els.isVietnamese.value) && typeof profile.isVietnamese === "boolean") {
    els.isVietnamese.value = profile.isVietnamese ? "yes" : "no";
  }

  if ((force || !els.bioSex.value) && profile.bioSex) {
    els.bioSex.value = profile.bioSex;
  }

  syncBranchMode();

  if ((force || !els.branchId.value) && profile.branchId) {
    els.branchId.value = profile.branchId;
    syncBranchMode();
  }

  updateCancellationPolicyNote();
  state.recentGuestProfileLoaded = true;
  syncAuthUi();
}

async function loadRecentGuestProfile(options = {}) {
  try {
    const params = new URLSearchParams();
    if (state.authEmail && state.authToken) {
      params.set("authEmail", state.authEmail);
      params.set("authToken", state.authToken);
    }
    const response = await fetch(`/api/recent-guest-profile${params.toString() ? `?${params.toString()}` : ""}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unable to load recent guest profile.");
    }
    applyRecentGuestProfile(data.profile || null, options);
  } catch {
    state.recentGuestProfileLoaded = true;
  }

  // Profile autofill (after Log in) can unlock nationality/sex/branch after the first
  // availability fetch already exited early — reload beds so booking can continue.
  await loadAvailability();
}

async function persistRecentGuestProfile() {
  const profile = collectRecentGuestProfile();

  try {
    await fetch("/api/recent-guest-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...profile,
        authEmail: state.authEmail || "",
        authToken: state.authToken || ""
      })
    });
  } catch {
    // Autofill is a convenience feature; ignore save failures.
  }
}

function scheduleRecentGuestProfileSave(delay = 500) {
  if (!state.recentGuestProfileLoaded) {
    return;
  }

  window.clearTimeout(recentGuestProfileSaveTimer);
  recentGuestProfileSaveTimer = window.setTimeout(() => {
    void persistRecentGuestProfile();
  }, delay);
}

function getAuthEmail() {
  return String(els.authEmail.value || "").trim().toLowerCase();
}

function hasValidBookingSession() {
  if (isSignedInWithAccount()) {
    const guestEmail = String(els.guestEmail.value || "").trim().toLowerCase();
    return !guestEmail || guestEmail === state.authEmail;
  }

  const authEmail = getAuthEmail();
  return Boolean(
    state.authMode === "verification" &&
    state.authToken &&
    state.authEmail &&
    authEmail &&
    state.authEmail === authEmail &&
    els.guestEmail.value.trim().toLowerCase() === authEmail
  );
}

function syncAuthUi() {
  if (state.authEmail && els.authEmail && !els.authEmail.value.trim()) {
    els.authEmail.value = state.authEmail;
  }

  if (state.authEmail && els.guestEmail && !els.guestEmail.value.trim()) {
    els.guestEmail.value = state.authEmail;
  }

  if (isSignedInWithAccount() && els.guestEmail) {
    els.guestEmail.value = state.authEmail;
    els.guestEmail.readOnly = true;
  } else if (els.guestEmail) {
    els.guestEmail.readOnly = false;
  }

  const typedAuthEmail = getAuthEmail();
  const verified = hasValidBookingSession();
  const signedInWithAccount = isSignedInWithAccount();
  els.bookBtn.disabled = false;
  els.bookBtn.title = verified
    ? window.t("bookBtnTitleVerified")
    : window.t("bookBtnTitleUnverified");
  if (verified && els.authCard) {
    els.authCard.classList.remove("validation-target-invalid");
  }

  const needsPasswordSetup = Boolean(
    !signedInWithAccount &&
    state.authToken &&
    state.authMode === "verification" &&
    state.authEmail
  );

  if (els.accountSetupPanel) {
    els.accountSetupPanel.classList.toggle("hidden", !needsPasswordSetup);
  }

  if (els.heroLoginBtn) {
    els.heroLoginBtn.classList.toggle("hidden", signedInWithAccount);
  }
  if (els.heroLoginHint) {
    els.heroLoginHint.classList.toggle("hidden", signedInWithAccount);
  }
  if (els.heroSignedIn) {
    els.heroSignedIn.classList.toggle("hidden", !signedInWithAccount);
  }
  if (els.heroSignedInLabel && signedInWithAccount) {
    els.heroSignedInLabel.textContent = window.t("signedInAs", { email: state.authEmail });
  }
  if (els.loginCard) {
    const showLoginCard = state.loginCardOpen && !signedInWithAccount;
    els.loginCard.classList.toggle("hidden", !showLoginCard);
  }
  if (els.myBookingsCard) {
    els.myBookingsCard.classList.toggle("hidden", !signedInWithAccount);
  }

  if (signedInWithAccount) {
    setAuthMessage("signedInAs", { email: state.authEmail });
    setAccountMessage("");
    setLoginStatus("");
  } else if (needsPasswordSetup) {
    setAuthMessage("verifiedEmailNowBook", { email: state.authEmail });
    setAccountMessage("accountSetupMsg");
  } else if (typedAuthEmail) {
    setAuthMessage("step4AuthPrompt");
    setAccountMessage("");
  } else {
    setAuthMessage("step4AuthPrompt");
    setAccountMessage("");
  }

  updateWizardUi();
  renderMyBookings();
}

function persistAuthSession(email, token, mode = "verification", options = {}) {
  state.authEmail = email;
  state.authToken = token;
  state.authMode = mode;
  localStorage.setItem("guestBookingAuthEmail", email);
  localStorage.setItem("guestBookingAuthToken", token);
  localStorage.setItem("guestBookingAuthMode", mode);
  els.authEmail.value = email;
  els.guestEmail.value = email;
  syncAuthUi();
  if (options.scheduleProfileSave !== false) {
    scheduleRecentGuestProfileSave(0);
  }
}

function clearAuthSession() {
  state.authEmail = "";
  state.authToken = "";
  state.authMode = "verification";
  state.myBookings = [];
  state.myBookingsExpanded = false;
  state.loginCardOpen = false;
  localStorage.removeItem("guestBookingAuthEmail");
  localStorage.removeItem("guestBookingAuthToken");
  localStorage.removeItem("guestBookingAuthMode");
  if (els.guestEmail) els.guestEmail.readOnly = false;
  syncAuthUi();
  updateWizardUi();
  scheduleRecentGuestProfileSave(0);
}

function invalidateAuthSession(options = {}) {
  const keepEmail = options.keepEmail !== false;
  const email = keepEmail ? String(state.authEmail || getAuthEmail() || "").trim().toLowerCase() : "";
  state.authToken = "";
  state.authMode = "verification";
  state.myBookings = [];
  state.myBookingsExpanded = false;
  localStorage.removeItem("guestBookingAuthToken");
  localStorage.removeItem("guestBookingAuthMode");
  if (els.guestEmail) els.guestEmail.readOnly = false;
  if (email) {
    state.authEmail = email;
    localStorage.setItem("guestBookingAuthEmail", email);
    if (els.authEmail && !String(els.authEmail.value || "").trim()) {
      els.authEmail.value = email;
    }
    if (els.loginEmail && !String(els.loginEmail.value || "").trim()) {
      els.loginEmail.value = email;
    }
    if (els.guestEmail && !String(els.guestEmail.value || "").trim()) {
      els.guestEmail.value = email;
    }
  } else {
    state.authEmail = "";
    localStorage.removeItem("guestBookingAuthEmail");
  }
  syncAuthUi();
  updateWizardUi();
  scheduleRecentGuestProfileSave(0);
}

function isAuthSessionErrorMessage(message) {
  const text = String(message || "").toLowerCase();
  return (
    text.includes("sign in") ||
    text.includes("verify your email") ||
    text.includes("email verification") ||
    text.includes("account password") ||
    text.includes("guestauthtoken")
  );
}

async function refreshAuthSessionFromServer() {
  if (!state.authEmail || !state.authToken) {
    return false;
  }

  try {
    const params = new URLSearchParams({
      email: state.authEmail,
      token: state.authToken
    });
    const response = await fetch(`/api/guest-account/session?${params.toString()}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return false;
    }
    if (!data.valid) {
      invalidateAuthSession({ keepEmail: true });
      setAuthMessage("sessionExpiredSignIn");
      setAccountMessage("sessionExpiredSignIn");
      return false;
    }
    if (data.mode === "account" || data.mode === "verification") {
      state.authMode = data.mode;
      localStorage.setItem("guestBookingAuthMode", data.mode);
    }
    syncAuthUi();
    return true;
  } catch {
    return false;
  }
}

function getAllowedBranches() {
  const closed = new Set(state.closedBranches || []);
  let branches = [];

  if (!state.isVietnamese) {
    branches = ["D7"];
  } else if (els.bioSex.value === "female") {
    branches = ["D2", "D7"];
  } else if (els.bioSex.value === "male") {
    branches = ["D7"];
  }

  return branches.filter((branchId) => !closed.has(branchId));
}

function updateBranchOptions() {
  const allowedBranches = getAllowedBranches();
  const currentValue = allowedBranches.includes(els.branchId.value) ? els.branchId.value : (allowedBranches[0] || "");

  els.branchId.innerHTML = allowedBranches.length
    ? allowedBranches.map((branchId) => `<option value="${branchId}">${branchId}</option>`).join("")
    : `<option value="">${window.t("select")} ${window.t("biologicalSex")}</option>`;
  els.branchId.value = currentValue;
}

function syncBranchMode() {
  const previousGalleryBranchId = state.galleryBranchId;
  state.isVietnamese = els.isVietnamese.value === "yes";
  updateBranchOptions();
  state.branchId = els.branchId.value || "D7";
  els.branchId.value = state.branchId;
  els.branchLabel.textContent = state.branchId;
  els.idPhotoWrap.classList.toggle("hidden", state.branchId !== "D2");
  state.galleryBranchId = state.branchId;
  if (previousGalleryBranchId !== state.galleryBranchId) {
    state.galleryIndex = 0;
  }
  renderGallery();
  updateWizardUi();
}

function getWizardState() {
  const nationalityChosen = els.isVietnamese.value !== "";
  const sexChosen = els.bioSex.value !== "";
  const step1Complete = nationalityChosen && sexChosen;
  const step2Ready = step1Complete
    && Boolean(els.branchId.value)
    && Boolean(els.checkIn.value)
    && Boolean(els.checkOut.value)
    && !stayExceedsMaxLimit();
  const step3Complete = step2Ready && Boolean(state.selectedBed);
  const step4Ready = step3Complete && hasValidBookingSession();

  return {
    step1Complete,
    step2Ready,
    step3Complete,
    step4Ready
  };
}

function updateWizardUi() {
  const wizardState = getWizardState();

  if (els.profileStatus) {
    if (!els.isVietnamese.value && !els.bioSex.value) {
      els.profileStatus.textContent = window.t("profileStatusStart");
    } else if (els.isVietnamese.value && !els.bioSex.value) {
      els.profileStatus.textContent = window.t("profileStatusNextSex");
    } else {
      const allowedBranches = getAllowedBranches();
      const allowedText = allowedBranches.length ? allowedBranches.join(" / ") : "D7";
      els.profileStatus.textContent = window.t("profileStatusEligible", { allowedText });
    }
  }

  if (els.searchCard) {
    els.searchCard.classList.toggle("hidden", !wizardState.step1Complete);
  }
  if (els.roomsCard) {
    els.roomsCard.classList.toggle("hidden", !wizardState.step2Ready);
  }
  if (els.authCard) {
    // Returning signed-in guests skip Step 4 verification entirely.
    const showAuthCard = wizardState.step3Complete && !isSignedInWithAccount();
    els.authCard.classList.toggle("hidden", !showAuthCard);
  }
  if (els.bookingCard) {
    els.bookingCard.classList.toggle("hidden", !wizardState.step4Ready);
  }

  if (els.wizardSteps) {
    const activeStep = wizardState.step4Ready ? 4 : wizardState.step3Complete ? 4 : wizardState.step2Ready ? 3 : wizardState.step1Complete ? 2 : 1;
    els.wizardSteps.forEach((stepEl) => {
      const stepNumber = Number(stepEl.getAttribute("data-step") || 0);
      stepEl.classList.toggle("active", stepNumber === activeStep);
      stepEl.classList.toggle("complete", stepNumber < activeStep);
    });
  }
}

function updateSelectedBedLabel() {
  if (!state.selectedBed) {
    els.selectedBedLabel.textContent = "None selected";
    return;
  }

  const selectedRoom = state.availability
    ? state.availability.rooms.find((room) => room.beds.some((bed) => bed.bedNumber === state.selectedBed))
    : null;
  const selectedBed = selectedRoom
    ? selectedRoom.beds.find((bed) => bed.bedNumber === state.selectedBed)
    : null;

  els.selectedBedLabel.textContent = selectedBed
    ? window.t("bedDetails", {
        number: selectedBed.bedNumber,
        level: selectedBed.bedLevel,
        price: formatCurrencyVnd(selectedBed.nightlyPrice)
      })
    : window.t("bedLabel", { number: state.selectedBed });
}

function formatCurrencyVnd(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(value);
}

function getGalleryBranchData(branchId = state.galleryBranchId) {
  if (!state.gallery || !Array.isArray(state.gallery.branches)) {
    return null;
  }

  return state.gallery.branches.find((branch) => branch.branchId === branchId) || state.gallery.branches[0] || null;
}

function renderGalleryDots(images, activeIndex) {
  if (!els.galleryDots) {
    return;
  }

  els.galleryDots.innerHTML = "";
  images.forEach((_image, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `carousel-dot${index === activeIndex ? " active" : ""}`;
    dot.setAttribute("aria-label", `Show gallery image ${index + 1}`);
    dot.setAttribute("aria-pressed", index === activeIndex ? "true" : "false");
    dot.addEventListener("click", () => {
      state.galleryIndex = index;
      renderGallery();
    });
    els.galleryDots.appendChild(dot);
  });
}

function renderGallery() {
  if (!els.galleryImage || !els.galleryTitle || !els.galleryCaption || !els.galleryBranchLabel || !els.galleryCounter) {
    return;
  }

  const branchData = getGalleryBranchData();
  const images = branchData?.images || [];
  if (!images.length) {
    els.galleryImage.removeAttribute("src");
    els.galleryImage.alt = "Gallery preview";
    els.galleryBranchLabel.textContent = state.branchId || "D7";
    els.galleryCounter.textContent = "0 / 0";
    els.galleryTitle.textContent = branchData ? branchData.title : "Loading gallery...";
    els.galleryCaption.textContent = branchData ? branchData.description : "We are preparing the photo tour.";
    renderGalleryDots([], 0);
    return;
  }

  if (state.galleryIndex < 0 || state.galleryIndex >= images.length) {
    state.galleryIndex = 0;
  }

  const image = images[state.galleryIndex];
  els.galleryImage.src = image.src;
  els.galleryImage.alt = image.alt;
  els.galleryBranchLabel.textContent = branchData.branchId;
  els.galleryCounter.textContent = `${state.galleryIndex + 1} / ${images.length}`;
  els.galleryTitle.textContent = branchData.title;
  els.galleryCaption.textContent = `${branchData.description} Photo ${state.galleryIndex + 1} of ${images.length}.`;
  renderGalleryDots(images, state.galleryIndex);
  if (els.galleryD2Btn && els.galleryD7Btn) {
    const d2Closed = (state.closedBranches || []).includes("D2");
    els.galleryD2Btn.classList.toggle("hidden", d2Closed);
    els.galleryD2Btn.classList.toggle("selected", !d2Closed && branchData.branchId === "D2");
    els.galleryD7Btn.classList.toggle("selected", branchData.branchId === "D7");
  }
}

function advanceGallery(step) {
  const branchData = getGalleryBranchData();
  const images = branchData?.images || [];
  if (!images.length) {
    return;
  }

  state.galleryIndex = (state.galleryIndex + step + images.length) % images.length;
  renderGallery();
}

function setupGallerySwipe() {
  if (!els.galleryShell || els.galleryShell.dataset.swipeReady === "true") {
    return;
  }

  let startX = 0;
  let startY = 0;
  let tracking = false;

  els.galleryShell.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.changedTouches && event.changedTouches[0];
      if (!touch) {
        return;
      }

      tracking = true;
      startX = touch.clientX;
      startY = touch.clientY;
    },
    { passive: true }
  );

  els.galleryShell.addEventListener(
    "touchend",
    (event) => {
      if (!tracking) {
        return;
      }

      tracking = false;
      const touch = event.changedTouches && event.changedTouches[0];
      if (!touch) {
        return;
      }

      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;

      if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      advanceGallery(deltaX < 0 ? 1 : -1);
    },
    { passive: true }
  );

  els.galleryShell.dataset.swipeReady = "true";
}

function getSelectedBedDetails() {
  if (!state.selectedBed || !state.availability) {
    return null;
  }

  for (const room of state.availability.rooms) {
    const match = room.beds.find((bed) => bed.bedNumber === state.selectedBed);
    if (match) {
      return match;
    }
  }

  return null;
}

function getActiveDiscountRule(nights) {
  if (!state.pricingConfig || !state.pricingConfig.discounts) {
    return null;
  }

  const weekly = state.pricingConfig.discounts.weekly || {};
  const monthly = state.pricingConfig.discounts.monthly || {};

  if (monthly.enabled && nights >= Number(monthly.minNights || 30)) {
    return { name: "monthly", percent: Number(monthly.percent || 0) };
  }

  if (weekly.enabled && nights >= Number(weekly.minNights || 7)) {
    return { name: "weekly", percent: Number(weekly.percent || 0) };
  }

  return null;
}

function calculateBedPricingPreview(bedDetails) {
  if (!state.pricingConfig || !els.checkIn.value || !els.checkOut.value || !bedDetails) {
    return null;
  }

  const nights = window.CozoroBusinessDates
    ? window.CozoroBusinessDates.nightsBetween(els.checkIn.value, els.checkOut.value)
    : Math.round(
        (new Date(`${els.checkOut.value}T12:00:00.000Z`).getTime() -
          new Date(`${els.checkIn.value}T12:00:00.000Z`).getTime()) /
          86400000
      );

  if (!(nights > 0)) {
    return null;
  }

  const discountRule = getActiveDiscountRule(nights);
  const cancellationPolicy = normalizeCancellationPolicy(els.cancellationPolicy.value || state.cancellationPolicy);
  const nightlyRates = Array.isArray(bedDetails.nightlyPrices) && bedDetails.nightlyPrices.length
    ? bedDetails.nightlyPrices.map((entry) => Number(entry?.nightlyPrice ?? entry)).filter((rate) => Number.isFinite(rate) && rate > 0)
    : [];
  const nightlyPrice = nightlyRates[0] || Number(bedDetails.nightlyPrice) || 0;
  const subtotal = nightlyRates.length > 0 ? nightlyRates.reduce((sum, rate) => sum + rate, 0) : nightlyPrice * nights;
  const hasVariableNightlyRates = nightlyRates.length > 1 && new Set(nightlyRates).size > 1;
  const stayDiscountPercent = discountRule ? discountRule.percent : 0;
  const stayDiscountAmount = Math.round(subtotal * (stayDiscountPercent / 100));
  const cancellationDiscountPercent = getCancellationPolicyDiscountPercent(cancellationPolicy);
  const cancellationDiscountAmount = Math.round(subtotal * (cancellationDiscountPercent / 100));
  const discountPercent = stayDiscountPercent + cancellationDiscountPercent;
  const discountAmount = stayDiscountAmount + cancellationDiscountAmount;
  const depositAmount = state.pricingConfig.depositAmount || 0;
  let stayTotal = subtotal - discountAmount;
  let pricedDiscountAmount = discountAmount;
  let promoOrCouponDiscountVnd = 0;
  if (state.donationCouponValid) {
    const waiver = nightlyRates.length ? Math.min(...nightlyRates) : nightlyPrice;
    const cut = Math.min(Math.max(0, Math.round(waiver)), Math.max(0, stayTotal));
    stayTotal -= cut;
    pricedDiscountAmount += cut;
    promoOrCouponDiscountVnd = cut;
  } else if (state.promoCodeValid) {
    const cut = Math.min(Math.max(0, Math.round(state.promoDiscountVnd || 0)), Math.max(0, stayTotal));
    stayTotal -= cut;
    pricedDiscountAmount += cut;
    promoOrCouponDiscountVnd = cut;
  }
  const nightlyRateAfterDiscount = nights > 0 ? Math.round(stayTotal / nights) : 0;

  return {
    nights,
    nightlyPrice,
    cancellationPolicy,
    stayDiscountPercent,
    stayDiscountAmount,
    cancellationDiscountPercent,
    cancellationDiscountAmount,
    discountPercent,
    discountType: discountRule ? discountRule.name : "",
    nightlyPriceSource: bedDetails.nightlyPriceSource || "configured",
    hasVariableNightlyRates,
    subtotal,
    discountAmount: pricedDiscountAmount,
    stayDiscountAmountOnly: discountAmount,
    promoOrCouponDiscountVnd,
    depositAmount,
    stayTotal,
    nightlyRateAfterDiscount,
    total: stayTotal + depositAmount,
    minimumStay: Number(state.pricingConfig.minimumStay || 1),
    maxStayNights: getMaxStayNights()
  };
}

function calculatePricingPreview() {
  if (!state.selectedBed) {
    return null;
  }

  return calculateBedPricingPreview(getSelectedBedDetails());
}

function updatePriceSummary(pricing) {
  if (!pricing) {
    els.priceSummary.textContent = state.selectedBed ? "Enter dates to calculate" : "Select a bed to calculate";
    els.priceDetails.innerHTML = "";
    return;
  }

  if (pricing.minimumStay && pricing.nights < pricing.minimumStay) {
    els.priceSummary.textContent = `Minimum stay is ${pricing.minimumStay} nights`;
    els.priceDetails.innerHTML = "";
    return;
  }

  if (pricing.maxStayNights && pricing.nights > pricing.maxStayNights) {
    els.priceSummary.textContent = window.t("maxStaySummary", { max: pricing.maxStayNights });
    els.priceDetails.innerHTML = `
      <div class="section-note max-stay-note">
        ${window.t("maxStayError", { nights: pricing.nights, max: pricing.maxStayNights })}
        ${longTermRegistrationLinkHtml()}
      </div>
    `;
    return;
  }

  els.priceSummary.textContent = window.t("totalAfterDiscount", { price: formatCurrencyVnd(pricing.stayTotal) });
  const stayOnlyDiscount = Math.max(0, Math.round(Number(pricing.stayDiscountAmountOnly) || 0));
  const promoDiscount = Math.max(0, Math.round(Number(pricing.promoOrCouponDiscountVnd) || 0));
  const rows = [
    { label: window.t("totalNights"), value: `${pricing.nights} ${localStorage.getItem("cozoroGuestLanguage") === "vi" ? "đêm" : (pricing.nights === 1 ? "night" : "nights")}` },
    { label: window.t("totalPrice"), value: formatCurrencyVnd(pricing.subtotal) }
  ];
  if (stayOnlyDiscount > 0) {
    rows.push({
      label: pricing.discountPercent > 0 ? window.t("discountBonus") : window.t("discount"),
      value: `-${formatCurrencyVnd(stayOnlyDiscount)}`
    });
  } else if (promoDiscount <= 0) {
    rows.push({ label: window.t("discount"), value: formatCurrencyVnd(0) });
  }
  if (promoDiscount > 0) {
    rows.push({
      label: state.donationCouponValid ? window.t("partnershipDiscount") : window.t("promoDiscount"),
      value: `-${formatCurrencyVnd(promoDiscount)}`
    });
  }
  rows.push(
    { label: window.t("totalAfterDiscount", { price: "" }).replace(":", "").trim(), value: formatCurrencyVnd(pricing.stayTotal) },
    { label: window.t("nightlyRateAfterDiscount"), value: `${formatCurrencyVnd(pricing.nightlyRateAfterDiscount)}/${localStorage.getItem("cozoroGuestLanguage") === "vi" ? "đêm" : "night"}` }
  );

  els.priceDetails.innerHTML = rows.map((row) => `
    <div class="price-breakdown-row">
      <span class="price-breakdown-label">${row.label}</span>
      <span class="price-breakdown-value">${row.value}</span>
    </div>
  `).join("");

  if (pricing.nightlyPriceSource === "fallback") {
    els.priceDetails.insertAdjacentHTML("beforeend", `
      <div class="section-note">Default nightly price applied until this bed is configured in the main app.</div>
    `);
  }

  if (pricing.depositAmount) {
    els.priceDetails.insertAdjacentHTML("beforeend", `
      <div class="section-note">Refundable damage deposit (separate): ${formatCurrencyVnd(pricing.depositAmount)}</div>
    `);
  }

  if (pricing.hasVariableNightlyRates) {
    els.priceDetails.insertAdjacentHTML("beforeend", `
      <div class="section-note">This stay uses different nightly prices by date. The total above already sums each night.</div>
    `);
  }

  els.priceDetails.insertAdjacentHTML("beforeend", `
    <div class="section-note">${pricing.cancellationPolicy === "non_refundable"
      ? "Non-refundable option selected: extra 10% stay discount applied. After the 24-hour grace period, only the deposit is refunded."
      : "Cancellable option selected: full refund within 24 hours of booking, or until 48 hours before check-in. After that, only the deposit is refunded."}</div>
  `);
}

function hasRequiredBookingInputs() {
  return Boolean(
    els.isVietnamese.value !== "" &&
    els.bioSex.value &&
    els.branchId.value &&
    els.checkIn.value &&
    els.checkOut.value
  );
}

async function loadReferralProgram() {
  try {
    const r = await fetch("/api/referral-program");
    const data = await r.json();
    if (!r.ok || !data.enabled || !data.hostelEnabled) {
      if (els.referralHostelBanner) els.referralHostelBanner.classList.add("hidden");
      return;
    }
    const lang = localStorage.getItem("cozoroGuestLanguage") === "vi" ? "vi" : "en";
    const headline =
      lang === "vi" ? data.hostelHeadlineVi || data.hostelHeadlineEn : data.hostelHeadlineEn || data.hostelHeadlineVi;
    const details =
      lang === "vi" ? data.hostelDetailsVi || data.hostelDetailsEn : data.hostelDetailsEn || data.hostelDetailsVi;
    if (els.referralHostelBody) {
      els.referralHostelBody.textContent = [headline, details].filter(Boolean).join(" ");
    }
    if (els.referralHostelBanner) els.referralHostelBanner.classList.remove("hidden");
  } catch {
    if (els.referralHostelBanner) els.referralHostelBanner.classList.add("hidden");
  }
}

async function loadConfig() {
  const response = await fetch("/api/config");
  const data = await response.json();
  document.title = data.siteTitle;
  els.siteTitle.textContent = data.siteTitle;
  state.branchId = data.defaultBranch;
  state.isVietnamese = false;
  state.pricingConfig = data.pricing || null;
  state.cancellationPolicy = normalizeCancellationPolicy(els.cancellationPolicy.value || "cancellable");
  state.stripeConfigured = Boolean(data.stripeConfigured);
  state.closedBranches = Array.isArray(data.closedBranches) ? data.closedBranches : [];
  const lang = localStorage.getItem("cozoroGuestLanguage") === "vi" ? "vi" : "en";
  state.branchClosureNotice =
    lang === "vi" ? data.branchClosureNoticeVi || data.branchClosureNotice : data.branchClosureNotice;
  renderBranchClosureBanner();
  els.isVietnamese.value = "";
  els.bioSex.value = "";
  els.cancellationPolicy.value = state.cancellationPolicy;
  els.branchId.innerHTML = `<option value="">${window.t("select")} ${window.t("areYouVietnamese")} / ${window.t("biologicalSex")}</option>`;
  els.branchId.value = "";
  syncBranchMode();
  updateCancellationPolicyNote();
  updatePriceSummary(calculatePricingPreview());
  syncAuthUi();
}

function renderBranchClosureBanner() {
  if (!els.branchClosureBanner) {
    return;
  }

  const notice = state.branchClosureNotice;
  if (!notice || !state.closedBranches?.length) {
    els.branchClosureBanner.classList.add("hidden");
    els.branchClosureBanner.innerHTML = "";
    return;
  }

  els.branchClosureBanner.classList.remove("hidden");
  els.branchClosureBanner.innerHTML = `
    <p class="referral-hostel-title">${notice.title || ""}</p>
    <p class="referral-hostel-body">${notice.body || ""}</p>
  `;
}

async function loadGallery() {
  try {
    const response = await fetch("/api/gallery");
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unable to load gallery.");
    }
    state.gallery = data;
    state.galleryBranchId = state.branchId;
    state.galleryIndex = 0;
    renderGallery();
  } catch (error) {
    state.gallery = null;
    if (els.galleryTitle && els.galleryCaption) {
      els.galleryImage.removeAttribute("src");
      els.galleryTitle.textContent = window.t("galleryUnavailable");
      els.galleryCaption.textContent = error.message || window.t("unableToLoadGallery");
      els.galleryBranchLabel.textContent = state.branchId || "D7";
      els.galleryCounter.textContent = "0 / 0";
      if (els.galleryDots) {
        els.galleryDots.innerHTML = "";
      }
    }
  }
}

async function sendVerificationCode() {
  const email = getAuthEmail();
  if (!email) {
    setAuthMessage("enterEmailFirst");
    return;
  }

  setAuthMessage("sendingCode");

  try {
    const response = await fetch("/api/guest-auth/request-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, website: String(els.authWebsite.value || "") })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unable to send verification code.");
    }
    setAuthMessage("codeSent", { email });
  } catch (error) {
    setAuthMessage(error.message || window.t("unableToSendCode"));
  }
}

async function verifyEmailCode() {
  const email = getAuthEmail();
  const code = String(els.authCode.value || "").trim();

  if (!email || !code) {
    setAuthMessage("enterEmailAndCode");
    return;
  }

  setAuthMessage("verifyingCode");

  try {
    const response = await fetch("/api/guest-auth/verify-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unable to verify code.");
    }
    persistAuthSession(data.email, data.token, "verification");
    els.authCode.value = "";
    setAuthMessage("verifiedEmailNowBook", { email: data.email });
  } catch (error) {
    setAuthMessage(error.message || window.t("unableToVerifyCode"));
  }
}

async function createGuestAccountPassword() {
  const email = getAuthEmail();
  const password = String(els.accountPassword.value || "");
  const confirmPassword = String(els.accountPasswordConfirm.value || "");

  if (!email || !state.authToken) {
    setAccountMessage("verifyEmailFirst");
    return;
  }

  if (!password || password.length < 8) {
    setAccountMessage("passwordTooShort");
    return;
  }

  if (password !== confirmPassword) {
    setAccountMessage("passwordsDoNotMatch");
    return;
  }

  setAccountMessage("creatingAccount");

  try {
    const response = await fetch("/api/guest-account/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        guestAuthToken: state.authToken
      })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unable to create account.");
    }
    persistAuthSession(data.email, data.token, "account", { scheduleProfileSave: false });
    await loadRecentGuestProfile({ force: true });
    await loadMyBookings();
    els.accountPassword.value = "";
    els.accountPasswordConfirm.value = "";
    setAccountMessage("accountCreatedSignedIn");
  } catch (error) {
    setAccountMessage(error.message || window.t("unableToCreateAccount"));
  }
}

async function loginWithPassword(emailInput, passwordInput, setStatusFn) {
  const email = String(emailInput || "").trim().toLowerCase();
  const password = String(passwordInput || "");

  if (!email || !password) {
    setStatusFn("enterEmailPassword");
    return false;
  }

  setStatusFn("signingIn");

  try {
    const response = await fetch("/api/guest-account/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unable to sign in.");
    }
    state.loginCardOpen = false;
    persistAuthSession(data.email, data.token, "account", { scheduleProfileSave: false });
    await loadRecentGuestProfile({ force: true });
    await loadMyBookings();
    setStatusFn("signedInPassword");
    return true;
  } catch (error) {
    setStatusFn(error.message || window.t("unableToSignIn"));
    return false;
  }
}

async function submitHeroLogin() {
  const email = els.loginEmail ? els.loginEmail.value : "";
  const password = els.loginPassword ? els.loginPassword.value : "";
  const ok = await loginWithPassword(email, password, setLoginStatus);
  if (ok && els.loginPassword) {
    els.loginPassword.value = "";
  }
  if (ok && els.stepOneCard && typeof els.stepOneCard.scrollIntoView === "function") {
    els.stepOneCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function openLoginCard() {
  if (isSignedInWithAccount()) return;
  state.loginCardOpen = true;
  if (els.loginEmail && state.authEmail && !els.loginEmail.value.trim()) {
    els.loginEmail.value = state.authEmail;
  }
  syncAuthUi();
  if (els.loginCard && typeof els.loginCard.scrollIntoView === "function") {
    els.loginCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if (els.loginEmail) els.loginEmail.focus();
}

async function loadMyBookings() {
  if (!isSignedInWithAccount()) {
    state.myBookings = [];
    renderMyBookings();
    return;
  }

  try {
    const params = new URLSearchParams({
      email: state.authEmail,
      guestAuthToken: state.authToken
    });
    const response = await fetch(`/api/guest-bookings?${params.toString()}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 403) {
        invalidateAuthSession({ keepEmail: true });
        setLoginStatus("sessionExpiredSignIn");
      }
      state.myBookings = [];
      renderMyBookings();
      return;
    }
    state.myBookings = Array.isArray(data.bookings) ? data.bookings : [];
    renderMyBookings();
  } catch {
    state.myBookings = [];
    renderMyBookings();
  }
}

function renderMyBookings() {
  if (!els.myBookingsCard || !els.myBookingsList) return;

  const signedIn = isSignedInWithAccount();
  els.myBookingsCard.classList.toggle("hidden", !signedIn);
  if (!signedIn) {
    els.myBookingsList.innerHTML = "";
    return;
  }

  const count = state.myBookings.length;
  if (els.myBookingsSummary) {
    els.myBookingsSummary.textContent = count
      ? window.t("myBookingsCountNote", { count })
      : window.t("myBookingsEmptyNote");
  }
  if (els.myBookingsToggle) {
    els.myBookingsToggle.textContent = state.myBookingsExpanded
      ? window.t("myBookingsHide")
      : window.t("myBookingsShow");
  }
  if (els.myBookingsBody) {
    els.myBookingsBody.classList.toggle("hidden", !state.myBookingsExpanded);
  }

  if (!state.myBookingsExpanded) {
    return;
  }

  if (!count) {
    els.myBookingsList.innerHTML = `<p class="section-note">${escapeHtml(window.t("myBookingsEmptyNote"))}</p>`;
    return;
  }

  els.myBookingsList.innerHTML = state.myBookings
    .map((booking) => {
      const title = `${escapeHtml(booking.branchId)} · Bed ${escapeHtml(String(booking.bedNumber))}`;
      const dates = `${escapeHtml(booking.checkIn)} → ${escapeHtml(booking.checkOut)}`;
      const status = escapeHtml(booking.status || "");
      const total = formatCurrencyVnd(booking.pricing?.total || booking.amountPaid || 0);
      return `
        <article class="my-booking-row">
          <div>
            <strong>${title}</strong>
            <div class="section-note">${dates}</div>
          </div>
          <div class="my-booking-meta">
            <span>${status}</span>
            <span>${escapeHtml(total)}</span>
          </div>
        </article>
      `;
    })
    .join("");
}

function updateBookingInstructions() {
  if (state.isVietnamese && els.bioSex.value === "female" && state.branchId === "D2") {
    setMessage("instructionStep3D2VietnameseFemale");
    return;
  }
  if (state.isVietnamese && els.bioSex.value === "female" && state.branchId === "D7") {
    setMessage("instructionStep3D7VietnameseFemale");
    return;
  }
  if (state.isVietnamese && els.bioSex.value === "male") {
    setMessage("instructionStep3D7VietnameseMale");
    return;
  }
  if (!state.isVietnamese) {
    setMessage("instructionStep3D7Foreign");
    return;
  }
}

function renderRooms() {
  els.roomsGrid.innerHTML = "";

  if (!state.availability) {
    return;
  }

  for (const room of state.availability.rooms) {
    const card = document.createElement("article");
    card.className = "room-card";

    const meta = document.createElement("div");
    meta.className = "room-meta";
    meta.innerHTML = `
      <div>
        <h3>Room ${room.roomCode}</h3>
        <div class="section-note">${room.floorLabel}</div>
      </div>
    `;

    const bedsWrap = document.createElement("div");
    bedsWrap.className = "beds-wrap";

    for (const bed of room.beds) {
      const isSelected = state.selectedBed === bed.bedNumber;
      const bedPricing = calculateBedPricingPreview(bed);
      const hasPricing = Boolean(bedPricing && bedPricing.nights >= bedPricing.minimumStay);
      const showPricingDetails = Boolean(isSelected && hasPricing);
      const selectedPricing = showPricingDetails ? bedPricing : null;
      const priceText = showPricingDetails
        ? `Total after discount: ${formatCurrencyVnd(bedPricing.stayTotal)}`
        : `${formatCurrencyVnd(bed.nightlyPrice)}/night`;
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `
        <span class="bed-chip-label">Bed ${bed.bedNumber} - ${bed.bedLevel}</span>
        <span class="bed-chip-price">${priceText}</span>
        ${showPricingDetails ? `
          <span class="bed-chip-breakdown">
            <span class="bed-chip-breakdown-row"><span>Total nights</span><strong>${bedPricing.nights}</strong></span>
            <span class="bed-chip-breakdown-row"><span>Total price</span><strong>${formatCurrencyVnd(bedPricing.subtotal)}</strong></span>
            <span class="bed-chip-breakdown-row"><span>Discount</span><strong>${bedPricing.discountAmount > 0 ? `-${formatCurrencyVnd(bedPricing.discountAmount)}` : formatCurrencyVnd(0)}</strong></span>
            <span class="bed-chip-breakdown-row"><span>After discount</span><strong>${formatCurrencyVnd(bedPricing.stayTotal)}</strong></span>
            <span class="bed-chip-breakdown-row"><span>Nightly after discount</span><strong>${formatCurrencyVnd(bedPricing.nightlyRateAfterDiscount)}</strong></span>
          </span>
        ` : ""}
        ${isSelected && selectedPricing ? '<span class="bed-chip-note">Deposit excluded · 1,000,000 VND deposit shown below</span>' : ""}
      `;
      button.className = `bed-chip ${bed.status}${isSelected ? " selected" : ""}`;
      button.disabled = bed.status !== "available";
      if (bed.status === "available") {
        button.addEventListener("click", () => {
          state.selectedBed = bed.bedNumber;
          els.roomsCard.classList.remove("validation-target-invalid");
          updateSelectedBedLabel();
          updatePriceSummary(calculatePricingPreview());
          renderRooms();
          updateWizardUi();
          if (els.promoCode && String(els.promoCode.value || "").trim()) {
            void refreshPromoCode();
          }
        });
      }
      bedsWrap.appendChild(button);
    }

    card.appendChild(meta);
    card.appendChild(bedsWrap);
    els.roomsGrid.appendChild(card);
  }
}

async function loadAvailability() {
  syncBranchMode();
  state.checkIn = els.checkIn.value;
  state.checkOut = els.checkOut.value;
  state.bioSex = els.bioSex.value;
  state.selectedBed = null;
  updateSelectedBedLabel();
  updatePriceSummary(calculatePricingPreview());

  if (!hasRequiredBookingInputs()) {
    state.availability = null;
    els.roomsGrid.innerHTML = "";
    updateBookingInstructions();
    updateWizardUi();
    return;
  }

  if (stayExceedsMaxLimit()) {
    state.availability = null;
    els.roomsGrid.innerHTML = "";
    setMaxStayBlockedMessage();
    updateBookingInstructions();
    updateWizardUi();
    return;
  }

  setMessage("loadingAvailability");

  const params = new URLSearchParams({
    branchId: state.branchId,
    checkIn: state.checkIn,
    checkOut: state.checkOut,
    bioSex: state.bioSex
  });

  try {
    const response = await fetch(`/api/availability?${params.toString()}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unable to load availability.");
    }
    state.availability = data;
    updatePriceSummary(calculatePricingPreview());
    renderRooms();
    setMessage(data.rooms.length ? "selectAvailableBed" : "noBedsEnteredInfo");
    updateWizardUi();
  } catch (error) {
    state.availability = null;
    els.roomsGrid.innerHTML = "";
    els.statusMessage.textContent = error.message || window.t("noBedsAvailable");
    updateWizardUi();
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Unable to read the ID photo."));
    reader.readAsDataURL(file);
  });
}

async function bookSelectedBed() {
  syncBranchMode();

  if (!validateBookingBeforeCheckout()) {
    return;
  }

  if (!state.stripeConfigured) {
    setMessage("stripeNotConfigured");
    return;
  }

  if (!state.isVietnamese && state.branchId === "D2") {
    setMessage("foreignGuestLimitedD7");
    return;
  }

  const pricingPreview = calculatePricingPreview();
  if (pricingPreview && pricingPreview.minimumStay && pricingPreview.nights < pricingPreview.minimumStay) {
    setMessage("minimumStayError", { min: pricingPreview.minimumStay });
    return;
  }

  if (pricingPreview && pricingPreview.maxStayNights && pricingPreview.nights > pricingPreview.maxStayNights) {
    setMaxStayBlockedMessage(pricingPreview.nights);
    return;
  }

  if (state.branchId === "D2" && !els.idPhoto.files.length) {
    setMessage("Please upload a physical ID photo for D2 bookings.");
    return;
  }

  const payload = {
    branchId: els.branchId.value,
    isVietnamese: state.isVietnamese,
    cancellationPolicy: normalizeCancellationPolicy(els.cancellationPolicy.value || state.cancellationPolicy),
    bedNumber: state.selectedBed,
    checkIn: els.checkIn.value,
    checkOut: els.checkOut.value,
    guestName: els.guestName.value,
    guestEmail: isSignedInWithAccount() ? state.authEmail : els.guestEmail.value,
    bioSex: els.bioSex.value,
    guestPhone: els.guestPhone.value,
    notes: els.notes.value,
    guestAuthToken: state.authToken,
    referralCode: els.referralCode ? String(els.referralCode.value || "").trim() : "",
    donationCouponCode: els.donationCouponCode ? String(els.donationCouponCode.value || "").trim() : "",
    promoCode: els.promoCode ? String(els.promoCode.value || "").trim() : ""
  };

  if (state.branchId === "D2") {
    const photoFile = els.idPhoto.files[0];
    payload.idPhotoFileName = photoFile.name;
    payload.idPhotoDataUrl = await readFileAsDataUrl(photoFile);
  }

  await persistRecentGuestProfile();

  setMessage("creatingCheckout");

  try {
    const response = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) {
      const errorMessage = data.error || "Unable to create booking.";
      if (isAuthSessionErrorMessage(errorMessage)) {
        invalidateAuthSession({ keepEmail: true });
        setAuthMessage("sessionExpiredSignIn");
        setAccountMessage("sessionExpiredSignIn");
      }
      throw new Error(errorMessage);
    }
    if (data.mode === "card" && data.checkoutUrl) {
      window.location.href = data.checkoutUrl;
      return;
    }
    throw new Error("Stripe checkout URL was not returned.");
  } catch (error) {
    setMessage(error.message || "Unable to create booking.");
  }
}

els.refreshBtn.addEventListener("click", () => void loadAvailability());
els.galleryD2Btn.addEventListener("click", () => {
  state.galleryBranchId = "D2";
  state.galleryIndex = 0;
  renderGallery();
});
els.galleryD7Btn.addEventListener("click", () => {
  state.galleryBranchId = "D7";
  state.galleryIndex = 0;
  renderGallery();
});
els.galleryPrevBtn.addEventListener("click", () => advanceGallery(-1));
els.galleryNextBtn.addEventListener("click", () => advanceGallery(1));
els.sendCodeBtn.addEventListener("click", () => void sendVerificationCode());
els.verifyCodeBtn.addEventListener("click", () => void verifyEmailCode());
els.createAccountBtn.addEventListener("click", () => void createGuestAccountPassword());
if (els.heroLoginBtn) {
  els.heroLoginBtn.addEventListener("click", () => openLoginCard());
}
if (els.heroLogoutBtn) {
  els.heroLogoutBtn.addEventListener("click", () => {
    clearAuthSession();
    setLoginStatus("");
  });
}
if (els.loginSubmitBtn) {
  els.loginSubmitBtn.addEventListener("click", () => void submitHeroLogin());
}
if (els.loginPassword) {
  els.loginPassword.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      void submitHeroLogin();
    }
  });
}
if (els.myBookingsToggle) {
  els.myBookingsToggle.addEventListener("click", () => {
    state.myBookingsExpanded = !state.myBookingsExpanded;
    renderMyBookings();
  });
}
els.authEmail.addEventListener("input", () => {
  clearFieldInvalidState(els.authEmail);
  const current = getAuthEmail();
  if (state.authEmail && current !== state.authEmail) {
    clearAuthSession();
  } else {
    syncAuthUi();
  }
  scheduleRecentGuestProfileSave();
});
els.guestEmail.addEventListener("input", () => {
  clearFieldInvalidState(els.guestEmail);
  if (!String(els.authEmail.value || "").trim()) {
    els.authEmail.value = els.guestEmail.value.trim();
  }
  syncAuthUi();
  scheduleRecentGuestProfileSave();
});
els.guestName.addEventListener("input", () => {
  clearFieldInvalidState(els.guestName);
  scheduleRecentGuestProfileSave();
});
els.guestPhone.addEventListener("input", () => {
  clearFieldInvalidState(els.guestPhone);
  scheduleRecentGuestProfileSave();
});
els.cancellationPolicy.addEventListener("change", () => {
  clearFieldInvalidState(els.cancellationPolicy);
  updateCancellationPolicyNote();
  scheduleRecentGuestProfileSave();
  updatePriceSummary(calculatePricingPreview());
  renderRooms();
  if (els.promoCode && String(els.promoCode.value || "").trim()) {
    void refreshPromoCode();
  }
});
els.notes.addEventListener("input", () => scheduleRecentGuestProfileSave());
els.isVietnamese.addEventListener("change", () => {
  clearFieldInvalidState(els.isVietnamese);
  scheduleRecentGuestProfileSave();
  void loadAvailability();
});
els.branchId.addEventListener("change", () => {
  clearFieldInvalidState(els.branchId);
  scheduleRecentGuestProfileSave();
  void loadAvailability();
});
els.checkIn.addEventListener("change", () => {
  clearFieldInvalidState(els.checkIn);
  clearFieldInvalidState(els.checkOut);
  if (els.checkIn.value) {
    els.checkOut.min = els.checkIn.value;
  }
  void loadAvailability();
});
els.checkOut.addEventListener("change", () => {
  clearFieldInvalidState(els.checkOut);
  clearFieldInvalidState(els.checkIn);
  void loadAvailability();
});
els.bioSex.addEventListener("change", () => {
  clearFieldInvalidState(els.bioSex);
  scheduleRecentGuestProfileSave();
  void loadAvailability();
});
els.idPhoto.addEventListener("change", () => {
  clearFieldInvalidState(els.idPhoto);
  if (els.idPhoto.files.length) {
    els.statusMessage.textContent = `${localStorage.getItem("cozoroGuestLanguage") === "vi" ? "Đã chọn ảnh:" : "Selected ID photo:"} ${els.idPhoto.files[0].name}`;
  } else {
    updateBookingInstructions();
  }
});
els.bookBtn.addEventListener("click", () => void bookSelectedBed());

let donationCouponTimer = null;
let promoCodeTimer = null;
async function refreshDonationCoupon() {
  const code = els.donationCouponCode ? String(els.donationCouponCode.value || "").trim() : "";
  const promoCode = els.promoCode ? String(els.promoCode.value || "").trim() : "";
  if (!code) {
    state.donationCouponValid = false;
    if (els.donationCouponStatus) els.donationCouponStatus.textContent = "";
    renderRooms();
    updatePriceSummary(calculatePricingPreview());
    return;
  }
  if (promoCode) {
    state.donationCouponValid = false;
    if (els.donationCouponStatus) els.donationCouponStatus.textContent = window.t("promoOrDonationOnly");
    renderRooms();
    updatePriceSummary(calculatePricingPreview());
    return;
  }
  try {
    const response = await fetch("/api/donation-coupon/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });
    const data = await response.json().catch(() => ({}));
    state.donationCouponValid = response.ok && data.ok === true && data.benefit === "one_night";
    if (els.donationCouponStatus) {
      els.donationCouponStatus.textContent = state.donationCouponValid
        ? window.t("donationCouponValid")
        : data.error || window.t("donationCouponInvalid");
    }
  } catch {
    state.donationCouponValid = false;
    if (els.donationCouponStatus) els.donationCouponStatus.textContent = window.t("donationCouponInvalid");
  }
  renderRooms();
  updatePriceSummary(calculatePricingPreview());
}

async function refreshPromoCode() {
  const requestId = ++promoQuoteRequestId;
  const code = els.promoCode ? String(els.promoCode.value || "").trim() : "";
  const donationCode = els.donationCouponCode ? String(els.donationCouponCode.value || "").trim() : "";
  const isLatestQuote = () => requestId === promoQuoteRequestId;

  if (!code) {
    if (!isLatestQuote()) return;
    state.promoCodeValid = false;
    state.promoDiscountVnd = 0;
    if (els.promoCodeStatus) els.promoCodeStatus.textContent = "";
    renderRooms();
    updatePriceSummary(calculatePricingPreview());
    return;
  }
  if (donationCode) {
    if (!isLatestQuote()) return;
    state.promoCodeValid = false;
    state.promoDiscountVnd = 0;
    if (els.promoCodeStatus) els.promoCodeStatus.textContent = window.t("promoOrDonationOnly");
    renderRooms();
    updatePriceSummary(calculatePricingPreview());
    return;
  }
  try {
    const bed = getSelectedBedDetails();
    const quotedBedNumber = bed?.bedNumber ?? state.selectedBed ?? null;
    const quotedCode = code;
    const priorValid = state.promoCodeValid;
    const priorDiscount = state.promoDiscountVnd;
    state.promoCodeValid = false;
    state.promoDiscountVnd = 0;
    const preview = calculatePricingPreview();
    state.promoCodeValid = priorValid;
    state.promoDiscountVnd = priorDiscount;
    const nights = Number(preview?.nights || 0);
    const nightlyRates = Array.isArray(bed?.nightlyPrices)
      ? bed.nightlyPrices.map((entry) => Number(entry?.nightlyPrice ?? entry)).filter((rate) => Number.isFinite(rate) && rate > 0)
      : bed?.nightlyPrice
        ? [Number(bed.nightlyPrice)]
        : [];
    const response = await fetch("/api/promo-code/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        nights,
        branchId: state.branchId,
        bedNumber: quotedBedNumber ?? undefined,
        nightlyRates,
        staySubtotalVnd: preview ? Math.max(0, Math.round(preview.stayTotal)) : undefined
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!isLatestQuote()) return;
    const currentCode = els.promoCode ? String(els.promoCode.value || "").trim() : "";
    if (currentCode !== quotedCode || state.selectedBed !== quotedBedNumber) return;
    state.promoCodeValid = response.ok && data.ok === true && Number(data.discountVnd) > 0;
    state.promoDiscountVnd = state.promoCodeValid ? Math.max(0, Number(data.discountVnd) || 0) : 0;
    if (els.promoCodeStatus) {
      els.promoCodeStatus.textContent = state.promoCodeValid
        ? window.t("promoCodeValidWithAmount", { amount: formatCurrencyVnd(state.promoDiscountVnd) })
        : data.error || window.t("promoCodeInvalid");
    }
  } catch {
    if (!isLatestQuote()) return;
    state.promoCodeValid = false;
    state.promoDiscountVnd = 0;
    if (els.promoCodeStatus) els.promoCodeStatus.textContent = window.t("promoCodeInvalid");
  }
  if (!isLatestQuote()) return;
  renderRooms();
  updatePriceSummary(calculatePricingPreview());
}

if (els.donationCouponCode) {
  els.donationCouponCode.addEventListener("input", () => {
    clearTimeout(donationCouponTimer);
    donationCouponTimer = setTimeout(() => void refreshDonationCoupon(), 350);
  });
}

if (els.promoCode) {
  els.promoCode.addEventListener("input", () => {
    clearTimeout(promoCodeTimer);
    promoCodeTimer = setTimeout(() => void refreshPromoCode(), 350);
  });
}

(async function init() {
  await loadConfig();
  await loadReferralProgram();
  const refParam = new URLSearchParams(window.location.search).get("ref");
  if (refParam && els.referralCode) {
    els.referralCode.value = refParam.trim();
  }
  await refreshAuthSessionFromServer();
  await loadRecentGuestProfile();
  if (isSignedInWithAccount()) {
    await loadMyBookings();
  }
  await loadGallery();
  syncAuthUi();
  syncBranchMode();
  updateCancellationPolicyNote();
  setupGallerySwipe();
  setDefaultDates();
  updateSelectedBedLabel();
  updateBookingInstructions();
  await loadAvailability();
})();

window.addEventListener("languageChanged", () => {
  renderRooms();
  updateSelectedBedLabel();
  updatePriceSummary(calculatePricingPreview());
  updateWizardUi();
  updateCancellationPolicyNote();
  updateBranchOptions();
  syncAuthUi();
  renderMyBookings();
});
