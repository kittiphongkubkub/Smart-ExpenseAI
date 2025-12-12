// Authentication helper functions
const auth = firebase.auth();

// Login handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    const errorMessage = document.getElementById('errorMessage');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        errorMessage.classList.add('hidden');

        try {
            await auth.signInWithEmailAndPassword(email, password);
            window.location.href = '/dashboard';
        } catch (error) {
            console.error('Login error:', error);

            let errorText = 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ';
            if (error.code === 'auth/user-not-found') {
                errorText = 'ไม่พบผู้ใช้นี้';
            } else if (error.code === 'auth/wrong-password') {
                errorText = 'รหัสผ่านไม่ถูกต้อง';
            } else if (error.code === 'auth/invalid-email') {
                errorText = 'รูปแบบอีเมลไม่ถูกต้อง';
            } else if (error.code === 'auth/too-many-requests') {
                errorText = 'พยายามเข้าสู่ระบบหลายครั้งเกินไป กรุณารอสักครู่';
            }

            errorMessage.textContent = errorText;
            errorMessage.classList.remove('hidden');
        }
    });
}

// Logout function
async function logout() {
    try {
        await auth.signOut();
        window.location.href = '/';
    } catch (error) {
        console.error('Logout error:', error);
        alert('เกิดข้อผิดพลาดในการออกจากระบบ');
    }
}

// Get current user token
async function getAuthToken() {
    const user = auth.currentUser;
    if (user) {
        return await user.getIdToken();
    }
    return null;
}

// Check authentication status
function checkAuth() {
    return new Promise((resolve) => {
        auth.onAuthStateChanged((user) => {
            resolve(user);
        });
    });
}

// Protect pages that require authentication
async function requireAuth() {
    const user = await checkAuth();
    if (!user) {
        window.location.href = '/';
    }
    return user;
}
