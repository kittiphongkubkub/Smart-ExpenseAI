const express = require('express');
const router = express.Router();
const { auth, db } = require('../config/firebase-config');

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { email, password, displayName } = req.body;

        // Validate input
        if (!email || !password || !displayName) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        // Create user in Firebase Auth
        const userRecord = await auth.createUser({
            email,
            password,
            displayName
        });

        // Create user document in Firestore
        await db.collection('users').doc(userRecord.uid).set({
            email,
            displayName,
            createdAt: new Date().toISOString(),
            settings: {
                currency: 'THB',
                language: 'th'
            }
        });

        res.status(201).json({
            message: 'สมัครสมาชิกสำเร็จ',
            uid: userRecord.uid
        });
    } catch (error) {
        console.error('Registration error:', error);

        if (error.code === 'auth/email-already-exists') {
            return res.status(400).json({ error: 'อีเมลนี้ถูกใช้งานแล้ว' });
        }
        if (error.code === 'auth/weak-password') {
            return res.status(400).json({ error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' });
        }

        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
    }
});

// Get user profile
router.get('/profile/:uid', async (req, res) => {
    try {
        const { uid } = req.params;

        const userDoc = await db.collection('users').doc(uid).get();

        if (!userDoc.exists) {
            return res.status(404).json({ error: 'ไม่พบข้อมูลผู้ใช้' });
        }

        res.json(userDoc.data());
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
    }
});

module.exports = router;
