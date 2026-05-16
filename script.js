/* ========================================
   AURAAS ACADEMY — JAVASCRIPT
   - Navbar scroll behaviour
   - Mobile menu toggle
   - Accordion (Training Modules)
   - Lead capture form + email send
   ======================================== */

// ===== NAVBAR SCROLL =====
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ===== ACTIVE NAV LINK ON SCROLL =====
const sections = ['home', 'curriculum', 'pricing', 'get-brochure'];
const navItems = document.querySelectorAll('.nav-item');

function setActiveNav() {
  const scrollPos = window.scrollY + 100;
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (scrollPos >= top && scrollPos < bottom) {
      navItems.forEach(a => a.classList.remove('active'));
      const active = document.querySelector(`.nav-item[href="#${id}"]`);
      if (active) active.classList.add('active');
    }
  });
}
window.addEventListener('scroll', setActiveNav);

// ===== MOBILE MENU TOGGLE =====
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-item').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
  });
});

// ===== ACCORDION =====
function toggleAccordion(id) {
  const item = document.getElementById(id);
  const isOpen = item.classList.contains('open');

  // Close all
  document.querySelectorAll('.accordion-item').forEach(el => {
    el.classList.remove('open');
  });

  // Open clicked (if it was closed)
  if (!isOpen) {
    item.classList.add('open');
  }
}

// Open first accordion by default on load
window.addEventListener('DOMContentLoaded', () => {
  const first = document.getElementById('mod1');
  if (first) first.classList.add('open');
});

// ===== FORM VALIDATION & EMAIL SEND =====
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return /^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''));
}

async function sendEmail(name, email, phone) {
  console.log("Attempting")
  console.log(name + "; " + email + "; " + phone)
  emailjs.send("service_6bnhi3a", "template_gp37jzw", {
    to_email: email,
    to_name: name
  }, "jz2-_FnShdRBrslsX")
}

async function saveToGoogleSheet(name, email, phone) {
  const sheetDbUrl = "https://sheetdb.io/api/v1/tz673ep2031zq";
  try {
    const response = await fetch(sheetDbUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: [
          {
            'name': name,
            'email': email,
            'phone': phone
          }
        ]
      })
    });
    
    const result = await response.json();
    console.log("Saved to Sheet successfully:", result);
  } catch (error) {
    console.error("Error saving to Google Sheet:", error);
    // We don't throw the error so that the user still gets their success screen 
    // even if the spreadsheet log has a minor glitch
  }
}

async function submitForm() {
  const nameEl  = document.getElementById('fullName');
  const emailEl = document.getElementById('emailId');
  const phoneEl = document.getElementById('phoneNum');
  const errName  = document.getElementById('errName');
  const errEmail = document.getElementById('errEmail');
  const errPhone = document.getElementById('errPhone');
  const btn      = document.getElementById('submitBtn');

  // Clear previous errors
  [errName, errEmail, errPhone].forEach(e => e.textContent = '');
  [nameEl, emailEl, phoneEl].forEach(i => i.classList.remove('error'));

  const name  = nameEl.value.trim();
  const email = emailEl.value.trim();
  const phone = phoneEl.value.trim();

  let hasError = false;

  if (!name) {
    errName.textContent = 'Please enter your full name.';
    nameEl.classList.add('error');
    hasError = true;
  }

  if (!email) {
    errEmail.textContent = 'Please enter your email address.';
    emailEl.classList.add('error');
    hasError = true;
  } else if (!validateEmail(email)) {
    errEmail.textContent = 'Please enter a valid email address.';
    emailEl.classList.add('error');
    hasError = true;
  }

  if (!phone) {
    errPhone.textContent = 'Please enter your phone number.';
    phoneEl.classList.add('error');
    hasError = true;
  } else if (!validatePhone(phone)) {
    errPhone.textContent = 'Please enter a valid 10-digit Indian mobile number.';
    phoneEl.classList.add('error');
    hasError = true;
  }

  if (hasError) return;

  // Disable button & show loading
  btn.disabled = true;
  btn.textContent = 'Sending…';

  try {
    await Promise.all([
      sendEmail(name, email, phone),
      saveToGoogleSheet(name, email, phone)
    ]);
    // Show success
    document.getElementById('formContainer').style.display = 'none';
    document.getElementById('successMsg').style.display    = 'block';
  } catch (err) {
    console.error('Email send failed:', err);
    btn.disabled    = false;
    btn.textContent = 'Send Me the Brochure';
    alert('Something went wrong. Please try again.');
  }

}
