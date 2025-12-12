const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase-config');
const { verifyToken } = require('../middleware/auth-middleware');
const { getAllCategories } = require('../services/categorization-service');

// Get summary statistics
router.get('/summary', verifyToken, async (req, res) => {
    try {
        const { uid } = req.user;
        const { month, year } = req.query;

        let query = db.collection('transactions').where('userId', '==', uid);

        // Filter by month/year if provided
        if (month && year) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0, 23, 59, 59);

            query = query
                .where('date', '>=', startDate.toISOString())
                .where('date', '<=', endDate.toISOString());
        }

        const snapshot = await query.get();

        let totalIncome = 0;
        let totalExpense = 0;
        const categoryBreakdown = {};

        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.type === 'income') {
                totalIncome += data.amount;
            } else if (data.type === 'expense') {
                totalExpense += data.amount;

                // Category breakdown
                const category = data.category || 'other';
                if (!categoryBreakdown[category]) {
                    categoryBreakdown[category] = {
                        total: 0,
                        count: 0,
                        name: data.categoryName || category,
                        icon: data.categoryIcon || '💰'
                    };
                }
                categoryBreakdown[category].total += data.amount;
                categoryBreakdown[category].count += 1;
            }
        });

        res.json({
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense,
            categoryBreakdown,
            transactionCount: snapshot.size
        });
    } catch (error) {
        console.error('Get summary error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลสรุป' });
    }
});

// Get monthly trend data
router.get('/trend', verifyToken, async (req, res) => {
    try {
        const { uid } = req.user;
        const { months = 6 } = req.query;

        const monthsData = [];
        const now = new Date();

        for (let i = parseInt(months) - 1; i >= 0; i--) {
            const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const startDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
            const endDate = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59);

            const snapshot = await db.collection('transactions')
                .where('userId', '==', uid)
                .where('date', '>=', startDate.toISOString())
                .where('date', '<=', endDate.toISOString())
                .get();

            let income = 0;
            let expense = 0;

            snapshot.forEach(doc => {
                const data = doc.data();
                if (data.type === 'income') {
                    income += data.amount;
                } else if (data.type === 'expense') {
                    expense += data.amount;
                }
            });

            monthsData.push({
                month: targetDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'short' }),
                income,
                expense,
                balance: income - expense
            });
        }

        res.json(monthsData);
    } catch (error) {
        console.error('Get trend error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลแนวโน้ม' });
    }
});

// Close month and create summary
router.post('/close-month', verifyToken, async (req, res) => {
    try {
        const { uid } = req.user;
        const { month, year } = req.body;

        if (!month || !year) {
            return res.status(400).json({ error: 'กรุณาระบุเดือนและปี' });
        }

        // Check if already closed
        const monthKey = `${year}-${String(month).padStart(2, '0')}`;
        const existingSummary = await db.collection('monthly_summaries')
            .where('userId', '==', uid)
            .where('month', '==', monthKey)
            .get();

        if (!existingSummary.empty) {
            return res.status(400).json({ error: 'เดือนนี้ถูกปิดแล้ว' });
        }

        // Calculate summary
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        const snapshot = await db.collection('transactions')
            .where('userId', '==', uid)
            .where('date', '>=', startDate.toISOString())
            .where('date', '<=', endDate.toISOString())
            .get();

        let totalIncome = 0;
        let totalExpense = 0;
        const categoryBreakdown = {};

        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.type === 'income') {
                totalIncome += data.amount;
            } else if (data.type === 'expense') {
                totalExpense += data.amount;

                const category = data.category || 'other';
                if (!categoryBreakdown[category]) {
                    categoryBreakdown[category] = {
                        total: 0,
                        count: 0,
                        name: data.categoryName || category,
                        icon: data.categoryIcon || '💰'
                    };
                }
                categoryBreakdown[category].total += data.amount;
                categoryBreakdown[category].count += 1;
            }
        });

        // Create summary document
        const summary = {
            userId: uid,
            month: monthKey,
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense,
            categoryBreakdown,
            transactionCount: snapshot.size,
            closedAt: new Date().toISOString()
        };

        await db.collection('monthly_summaries').add(summary);

        res.json({
            message: 'ปิดเดือนสำเร็จ',
            summary
        });
    } catch (error) {
        console.error('Close month error:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการปิดเดือน' });
    }
});

// Get all categories
router.get('/categories', (req, res) => {
    res.json(getAllCategories());
});

module.exports = router;
