// Transaction management
let allTransactions = [];
let categories = [];
let uploadedReceiptUrl = null;

// Initialize page
(async function initTransactions() {
    await requireAuth();
    await loadCategories();
    await loadTransactions();

    // Set today's date as default
    document.getElementById('date').valueAsDate = new Date();
})();

// Load categories
async function loadCategories() {
    try {
        const response = await fetch('/api/reports/categories');
        categories = await response.json();

        // Populate category selects
        const categorySelect = document.getElementById('category');
        const filterCategorySelect = document.getElementById('filterCategory');

        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = `${cat.icon} ${cat.name}`;
            categorySelect.appendChild(option);

            const filterOption = option.cloneNode(true);
            filterCategorySelect.appendChild(filterOption);
        });
    } catch (error) {
        console.error('Load categories error:', error);
    }
}

// Load transactions
async function loadTransactions() {
    try {
        const token = await getAuthToken();
        const type = document.getElementById('filterType').value;
        const category = document.getElementById('filterCategory').value;
        const search = document.getElementById('searchQuery').value.toLowerCase();

        let url = '/api/transactions?';
        if (type) url += `type=${type}&`;
        if (category) url += `category=${category}&`;

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to load transactions');

        allTransactions = await response.json();

        // Filter by search query
        let filtered = allTransactions;
        if (search) {
            filtered = allTransactions.filter(t =>
                t.description.toLowerCase().includes(search) ||
                (t.merchantName && t.merchantName.toLowerCase().includes(search))
            );
        }

        displayTransactions(filtered);
    } catch (error) {
        console.error('Load transactions error:', error);
    }
}

// Display transactions
function displayTransactions(transactions) {
    const container = document.getElementById('transactionsList');

    if (transactions.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">ไม่พบรายการ</p>';
        return;
    }

    container.innerHTML = transactions.map(t => {
        const isIncome = t.type === 'income';
        const amountClass = isIncome ? 'text-green-600' : 'text-red-600';
        const bgClass = isIncome ? 'bg-green-50' : 'bg-red-50';
        const sign = isIncome ? '+' : '-';
        const icon = t.categoryIcon || (isIncome ? '📈' : '📉');

        return `
      <div class="${bgClass} p-4 rounded-lg hover:shadow-md transition-all">
        <div class="flex justify-between items-start">
          <div class="flex items-start space-x-3 flex-1">
            <div class="text-3xl">${icon}</div>
            <div class="flex-1">
              <p class="font-bold text-gray-800 text-lg">${t.description}</p>
              ${t.merchantName ? `<p class="text-sm text-gray-600">📍 ${t.merchantName}</p>` : ''}
              <p class="text-sm text-gray-500">${new Date(t.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              ${t.categoryName ? `<span class="category-badge ${isIncome ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} mt-2">${t.categoryName}</span>` : ''}
            </div>
          </div>
          <div class="text-right ml-4">
            <p class="font-bold ${amountClass} text-2xl mb-2">${sign}฿${t.amount.toLocaleString('th-TH')}</p>
            <div class="flex space-x-2">
              <button onclick="editTransaction('${t.id}')" class="text-blue-600 hover:text-blue-800 text-sm">✏️ แก้ไข</button>
              <button onclick="deleteTransaction('${t.id}')" class="text-red-600 hover:text-red-800 text-sm">🗑️ ลบ</button>
            </div>
          </div>
        </div>
      </div>
    `;
    }).join('');
}

// Open add modal
function openAddModal() {
    document.getElementById('modalTitle').textContent = 'เพิ่มรายการใหม่';
    document.getElementById('transactionForm').reset();
    document.getElementById('transactionId').value = '';
    document.getElementById('date').valueAsDate = new Date();
    document.getElementById('receiptPreview').classList.add('hidden');
    uploadedReceiptUrl = null;
    document.getElementById('transactionModal').classList.remove('hidden');
}

// Edit transaction
async function editTransaction(id) {
    const transaction = allTransactions.find(t => t.id === id);
    if (!transaction) return;

    document.getElementById('modalTitle').textContent = 'แก้ไขรายการ';
    document.getElementById('transactionId').value = id;
    document.querySelector(`input[name="type"][value="${transaction.type}"]`).checked = true;
    document.getElementById('amount').value = transaction.amount;
    document.getElementById('description').value = transaction.description;
    document.getElementById('merchantName').value = transaction.merchantName || '';
    document.getElementById('category').value = transaction.category || '';
    document.getElementById('date').valueAsDate = new Date(transaction.date);

    document.getElementById('transactionModal').classList.remove('hidden');
}

// Delete transaction
async function deleteTransaction(id) {
    if (!confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?')) return;

    try {
        const token = await getAuthToken();

        const response = await fetch(`/api/transactions/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to delete');

        alert('ลบรายการสำเร็จ');
        await loadTransactions();
    } catch (error) {
        console.error('Delete error:', error);
        alert('เกิดข้อผิดพลาดในการลบรายการ');
    }
}

// Close modal
function closeModal() {
    document.getElementById('transactionModal').classList.add('hidden');
}

// Upload receipt and process OCR
async function uploadReceipt(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const formData = new FormData();
        formData.append('receipt', file);

        const token = await getAuthToken();

        // Show loading
        document.getElementById('ocrResult').innerHTML = '⏳ กำลังอ่านข้อมูลจากสลิป...';
        document.getElementById('receiptPreview').classList.remove('hidden');

        // Preview image
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('receiptImage').src = e.target.result;
        };
        reader.readAsDataURL(file);

        const response = await fetch('/api/transactions/upload-receipt', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (!response.ok) throw new Error('OCR failed');

        const result = await response.json();

        // Auto-fill form with OCR data
        if (result.ocrData.amount) {
            document.getElementById('amount').value = result.ocrData.amount;
        }
        if (result.ocrData.merchant) {
            document.getElementById('merchantName').value = result.ocrData.merchant;
            if (!document.getElementById('description').value) {
                document.getElementById('description').value = result.ocrData.merchant;
            }
        }
        if (result.suggestedCategory) {
            document.getElementById('category').value = result.suggestedCategory;
        }

        uploadedReceiptUrl = result.receiptUrl;

        // Show OCR result
        document.getElementById('ocrResult').innerHTML = `
      ✅ อ่านข้อมูลสำเร็จ!<br>
      💰 จำนวนเงิน: ${result.ocrData.amount ? '฿' + result.ocrData.amount : 'ไม่พบ'}<br>
      📍 ร้านค้า: ${result.ocrData.merchant || 'ไม่พบ'}<br>
      ${result.categoryName ? '🏷️ หมวดหมู่: ' + result.categoryName : ''}
    `;
    } catch (error) {
        console.error('Upload receipt error:', error);
        document.getElementById('ocrResult').innerHTML = '❌ ไม่สามารถอ่านข้อมูลจากสลิปได้';
    }
}

// Save transaction
document.getElementById('transactionForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('transactionId').value;
    const type = document.querySelector('input[name="type"]:checked').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const description = document.getElementById('description').value;
    const merchantName = document.getElementById('merchantName').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    const data = {
        type,
        amount,
        description,
        merchantName,
        category,
        date
    };

    if (uploadedReceiptUrl) {
        data.receiptUrl = uploadedReceiptUrl;
    }

    try {
        const token = await getAuthToken();
        const url = id ? `/api/transactions/${id}` : '/api/transactions';
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) throw new Error('Failed to save');

        alert(id ? 'อัปเดตรายการสำเร็จ' : 'บันทึกรายการสำเร็จ');
        closeModal();
        await loadTransactions();
    } catch (error) {
        console.error('Save error:', error);
        alert('เกิดข้อผิดพลาดในการบันทึกรายการ');
    }
});
