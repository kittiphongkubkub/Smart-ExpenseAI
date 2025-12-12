// AI-based expense categorization using keyword matching
const categories = {
    food: {
        name: 'อาหารและเครื่องดื่ม',
        icon: '🍔',
        keywords: ['ร้านอาหาร', 'อาหาร', 'เครื่องดื่ม', 'คาเฟ่', 'กาแฟ', 'ฟู้ด', 'food', 'cafe', 'coffee', 'restaurant', 'starbucks', 'mcdonald', 'kfc', 'pizza', 'ชา', 'tea', 'บุฟเฟ่ต์', 'buffet', 'มื้อเช้า', 'มื้อเที่ยง', 'มื้อเย็น']
    },
    transportation: {
        name: 'การเดินทาง',
        icon: '🚗',
        keywords: ['รถ', 'taxi', 'grab', 'bolt', 'น้ำมัน', 'ปตท', 'ptt', 'shell', 'esso', 'bangchak', 'ค่าโดยสาร', 'รถไฟ', 'bts', 'mrt', 'รถเมล์', 'วินมอเตอร์ไซค์', 'transport', 'fuel', 'parking', 'จอดรถ', 'ทางด่วน']
    },
    entertainment: {
        name: 'ความบันเทิง',
        icon: '🎬',
        keywords: ['หนัง', 'cinema', 'โรงหนัง', 'netflix', 'spotify', 'youtube', 'game', 'เกม', 'คอนเสิร์ต', 'concert', 'งานเทศกาล', 'festival', 'major', 'sf', 'paragon']
    },
    shopping: {
        name: 'ช้อปปิ้ง',
        icon: '🛒',
        keywords: ['ห้าง', 'mall', '7-eleven', 'seven', 'เซเว่น', 'family mart', 'lotus', 'tesco', 'big c', 'makro', 'shopee', 'lazada', 'เสื้อผ้า', 'clothes', 'fashion', 'central', 'terminal', 'emporium', 'เครื่องสำอาง', 'cosmetic']
    },
    healthcare: {
        name: 'สุขภาพ',
        icon: '🏥',
        keywords: ['โรงพยาบาล', 'hospital', 'คลินิก', 'clinic', 'ยา', 'pharmacy', 'ร้านขายยา', 'หมอ', 'doctor', 'แพทย์', 'ทันตแพทย์', 'dentist', 'ฟัน', 'วัคซีน', 'vaccine', 'ตรวจสุขภาพ']
    },
    housing: {
        name: 'ที่อยู่อาศัย',
        icon: '🏠',
        keywords: ['ค่าเช่า', 'rent', 'ค่าบ้าน', 'คอนโด', 'condo', 'อพาร์ทเมนต์', 'apartment', 'ห้องเช่า', 'ส่วนกลาง', 'common fee']
    },
    bills: {
        name: 'ค่าบริการ',
        icon: '💳',
        keywords: ['ค่าไฟ', 'ค่าน้ำ', 'ค่าไฟฟ้า', 'electric', 'water', 'internet', 'อินเทอร์เน็ต', 'ais', 'true', 'dtac', 'ค่าโทรศัพท์', 'phone', 'มือถือ', 'ทรู', 'ดีแทค']
    },
    education: {
        name: 'การศึกษา',
        icon: '📚',
        keywords: ['หนังสือ', 'book', 'เรียน', 'course', 'คอร์ส', 'โรงเรียน', 'school', 'มหาวิทยาลัย', 'university', 'ค่าเทอม', 'tuition', 'udemy', 'coursera']
    },
    other: {
        name: 'อื่นๆ',
        icon: '💰',
        keywords: []
    }
};

function categorizeExpense(description, merchantName = '') {
    const text = `${description} ${merchantName}`.toLowerCase();

    // Check each category's keywords
    for (const [key, category] of Object.entries(categories)) {
        if (key === 'other') continue; // Skip 'other' category in keyword matching

        for (const keyword of category.keywords) {
            if (text.includes(keyword.toLowerCase())) {
                return {
                    categoryId: key,
                    categoryName: category.name,
                    categoryIcon: category.icon,
                    confidence: 'high'
                };
            }
        }
    }

    // Default to 'other' if no match found
    return {
        categoryId: 'other',
        categoryName: categories.other.name,
        categoryIcon: categories.other.icon,
        confidence: 'low'
    };
}

function getAllCategories() {
    return Object.entries(categories).map(([id, data]) => ({
        id,
        name: data.name,
        icon: data.icon
    }));
}

module.exports = {
    categorizeExpense,
    getAllCategories,
    categories
};
