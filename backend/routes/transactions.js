const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../config/firebase-config');
const { verifyToken } = require('../middleware/auth-middleware');
const { processReceipt } = require('../services/ocr-service');
const { categorizeExpense } = require('../services/categorization-service');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/receipts/');
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error('รองรับเฉพาะไฟล์ภาพ (JPG, PNG)'));
        }
    }
});

// Get all transactions for a user
router.get('/', verifyToken, async (req, res) => {
    try {
        const { uid } = req.user;
        const { startDate, endDate, type, category } = req.query;

        let query = db.collection('transactions')
            .where('userId', '==', uid)
            .orderBy('date', 'desc');

        // Apply filters
        if (type) {
            query = query.where('type', '==', type);
        }
        if (category) {
            query = query.where('category', '==', category);
        }

        const snapshot = await query.get();
        const transactions = [];

        snapshot.forEach(doc => {
            transactions.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Filter by date range if provided
        let filteredTransactions = transactions;
        if (startDate || endDate) {
            filteredTransactions = transactions.filter(t => {
                const transactionDate = new Date(t.date);
                if (startDate && transactionDate < new Date(startDate)) return false;
                if (endDate && transactionDate > new Date(endDate)) return false;
                return true;
            });
        }

        res.json(filteredTransactions);
    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
    }
});

// Create new transaction
router.post('/', verifyToken, async (req, res) => {
    try {
        const { uid } = req.user;
        const { type, amount, category, description, date, merchantName } = req.body;

        // Validate input
        if (!type || !amount || !description || !date) {
            return res.status(400).json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        // Auto-categorize if no category provided
        let finalCategory = category;
        let categoryInfo = {};

        if (!category && type === 'expense') {
            const result = categorizeExpense(description, merchantName);
            finalCategory = result.categoryId;
            categoryInfo = {
                categoryName: result.categoryName,
                categoryIcon: result.categoryIcon,
                autoCategorizationConfidence: result.confidence
            };
        }

        const transaction = {
            userId: uid,
            type,
            amount: parseFloat(amount),
            category: finalCategory || 'other',
            description,
            merchantName: merchantName || '',
            date: new Date(date).toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...categoryInfo
        };

        const docRef = await db.collection('transactions').add(transaction);

        res.status(201).json({
            message: 'บันทึกรายการสำเร็จ',
            id: docRef.id,
            ...transaction
        });
    } catch (error) {
        console.error('Create transaction error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการบันทึกรายการ' });
    }
});

// Upload receipt and process with OCR
router.post('/upload-receipt', verifyToken, upload.single('receipt'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'กรุณาเลือกไฟล์ภาพ' });
        }

        const receiptPath = req.file.path;

        // Process with OCR
        const ocrResult = await processReceipt(receiptPath);

        if (!ocrResult.success) {
            return res.status(500).json({ error: 'ไม่สามารถอ่านข้อมูลจากสลิปได้' });
        }

        // Auto-categorize based on merchant
        let categoryInfo = {};
        if (ocrResult.parsed.merchant) {
            const result = categorizeExpense('', ocrResult.parsed.merchant);
            categoryInfo = {
                suggestedCategory: result.categoryId,
                categoryName: result.categoryName,
                categoryIcon: result.categoryIcon
            };
        }

        res.json({
            message: 'อ่านข้อมูลสลิปสำเร็จ',
            receiptUrl: `/uploads/receipts/${req.file.filename}`,
            ocrData: ocrResult.parsed,
            rawText: ocrResult.rawText,
            ...categoryInfo
        });
    } catch (error) {
        console.error('Upload receipt error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการอัปโหลดสลิป' });
    }
});

// Update transaction
router.put('/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { uid } = req.user;
        const updates = req.body;

        // Verify ownership
        const doc = await db.collection('transactions').doc(id).get();
        if (!doc.exists) {
            return res.status(404).json({ error: 'ไม่พบรายการนี้' });
        }
        if (doc.data().userId !== uid) {
            return res.status(403).json({ error: 'ไม่มีสิทธิ์แก้ไขรายการนี้' });
        }

        updates.updatedAt = new Date().toISOString();

        await db.collection('transactions').doc(id).update(updates);

        res.json({ message: 'อัปเดตรายการสำเร็จ' });
    } catch (error) {
        console.error('Update transaction error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการอัปเดตรายการ' });
    }
});

// Delete transaction
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { uid } = req.user;

        // Verify ownership
        const doc = await db.collection('transactions').doc(id).get();
        if (!doc.exists) {
            return res.status(404).json({ error: 'ไม่พบรายการนี้' });
        }
        if (doc.data().userId !== uid) {
            return res.status(403).json({ error: 'ไม่มีสิทธิ์ลบรายการนี้' });
        }

        await db.collection('transactions').doc(id).delete();

        res.json({ message: 'ลบรายการสำเร็จ' });
    } catch (error) {
        console.error('Delete transaction error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการลบรายการ' });
    }
});

module.exports = router;
