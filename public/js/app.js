const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let authToken = null;

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  loadCourses();
  loadInstructors();
  loadNotices();
  checkAuthStatus();
  setupScrollListeners();
});

// ===== AUTH =====
function checkAuthStatus() {
  const token = localStorage.getItem('authToken');
  const user = localStorage.getItem('currentUser');
  if (token && user) {
    authToken = token;
    currentUser = JSON.parse(user);
    updateNavbarAuth();
  }
}

function updateNavbarAuth() {
  const navButtons = document.querySelector('.nav-buttons');
  if (currentUser) {
    const isAdmin = currentUser.role === 'admin';
    navButtons.innerHTML = `
      <div class="d-flex gap-2 align-items-center">
        <span class="text-light me-2">Welcome, ${currentUser.full_name}!</span>
        ${isAdmin ? '<button class="btn btn-outline-warning btn-sm px-3" onclick="showAdminDashboard()"><i class="fas fa-shield-alt me-1"></i>Admin</button>' : '<button class="btn btn-outline-light btn-sm px-3" onclick="showDashboard()">Dashboard</button>'}
        <button class="btn btn-glow btn-sm px-3" onclick="logout()">Logout</button>
      </div>
    `;
  } else {
    navButtons.innerHTML = `
      <button class="btn btn-outline-light btn-sm px-3" onclick="showPage('login')">Login</button>
      <button class="btn btn-glow btn-sm px-3" onclick="showPage('register')">Register</button>
    `;
  }
}

async function register() {
  const fullName = document.getElementById('regFullName')?.value;
  const email = document.getElementById('regEmail')?.value;
  const password = document.getElementById('regPassword')?.value;
  const phone = document.getElementById('regPhone')?.value;

  if (!fullName || !email || !password) {
    showToast('Please fill all fields', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: fullName, email, password, phone })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('currentUser', JSON.stringify(data.user));
      authToken = data.token;
      currentUser = data.user;
      updateNavbarAuth();
      closeOverlay();
      showToast('Registration successful! Welcome to DIMA', 'success');
    } else {
      showToast(data.message || 'Registration failed', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function login() {
  const email = document.getElementById('loginEmail')?.value;
  const password = document.getElementById('loginPassword')?.value;

  if (!email || !password) {
    showToast('Please fill all fields', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('currentUser', JSON.stringify(data.user));
      authToken = data.token;
      currentUser = data.user;
      updateNavbarAuth();
      closeOverlay();
      showToast('Login successful!', 'success');
    } else {
      showToast(data.message || 'Login failed', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  authToken = null;
  currentUser = null;
  updateNavbarAuth();
  showToast('Logged out successfully', 'success');
}

// ===== PAGE ROUTING =====
function showPage(page) {
  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  const pages = {
    login: () => `
      <div class="modal-overlay" onclick="event.stopPropagation()">
        <div class="modal-box">
          <div class="modal-header">
            <h3>Student Login</h3>
            <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label">Email Address</label>
                <input type="email" class="form-control custom-input" id="loginEmail" placeholder="you@example.com" />
              </div>
              <div class="col-12">
                <label class="form-label">Password</label>
                <input type="password" class="form-control custom-input" id="loginPassword" placeholder="••••••••" />
              </div>
              <div class="col-12">
                <button class="btn btn-modal-primary" onclick="login()">Sign In</button>
              </div>
              <div class="auth-switch">
                Don't have an account? <a onclick="showPage('register')">Create one</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
    register: () => `
      <div class="modal-overlay" onclick="event.stopPropagation()">
        <div class="modal-box">
          <div class="modal-header">
            <h3>Create Account</h3>
            <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label">Full Name</label>
                <input type="text" class="form-control custom-input" id="regFullName" placeholder="Your full name" />
              </div>
              <div class="col-12">
                <label class="form-label">Email Address</label>
                <input type="email" class="form-control custom-input" id="regEmail" placeholder="you@example.com" />
              </div>
              <div class="col-12">
                <label class="form-label">Phone</label>
                <input type="tel" class="form-control custom-input" id="regPhone" placeholder="+880 1700-000000" />
              </div>
              <div class="col-12">
                <label class="form-label">Password</label>
                <input type="password" class="form-control custom-input" id="regPassword" placeholder="••••••••" />
              </div>
              <div class="col-12">
                <button class="btn btn-modal-primary" onclick="register()">Create Account</button>
              </div>
              <div class="auth-switch">
                Already have an account? <a onclick="showPage('login')">Sign in</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  };

  if (pages[page]) {
    container.innerHTML = pages[page]();
    overlay.style.display = 'flex';
  }
}

function closeOverlay(event) {
  if (event && event.target.id !== 'pageOverlay') return;
  const overlay = document.getElementById('pageOverlay');
  overlay.style.display = 'none';
  document.getElementById('overlayContainer').innerHTML = '';
}

// ===== COURSES =====
async function loadCourses() {
  try {
    const res = await fetch(`${API_URL}/courses`);
    const courses = await res.json();
    const grid = document.getElementById('coursesGrid');
    grid.innerHTML = courses.map(course => `
      <div class="col-lg-4 col-md-6">
        <div class="course-card" onclick="showCourseDetail(${JSON.stringify(course).replace(/"/g, '&quot;')})">
          <div class="course-ribbon">${course.badge || 'Popular'}</div>
          <img src="${course.image || 'https://images.pexels.com/photos/8280017/pexels-photo-8280017.jpeg'}"
            alt="${course.name}" style="width:100%; height:180px; object-fit:cover;">
          <div class="course-content">
            <h4>${course.name}</h4>
            <p>${course.description}</p>
            <div class="course-meta">
              <span><i class="fas fa-clock me-1"></i>${course.duration}</span>
              <span><i class="fas fa-users me-1"></i>${course.level}</span>
              <span class="course-price">৳${course.fee}/mo</span>
            </div>
            <div class="course-tags">
              ${course.tags.split(',').map(tag => `<span>${tag.trim()}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Error loading courses:', err);
  }
}

function showCourseDetail(course) {
  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  container.innerHTML = `
    <div class="modal-overlay" onclick="event.stopPropagation()">
      <div class="modal-box wider">
        <div class="modal-header">
          <h3>${course.name}</h3>
          <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="course-detail-hero" style="background:linear-gradient(135deg,#8b3a3a,#a85c5c)">
            <i class="fas fa-${course.icon || 'music'}"></i>
          </div>
          <p>${course.desc || course.description}</p>
          <div class="row g-4 mt-3">
            <div class="col-md-6">
              <h6>Course Details</h6>
              <div class="curriculum-item"><i class="fas fa-calendar"></i> ${course.duration}</div>
              <div class="curriculum-item"><i class="fas fa-book"></i> ${course.level}</div>
              <div class="curriculum-item"><i class="fas fa-tag"></i> ৳${course.fee}/month</div>
            </div>
            <div class="col-md-6">
              <h6>Topics Covered</h6>
              ${(course.tags?.split(',') || []).map(tag =>
    `<div class="curriculum-item"><i class="fas fa-music"></i> ${tag.trim()}</div>`
  ).join('')}
            </div>
          </div>
          ${currentUser ? `
            <button class="btn btn-modal-primary mt-4" onclick="initiatePaymentFlow('${course._id}', '${course.fee || 0}', '${course.name.replace(/'/g, "\\'")}')">
              Proceed to Payment
            </button>
          ` : `
            <button class="btn btn-modal-primary mt-4" onclick="showPage('login')">
              Login to Enroll
            </button>
          `}
        </div>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';
}


async function enrollCourse(courseId) {
  if (!currentUser) {
    showToast('Please login first', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ course_id: courseId })
    });
    const data = await res.json();
    if (res.ok) {
      showToast('Enrolled successfully!', 'success');
      closeOverlay();
    } else {
      showToast(data.message || 'Enrollment failed', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

// ===== ADMISSION FORM =====
function showAdmissionForm() {
  if (!currentUser) {
    showToast('Please login first', 'error');
    showPage('login');
    return;
  }

  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  container.innerHTML = `
    <div class="modal-overlay" onclick="event.stopPropagation()">
      <div class="modal-box wide">
        <div class="modal-header">
          <h3>Admission Form</h3>
          <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">Full Name</label>
              <input type="text" class="form-control custom-input" id="admFullName" value="${currentUser.full_name || ''}" />
            </div>
            <div class="col-md-6">
              <label class="form-label">Email</label>
              <input type="email" class="form-control custom-input" id="admEmail" value="${currentUser.email || ''}" readonly />
            </div>
            <div class="col-md-6">
              <label class="form-label">Phone</label>
              <input type="tel" class="form-control custom-input" id="admPhone" value="${currentUser.phone || ''}" />
            </div>
            <div class="col-md-6">
              <label class="form-label">Date of Birth</label>
              <input type="date" class="form-control custom-input" id="admDOB" />
            </div>
            <div class="col-12">
              <label class="form-label">Address</label>
              <textarea class="form-control custom-input" id="admAddress" rows="2" placeholder="Enter your address"></textarea>
            </div>
            <div class="col-md-6">
              <label class="form-label">Select Course</label>
              <select class="form-control custom-input" id="admCourse">
                <option value="">Choose a course</option>
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label">Experience Level</label>
              <select class="form-control custom-input" id="admExperience">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div class="col-12">
              <button class="btn btn-modal-primary" onclick="submitAdmission()">Submit Admission Form</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  loadCoursesForDropdown();
  overlay.style.display = 'flex';
}

async function loadCoursesForDropdown() {
  try {
    const res = await fetch(`${API_URL}/courses`);
    const courses = await res.json();
    const select = document.getElementById('admCourse');

    select.innerHTML = '<option value="">Choose a course</option>' +
      courses.map(c => `<option value="${c._id}">${c.name}</option>`).join('');
    //                                 ^^^^ Change this to _id
  } catch (err) {
    console.error('Error loading courses:', err);
  }
}

async function submitAdmission() {
  const admission = {
    full_name: document.getElementById('admFullName').value,
    phone: document.getElementById('admPhone').value,
    dob: document.getElementById('admDOB').value,
    address: document.getElementById('admAddress').value,
    // REMOVED parseInt() here:
    course_id: document.getElementById('admCourse').value,
    experience_level: document.getElementById('admExperience').value
  };

  if (!admission.full_name || !admission.course_id) {
    showToast('Please fill all required fields', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/admissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(admission)
    });

    const data = await res.json();

    if (res.ok) {
      showToast('Admission form submitted successfully!', 'success');
      closeOverlay();
    } else {
      showToast(data.message || 'Submission failed', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

// ===== PAYMENT =====
function initiatePaymentFlow(courseId, courseFee, courseName) {
  // Close the current course description popup
  closeOverlay();
  
  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  const totalAmount = parseInt(courseFee) + 500; // Adding your registration markup

  container.innerHTML = `
    <div class="modal-overlay" onclick="event.stopPropagation()">
      <div class="modal-box">
        <div class="modal-header">
          <h3>Fee Payment — ${courseName}</h3>
          <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="payment-method">
            <button class="pay-btn active" onclick="selectPaymentMethod(this, 'card')">
              <i class="fas fa-credit-card"></i>Card
            </button>
            <button class="pay-btn" onclick="selectPaymentMethod(this, 'bkash')">
              <i class="fas fa-mobile"></i>bKash
            </button>
            <button class="pay-btn" onclick="selectPaymentMethod(this, 'nagad')">
              <i class="fas fa-wallet"></i>Nagad
            </button>
          </div>

          <div class="payment-summary">
            <div class="payment-row">
              <span>Course Fee</span>
              <span>৳${parseInt(courseFee).toLocaleString()}</span>
            </div>
            <div class="payment-row">
              <span>Registration</span>
              <span>৳500</span>
            </div>
            <div class="payment-row total">
              <span>Total Amount</span>
              <span>৳${totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <div id="paymentForm">
            <div class="row g-3">
              <input type="hidden" id="payCourseId" value="${courseId}" />
              <input type="hidden" id="payAmount" value="${totalAmount}" />
              
              <div class="col-12">
                <label class="form-label">Full Name</label>
                <input type="text" class="form-control custom-input" value="${currentUser.full_name || ''}" />
              </div>
              <div class="col-12">
                <label class="form-label">Email</label>
                <input type="email" class="form-control custom-input" value="${currentUser.email || ''}" />
              </div>
              <div id="cardFields" class="col-12">
                <label class="form-label">Card Number</label>
                <input type="text" class="form-control custom-input" placeholder="1234 5678 9012 3456" />
              </div>
              <div class="col-12">
                <button class="btn btn-modal-primary" onclick="processPayment()">Pay Now</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';
}
function showPayment() {
  if (!currentUser) {
    showToast('Please login first', 'error');
    showPage('login');
    return;
  }

  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  container.innerHTML = `
    <div class="modal-overlay" onclick="event.stopPropagation()">
      <div class="modal-box">
        <div class="modal-header">
          <h3>Fee Payment</h3>
          <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="payment-method">
            <button class="pay-btn active" onclick="selectPaymentMethod(this, 'card')">
              <i class="fas fa-credit-card"></i>Card
            </button>
            <button class="pay-btn" onclick="selectPaymentMethod(this, 'bkash')">
              <i class="fas fa-mobile"></i>bKash
            </button>
            <button class="pay-btn" onclick="selectPaymentMethod(this, 'nagad')">
              <i class="fas fa-wallet"></i>Nagad
            </button>
          </div>

          <div class="payment-summary">
            <div class="payment-row">
              <span>Course Fee</span>
              <span>৳8,000</span>
            </div>
            <div class="payment-row">
              <span>Registration</span>
              <span>৳500</span>
            </div>
            <div class="payment-row total">
              <span>Total Amount</span>
              <span>৳8,500</span>
            </div>
          </div>

          <div id="paymentForm">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label">Full Name</label>
                <input type="text" class="form-control custom-input" value="${currentUser.full_name || ''}" />
              </div>
              <div class="col-12">
                <label class="form-label">Email</label>
                <input type="email" class="form-control custom-input" value="${currentUser.email || ''}" />
              </div>
              <div id="cardFields" class="col-12">
                <label class="form-label">Card Number</label>
                <input type="text" class="form-control custom-input" placeholder="1234 5678 9012 3456" />
              </div>
              <div class="col-12">
                <button class="btn btn-modal-primary" onclick="processPayment()">Pay Now</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';
}

function selectPaymentMethod(btn, method) {
  document.querySelectorAll('.pay-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const cardFields = document.getElementById('cardFields');
  if (method === 'card') {
    cardFields.innerHTML = '<label class="form-label">Card Number</label><input type="text" class="form-control custom-input" placeholder="1234 5678 9012 3456" />';
  } else if (method === 'bkash') {
    cardFields.innerHTML = '<label class="form-label">bKash Number</label><input type="tel" class="form-control custom-input" placeholder="+880 1XXX XXXXXX" />';
  } else {
    cardFields.innerHTML = '<label class="form-label">Nagad Number</label><input type="tel" class="form-control custom-input" placeholder="+880 1XXX XXXXXX" />';
  }
}

async function processPayment() {
  // Safely grab dynamic course values or fallback if paying general invoice
  const courseIdInput = document.getElementById('payCourseId');
  const amountInput = document.getElementById('payAmount');
  
  const targetCourseId = courseIdInput ? courseIdInput.value : null;
  const targetAmount = amountInput ? parseInt(amountInput.value) : 8500;

  try {
    const res = await fetch(`${API_URL}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        amount: targetAmount,
        method: 'online'
      })
    });
    
    const data = await res.json();
    
    if (res.ok) {
      if (targetCourseId) {
        showToast('Payment successful! Finalizing course enrollment...', 'success');
        // Trigger enrollment backend routine safely since payment succeeded
        await enrollCourse(targetCourseId);
      } else {
        showToast('General invoice payment successful!', 'success');
        closeOverlay();
      }
    } else {
      showToast(data.message || 'Payment failed', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

// ===== DASHBOARD =====
async function showDashboard() {
  if (!currentUser) {
    showToast('Please login first', 'error');
    showPage('login');
    return;
  }

  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  // 1. Display a loading spinner while fetching data
  container.innerHTML = `
    <div class="modal-overlay" onclick="event.stopPropagation()">
      <div class="modal-box wider text-center py-5">
        <i class="fas fa-spinner fa-spin fa-3x mb-3" style="color: var(--primary-color);"></i>
        <h4>Loading Dashboard...</h4>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';

  try {
    // 2. Fetch dynamic dashboard data for the logged-in user
    const res = await fetch(`${API_URL}/student/dashboard`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (!res.ok) throw new Error('Failed to load dashboard data');
    const dashboardData = await res.json();

    // 3. Render the dynamic HTML
    container.innerHTML = `
      <div class="modal-overlay" onclick="event.stopPropagation()">
        <div class="modal-box wider">
          <div class="modal-header">
            <h3>Student Dashboard</h3>
            <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
          </div>
          <div class="modal-body">
            
            <!-- Dynamic Stats Section -->
            <div class="row g-4 mb-5">
              <div class="col-md-3">
                <div class="dash-stat" style="background:linear-gradient(135deg,rgba(139,58,58,0.15),rgba(168,92,92,0.1))">
                  <div class="dash-stat-icon" style="background:linear-gradient(135deg,#8b3a3a,#a85c5c)">
                    <i class="fas fa-book"></i>
                  </div>
                  <div>
                    <div class="dash-stat-num">${dashboardData.stats?.enrolled || 0}</div>
                    <div class="dash-stat-label">Enrolled Courses</div>
                  </div>
                </div>
              </div>
              <div class="col-md-3">
                <div class="dash-stat" style="background:linear-gradient(135deg,rgba(122,154,106,0.15),rgba(181,148,90,0.1))">
                  <div class="dash-stat-icon" style="background:linear-gradient(135deg,#7a9a6a,#b5945a)">
                    <i class="fas fa-certificate"></i>
                  </div>
                  <div>
                    <div class="dash-stat-num">${dashboardData.stats?.certificates || 0}</div>
                    <div class="dash-stat-label">Certificates</div>
                  </div>
                </div>
              </div>
              <div class="col-md-3">
                <div class="dash-stat" style="background:linear-gradient(135deg,rgba(201,168,76,0.15),rgba(193,127,90,0.1))">
                  <div class="dash-stat-icon" style="background:linear-gradient(135deg,#c9a84c,#c17f5a)">
                    <i class="fas fa-tasks"></i>
                  </div>
                  <div>
                    <div class="dash-stat-num">${dashboardData.stats?.assignments || 0}</div>
                    <div class="dash-stat-label">Assignments</div>
                  </div>
                </div>
              </div>
              <div class="col-md-3">
                <div class="dash-stat" style="background:linear-gradient(135deg,rgba(79,172,254,0.15),rgba(0,242,254,0.1))">
                  <div class="dash-stat-icon" style="background:linear-gradient(135deg,#4facfe,#00f2fe)">
                    <i class="fas fa-star"></i>
                  </div>
                  <div>
                    <div class="dash-stat-num">${dashboardData.stats?.avgRating || 'N/A'}</div>
                    <div class="dash-stat-label">Avg Rating</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Dynamic Course Progress -->
            <h6 class="mb-3">Course Progress</h6>
            ${dashboardData.courses && dashboardData.courses.length > 0
        ? dashboardData.courses.map(course => `
                  <div class="progress-card">
                    <h6>${course.name}</h6>
                    <div class="progress">
                      <div class="progress-bar" style="width:${course.progress}%; background:linear-gradient(135deg,${course.color1 || '#8b3a3a'},${course.color2 || '#a85c5c'})"></div>
                    </div>
                    <small class="text-muted">${course.progress}% Complete</small>
                  </div>
                `).join('')
        : '<p class="text-muted mb-4">You are not enrolled in any courses yet.</p>'
      }

            <!-- Dynamic Upcoming Classes -->
            <h6 class="mt-4 mb-3">Upcoming Classes</h6>
            ${dashboardData.schedules && dashboardData.schedules.length > 0
        ? dashboardData.schedules.map(schedule => `
                  <div class="schedule-item">
                    <div class="schedule-time">${schedule.day}<br>${schedule.time}</div>
                    <div class="schedule-info">
                      <h6>${schedule.courseName}</h6>
                      <p>Instructor: ${schedule.instructor}</p>
                    </div>
                  </div>
                `).join('')
        : '<p class="text-muted">No upcoming classes scheduled.</p>'
      }
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    console.error('Dashboard Error:', err);
    container.innerHTML = `
      <div class="modal-overlay" onclick="event.stopPropagation()">
        <div class="modal-box text-center">
          <div class="modal-header">
            <h3>Dashboard Error</h3>
            <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
          </div>
          <p class="text-danger mt-3">Could not load dashboard data. Please try again later.</p>
        </div>
      </div>
    `;
  }
}

// ===== CERTIFICATES =====
function showCertificates() {
  if (!currentUser) {
    showToast('Please login first', 'error');
    showPage('login');
    return;
  }

  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  container.innerHTML = `
    <div class="modal-overlay" onclick="event.stopPropagation()">
      <div class="modal-box">
        <div class="modal-header">
          <h3>My Certificates</h3>
          <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="cert-view-display">
            <i class="fas fa-music cert-logo-big"></i>
            <h2>Certificate of Completion</h2>
            <div class="cert-name">Guitar Mastery</div>
            <p>This certifies that ${currentUser.full_name} has successfully completed the Guitar Mastery course at DIMA Banani.</p>
            <p style="margin-top: 20px; color: var(--text-muted); font-size: 12px;">Completed on: January 15, 2025</p>
          </div>
          <div class="text-center">
            <button class="btn btn-modal-primary" onclick="downloadCertificate()">
              <i class="fas fa-download me-2"></i>Download Certificate
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';
}

function downloadCertificate() {
  showToast('Certificate download started!', 'success');
}

// ===== INSTRUCTORS =====
async function loadInstructors() {
  try {
    const res = await fetch(`${API_URL}/instructors`);
    const instructors = await res.json();
    const grid = document.getElementById('instructorsGrid');
    grid.innerHTML = instructors.map(inst => `
      <div class="col-lg-3 col-md-6">
        <div class="instructor-card">
          <div class="instructor-avatar" style="background:linear-gradient(135deg,${inst.color1},${inst.color2})">
            <i class="fas fa-user-tie"></i>
            <div class="instructor-instrument"><i class="fas fa-${inst.instrument_icon}"></i></div>
          </div>
          <div class="instructor-info">
            <h5>${inst.name}</h5>
            <p class="inst-role">${inst.role}</p>
            <p class="inst-exp">${inst.experience}</p>
            <div class="inst-rating">★★★★★ <span>${inst.rating}</span></div>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Error loading instructors:', err);
  }
}

// ===== NOTICES =====
async function loadNotices() {
  try {
    const res = await fetch(`${API_URL}/notices`);
    const notices = await res.json();
    const list = document.getElementById('noticeList');
    list.innerHTML = notices.map(notice => {
      const date = new Date(notice.created_at);
      return `
        <div class="notice-item ${notice.urgent ? 'urgent' : ''}">
          <div class="notice-date">
            <span class="day">${date.getDate()}</span>
            <span class="month">${date.toLocaleString('default', { month: 'short' })}</span>
          </div>
          <div class="notice-body">
            <span class="notice-tag ${notice.type}-tag">${notice.type.toUpperCase()}</span>
            <h5>${notice.title}</h5>
            <p>${notice.content}</p>
          </div>
          <i class="fas fa-chevron-right notice-arrow"></i>
        </div>
      `;
    }).join('');
  } catch (err) {
    console.error('Error loading notices:', err);
  }
}

// ===== CONTACT & CHAT =====
async function submitContact() {
  const name = document.getElementById('contactName')?.value;
  const email = document.getElementById('contactEmail')?.value;
  const subject = document.getElementById('contactSubject')?.value;
  const message = document.getElementById('contactMessage')?.value;

  if (!name || !email || !subject || !message) {
    showToast('Please fill all fields', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, subject, message })
    });
    const data = await res.json();
    if (res.ok) {
      document.getElementById('contactName').value = '';
      document.getElementById('contactEmail').value = '';
      document.getElementById('contactSubject').value = '';
      document.getElementById('contactMessage').value = '';
      showToast('Message sent! We will reply within 24 hours.', 'success');
    } else {
      showToast(data.message || 'Failed to send message', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function subscribeNewsletter() {
  const email = document.getElementById('newsletterEmail')?.value;
  if (!email) {
    showToast('Please enter your email', 'error');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (res.ok) {
      document.getElementById('newsletterEmail').value = '';
      showToast('Subscribed successfully!', 'success');
    } else {
      showToast('Already subscribed or error occurred', 'error');
    }
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

function showChat() {
  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  container.innerHTML = `
    <div class="modal-overlay" onclick="event.stopPropagation()">
      <div class="modal-box" style="max-width:400px">
        <div class="modal-header">
          <h3>Support Chat</h3>
          <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
        </div>
        <div class="chat-window">
          <div class="chat-messages">
            <div class="chat-msg received">
              <div class="chat-avatar">
                <i class="fas fa-music"></i>
              </div>
              <div>
                <div class="chat-bubble">Hi! How can we help you today?</div>
                <div class="chat-time">2:30 PM</div>
              </div>
            </div>
            <div class="chat-msg sent">
              <div class="chat-avatar">
                <i class="fas fa-user"></i>
              </div>
              <div>
                <div class="chat-bubble">I have a question about the Guitar course</div>
                <div class="chat-time">2:31 PM</div>
              </div>
            </div>
            <div class="chat-msg received">
              <div class="chat-avatar">
                <i class="fas fa-music"></i>
              </div>
              <div>
                <div class="chat-bubble">Sure! I'm here to help. What would you like to know?</div>
                <div class="chat-time">2:32 PM</div>
              </div>
            </div>
          </div>
          <div class="chat-input-area">
            <input type="text" class="chat-input" placeholder="Type your message..." id="chatInput" />
            <button class="chat-send" onclick="sendChatMessage()"><i class="fas fa-paper-plane"></i></button>
          </div>
        </div>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';
}

function sendChatMessage() {
  const input = document.getElementById('chatInput');
  if (input.value.trim()) {
    showToast('Message sent to support team!', 'success');
    input.value = '';
  }
}

// ===== ADMIN DASHBOARD =====
async function showAdminDashboard() {
  if (!currentUser || currentUser.role !== 'admin') {
    showToast('Admin access required', 'error');
    return;
  }

  const overlay = document.getElementById('pageOverlay');
  const container = document.getElementById('overlayContainer');

  container.innerHTML = `
    <div class="modal-overlay" onclick="event.stopPropagation()">
      <div class="modal-box wider">
        <div class="modal-header">
          <h3><i class="fas fa-shield-alt me-2"></i>Admin Dashboard</h3>
          <button class="modal-close" onclick="closeOverlay()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="admin-tabs">
            <button class="admin-tab active" onclick="switchAdminTab(this, 'stats')">Overview</button>
            <button class="admin-tab" onclick="switchAdminTab(this, 'users')">Users</button>
            <button class="admin-tab" onclick="switchAdminTab(this, 'courses')">Courses</button>
            <button class="admin-tab" onclick="switchAdminTab(this, 'instructors')">Instructors</button>
            <button class="admin-tab" onclick="switchAdminTab(this, 'admissions')">Admissions</button>
            <button class="admin-tab" onclick="switchAdminTab(this, 'payments')">Payments</button>
            <button class="admin-tab" onclick="switchAdminTab(this, 'notices')">Notices</button>
            <button class="admin-tab" onclick="switchAdminTab(this, 'contacts')">Messages</button>
          </div>
          <div id="adminContent" style="min-height:300px">
            <div class="text-center py-4"><i class="fas fa-spinner fa-spin"></i> Loading...</div>
          </div>
        </div>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';
  loadAdminStats();
}

function switchAdminTab(btn, tab) {
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  const content = document.getElementById('adminContent');
  content.innerHTML = '<div class="text-center py-4"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';

  const loaders = {
    stats: loadAdminStats,
    users: loadAdminUsers,
    courses: loadAdminCourses,
    instructors: loadAdminInstructors,
    admissions: loadAdminAdmissions,
    payments: loadAdminPayments,
    notices: loadAdminNotices,
    contacts: loadAdminContacts
  };
  if (loaders[tab]) loaders[tab]();
}

async function loadAdminStats() {
  try {
    const res = await fetch(`${API_URL}/admin/stats`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const stats = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <div class="row g-3 mb-4">
        <div class="col-md-3">
          <div class="dash-stat" style="background:rgba(139,58,58,0.15)">
            <div class="dash-stat-icon" style="background:linear-gradient(135deg,#8b3a3a,#a85c5c)"><i class="fas fa-users"></i></div>
            <div><div class="dash-stat-num">${stats.users}</div><div class="dash-stat-label">Users</div></div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="dash-stat" style="background:rgba(122,154,106,0.15)">
            <div class="dash-stat-icon" style="background:linear-gradient(135deg,#7a9a6a,#b5945a)"><i class="fas fa-book"></i></div>
            <div><div class="dash-stat-num">${stats.courses}</div><div class="dash-stat-label">Courses</div></div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="dash-stat" style="background:rgba(201,168,76,0.15)">
            <div class="dash-stat-icon" style="background:linear-gradient(135deg,#c9a84c,#c17f5a)"><i class="fas fa-user-graduate"></i></div>
            <div><div class="dash-stat-num">${stats.enrollments}</div><div class="dash-stat-label">Enrollments</div></div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="dash-stat" style="background:rgba(79,172,254,0.15)">
            <div class="dash-stat-icon" style="background:linear-gradient(135deg,#4facfe,#00f2fe)"><i class="fas fa-bangladeshi-taka-sign"></i></div>
            <div><div class="dash-stat-num">৳${(stats.totalRevenue || 0).toLocaleString()}</div><div class="dash-stat-label">Revenue</div></div>
          </div>
        </div>
      </div>
      <div class="row g-3">
        <div class="col-md-4">
          <div class="dash-stat" style="background:rgba(239,68,68,0.15)">
            <div class="dash-stat-icon" style="background:linear-gradient(135deg,#ef4444,#dc2626)"><i class="fas fa-file-alt"></i></div>
            <div><div class="dash-stat-num">${stats.pendingAdmissions}</div><div class="dash-stat-label">Pending Admissions</div></div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="dash-stat" style="background:rgba(168,92,92,0.15)">
            <div class="dash-stat-icon" style="background:linear-gradient(135deg,#a85c5c,#c17f5a)"><i class="fas fa-credit-card"></i></div>
            <div><div class="dash-stat-num">${stats.payments}</div><div class="dash-stat-label">Payments</div></div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="dash-stat" style="background:rgba(67,233,123,0.15)">
            <div class="dash-stat-icon" style="background:linear-gradient(135deg,#43e97b,#38f9d7)"><i class="fas fa-envelope"></i></div>
            <div><div class="dash-stat-num">${stats.contacts}</div><div class="dash-stat-label">Messages</div></div>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    document.getElementById('adminContent').innerHTML = `<p class="text-danger">Error loading stats</p>`;
  }
}

async function loadAdminUsers() {
  try {
    const res = await fetch(`${API_URL}/admin/users`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const users = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <div class="table-responsive">
        <table class="table table-dark table-hover">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Actions</th></tr></thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td>${u.full_name}</td>
                <td>${u.email}</td>
                <td>${u.phone || '-'}</td>
                <td><span class="notice-tag ${u.role === 'admin' ? 'urgent-tag' : 'info-tag'}">${u.role}</span></td>
                <td>
                  <button class="btn btn-sm btn-outline-warning me-1" onclick="toggleUserRole('${u._id}', '${u.role}')">
                    ${u.role === 'admin' ? 'Make Student' : 'Make Admin'}
                  </button>
                  ${u._id !== currentUser.id ? `<button class="btn btn-sm btn-outline-danger" onclick="deleteUser('${u._id}')">Delete</button>` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    document.getElementById('adminContent').innerHTML = `<p class="text-danger">Error loading users</p>`;
  }
}

async function toggleUserRole(userId, currentRole) {
  const newRole = currentRole === 'admin' ? 'student' : 'admin';
  try {
    const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ role: newRole })
    });
    if (res.ok) {
      showToast(`User role updated to ${newRole}`, 'success');
      loadAdminUsers();
    }
  } catch (err) {
    showToast('Error updating role', 'error');
  }
}

async function deleteUser(userId) {
  if (!confirm('Are you sure you want to delete this user?')) return;
  try {
    const res = await fetch(`${API_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) {
      showToast('User deleted', 'success');
      loadAdminUsers();
    }
  } catch (err) {
    showToast('Error deleting user', 'error');
  }
}

async function loadAdminCourses() {
  try {
    const res = await fetch(`${API_URL}/courses`);
    const courses = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <button class="btn btn-modal-primary mb-3" style="width:auto;padding:10px 24px" onclick="showAddCourseForm()">
        <i class="fas fa-plus me-2"></i>Add Course
      </button>
      <div class="table-responsive">
        <table class="table table-dark table-hover">
          <thead><tr><th>Name</th><th>Level</th><th>Duration</th><th>Fee</th><th>Actions</th></tr></thead>
          <tbody>
            ${courses.map(c => `
              <tr>
                <td>${c.name}</td>
                <td>${c.level}</td>
                <td>${c.duration}</td>
                <td>৳${c.fee}</td>
                <td>
                  <button class="btn btn-sm btn-outline-info me-1" onclick="showEditCourseForm('${c._id}')"><i class="fas fa-edit"></i></button>
                  <button class="btn btn-sm btn-outline-danger" onclick="deleteCourse('${c._id}')"><i class="fas fa-trash"></i></button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    document.getElementById('adminContent').innerHTML = `<p class="text-danger">Error loading courses</p>`;
  }
}

function showAddCourseForm() {
  const content = document.getElementById('adminContent');
  content.innerHTML = `
    <h5 class="mb-3">Add New Course</h5>
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label">Name</label><input type="text" class="form-control custom-input" id="acName" /></div>
      <div class="col-md-6"><label class="form-label">Level</label><input type="text" class="form-control custom-input" id="acLevel" placeholder="e.g. Beginner to Advanced" /></div>
      <div class="col-md-4"><label class="form-label">Duration</label><input type="text" class="form-control custom-input" id="acDuration" placeholder="e.g. 6 Months" /></div>
      <div class="col-md-4"><label class="form-label">Fee (BDT)</label><input type="number" class="form-control custom-input" id="acFee" /></div>
      <div class="col-md-4"><label class="form-label">Badge</label><input type="text" class="form-control custom-input" id="acBadge" placeholder="e.g. Popular" /></div>
      <div class="col-md-6"><label class="form-label">Image URL</label><input type="text" class="form-control custom-input" id="acImage" /></div>
      <div class="col-md-6"><label class="form-label">Tags (comma separated)</label><input type="text" class="form-control custom-input" id="acTags" /></div>
      <div class="col-12"><label class="form-label">Description</label><textarea class="form-control custom-input" id="acDesc" rows="3"></textarea></div>
      <div class="col-12">
        <button class="btn btn-modal-primary" style="width:auto;padding:10px 30px" onclick="saveNewCourse()">Save Course</button>
        <button class="btn btn-outline-light ms-2" onclick="loadAdminCourses()">Cancel</button>
      </div>
    </div>
  `;
}

async function saveNewCourse() {
  const body = {
    name: document.getElementById('acName').value,
    level: document.getElementById('acLevel').value,
    duration: document.getElementById('acDuration').value,
    fee: parseInt(document.getElementById('acFee').value),
    badge: document.getElementById('acBadge').value,
    image: document.getElementById('acImage').value,
    tags: document.getElementById('acTags').value,
    icon: 'music',
    description: document.getElementById('acDesc').value
  };
  if (!body.name || !body.fee) { showToast('Name and fee required', 'error'); return; }
  try {
    const res = await fetch(`${API_URL}/admin/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
      body: JSON.stringify(body)
    });
    if (res.ok) { showToast('Course added!', 'success'); loadAdminCourses(); loadCourses(); }
    else { const d = await res.json(); showToast(d.message, 'error'); }
  } catch (err) { showToast('Error saving course', 'error'); }
}

async function showEditCourseForm(id) {
  try {
    const res = await fetch(`${API_URL}/courses/${id}`);
    const c = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <h5 class="mb-3">Edit Course</h5>
      <div class="row g-3">
        <div class="col-md-6"><label class="form-label">Name</label><input type="text" class="form-control custom-input" id="ecName" value="${c.name}" /></div>
        <div class="col-md-6"><label class="form-label">Level</label><input type="text" class="form-control custom-input" id="ecLevel" value="${c.level}" /></div>
        <div class="col-md-4"><label class="form-label">Duration</label><input type="text" class="form-control custom-input" id="ecDuration" value="${c.duration}" /></div>
        <div class="col-md-4"><label class="form-label">Fee (BDT)</label><input type="number" class="form-control custom-input" id="ecFee" value="${c.fee}" /></div>
        <div class="col-md-4"><label class="form-label">Badge</label><input type="text" class="form-control custom-input" id="ecBadge" value="${c.badge || ''}" /></div>
        <div class="col-md-6"><label class="form-label">Image URL</label><input type="text" class="form-control custom-input" id="ecImage" value="${c.image || ''}" /></div>
        <div class="col-md-6"><label class="form-label">Tags</label><input type="text" class="form-control custom-input" id="ecTags" value="${c.tags || ''}" /></div>
        <div class="col-12"><label class="form-label">Description</label><textarea class="form-control custom-input" id="ecDesc" rows="3">${c.description || ''}</textarea></div>
        <div class="col-12">
          <button class="btn btn-modal-primary" style="width:auto;padding:10px 30px" onclick="updateCourse('${c._id}')">Update</button>
          <button class="btn btn-outline-light ms-2" onclick="loadAdminCourses()">Cancel</button>
        </div>
      </div>
    `;
  } catch (err) { showToast('Error loading course', 'error'); }
}

async function updateCourse(id) {
  const body = {
    name: document.getElementById('ecName').value,
    level: document.getElementById('ecLevel').value,
    duration: document.getElementById('ecDuration').value,
    fee: parseInt(document.getElementById('ecFee').value),
    badge: document.getElementById('ecBadge').value,
    image: document.getElementById('ecImage').value,
    tags: document.getElementById('ecTags').value,
    description: document.getElementById('ecDesc').value
  };
  try {
    const res = await fetch(`${API_URL}/admin/courses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
      body: JSON.stringify(body)
    });
    if (res.ok) { showToast('Course updated!', 'success'); loadAdminCourses(); loadCourses(); }
    else { const d = await res.json(); showToast(d.message, 'error'); }
  } catch (err) { showToast('Error updating course', 'error'); }
}

async function deleteCourse(id) {
  if (!confirm('Delete this course?')) return;
  try {
    const res = await fetch(`${API_URL}/admin/courses/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) { showToast('Course deleted', 'success'); loadAdminCourses(); loadCourses(); }
  } catch (err) { showToast('Error deleting course', 'error'); }
}

async function loadAdminInstructors() {
  try {
    const res = await fetch(`${API_URL}/instructors`);
    const instructors = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <button class="btn btn-modal-primary mb-3" style="width:auto;padding:10px 24px" onclick="showAddInstructorForm()">
        <i class="fas fa-plus me-2"></i>Add Instructor
      </button>
      <div class="table-responsive">
        <table class="table table-dark table-hover">
          <thead><tr><th>Name</th><th>Role</th><th>Experience</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody>
            ${instructors.map(i => `
              <tr>
                <td>${i.name}</td>
                <td>${i.role}</td>
                <td>${i.experience}</td>
                <td>${i.rating}</td>
                <td>
                  <button class="btn btn-sm btn-outline-info me-1" onclick="showEditInstructorForm('${i._id}')"><i class="fas fa-edit"></i></button>
                  <button class="btn btn-sm btn-outline-danger" onclick="deleteInstructor('${i._id}')"><i class="fas fa-trash"></i></button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) { document.getElementById('adminContent').innerHTML = `<p class="text-danger">Error</p>`; }
}

function showAddInstructorForm() {
  const content = document.getElementById('adminContent');
  content.innerHTML = `
    <h5 class="mb-3">Add Instructor</h5>
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label">Name</label><input type="text" class="form-control custom-input" id="aiName" /></div>
      <div class="col-md-6"><label class="form-label">Role</label><input type="text" class="form-control custom-input" id="aiRole" placeholder="e.g. Guitar Maestro" /></div>
      <div class="col-md-4"><label class="form-label">Experience</label><input type="text" class="form-control custom-input" id="aiExp" placeholder="e.g. 15+ years" /></div>
      <div class="col-md-4"><label class="form-label">Rating</label><input type="number" step="0.1" class="form-control custom-input" id="aiRating" value="4.5" /></div>
      <div class="col-md-4"><label class="form-label">Instrument Icon</label><input type="text" class="form-control custom-input" id="aiIcon" placeholder="e.g. guitar" /></div>
      <div class="col-md-6"><label class="form-label">Color 1</label><input type="color" class="form-control custom-input" id="aiColor1" value="#f093fb" /></div>
      <div class="col-md-6"><label class="form-label">Color 2</label><input type="color" class="form-control custom-input" id="aiColor2" value="#f5576c" /></div>
      <div class="col-12">
        <button class="btn btn-modal-primary" style="width:auto;padding:10px 30px" onclick="saveNewInstructor()">Save</button>
        <button class="btn btn-outline-light ms-2" onclick="loadAdminInstructors()">Cancel</button>
      </div>
    </div>
  `;
}

async function saveNewInstructor() {
  const body = {
    name: document.getElementById('aiName').value,
    role: document.getElementById('aiRole').value,
    experience: document.getElementById('aiExp').value,
    rating: parseFloat(document.getElementById('aiRating').value),
    instrument_icon: document.getElementById('aiIcon').value,
    color1: document.getElementById('aiColor1').value,
    color2: document.getElementById('aiColor2').value
  };
  if (!body.name) { showToast('Name required', 'error'); return; }
  try {
    const res = await fetch(`${API_URL}/admin/instructors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
      body: JSON.stringify(body)
    });
    if (res.ok) { showToast('Instructor added!', 'success'); loadAdminInstructors(); loadInstructors(); }
    else { const d = await res.json(); showToast(d.message, 'error'); }
  } catch (err) { showToast('Error', 'error'); }
}

async function showEditInstructorForm(id) {
  try {
    const res = await fetch(`${API_URL}/instructors`);
    const instructors = await res.json();
    const i = instructors.find(x => x._id === id);
    if (!i) return;
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <h5 class="mb-3">Edit Instructor</h5>
      <div class="row g-3">
        <div class="col-md-6"><label class="form-label">Name</label><input type="text" class="form-control custom-input" id="eiName" value="${i.name}" /></div>
        <div class="col-md-6"><label class="form-label">Role</label><input type="text" class="form-control custom-input" id="eiRole" value="${i.role}" /></div>
        <div class="col-md-4"><label class="form-label">Experience</label><input type="text" class="form-control custom-input" id="eiExp" value="${i.experience}" /></div>
        <div class="col-md-4"><label class="form-label">Rating</label><input type="number" step="0.1" class="form-control custom-input" id="eiRating" value="${i.rating}" /></div>
        <div class="col-md-4"><label class="form-label">Icon</label><input type="text" class="form-control custom-input" id="eiIcon" value="${i.instrument_icon}" /></div>
        <div class="col-md-6"><label class="form-label">Color 1</label><input type="color" class="form-control custom-input" id="eiColor1" value="${i.color1}" /></div>
        <div class="col-md-6"><label class="form-label">Color 2</label><input type="color" class="form-control custom-input" id="eiColor2" value="${i.color2}" /></div>
        <div class="col-12">
          <button class="btn btn-modal-primary" style="width:auto;padding:10px 30px" onclick="updateInstructor('${i._id}')">Update</button>
          <button class="btn btn-outline-light ms-2" onclick="loadAdminInstructors()">Cancel</button>
        </div>
      </div>
    `;
  } catch (err) { showToast('Error', 'error'); }
}

async function updateInstructor(id) {
  const body = {
    name: document.getElementById('eiName').value,
    role: document.getElementById('eiRole').value,
    experience: document.getElementById('eiExp').value,
    rating: parseFloat(document.getElementById('eiRating').value),
    instrument_icon: document.getElementById('eiIcon').value,
    color1: document.getElementById('eiColor1').value,
    color2: document.getElementById('eiColor2').value
  };
  try {
    const res = await fetch(`${API_URL}/admin/instructors/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
      body: JSON.stringify(body)
    });
    if (res.ok) { showToast('Updated!', 'success'); loadAdminInstructors(); loadInstructors(); }
  } catch (err) { showToast('Error', 'error'); }
}

async function deleteInstructor(id) {
  if (!confirm('Delete this instructor?')) return;
  try {
    const res = await fetch(`${API_URL}/admin/instructors/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) { showToast('Deleted', 'success'); loadAdminInstructors(); loadInstructors(); }
  } catch (err) { showToast('Error', 'error'); }
}

async function loadAdminAdmissions() {
  try {
    const res = await fetch(`${API_URL}/admin/admissions`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const admissions = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <div class="table-responsive">
        <table class="table table-dark table-hover">
          <thead><tr><th>Applicant</th><th>Course</th><th>Experience</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${admissions.map(a => `
              <tr>
                <td>${a.full_name}</td>
                <td>${a.course_id?.name || '-'}</td>
                <td>${a.experience_level || '-'}</td>
                <td>${new Date(a.application_date).toLocaleDateString()}</td>
                <td><span class="notice-tag ${a.status === 'approved' ? 'info-tag' : a.status === 'rejected' ? 'urgent-tag' : 'exam-tag'}">${a.status}</span></td>
                <td>
                  ${a.status === 'pending' ? `
                    <button class="btn btn-sm btn-outline-success me-1" onclick="updateAdmissionStatus('${a._id}', 'approved')">Approve</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="updateAdmissionStatus('${a._id}', 'rejected')">Reject</button>
                  ` : '<span class="text-muted">Done</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) { document.getElementById('adminContent').innerHTML = `<p class="text-danger">Error</p>`; }
}

async function updateAdmissionStatus(id, status) {
  try {
    const res = await fetch(`${API_URL}/admin/admissions/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
      body: JSON.stringify({ status })
    });
    if (res.ok) { showToast(`Admission ${status}`, 'success'); loadAdminAdmissions(); }
  } catch (err) { showToast('Error', 'error'); }
}

async function loadAdminPayments() {
  try {
    const res = await fetch(`${API_URL}/admin/payments`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const payments = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <div class="table-responsive">
        <table class="table table-dark table-hover">
          <thead><tr><th>Student</th><th>Amount</th><th>Method</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            ${payments.map(p => `
              <tr>
                <td>${p.user_id?.full_name || '-'}</td>
                <td>৳${(p.amount || 0).toLocaleString()}</td>
                <td>${p.payment_method || '-'}</td>
                <td>${new Date(p.payment_date).toLocaleDateString()}</td>
                <td><span class="notice-tag ${p.status === 'completed' ? 'info-tag' : 'urgent-tag'}">${p.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) { document.getElementById('adminContent').innerHTML = `<p class="text-danger">Error</p>`; }
}

async function loadAdminNotices() {
  try {
    const res = await fetch(`${API_URL}/notices`);
    const notices = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <button class="btn btn-modal-primary mb-3" style="width:auto;padding:10px 24px" onclick="showAddNoticeForm()">
        <i class="fas fa-plus me-2"></i>Add Notice
      </button>
      <div class="table-responsive">
        <table class="table table-dark table-hover">
          <thead><tr><th>Title</th><th>Type</th><th>Urgent</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            ${notices.map(n => `
              <tr>
                <td>${n.title}</td>
                <td><span class="notice-tag ${n.type}-tag">${n.type}</span></td>
                <td>${n.urgent ? 'Yes' : 'No'}</td>
                <td>${new Date(n.created_at).toLocaleDateString()}</td>
                <td>
                  <button class="btn btn-sm btn-outline-danger" onclick="deleteNotice('${n._id}')"><i class="fas fa-trash"></i></button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) { document.getElementById('adminContent').innerHTML = `<p class="text-danger">Error</p>`; }
}

function showAddNoticeForm() {
  const content = document.getElementById('adminContent');
  content.innerHTML = `
    <h5 class="mb-3">Add Notice</h5>
    <div class="row g-3">
      <div class="col-md-8"><label class="form-label">Title</label><input type="text" class="form-control custom-input" id="anTitle" /></div>
      <div class="col-md-4"><label class="form-label">Type</label>
        <select class="form-control custom-input" id="anType">
          <option value="urgent">Urgent</option><option value="exam">Exam</option>
          <option value="event">Event</option><option value="info">Info</option>
          <option value="holiday">Holiday</option>
        </select>
      </div>
      <div class="col-12"><label class="form-label">Content</label><textarea class="form-control custom-input" id="anContent" rows="3"></textarea></div>
      <div class="col-12">
        <div class="form-check"><input class="form-check-input" type="checkbox" id="anUrgent" /><label class="form-check-label form-label" for="anUrgent">Mark as urgent</label></div>
      </div>
      <div class="col-12">
        <button class="btn btn-modal-primary" style="width:auto;padding:10px 30px" onclick="saveNewNotice()">Save</button>
        <button class="btn btn-outline-light ms-2" onclick="loadAdminNotices()">Cancel</button>
      </div>
    </div>
  `;
}

async function saveNewNotice() {
  const body = {
    title: document.getElementById('anTitle').value,
    type: document.getElementById('anType').value,
    content: document.getElementById('anContent').value,
    urgent: document.getElementById('anUrgent').checked
  };
  if (!body.title || !body.content) { showToast('Title and content required', 'error'); return; }
  try {
    const res = await fetch(`${API_URL}/admin/notices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
      body: JSON.stringify(body)
    });
    if (res.ok) { showToast('Notice added!', 'success'); loadAdminNotices(); loadNotices(); }
  } catch (err) { showToast('Error', 'error'); }
}

async function deleteNotice(id) {
  if (!confirm('Delete this notice?')) return;
  try {
    const res = await fetch(`${API_URL}/admin/notices/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) { showToast('Deleted', 'success'); loadAdminNotices(); loadNotices(); }
  } catch (err) { showToast('Error', 'error'); }
}

async function loadAdminContacts() {
  try {
    const res = await fetch(`${API_URL}/admin/contacts`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const contacts = await res.json();
    const content = document.getElementById('adminContent');
    content.innerHTML = `
      <div class="table-responsive">
        <table class="table table-dark table-hover">
          <thead><tr><th>Name</th><th>Email</th><th>Subject</th><th>Message</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            ${contacts.map(c => `
              <tr>
                <td>${c.name}</td>
                <td>${c.email}</td>
                <td>${c.subject}</td>
                <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis">${c.message}</td>
                <td>${new Date(c.created_at).toLocaleDateString()}</td>
                <td><button class="btn btn-sm btn-outline-danger" onclick="deleteContact('${c._id}')"><i class="fas fa-trash"></i></button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) { document.getElementById('adminContent').innerHTML = `<p class="text-danger">Error</p>`; }
}

async function deleteContact(id) {
  try {
    const res = await fetch(`${API_URL}/admin/contacts/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (res.ok) { showToast('Deleted', 'success'); loadAdminContacts(); }
  } catch (err) { showToast('Error', 'error'); }
}

// ===== UTILS =====
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast-msg show ${type}`;
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function initNavbar() {
  const nav = document.getElementById('mainNav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });
}

function setupScrollListeners() {
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  });
}
