// Block Logins State Management and Interactions

// Initial Student Data
const initialStudents = [
    { id: 1, adminNo: "1600/2024", name: "AARYA JAIN", classSec: "P.G - A", fatherName: "MR. NITIN MEHTA", loginId: "1600/2024", password: "23042022", status: "", selected: true },
    { id: 2, adminNo: "1601/2024", name: "ARJAN JAIN", classSec: "P.G - A", fatherName: "MR. NITIN MEHTA", loginId: "1601/2024", password: "23042022", status: "", selected: true },
    { id: 3, adminNo: "1588/2024", name: "DUVIKA AGARWAL", classSec: "P.G - A", fatherName: "MR. AKSHAY AGARWAL", loginId: "1588/2024", password: "28042022", status: "", selected: true },
    { id: 4, adminNo: "1576/2024", name: "PRANAV KABRA", classSec: "P.G - A", fatherName: "MR. VINAY KABRA", loginId: "1576/2024", password: "01032022", status: "", selected: true },
    { id: 5, adminNo: "1587/2024", name: "RUDRAKSHI BISHNOI", classSec: "P.G - A", fatherName: "MR. GAURAV BISHNOI", loginId: "1587/2024", password: "08102021", status: "", selected: true },
    { id: 6, adminNo: "1564/2023", name: "AARAV BANGAR", classSec: "NUR - A", fatherName: "MR. RAHUL BANGAR", loginId: "1564/2023", password: "23082021", status: "", selected: true },
    { id: 7, adminNo: "1563/2023", name: "ADVIK BANGAR", classSec: "NUR - A", fatherName: "MR. RAHUL BANGAR", loginId: "1563/2023", password: "23082021", status: "", selected: true },
    { id: 8, adminNo: "1577/2024", name: "AVADH BIRLA", classSec: "NUR - A", fatherName: "MR. ARPIT BIRLA", loginId: "1577/2024", password: "17022021", status: "", selected: true },
    { id: 9, adminNo: "1545/2023", name: "DIVIT SHARMA", classSec: "NUR - A", fatherName: "MR. NIRMAAN SHARMA", loginId: "1545/2023", password: "11042021", status: "", selected: true },
    { id: 10, adminNo: "1569/2023", name: "MUDRA PUROHIT", classSec: "NUR - A", fatherName: "MR. ANAND PRAKASH PUROHIT", loginId: "1569/2023", password: "17062021", status: "", selected: true },
    { id: 11, adminNo: "1570/2023", name: "PREM JATHULA", classSec: "NUR - A", fatherName: "MR. PUNEET JATHULA", loginId: "1570/2023", password: "10052021", status: "", selected: true },
    { id: 12, adminNo: "1554/2023", name: "REEYANSH MEHTA", classSec: "NUR - A", fatherName: "MR. SHALIN MEHTA", loginId: "1554/2023", password: "21012021", status: "Blocked", selected: true }
];

// Active State
let students = JSON.parse(localStorage.getItem('block_logins_students')) || [...initialStudents];
let filteredStudents = [...students];

// Active filters applied via 'POPULATE'
let populateFilters = {
    class: "",
    stream: "",
    section: "",
    session: "2024-2025"
};

// Real-time filters
let searchFilter = "";
let statusFilter = "all";

// DOM Elements
const classSelect = document.getElementById('class-select');
const streamSelect = document.getElementById('stream-select');
const sectionSelect = document.getElementById('section-select');
const sessionSelect = document.getElementById('session-select');
const populateBtn = document.querySelector('.populate-btn');
const adminFilterInput = document.getElementById('admin-filter');
const statusSelect = document.getElementById('status-select');
const tableBody = document.getElementById('student-table-body');
const modalContainer = document.getElementById('custom-modal-container');

// Action Buttons
const btnBlock = document.querySelector('.btn-block');
const btnUnblock = document.querySelector('.btn-unblock');
const btnBlockClass = document.querySelector('.btn-block-class');
const btnCancel = document.querySelector('.btn-cancel');
const btnExit = document.querySelector('.btn-exit');
const closeBtnHeader = document.querySelector('.close-btn');
const f7Note = document.querySelector('.note');

// Radio Selection Options (All, Revert, None)
const filterRadios = document.getElementsByName('filter-list');

// Initialize the Application
document.addEventListener('DOMContentLoaded', () => {
    // Populate Initial options & select default values
    handleClassChange();
    renderTable();

    // Attach Event Listeners
    classSelect.addEventListener('change', handleClassChange);
    populateBtn.addEventListener('click', handlePopulate);
    adminFilterInput.addEventListener('input', handleRealtimeSearch);
    statusSelect.addEventListener('change', handleStatusFilterChange);

    // Attach selection handlers for All/Revert/None
    filterRadios.forEach(radio => {
        radio.addEventListener('click', handleBulkSelectionClick);
    });

    // Action button listeners
    btnBlock.addEventListener('click', handleBlockAction);
    btnUnblock.addEventListener('click', handleUnblockAction);
    btnBlockClass.addEventListener('click', handleBlockClassAction);
    btnCancel.addEventListener('click', handleCancelAction);
    btnExit.addEventListener('click', showExitModal);
    if (closeBtnHeader) {
        closeBtnHeader.addEventListener('click', showExitModal);
    }

    // Keyboard Shortcut F7 Listener
    window.addEventListener('keydown', handleKeyDown);
    f7Note.style.cursor = 'pointer';
    f7Note.addEventListener('click', showF7Modal);
});



// Handle Class change to dynamically update Section and Stream
function handleClassChange() {
    const selectedClass = classSelect.value;

    // Clear dynamic options
    streamSelect.innerHTML = '<option value="">Select Stream</option>';
    sectionSelect.innerHTML = '<option value="">Select Section</option>';

    if (selectedClass) {
        // Sections for both classes is A in current dataset
        const sectionOption = document.createElement('option');
        sectionOption.value = 'a';
        sectionOption.textContent = 'A';
        sectionSelect.appendChild(sectionOption);
        sectionSelect.value = 'a'; // Auto-select A since it's the only section

        // Stream options: not applicable for primary/nursery
        const streamOption = document.createElement('option');
        streamOption.value = 'na';
        streamOption.textContent = 'N/A';
        streamSelect.appendChild(streamOption);
        streamSelect.value = 'na'; // Auto-select N/A
    }
}

// Handle POPULATE Button click (Applies class/section/stream/session filters)
function handlePopulate() {
    populateFilters.class = classSelect.value;
    populateFilters.section = sectionSelect.value;
    populateFilters.stream = streamSelect.value;
    populateFilters.session = sessionSelect.value;

    applyFiltersAndRender();
    showToast('Student list populated successfully.', 'success');
}

// Handle Real-time Admission Number Search
function handleRealtimeSearch(e) {
    searchFilter = e.target.value.trim().toLowerCase();
    applyFiltersAndRender();
}

// Handle Status dropdown change
function handleStatusFilterChange(e) {
    statusFilter = e.target.value;
    applyFiltersAndRender();
}

// Core Filter Logic
function applyFiltersAndRender() {
    filteredStudents = students.filter(student => {
        // 1. POPULATE Filters
        if (populateFilters.class) {
            const displayClass = populateFilters.class === 'pg-a' ? 'P.G - A' : 'NUR - A';
            if (student.classSec !== displayClass) return false;
        }

        // 2. Real-time Search Filter (Admission Number)
        if (searchFilter) {
            if (!student.adminNo.toLowerCase().includes(searchFilter)) return false;
        }

        // 3. Real-time Status Filter
        if (statusFilter !== 'all') {
            const isBlocked = student.status.toLowerCase() === 'blocked';
            if (statusFilter === 'blocked' && !isBlocked) return false;
            if (statusFilter === 'active' && isBlocked) return false;
        }

        return true;
    });

    renderTable();
}

// Render Table Rows Dynamic UI
function renderTable() {
    tableBody.innerHTML = '';

    if (filteredStudents.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td colspan="9" style="text-align: center; color: #94a3b8; padding: 20px;">No student records found matching the active criteria.</td>`;
        tableBody.appendChild(tr);
        return;
    }

    filteredStudents.forEach((student, index) => {
        const tr = document.createElement('tr');
        if (student.status === "Blocked") {
            tr.style.backgroundColor = 'rgba(231, 76, 60, 0.03)';
        }

        // Calculate continuous S.No
        const sNo = index + 1;

        tr.innerHTML = `
            <td>${sNo}</td>
            <td class="admin-no">${student.adminNo}</td>
            <td>${student.name}</td>
            <td>${student.classSec}</td>
            <td>${student.fatherName}</td>
            <td class="admin-no">${student.loginId}</td>
            <td class="password">${student.password}</td>
            <td><span class="${student.status === 'Blocked' ? 'status-blocked' : ''}">${student.status}</span></td>
            <td style="text-align: center;">
                <input type="checkbox" id="check-${student.id}" ${student.selected ? 'checked' : ''} aria-label="Select student" />
            </td>
        `;

        // Checkbox event listener to update data store
        const checkbox = tr.querySelector(`input[type="checkbox"]`);
        checkbox.addEventListener('change', (e) => {
            const studentObj = students.find(s => s.id === student.id);
            if (studentObj) {
                studentObj.selected = e.target.checked;
                student.selected = e.target.checked;
                saveToLocalStorage();
            }
        });

        tableBody.appendChild(tr);
    });
}

// Bulk Checkbox Toggles (All, None, Revert)
function handleBulkSelectionClick(e) {
    const value = e.target.value;

    filteredStudents.forEach(student => {
        const studentObj = students.find(s => s.id === student.id);
        if (!studentObj) return;

        if (value === 'all') {
            studentObj.selected = true;
            student.selected = true;
        } else if (value === 'none') {
            studentObj.selected = false;
            student.selected = false;
        } else if (value === 'revert') {
            studentObj.selected = !studentObj.selected;
            student.selected = !student.selected;
        }
    });

    saveToLocalStorage();
    renderTable();

    // Brief timeout to uncheck the radio buttons so they can be re-triggered
    setTimeout(() => {
        e.target.checked = false;
    }, 300);
}

// Action: Block Checked Students
function handleBlockAction() {
    const selectedCount = filteredStudents.filter(s => s.selected).length;
    if (selectedCount === 0) {
        showToast('Please select at least one student to block.', 'warning');
        return;
    }

    filteredStudents.forEach(student => {
        if (student.selected) {
            const studentObj = students.find(s => s.id === student.id);
            if (studentObj) {
                studentObj.status = 'Blocked';
                student.status = 'Blocked';
            }
        }
    });

    saveToLocalStorage();
    renderTable();
    showToast(`Successfully blocked ${selectedCount} logins.`, 'success');
}

// Action: Unblock Checked Students
function handleUnblockAction() {
    const selectedCount = filteredStudents.filter(s => s.selected).length;
    if (selectedCount === 0) {
        showToast('Please select at least one student to unblock.', 'warning');
        return;
    }

    filteredStudents.forEach(student => {
        if (student.selected) {
            const studentObj = students.find(s => s.id === student.id);
            if (studentObj) {
                studentObj.status = '';
                student.status = '';
            }
        }
    });

    saveToLocalStorage();
    renderTable();
    showToast(`Successfully unblocked ${selectedCount} logins.`, 'success');
}

// Action: Block all students in currently selected class
function handleBlockClassAction() {
    const targetClassCode = classSelect.value;
    if (!targetClassCode) {
        showToast('Please select a Class dropdown option first to block a class.', 'warning');
        return;
    }

    const displayClass = targetClassCode === 'pg-a' ? 'P.G - A' : 'NUR - A';
    let blockCount = 0;

    students.forEach(student => {
        if (student.classSec === displayClass) {
            if (student.status !== 'Blocked') {
                student.status = 'Blocked';
                blockCount++;
            }
        }
    });

    saveToLocalStorage();
    applyFiltersAndRender();
    showToast(`Successfully blocked all ${blockCount} active accounts in ${displayClass}.`, 'success');
}

// Action: Cancel (Resets filters, selections)
function handleCancelAction() {
    // Reset Data Store Selections to false
    students.forEach(student => {
        student.selected = false;
    });

    // Reset Form Fields
    classSelect.value = '';
    handleClassChange();
    sessionSelect.value = '2024-2025';
    adminFilterInput.value = '';
    statusSelect.value = 'all';

    // Clear filters state
    populateFilters = {
        class: "",
        stream: "",
        section: "",
        session: "2024-2025"
    };
    searchFilter = "";
    statusFilter = "all";

    // Clear radio selections
    filterRadios.forEach(radio => {
        radio.checked = false;
    });

    saveToLocalStorage();
    applyFiltersAndRender();
    showToast('Filters cleared and checkboxes reset.', 'info');
}

// Save active state to local storage
function saveToLocalStorage() {
    localStorage.setItem('block_logins_students', JSON.stringify(students));
}

// Show a sleek toast message
function showToast(message, type = 'info') {
    // Remove existing toast if any
    const existing = document.querySelector('.toast-notification');
    if (existing) {
        existing.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => {
        toast.classList.add('active');
    }, 10);

    // Remove toast after duration
    setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// Keyboard shortcuts handler (F7)
function handleKeyDown(e) {
    if (e.key === 'F7') {
        e.preventDefault();
        showF7Modal();
    }
}

// Show F7 Auto Unblock Criteria Modal
function showF7Modal() {
    // Load persisted settings
    const savedCriteria = JSON.parse(localStorage.getItem('f7_auto_unblock_criteria')) || {
        feesCleared: true,
        libraryCleared: false,
        duration: "30"
    };

    const modalHtml = `
        <div class="modal-overlay" id="f7-modal">
            <div class="modal-card">
                <div class="modal-header">
                    <h3>⚙️ Auto Unblock Criteria (F7)</h3>
                    <button class="modal-close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <p style="margin-bottom: 15px; color: #64748b;">Configure global criteria rules under which student login blocks will be automatically reverted.</p>
                    
                    <div class="modal-form-group">
                        <label>Auto-Revert Block Conditions</label>
                        <label class="modal-checkbox-label">
                            <input type="checkbox" id="modal-fees-cleared" ${savedCriteria.feesCleared ? 'checked' : ''} />
                            Outstanding Fees are fully paid/cleared
                        </label>
                        <label class="modal-checkbox-label">
                            <input type="checkbox" id="modal-library-cleared" ${savedCriteria.libraryCleared ? 'checked' : ''} />
                            Library Dues are fully settled
                        </label>
                    </div>

                    <div class="modal-form-group" style="margin-top: 20px;">
                        <label for="modal-unblock-duration">Automatic Temporary Block Duration</label>
                        <select id="modal-unblock-duration">
                            <option value="15" ${savedCriteria.duration === '15' ? 'selected' : ''}>15 Minutes</option>
                            <option value="30" ${savedCriteria.duration === '30' ? 'selected' : ''}>30 Minutes</option>
                            <option value="60" ${savedCriteria.duration === '60' ? 'selected' : ''}>1 Hour</option>
                            <option value="1440" ${savedCriteria.duration === '1440' ? 'selected' : ''}>24 Hours</option>
                            <option value="never" ${savedCriteria.duration === 'never' ? 'selected' : ''}>Manual (Never Auto-Unblock)</option>
                        </select>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary modal-close-btn" type="button">Cancel</button>
                    <button class="btn-primary" id="btn-save-f7" type="button">Save Criteria</button>
                </div>
            </div>
        </div>
    `;

    modalContainer.innerHTML = modalHtml;
    const modal = document.getElementById('f7-modal');

    // Show modal transition
    setTimeout(() => {
        modal.classList.add('active');
    }, 50);

    // Close logic
    const closeButtons = modal.querySelectorAll('.modal-close-btn');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(modal);
        });
    });

    // Save criteria logic
    const saveBtn = modal.querySelector('#btn-save-f7');
    saveBtn.addEventListener('click', () => {
        const feesCleared = document.getElementById('modal-fees-cleared').checked;
        const libraryCleared = document.getElementById('modal-library-cleared').checked;
        const duration = document.getElementById('modal-unblock-duration').value;

        const newCriteria = { feesCleared, libraryCleared, duration };
        localStorage.setItem('f7_auto_unblock_criteria', JSON.stringify(newCriteria));

        closeModal(modal);
        showToast('Auto unblock criteria settings saved successfully.', 'success');
    });
}

// Show Exit Confirmation Modal
function showExitModal() {
    const modalHtml = `
        <div class="modal-overlay" id="exit-modal">
            <div class="modal-card" style="max-width: 400px;">
                <div class="modal-header">
                    <h3>🚪 Exit Application</h3>
                    <button class="modal-close-btn">&times;</button>
                </div>
                <div class="modal-body" style="text-align: center; padding: 25px 20px;">
                    <p style="font-size: 15px; font-weight: 500; margin-bottom: 10px;">Are you sure you want to exit?</p>
                    <p style="color: #64748b;">Any unsaved filter combinations will be cleared.</p>
                </div>
                <div class="modal-footer" style="justify-content: center; gap: 15px; padding-bottom: 25px;">
                    <button class="btn-secondary modal-close-btn" style="width: 100px;" type="button">Cancel</button>
                    <button class="btn-primary" id="btn-confirm-exit" style="width: 100px; background-color: #e74c3c; border-color: #e74c3c;" type="button">Exit</button>
                </div>
            </div>
        </div>
    `;

    modalContainer.innerHTML = modalHtml;
    const modal = document.getElementById('exit-modal');

    // Show modal transition
    setTimeout(() => {
        modal.classList.add('active');
    }, 50);

    // Close logic
    const closeButtons = modal.querySelectorAll('.modal-close-btn');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(modal);
        });
    });

    // Confirm Exit
    const confirmBtn = modal.querySelector('#btn-confirm-exit');
    confirmBtn.addEventListener('click', () => {
        closeModal(modal);

        // Show farewell splash screen
        document.body.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: 'Inter', sans-serif; background-color: #f8fafc;">
                <h1 style="color: #2ecc71; font-size: 32px; margin-bottom: 10px;">👋 Goodbye!</h1>
                <p style="color: #64748b; font-size: 16px;">You have successfully closed the Block Logins dashboard.</p>
                <button onclick="window.location.reload()" style="margin-top: 20px; padding: 10px 20px; background-color: #2ecc71; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">Re-enter App</button>
            </div>
        `;
    });
}

// Close helper
function closeModal(modal) {
    modal.classList.remove('active');
    setTimeout(() => {
        modal.remove();
        modalContainer.innerHTML = '';
    }, 300);
}
