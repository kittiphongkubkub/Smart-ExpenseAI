// Dashboard functionality
let categoryChart = null;
let trendChart = null;

// Initialize dashboard
(async function initDashboard() {
    const user = await requireAuth();

    // Display user name
    document.getElementById('userName').textContent = user.displayName || 'ผู้ใช้';

    // Load data
    await loadSummary();
    await loadRecentTransactions();
    await loadTrend();
})();

// Load summary data
async function loadSummary() {
    try {
        const token = await getAuthToken();
        const currentDate = new Date();
        const month = currentDate.getMonth() + 1;
        const year = currentDate.getFullYear();

        const response = await fetch(`/api/reports/summary?month=${month}&year=${year}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to load summary');

        const data = await response.json();

        // Update summary cards
        document.getElementById('totalIncome').textContent = `฿${data.totalIncome.toLocaleString('th-TH')}`;
        document.getElementById('totalExpense').textContent = `฿${data.totalExpense.toLocaleString('th-TH')}`;
        document.getElementById('balance').textContent = `฿${data.balance.toLocaleString('th-TH')}`;

        // Create category chart
        createCategoryChart(data.categoryBreakdown);
    } catch (error) {
        console.error('Load summary error:', error);
    }
}

// Create category breakdown chart
function createCategoryChart(categoryBreakdown) {
    const ctx = document.getElementById('categoryChart');

    if (categoryChart) {
        categoryChart.destroy();
    }

    const categories = Object.values(categoryBreakdown);
    const labels = categories.map(c => c.icon + ' ' + c.name);
    const data = categories.map(c => c.total);

    const colors = [
        '#10b981', '#3b82f6', '#f59e0b', '#ef4444',
        '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#06b6d4'
    ];

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            return label + ': ฿' + value.toLocaleString('th-TH');
                        }
                    }
                }
            }
        }
    });
}

// Load trend data
async function loadTrend() {
    try {
        const token = await getAuthToken();

        const response = await fetch('/api/reports/trend?months=6', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to load trend');

        const data = await response.json();
        createTrendChart(data);
    } catch (error) {
        console.error('Load trend error:', error);
    }
}

// Create trend chart
function createTrendChart(trendData) {
    const ctx = document.getElementById('trendChart');

    if (trendChart) {
        trendChart.destroy();
    }

    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: trendData.map(d => d.month),
            datasets: [
                {
                    label: 'รายรับ',
                    data: trendData.map(d => d.income),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'รายจ่าย',
                    data: trendData.map(d => d.expense),
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y || 0;
                            return label + ': ฿' + value.toLocaleString('th-TH');
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            return '฿' + value.toLocaleString('th-TH');
                        }
                    }
                }
            }
        }
    });
}

// Load recent transactions
async function loadRecentTransactions() {
    try {
        const token = await getAuthToken();

        const response = await fetch('/api/transactions', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Failed to load transactions');

        const transactions = await response.json();

        const container = document.getElementById('recentTransactions');

        if (transactions.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">ยังไม่มีรายการ</p>';
            return;
        }

        // Show only last 5 transactions
        const recent = transactions.slice(0, 5);

        container.innerHTML = recent.map(t => {
            const isIncome = t.type === 'income';
            const amountClass = isIncome ? 'text-green-600' : 'text-red-600';
            const sign = isIncome ? '+' : '-';
            const icon = t.categoryIcon || (isIncome ? '📈' : '📉');

            return `
        <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
          <div class="flex items-center space-x-3">
            <div class="text-2xl">${icon}</div>
            <div>
              <p class="font-medium text-gray-800">${t.description}</p>
              <p class="text-sm text-gray-500">${new Date(t.date).toLocaleDateString('th-TH')}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="font-bold ${amountClass}">${sign}฿${t.amount.toLocaleString('th-TH')}</p>
            ${t.categoryName ? `<p class="text-xs text-gray-500">${t.categoryName}</p>` : ''}
          </div>
        </div>
      `;
        }).join('');
    } catch (error) {
        console.error('Load transactions error:', error);
    }
}
