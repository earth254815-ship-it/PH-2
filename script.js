// Data storage
let phData = [];

// Load data from localStorage on page load
document.addEventListener('DOMContentLoaded', function () {
    loadData();
    renderTable();

    // Set today's date as default
    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    // Event listeners
    document.getElementById('phForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('exportBtn').addEventListener('click', exportData);
    document.getElementById('refreshBtn').addEventListener('click', refreshData);

    // Backup & Restore
    document.getElementById('backupBtn').addEventListener('click', backupData);
    document.getElementById('restoreBtn').addEventListener('click', () => document.getElementById('restoreInput').click());
    document.getElementById('restoreInput').addEventListener('change', handleRestoreFile);

    // Modal event listeners
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('cancelEdit').addEventListener('click', closeModal);
    document.getElementById('editForm').addEventListener('submit', handleEditSubmit);

    // Close modal when clicking outside
    document.getElementById('editModal').addEventListener('click', function (e) {
        if (e.target.id === 'editModal') {
            closeModal();
        }
    });
});

// Load data from localStorage
function loadData() {
    const savedData = localStorage.getItem('phData');
    if (savedData) {
        try {
            phData = JSON.parse(savedData);
        } catch (e) {
            console.error('Error loading data:', e);
            phData = [];
        }
    }
}

// Save data to localStorage
function saveData() {
    try {
        localStorage.setItem('phData', JSON.stringify(phData));
    } catch (e) {
        console.error('Error saving data:', e);
        alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const formData = {
        id: Date.now(),
        location: document.getElementById('location').value.trim(),
        date: document.getElementById('date').value,
        ph: parseFloat(document.getElementById('ph').value),
        limestone: parseFloat(document.getElementById('limestone').value),
        timestamp: new Date().toISOString()
    };

    // Validate pH range
    if (formData.ph < 0 || formData.ph > 14) {
        alert('ค่า pH ต้องอยู่ระหว่าง 0-14 เท่านั้น');
        return;
    }

    // Validate limestone
    if (formData.limestone < 0) {
        alert('ค่าหินปูนต้องเป็นค่าบวก');
        return;
    }

    // Add to beginning of array (newest first)
    phData.unshift(formData);
    saveData();
    renderTable();

    // Reset form
    e.target.reset();

    // Set today's date again
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;

    // Success feedback
    showNotification('บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
}

// Get pH status
function getPhStatus(ph) {
    if (ph < 7) {
        return { text: 'เป็นกรด', class: 'ph-acidic' };
    } else if (ph === 7) {
        return { text: 'เป็นกลาง', class: 'ph-neutral' };
    } else {
        return { text: 'เป็นด่าง', class: 'ph-alkaline' };
    }
}

// Format date to Thai format
function formatDate(dateString) {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear() + 543; // Convert to Buddhist year
    return `${day}/${month}/${year}`;
}

// Render table
function renderTable() {
    const tbody = document.getElementById('dataTableBody');
    const totalCount = document.getElementById('totalCount');

    // Update count
    totalCount.textContent = phData.length;

    // Clear table
    tbody.innerHTML = '';

    // Check if empty
    if (phData.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-state">
                <td colspan="7">ยังไม่มีข้อมูล กรุณาเพิ่มข้อมูลใหม่</td>
            </tr>
        `;
        return;
    }

    // Render data rows
    phData.forEach((item, index) => {
        const status = getPhStatus(item.ph);
        const row = document.createElement('tr');
        row.style.animation = `fadeInUp 0.3s ease-out ${index * 0.05}s both`;

        row.innerHTML = `
            <td data-label="ลำดับ">${index + 1}</td>
            <td data-label="วันที่ตรวจ">${formatDate(item.date)}</td>
            <td data-label="ชื่อที่ตรวจ"><strong>${item.location}</strong></td>
            <td data-label="ค่า pH"><strong style="color: var(--primary-color)">${item.ph.toFixed(1)}</strong></td>
            <td data-label="ค่าหินปูน">${item.limestone.toFixed(2)} ppm</td>
            <td data-label="สถานะ pH">
                <span class="ph-status ${status.class}">${status.text}</span>
            </td>
            <td data-label="การจัดการ">
                <div class="action-buttons">
                    <button class="btn btn-edit" onclick="editItem(${index})">
                        <span>✏️ แก้ไข</span>
                    </button>
                    <button class="btn btn-delete" onclick="deleteItem(${index})">
                        <span>🗑️ ลบ</span>
                    </button>
                </div>
            </td>
        `;

        tbody.appendChild(row);
    });
}

// Edit item
function editItem(index) {
    const item = phData[index];

    // Populate edit form
    document.getElementById('editIndex').value = index;
    document.getElementById('editLocation').value = item.location;
    document.getElementById('editDate').value = item.date;
    document.getElementById('editPh').value = item.ph;
    document.getElementById('editLimestone').value = item.limestone;

    // Show modal
    document.getElementById('editModal').classList.add('active');
}

// Handle edit form submission
function handleEditSubmit(e) {
    e.preventDefault();

    const index = parseInt(document.getElementById('editIndex').value);
    const ph = parseFloat(document.getElementById('editPh').value);
    const limestone = parseFloat(document.getElementById('editLimestone').value);

    // Validate
    if (ph < 0 || ph > 14) {
        alert('ค่า pH ต้องอยู่ระหว่าง 0-14 เท่านั้น');
        return;
    }

    if (limestone < 0) {
        alert('ค่าหินปูนต้องเป็นค่าบวก');
        return;
    }

    // Update data
    phData[index] = {
        ...phData[index],
        location: document.getElementById('editLocation').value.trim(),
        date: document.getElementById('editDate').value,
        ph: ph,
        limestone: limestone
    };

    saveData();
    renderTable();
    closeModal();

    showNotification('แก้ไขข้อมูลเรียบร้อยแล้ว', 'success');
}

// Delete item
function deleteItem(index) {
    if (confirm('คุณต้องการลบข้อมูลนี้ใช่หรือไม่?')) {
        phData.splice(index, 1);
        saveData();
        renderTable();
        showNotification('ลบข้อมูลเรียบร้อยแล้ว', 'success');
    }
}

// Close modal
function closeModal() {
    document.getElementById('editModal').classList.remove('active');
}

// Export data to CSV
function exportData() {
    if (phData.length === 0) {
        alert('ไม่มีข้อมูลให้ส่งออก');
        return;
    }

    // CSV header
    let csv = 'ลำดับ,วันที่ตรวจ,ชื่อที่ตรวจ,ค่า pH,ค่าหินปูน (ppm),สถานะ pH\n';

    // CSV data
    phData.forEach((item, index) => {
        const status = getPhStatus(item.ph);
        csv += `${index + 1},"${formatDate(item.date)}","${item.location}",${item.ph},${item.limestone},"${status.text}"\n`;
    });

    // Create and download file
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `pH_Data_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotification('ส่งออกข้อมูลเรียบร้อยแล้ว', 'success');
}

// Refresh data from localStorage
function refreshData() {
    const btn = document.getElementById('refreshBtn');

    // Add loading animation class if desired, or just spin the icon
    const icon = btn.querySelector('span');
    icon.style.transition = 'transform 0.5s ease';
    icon.style.transform = 'rotate(360deg)';

    // Reset rotation after animation
    setTimeout(() => {
        icon.style.transform = 'none';
    }, 500);

    loadData();
    renderTable();
    showNotification('รีเฟรชข้อมูลเรียบร้อยแล้ว', 'success');
}

// Backup Data (JSON)
function backupData() {
    if (phData.length === 0) {
        showNotification('ไม่มีข้อมูลให้สำรอง', 'warning');
        return;
    }

    const dataStr = JSON.stringify(phData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `pH_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotification('สำรองข้อมูลเรียบร้อยแล้ว (JSON)', 'success');
}

// Restore Data (JSON)
function handleRestoreFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
        try {
            const importedData = JSON.parse(event.target.result);

            if (Array.isArray(importedData)) {
                // Merge strategies: Replace all or Merge? 
                // Let's replace for "Restore" but maybe confirm first
                if (confirm(`พบข้อมูล ${importedData.length} รายการ ต้องการนำเข้าและเขียนทับข้อมูลเดิมหรือไม่?`)) {
                    phData = importedData;
                    saveData();
                    renderTable();
                    showNotification('กู้คืนข้อมูลสำเร็จ!', 'success');
                }
            } else {
                alert('ไฟล์ไม่ถูกต้อง รูปแบบข้อมูลไม่ตรงกัน');
            }
        } catch (err) {
            console.error('Error parsing JSON:', err);
            alert('เกิดข้อผิดพลาดในการอ่านไฟล์');
        }
        // Reset input
        e.target.value = '';
    };
    reader.readAsText(file);
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'var(--success-gradient)' : 'var(--primary-gradient)'};
        color: white;
        border-radius: 12px;
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        font-weight: 600;
    `;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add slideInRight animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeOut {
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
`;
document.head.appendChild(style);
