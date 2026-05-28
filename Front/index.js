// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const translateBtn = document.getElementById('translateBtn');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultSection = document.getElementById('resultSection');
const errorMessage = document.getElementById('errorMessage');
const downloadBtn = document.getElementById('downloadBtn');
const historyTableContainer = document.getElementById('historyTableContainer');

// Auth elements
const authContainer = document.getElementById('authContainer');
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const switchToSignup = document.getElementById('switchToSignup');
const switchToLogin = document.getElementById('switchToLogin');

// Sidebar elements
const navSidebar = document.getElementById('navSidebar');
const mainContent = document.getElementById('mainContent');
const hideSidebarBtn = document.getElementById('hideSidebarBtn');
const showSidebarBtn = document.getElementById('showSidebarBtn');

// Navigation elements
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');

let selectedFile = null;
let translatedFileUrl = '';
let currentUser = null;

// Language mapping
const languages = {
  'en': 'English',
  'ta': 'Tamil',
  'te': 'Telugu',
  'kn': 'Kannada',
  'hi': 'Hindi',
  'zh': 'Chinese',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'ja': 'Japanese',
  'pt': 'Portuguese'
};

// Navigation functionality
function navigateTo(pageName) {
  // Update nav items
  navItems.forEach(item => {
    item.classList.remove('active');
    if (item.dataset.page === pageName) {
      item.classList.add('active');
    }
  });

  // Update pages
  pages.forEach(page => {
    page.classList.remove('active');
    if (page.id === pageName + 'Page') {
      page.classList.add('active');
    }
  });

  // Load history if navigating to history page
  if (pageName === 'history') {
    loadHistoryTable();
  }
}

// Initialize navigation
navItems.forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(item.dataset.page);
  });
});

// Hide/Show sidebar functionality
if (hideSidebarBtn) {
  hideSidebarBtn.addEventListener('click', () => {
    navSidebar.classList.add('hidden');
    mainContent.classList.add('full-width');
    showSidebarBtn.classList.add('visible');
  });
}

if (showSidebarBtn) {
  showSidebarBtn.addEventListener('click', () => {
    navSidebar.classList.remove('hidden');
    mainContent.classList.remove('full-width');
    showSidebarBtn.classList.remove('visible');
  });
}

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', () => {
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
  }
  updateAuthUI();
});

// Auth functionality
loginBtn.addEventListener('click', () => {
  loginModal.classList.add('visible');
});

signupBtn.addEventListener('click', () => {
  signupModal.classList.add('visible');
});

switchToSignup.addEventListener('click', () => {
  loginModal.classList.remove('visible');
  signupModal.classList.add('visible');
});

switchToLogin.addEventListener('click', () => {
  signupModal.classList.remove('visible');
  loginModal.classList.add('visible');
});

// Close modals when clicking outside
[loginModal, signupModal].forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('visible');
    }
  });
});

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    currentUser = { name: user.name, email: user.email };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    loginModal.classList.remove('visible');
    updateAuthUI();
    showError('Login successful!', 'success');
    loginForm.reset();
    // Navigate to upload page after login
    navigateTo('upload');
  } else {
    showError('Invalid email or password');
  }
});

signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('signupConfirmPassword').value;

  if (password !== confirmPassword) {
    showError('Passwords do not match');
    return;
  }

  if (password.length < 6) {
    showError('Password must be at least 6 characters long');
    return;
  }

  const users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.find(u => u.email === email)) {
    showError('User with this email already exists');
    return;
  }

  const newUser = { name, email, password };
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));

  currentUser = { name, email };
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  signupModal.classList.remove('visible');
  updateAuthUI();
  showError('Account created successfully!', 'success');
  signupForm.reset();
  // Navigate to upload page after signup
  navigateTo('upload');
});

function updateAuthUI() {
  if (currentUser) {
    // Show sidebar when logged in
    navSidebar.classList.remove('hidden');
    mainContent.classList.remove('full-width');
    showSidebarBtn.classList.remove('visible');
    
    // Get first letter or emoji for profile
    const initials = currentUser.name.charAt(0).toUpperCase();
    
    authContainer.innerHTML = `
      <div class="profile-container">
        <div class="profile-icon" id="profileIcon">👤</div>
        <div class="profile-dropdown" id="profileDropdown">
          <div class="profile-dropdown-header">
            <div class="profile-dropdown-name">${currentUser.name}</div>
            <div class="profile-dropdown-email">${currentUser.email}</div>
          </div>
          <div class="profile-dropdown-item logout" id="logoutBtn">
            <span>🚪</span>
            <span>Logout</span>
          </div>
        </div>
      </div>
    `;
    
    // Add click event for profile icon
    const profileIcon = document.getElementById('profileIcon');
    const profileDropdown = document.getElementById('profileDropdown');
    
    profileIcon.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdown.classList.toggle('visible');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.profile-container')) {
        profileDropdown.classList.remove('visible');
      }
    });
    
    document.getElementById('logoutBtn').addEventListener('click', logout);
  } else {
    // Hide sidebar when logged out
    navSidebar.classList.add('hidden');
    mainContent.classList.add('full-width');
    showSidebarBtn.classList.remove('visible');
    
    authContainer.innerHTML = `
      <button class="auth-btn login-btn" id="loginBtn">Login</button>
      <button class="auth-btn signup-btn" id="signupBtn">Sign Up</button>
    `;
    document.getElementById('loginBtn').addEventListener('click', () => loginModal.classList.add('visible'));
    document.getElementById('signupBtn').addEventListener('click', () => signupModal.classList.add('visible'));
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem('currentUser');
  updateAuthUI();
  navigateTo('home'); // Navigate to home after logout
  showError('Logged out successfully!', 'success');
}

// History Table functionality
function loadHistoryTable() {
  if (!currentUser) {
    historyTableContainer.innerHTML = `
      <div class="history-empty">
        <div class="history-empty-icon">🔒</div>
        <p>Please login to view your translation history</p>
        <p style="font-size: 0.85rem; margin-top: 10px; opacity: 0.7;">Your translations will be saved here after you log in</p>
      </div>
    `;
    return;
  }

  const history = JSON.parse(localStorage.getItem(`history_${currentUser.email}`) || '[]');

  if (history.length === 0) {
    historyTableContainer.innerHTML = `
      <div class="history-empty">
        <div class="history-empty-icon">📝</div>
        <p>No translation history yet</p>
        <p style="font-size: 0.85rem; margin-top: 10px; opacity: 0.7;">Your translated documents will appear here</p>
      </div>
    `;
    return;
  }

  // Sort by date (newest first)
  history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  let tableHTML = `
    <table class="history-table">
      <thead>
        <tr>
          <th>File Name</th>
          <th>Source Language</th>
          <th>Target Language</th>
          <th>Date</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
  `;

  history.forEach((item, index) => {
    tableHTML += `
      <tr>
        <td class="file-name">${item.fileName}</td>
        <td><span class="lang-badge">${languages[item.sourceLang] || item.sourceLang}</span></td>
        <td><span class="lang-badge">${languages[item.targetLang] || item.targetLang}</span></td>
        <td>${formatDate(item.timestamp)}</td>
        <td>
          <button class="download-link" onclick="downloadHistoryFile(${index})">
            ⬇️ Download
          </button>
        </td>
      </tr>
    `;
  });

  tableHTML += `
      </tbody>
    </table>
  `;

  historyTableContainer.innerHTML = tableHTML;
}

function downloadHistoryFile(index) {
  if (!currentUser) return;
  
  const history = JSON.parse(localStorage.getItem(`history_${currentUser.email}`) || '[]');
  history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  const item = history[index];
  if (item && item.fileUrl) {
    window.open(item.fileUrl, '_blank');
  } else {
    showError('Download link not available', 'error');
  }
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function addToHistory(file, sourceLang, targetLang, fileUrl) {
  if (!currentUser) return;

  const historyItem = {
    fileName: file.name,
    fileSize: file.size,
    sourceLang: sourceLang,
    targetLang: targetLang,
    fileUrl: fileUrl,
    timestamp: new Date().toISOString()
  };

  let history = JSON.parse(localStorage.getItem(`history_${currentUser.email}`) || '[]');
  history.unshift(historyItem);
  history = history.slice(0, 50);

  localStorage.setItem(`history_${currentUser.email}`, JSON.stringify(history));
}

// Upload functionality
uploadArea.addEventListener('click', () => fileInput.click());

uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('dragover');

  if (e.dataTransfer.files.length > 0) {
    handleFileSelect(e.dataTransfer.files[0]);
  }
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    handleFileSelect(e.target.files[0]);
  }
});

function handleFileSelect(file) {
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    showError('File size must be less than 10MB');
    return;
  }

  selectedFile = file;

  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  fileInfo.classList.add('visible');

  translateBtn.disabled = false;
  hideError();
}

translateBtn.addEventListener('click', async () => {
  if (!selectedFile) return;

  const sourceLanguage = sourceLang.value;
  const targetLanguage = targetLang.value;

  if (sourceLanguage === targetLanguage) {
    showError('Source and target languages cannot be the same');
    return;
  }

  progressSection.classList.add('visible');
  translateBtn.disabled = true;
  hideError();

  try {
    progressText.textContent = 'Getting upload URL...';
    progressFill.style.width = '20%';

    const response = await fetch('http://localhost:8080/s3Url', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        filename: selectedFile.name,
        sourceLang: sourceLanguage,
        targetLang: targetLanguage
      })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const { url } = await response.json();

    progressText.textContent = 'Uploading to cloud...';
    progressFill.style.width = '40%';

    const uploadResponse = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': selectedFile.type
      },
      body: selectedFile
    });

    if (!uploadResponse.ok) {
      throw new Error('Upload failed');
    }

    progressText.textContent = 'Translating document...';
    progressFill.style.width = '70%';

    await new Promise(resolve => setTimeout(resolve, 2000));

    progressText.textContent = 'Finalizing...';
    progressFill.style.width = '100%';

    translatedFileUrl = url.split('?')[0];

    addToHistory(selectedFile, sourceLanguage, targetLanguage, translatedFileUrl);

    setTimeout(() => {
      progressSection.classList.remove('visible');
      resultSection.classList.add('visible');
    }, 500);

  } catch (error) {
    console.error('Error:', error);
    showError(`Translation failed: ${error.message}`);
    progressSection.classList.remove('visible');
    translateBtn.disabled = false;
  }
});

downloadBtn.addEventListener('click', () => {
  if (translatedFileUrl) {
    window.open(translatedFileUrl, '_blank');
  }
});

function showError(message, type = 'error') {
  if (type === 'success') {
    errorMessage.style.background = '#d1fae5';
    errorMessage.style.color = '#065f46';
  } else {
    errorMessage.style.background = '#fee2e2';
    errorMessage.style.color = '#dc2626';
  }

  errorMessage.textContent = message;
  errorMessage.classList.add('visible');

  if (type === 'success') {
    setTimeout(hideError, 3000);
  }
}

function hideError() {
  errorMessage.classList.remove('visible');
}

// FAQ Toggle functionality
function toggleFaq(element) {
  const faqItem = element.parentElement;
  const isActive = faqItem.classList.contains('active');
  
  // Close all FAQ items
  document.querySelectorAll('.faq-item').forEach(item => {
    item.classList.remove('active');
  });
  
  // Open clicked item if it wasn't active
  if (!isActive) {
    faqItem.classList.add('active');
  }
}

// Feedback form functionality
let selectedRating = 0;

function setRating(rating) {
  selectedRating = rating;
  
  // Update button states
  document.querySelectorAll('.rating-btn').forEach(btn => {
    btn.classList.remove('active');
    if (parseInt(btn.dataset.rating) <= rating) {
      btn.classList.add('active');
    }
  });
}

// Feedback form submission
const feedbackForm = document.getElementById('feedbackForm');
const feedbackSuccess = document.getElementById('feedbackSuccess');

if (feedbackForm) {
  feedbackForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('feedbackName').value;
    const email = document.getElementById('feedbackEmail').value;
    const message = document.getElementById('feedbackMessage').value;
    
    // Log feedback (in real app, send to server)
    console.log('Feedback submitted:', {
      name,
      email,
      rating: selectedRating,
      message
    });
    
    // Show success message
    feedbackForm.style.display = 'none';
    feedbackSuccess.classList.add('visible');
    
    // Reset form after delay
    setTimeout(() => {
      feedbackForm.reset();
      feedbackForm.style.display = 'flex';
      feedbackSuccess.classList.remove('visible');
      selectedRating = 0;
      document.querySelectorAll('.rating-btn').forEach(btn => {
        btn.classList.remove('active');
      });
    }, 3000);
  });
}
