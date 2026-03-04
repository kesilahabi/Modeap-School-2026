document.addEventListener('DOMContentLoaded', () => {
    // Global State
    const state = {
        students: [
            { no: 'STD001', name: 'Amani Mwangi', form: 'Form IV', type: 'Boarding', guardian: 'Grace Mwangi', phone: '+255 712 345 678', balance: 450000, status: 'Partial' },
            { no: 'STD002', name: 'Baraka Hamisi', form: 'Form III', type: 'Day', guardian: 'Halima Hamisi', phone: '+255 713 456 789', balance: 0, status: 'Cleared' },
            { no: 'STD003', name: 'Neema Juma', form: 'Form V', type: 'Boarding', guardian: 'Joseph Juma', phone: '+255 714 567 890', balance: 890000, status: 'Outstanding' },
            { no: 'STD004', name: 'Zawadi Kikwete', form: 'Form II', type: 'Day', guardian: 'Mary Kikwete', phone: '+255 715 678 901', balance: 125000, status: 'Partial' }
        ],
        payments: [
            { no: 'RCP001', student: 'Baraka Hamisi', amount: 550000, method: 'Bank Transfer', term: 'Term 1', date: '15/02/2026' },
            { no: 'RCP002', student: 'Furaha Ndege', amount: 1000000, method: 'Cash', term: 'Term 1', date: '10/02/2026' },
            { no: 'RCP003', student: 'Amani Mwangi', amount: 750000, method: 'Mobile Money', term: 'Term 1', date: '20/02/2026' },
            { no: 'RCP004', student: 'Zawadi Kikwete', amount: 425000, method: 'Bank Transfer', term: 'Term 1', date: '25/02/2026' },
            { no: 'RCP005', student: 'Tumaini Hassan', amount: 350000, method: 'Mobile Money', term: 'Term 1', date: '28/02/2026' }
        ],
        fees: [
            { form: 'Form I', type: 'Day', amount: 550000, term: 'Term 1', breakdowns: [{ name: 'Tuition Fee', val: 400000 }, { name: 'Examination Fee', val: 50000 }, { name: 'Development Fund', val: 100000 }] },
            { form: 'Form I', type: 'Boarding', amount: 1200000, term: 'Term 1', breakdowns: [{ name: 'Tuition Fee', val: 800000 }, { name: 'Boarding Fee', val: 400000 }] },
            { form: 'Form IV', type: 'Day', amount: 450000, term: 'Term 1', breakdowns: [{ name: 'Tuition Fee', val: 450000 }] },
            { form: 'Form IV', type: 'Boarding', amount: 900000, term: 'Term 1', breakdowns: [{ name: 'Tuition Fee', val: 900000 }] }
        ],
        invoices: [
            { no: 'INV-2026-001', student: 'Amani Mwangi', form: 'Form IV', term: 'Term 1', status: 'Partial', amount: 1500000, paid: 750000, balance: 750000, due: '15/03/2026', breakdowns: [{ name: 'Tuition Fee', val: 900000 }, { name: 'Boarding Fee', val: 450000 }, { name: 'Examination Fee', val: 50000 }, { name: 'Development Fund', val: 100000 }] },
            { no: 'INV-2026-002', student: 'Baraka Hamisi', form: 'Form III', term: 'Term 1', status: 'Paid', amount: 550000, paid: 550000, balance: 0, due: '15/03/2026', breakdowns: [{ name: 'Tuition Fee', val: 450000 }, { name: 'Examination Fee', val: 50000 }, { name: 'Development Fund', val: 50000 }] }
        ]
    };

    // Filter State
    const filterState = {
        students: { search: '' },
        payments: { search: '', filter: 'All' },
        invoices: { search: '', filter: 'All Statuses' },
        fees: { form: 'All', type: 'All', term: 'All' }
    };

    // Formatters
    const formatCurrency = (amount) => 'TZS ' + amount.toLocaleString();
    const getBadgeStyle = (status) => {
        switch (status.toLowerCase()) {
            case 'paid': case 'cleared': return 'badge-success';
            case 'partial': case 'warning': return 'badge-warning';
            case 'outstanding': case 'danger': return 'badge-danger';
            case 'mobile money': case 'boarding': return 'badge-info';
            default: return 'badge-secondary';
        }
    };

    // Navigation logic
    const navItems = document.querySelectorAll('.nav-item');
    const viewContainer = document.getElementById('view-container');
    const dynamicHeader = document.getElementById('dynamic-header');

    // Modals Container (Injected)
    const modalsContainer = document.createElement('div');
    modalsContainer.id = 'modals-container';
    document.body.appendChild(modalsContainer);

    // Inject Modal HTML
    modalsContainer.innerHTML = `
        <!-- Add Student Modal -->
        <div class="modal-overlay" id="add-student-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Add New Student</h3>
                    <button class="close-btn" onclick="closeModal('add-student-modal')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <form id="add-student-form">
                    <div class="form-group">
                        <label>Student Name</label>
                        <input type="text" class="form-control" name="name" required>
                    </div>
                    <div class="grid grid-cols-2 gap-6">
                        <div class="form-group">
                            <label>Form Level</label>
                            <select class="form-control" name="form" required>
                                <option>Form I</option><option>Form II</option><option>Form III</option><option>Form IV</option><option>Form V</option><option>Form VI</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Student Type</label>
                            <select class="form-control" name="type" required>
                                <option>Day</option><option>Boarding</option>
                            </select>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-6">
                        <div class="form-group">
                            <label>Guardian Name</label>
                            <input type="text" class="form-control" name="guardian" required>
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="text" class="form-control" name="phone" required placeholder="+255 ...">
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-outline" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: white; cursor: pointer;" onclick="closeModal('add-student-modal')">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="padding: 10px 16px; border-radius: 8px; border: none; background: #3b82f6; color: white; cursor: pointer;">Save Student</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Add Fee Item Modal -->
        <div class="modal-overlay" id="add-fee-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Configure New Fee Structure</h3>
                    <button class="close-btn" onclick="closeModal('add-fee-modal')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <form id="add-fee-form">
                    <div class="grid grid-cols-2 gap-6">
                        <div class="form-group">
                            <label>Form Level</label>
                            <select class="form-control" name="form" required>
                                <option>Form I</option><option>Form II</option><option>Form III</option><option>Form IV</option><option>Form V</option><option>Form VI</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Student Type</label>
                            <select class="form-control" name="type" required>
                                <option>Day</option><option>Boarding</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Base Tuition Fee (TZS)</label>
                        <input type="number" class="form-control" name="tuition" required>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-outline" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: white; cursor: pointer;" onclick="closeModal('add-fee-modal')">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="padding: 10px 16px; border-radius: 8px; border: none; background: #3b82f6; color: white; cursor: pointer;">Add Fee</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Record Payment Modal -->
        <div class="modal-overlay" id="add-payment-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Record Payment</h3>
                    <button class="close-btn" onclick="closeModal('add-payment-modal')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <form id="add-payment-form">
                    <div class="form-group">
                        <label>Student Name</label>
                        <input type="text" class="form-control" name="student" required>
                    </div>
                    <div class="grid grid-cols-2 gap-6">
                        <div class="form-group">
                            <label>Amount (TZS)</label>
                            <input type="number" class="form-control" name="amount" required>
                        </div>
                        <div class="form-group">
                            <label>Payment Method</label>
                            <select class="form-control" name="method" required>
                                <option>Bank Transfer</option><option>Mobile Money</option><option>Cash</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-outline" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: white; cursor: pointer;" onclick="closeModal('add-payment-modal')">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="padding: 10px 16px; border-radius: 8px; border: none; background: #3b82f6; color: white; cursor: pointer;">Record Payment</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Generate Invoice Modal -->
        <div class="modal-overlay" id="add-invoice-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Generate Invoice</h3>
                    <button class="close-btn" onclick="closeModal('add-invoice-modal')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <form id="add-invoice-form">
                    <div class="form-group">
                        <label>Student Name</label>
                        <input type="text" class="form-control" name="student" required>
                    </div>
                    <div class="grid grid-cols-2 gap-6">
                        <div class="form-group">
                            <label>Form Level</label>
                            <select class="form-control" name="form" required>
                                <option>Form I</option><option>Form II</option><option>Form III</option><option>Form IV</option><option>Form V</option><option>Form VI</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Due Date</label>
                            <input type="date" class="form-control" name="due" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Total Amount (TZS)</label>
                        <input type="number" class="form-control" name="amount" required>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-outline" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: white; cursor: pointer;" onclick="closeModal('add-invoice-modal')">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="padding: 10px 16px; border-radius: 8px; border: none; background: #3b82f6; color: white; cursor: pointer;">Generate</button>
                    </div>
                </form>
            </div>
        </div>
        <!-- View Student Modal -->
        <div class="modal-overlay" id="view-student-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Student Details</h3>
                    <button class="close-btn" onclick="closeModal('view-student-modal')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <div id="view-student-content" style="padding: 16px 0;">
                    <!-- Content injected here -->
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-outline" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: white; cursor: pointer;" onclick="closeModal('view-student-modal')">Close</button>
                    <button type="button" class="btn btn-primary" id="view-student-edit-btn" style="padding: 10px 16px; border-radius: 8px; border: none; background: #3b82f6; color: white; cursor: pointer;">Edit Student</button>
                </div>
            </div>
        </div>

        <!-- Edit Student Modal -->
         <div class="modal-overlay" id="edit-student-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Edit Student</h3>
                    <button class="close-btn" onclick="closeModal('edit-student-modal')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <form id="edit-student-form">
                    <input type="hidden" name="no" id="edit-student-no">
                    <div class="form-group">
                        <label>Student Name</label>
                        <input type="text" class="form-control" name="name" id="edit-student-name" required>
                    </div>
                     <div class="grid grid-cols-2 gap-6">
                        <div class="form-group">
                            <label>Form Level</label>
                            <select class="form-control" name="form" id="edit-student-form-level" required>
                                <option>Form I</option><option>Form II</option><option>Form III</option><option>Form IV</option><option>Form V</option><option>Form VI</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Student Type</label>
                            <select class="form-control" name="type" id="edit-student-type" required>
                                <option>Day</option><option>Boarding</option>
                            </select>
                        </div>
                    </div>
                     <div class="grid grid-cols-2 gap-6">
                        <div class="form-group">
                            <label>Guardian Name</label>
                            <input type="text" class="form-control" name="guardian" id="edit-student-guardian" required>
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="text" class="form-control" name="phone" id="edit-student-phone" required placeholder="+255 ...">
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-outline" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: white; cursor: pointer;" onclick="closeModal('edit-student-modal')">Cancel</button>
                        <button type="submit" class="btn btn-primary" style="padding: 10px 16px; border-radius: 8px; border: none; background: #3b82f6; color: white; cursor: pointer;">Update Student</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- View Invoice Modal -->
        <div class="modal-overlay" id="view-invoice-modal">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>Invoice Details</h3>
                    <button class="close-btn" onclick="closeModal('view-invoice-modal')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>
                </div>
                <div id="view-invoice-content" style="padding: 16px 0;">
                    <!-- Content injected here -->
                </div>
                 <div class="modal-actions">
                    <button type="button" class="btn btn-outline" style="padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border-color); background: white; cursor: pointer;" onclick="closeModal('view-invoice-modal')">Close</button>
                    <button type="button" class="btn btn-primary" id="download-invoice-inner-btn" style="padding: 10px 16px; border-radius: 8px; border: none; background: #3b82f6; color: white; cursor: pointer; display: flex; gap: 8px; align-items: center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg> Print / Download</button>
                </div>
            </div>
        </div>
    `;

    // Modal Global Functions
    window.openModal = function (id) {
        document.getElementById(id).classList.add('active');
    };
    window.closeModal = function (id) {
        document.getElementById(id).classList.remove('active');
    };

    // Event Listeners for Forms
    document.getElementById('add-student-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newStudent = {
            no: 'STD' + String(state.students.length + 1).padStart(3, '0'),
            name: formData.get('name'),
            form: formData.get('form'),
            type: formData.get('type'),
            guardian: formData.get('guardian'),
            phone: formData.get('phone'),
            balance: 0,
            status: 'Cleared'
        };
        state.students.unshift(newStudent);
        closeModal('add-student-modal');
        e.target.reset();
        loadView('students');
    });

    document.getElementById('add-fee-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const tuition = parseInt(formData.get('tuition'));
        const newFee = {
            form: formData.get('form'),
            type: formData.get('type'),
            amount: tuition,
            term: 'Term 1',
            breakdowns: [{ name: 'Tuition Fee', val: tuition }]
        };
        state.fees.unshift(newFee);
        closeModal('add-fee-modal');
        e.target.reset();
        loadView('feestructure');
    });

    document.getElementById('add-payment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const amount = parseInt(formData.get('amount'));
        const newPayment = {
            no: 'RCP' + String(state.payments.length + 1).padStart(3, '0'),
            student: formData.get('student'),
            amount: amount,
            method: formData.get('method'),
            term: 'Term 1',
            date: new Date().toLocaleDateString('en-GB')
        };
        state.payments.unshift(newPayment);
        closeModal('add-payment-modal');
        e.target.reset();
        loadView('payments');
    });

    document.getElementById('add-invoice-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const amount = parseInt(formData.get('amount'));
        let dateStr = formData.get('due');
        if (dateStr) {
            const parts = dateStr.split('-');
            if (parts.length === 3) dateStr = `${parts[2]}/${parts[1]}/${parts[0]}`;
        }

        const newInvoice = {
            no: 'INV-' + new Date().getFullYear() + '-' + String(state.invoices.length + 1).padStart(3, '0'),
            student: formData.get('student'),
            form: formData.get('form'),
            term: 'Term 1',
            status: 'Pending',
            amount: amount,
            paid: 0,
            balance: amount,
            due: dateStr,
            breakdowns: [{ name: 'Tuition Fee', val: amount }]
        };
        state.invoices.unshift(newInvoice);
        closeModal('add-invoice-modal');
        e.target.reset();
        loadView('invoices');
    });

    document.getElementById('edit-student-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const no = formData.get('no');
        const studentIndex = state.students.findIndex(s => s.no === no);
        if (studentIndex > -1) {
            state.students[studentIndex] = {
                ...state.students[studentIndex],
                name: formData.get('name'),
                form: formData.get('form'),
                type: formData.get('type'),
                guardian: formData.get('guardian'),
                phone: formData.get('phone')
            };
        }
        closeModal('edit-student-modal');
        loadView('students');
    });

    // Global Action Functions
    window.deleteStudent = function (no) {
        if (confirm('Are you sure you want to delete this student?')) {
            state.students = state.students.filter(s => s.no !== no);
            loadView('students');
        }
    };

    window.deletePayment = function (no) {
        if (confirm('Are you sure you want to delete this payment record?')) {
            state.payments = state.payments.filter(p => p.no !== no);
            loadView('payments');
        }
    };

    window.deleteFeeBreakdown = function (form, type, term, index) {
        if (confirm('Are you sure you want to delete this fee item?')) {
            const feeObj = state.fees.find(f => f.form === form && f.type === type && f.term === term);
            if (feeObj) {
                feeObj.breakdowns.splice(index, 1);
                feeObj.amount = feeObj.breakdowns.reduce((sum, b) => sum + b.val, 0);
                loadView('feestructure');
            }
        }
    };

    window.editStudent = function (no) {
        const student = state.students.find(s => s.no === no);
        if (student) {
            document.getElementById('edit-student-no').value = student.no;
            document.getElementById('edit-student-name').value = student.name;
            document.getElementById('edit-student-form-level').value = student.form;
            document.getElementById('edit-student-type').value = student.type;
            document.getElementById('edit-student-guardian').value = student.guardian;
            document.getElementById('edit-student-phone').value = student.phone;

            closeModal('view-student-modal');
            openModal('edit-student-modal');
        }
    };

    window.viewStudent = function (no) {
        const student = state.students.find(s => s.no === no);
        if (student) {
            const content = document.getElementById('view-student-content');
            content.innerHTML = `
                <div class="grid grid-cols-2 gap-4">
                    <div><p class="text-sm text-gray-500">Name</p><p class="font-medium">${student.name}</p></div>
                    <div><p class="text-sm text-gray-500">Student No.</p><p class="font-medium">${student.no}</p></div>
                    <div><p class="text-sm text-gray-500">Form</p><p class="font-medium">${student.form}</p></div>
                    <div><p class="text-sm text-gray-500">Type</p><p><span class="badge ${student.type.toLowerCase() === 'day' ? 'bg-slate-100 text-slate-600' : 'badge-info'}">${student.type}</span></p></div>
                    <div><p class="text-sm text-gray-500">Guardian</p><p class="font-medium">${student.guardian}</p></div>
                    <div><p class="text-sm text-gray-500">Phone</p><p class="font-medium">${student.phone}</p></div>
                    <div><p class="text-sm text-gray-500">Balance</p><p class="font-medium text-red-600">${formatCurrency(student.balance)}</p></div>
                    <div><p class="text-sm text-gray-500">Status</p><p><span class="badge ${getBadgeStyle(student.status)}">${student.status}</span></p></div>
                </div>
            `;
            document.getElementById('view-student-edit-btn').onclick = () => window.editStudent(student.no);
            openModal('view-student-modal');
        }
    };

    window.viewInvoice = function (no) {
        const inv = state.invoices.find(i => i.no === no);
        if (inv) {
            const content = document.getElementById('view-invoice-content');
            const rowsHtml = inv.breakdowns.map((b, i, arr) => `
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                    <span style="color: #64748b;">${b.name}</span><span>${formatCurrency(b.val)}</span>
                </div>
            `).join('');

            content.innerHTML = `
                <div style="margin-bottom: 24px;">
                    <h2 style="font-size: 24px; font-weight: bold; margin-bottom: 4px;">INVOICE</h2>
                    <p style="color: #64748b;">${inv.no}</p>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 24px;">
                    <div>
                        <p style="font-weight: bold; margin-bottom: 4px;">Bill To:</p>
                        <p>${inv.student}</p>
                        <p style="color: #64748b;">${inv.form}</p>
                    </div>
                    <div style="text-align: right;">
                        <p style="font-weight: bold; margin-bottom: 4px;">Details:</p>
                        <p>Term: ${inv.term}</p>
                        <p>Due: ${inv.due}</p>
                    </div>
                </div>
                <div style="margin-bottom: 24px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
                    <h4 style="font-weight: bold; margin-bottom: 12px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">Breakdown</h4>
                    ${rowsHtml}
                </div>
                <div style="text-align: right; font-size: 16px;">
                    <div style="display: flex; justify-content: flex-end; gap: 24px; margin-bottom: 8px;"><span style="font-weight: bold;">Total:</span><span>${formatCurrency(inv.amount)}</span></div>
                    <div style="display: flex; justify-content: flex-end; gap: 24px; margin-bottom: 8px; color: #16a34a;"><span style="font-weight: bold;">Paid:</span><span>${formatCurrency(inv.paid)}</span></div>
                    <div style="display: flex; justify-content: flex-end; gap: 24px; color: #ef4444;"><span style="font-weight: bold;">Balance Due:</span><span>${formatCurrency(inv.balance)}</span></div>
                </div>
             `;
            document.getElementById('download-invoice-inner-btn').onclick = () => window.print();
            openModal('view-invoice-modal');
        }
    };

    window.simulateSend = function () {
        alert('Invoice successfully sent via Email/SMS!');
    };

    window.exportToCSV = function (dataArray, filename) {
        if (dataArray.length === 0) return;
        const keys = Object.keys(dataArray[0]).filter(k => k !== 'breakdowns'); // ignore complex objects
        let csvContent = "data:text/csv;charset=utf-8,"
            + keys.join(",") + "\n"
            + dataArray.map(row => {
                return keys.map(k => `"${row[k]}"`).join(",");
            }).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename + ".csv");
        document.body.appendChild(link); // Required for FF
        link.click();
        document.body.removeChild(link);
    };

    // Mocks for views
    const views = {
        dashboard: {
            title: 'Dashboard',
            metaHtml: `
                <div class="header-meta">
                    <div>Academic Year: 2026</div>
                    <div>Current Term: Term 1</div>
                </div>
            `,
            render: () => {
                const totalStudents = state.students.length;
                const totalRevenue = state.payments.reduce((sum, p) => sum + p.amount, 0);
                const totalOutstanding = state.students.reduce((sum, s) => sum + s.balance, 0);
                const paidInvoices = state.invoices.filter(i => i.status.toLowerCase() === 'paid').length;
                const totalInvoices = state.invoices.length;
                const dayStudents = state.students.filter(s => s.type.toLowerCase() === 'day').length;
                const boardingStudents = state.students.filter(s => s.type.toLowerCase() === 'boarding').length;

                return `
                <div class="dashboard-view animate-fade-in">
                    <!-- Metrics Grid -->
                    <div class="grid grid-cols-4 gap-6 mb-6">
                        <div class="card stat-card">
                            <div class="stat-content">
                                <p class="stat-label">Total Students</p>
                                <h3 class="stat-value">${totalStudents}</h3>
                            </div>
                            <div class="stat-icon bg-blue-100 text-blue-600">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                            </div>
                        </div>
                        
                        <div class="card stat-card">
                            <div class="stat-content">
                                <p class="stat-label">Revenue (Term 1)</p>
                                <p class="stat-currency">TZS</p>
                                <h3 class="stat-value">${totalRevenue.toLocaleString()}</h3>
                            </div>
                            <div class="stat-icon bg-green-100 text-green-600">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                            </div>
                        </div>
                        
                        <div class="card stat-card">
                            <div class="stat-content">
                                <p class="stat-label">Outstanding Balance</p>
                                <p class="stat-currency">TZS</p>
                                <h3 class="stat-value">${totalOutstanding.toLocaleString()}</h3>
                            </div>
                            <div class="stat-icon bg-orange-100 text-orange-600">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
                            </div>
                        </div>
                        
                        <div class="card stat-card">
                            <div class="stat-content">
                                <p class="stat-label">Paid Invoices</p>
                                <h3 class="stat-value">${paidInvoices}/${totalInvoices}</h3>
                            </div>
                            <div class="stat-icon bg-purple-100 text-purple-600">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Charts Grid -->
                    <div class="grid grid-cols-2 gap-6">
                        <div class="card">
                            <h3 class="card-title mb-4">Payment Trend</h3>
                            <div class="chart-container mock-bar-chart">
                                <div class="y-axis">
                                    <span>5000000</span>
                                    <span>4000000</span>
                                    <span>3000000</span>
                                    <span>2000000</span>
                                    <span>0</span>
                                </div>
                                <div class="bars-area">
                                    <div class="bar-group">
                                        <div class="bar" style="height: 90%; background-color: #3b82f6;"></div>
                                        <span class="x-label">Jan</span>
                                    </div>
                                    <div class="bar-group">
                                        <div class="bar" style="height: 25%; background-color: #3b82f6;"></div>
                                        <span class="x-label">Feb</span>
                                    </div>
                                    <div class="bar-group">
                                        <div class="bar" style="height: 0%; background-color: #3b82f6;"></div>
                                        <span class="x-label">Mar</span>
                                    </div>
                                </div>
                            </div>
                            <div class="chart-legend">
                                <span class="legend-item"><span class="legend-color" style="background-color: #3b82f6;"></span> Revenue (TZS)</span>
                            </div>
                        </div>
                        
                        <div class="card">
                            <h3 class="card-title mb-4">Student Distribution</h3>
                            <div class="chart-container mock-pie-chart-container">
                                <div class="pie-labels top">Day Students: ${dayStudents}</div>
                                <div class="mock-pie-chart" style="background: conic-gradient(#3b82f6 0% 50%, #10b981 50% 100%);"></div>
                                <div class="pie-labels bottom">Boarding Students: ${boardingStudents}</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            }
        },
        students: {
            title: 'School Billing',
            metaHtml: () => `
                <div style="display: flex; gap: 16px; align-items: center;">
                    <input type="text" id="students-search" value="\${filterState.students.search}" placeholder="Search by name or student number..." class="search-input" style="padding: 10px 16px; border-radius: 8px; border: 1px solid #e2e8f0; width: 300px;" onkeyup="window.updateFilter('students', 'search', this.value)">
                    <button class="btn btn-primary" onclick="window.openModal('add-student-modal')" style="background-color: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        Add Student
                    </button>
                    <button class="btn btn-success" onclick="window.exportToCSV(window.getCurrentState().students, 'students')" style="background-color: #10b981; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                         <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                         Export
                    </button>
                </div>
            `,
            render: () => {
                let filteredStudents = state.students;
                if (filterState.students.search) {
                    const q = filterState.students.search.toLowerCase();
                    filteredStudents = filteredStudents.filter(s => s.name.toLowerCase().includes(q) || s.no.toLowerCase().includes(q));
                }
                const totalStudents = state.students.length;
                const dayStudents = state.students.filter(s => s.type.toLowerCase() === 'day').length;
                const boardingStudents = state.students.filter(s => s.type.toLowerCase() === 'boarding').length;

                const rowsHtml = filteredStudents.map(s => `
                    <tr>
                        <td>${s.no}</td>
                        <td class="font-medium">${s.name}</td>
                        <td>${s.form}</td>
                        <td><span class="badge ${s.type.toLowerCase() === 'day' ? 'bg-slate-100 text-slate-600' : 'badge-info'}">${s.type}</span></td>
                        <td>${s.guardian}</td>
                        <td>${s.phone}</td>
                        <td>${formatCurrency(s.balance)}</td>
                        <td><span class="badge ${getBadgeStyle(s.status)}">${s.status}</span></td>
                        <td>
                            <div style="display: flex; gap: 8px;">
                                <button onclick="window.viewStudent('${s.no}')" class="icon-btn text-blue-600" title="View"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>
                                <button onclick="window.editStudent('${s.no}')" class="icon-btn text-gray-500" title="Edit"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
                                <button onclick="window.deleteStudent('${s.no}')" class="icon-btn text-red-600" title="Delete"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                            </div>
                        </td>
                    </tr>
                `).join('');

                return `
                <div class="students-view animate-fade-in">
                    <!-- Metrics Row -->
                    <div class="grid grid-cols-4 gap-6 mb-6">
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">Total Students</p>
                            <h3 class="text-2xl font-bold">${totalStudents}</h3>
                        </div>
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">Day Students</p>
                            <h3 class="text-2xl font-bold">${dayStudents}</h3>
                        </div>
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">Boarding Students</p>
                            <h3 class="text-2xl font-bold">${boardingStudents}</h3>
                        </div>
                    </div>

                    <!-- Students Table -->
                    <div class="card data-table-container p-0">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Student No.</th>
                                    <th>Name</th>
                                    <th>Form</th>
                                    <th>Type</th>
                                    <th>Guardian</th>
                                    <th>Phone</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
            }
        },
        feestructure: {
            title: 'Fee Structure Configuration',
            metaHtml: `
                 <button class="btn btn-primary" onclick="window.openModal('add-fee-modal')" style="background-color: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                     Add Fee Item
                 </button>
            `,
            render: () => {
                let filteredFees = state.fees;
                if (filterState.fees.form !== 'All') {
                    filteredFees = filteredFees.filter(f => f.form === filterState.fees.form);
                }
                if (filterState.fees.type !== 'All') {
                    filteredFees = filteredFees.filter(f => f.type === filterState.fees.type);
                }
                if (filterState.fees.term !== 'All') {
                    filteredFees = filteredFees.filter(f => f.term === filterState.fees.term);
                }

                const cardsHtml = filteredFees.map(f => {
                    const rowsHtml = f.breakdowns.map((b, i, arr) => `
                        <div class="fee-row" ${i === arr.length - 1 ? 'style="border-bottom: 1px solid var(--border-color);"' : ''}>
                            <span class="fee-row-name">${b.name}</span>
                            <div class="fee-row-val">
                                <span>${formatCurrency(b.val)}</span>
                                <div style="display: flex; gap: 8px;">
                                    <button class="icon-btn text-blue-600" onclick="alert('Edit fee item functionality coming soon!')" title="Edit"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></button>
                                    <button class="icon-btn text-red-600" style="color: #ef4444;" onclick="window.deleteFeeBreakdown('${f.form}', '${f.type}', '${f.term}', ${i})" title="Delete"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                                </div>
                            </div>
                        </div>
                    `).join('');

                    return `
                        <div class="card">
                            <div class="fee-card-header">
                                <h3 class="fee-title">${f.form} - ${f.type}</h3>
                                <span class="badge-blue">${formatCurrency(f.amount)}</span>
                            </div>
                            <p class="fee-term">${f.term}</p>
                            ${rowsHtml}
                        </div>
                    `;
                }).join('');

                return `
                <div class="feestructure-view animate-fade-in">
                    <!-- Filters -->
                    <div class="card mb-6">
                        <h3 class="card-title mb-4">Filters</h3>
                        <div class="grid grid-cols-4 gap-6">
                            <div>
                                <label class="stat-label">Form Level</label>
                                <select onchange="window.updateFilter('fees', 'form', this.value)" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #e2e8f0;">
                                    <option value="All" ${filterState.fees.form === 'All' ? 'selected' : ''}>All</option>
                                    <option value="Form I" ${filterState.fees.form === 'Form I' ? 'selected' : ''}>Form I</option>
                                    <option value="Form II" ${filterState.fees.form === 'Form II' ? 'selected' : ''}>Form II</option>
                                    <option value="Form III" ${filterState.fees.form === 'Form III' ? 'selected' : ''}>Form III</option>
                                    <option value="Form IV" ${filterState.fees.form === 'Form IV' ? 'selected' : ''}>Form IV</option>
                                    <option value="Form V" ${filterState.fees.form === 'Form V' ? 'selected' : ''}>Form V</option>
                                    <option value="Form VI" ${filterState.fees.form === 'Form VI' ? 'selected' : ''}>Form VI</option>
                                </select>
                            </div>
                            <div>
                                <label class="stat-label">Student Type</label>
                                <select onchange="window.updateFilter('fees', 'type', this.value)" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #e2e8f0;">
                                    <option value="All" ${filterState.fees.type === 'All' ? 'selected' : ''}>All</option>
                                    <option value="Day" ${filterState.fees.type === 'Day' ? 'selected' : ''}>Day</option>
                                    <option value="Boarding" ${filterState.fees.type === 'Boarding' ? 'selected' : ''}>Boarding</option>
                                </select>
                            </div>
                            <div>
                                <label class="stat-label">Term</label>
                                <select onchange="window.updateFilter('fees', 'term', this.value)" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #e2e8f0;">
                                    <option value="All" ${filterState.fees.term === 'All' ? 'selected' : ''}>All</option>
                                    <option value="Term 1" ${filterState.fees.term === 'Term 1' ? 'selected' : ''}>Term 1</option>
                                    <option value="Term 2" ${filterState.fees.term === 'Term 2' ? 'selected' : ''}>Term 2</option>
                                    <option value="Term 3" ${filterState.fees.term === 'Term 3' ? 'selected' : ''}>Term 3</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- Fee Cards Grid -->
                    <div class="grid grid-cols-2 gap-6">
                        ${cardsHtml}
                    </div>
                </div>
            `;
            }
        },
        payments: {
            title: 'School Billing',
            metaHtml: () => `
                <div style="display: flex; gap: 16px; align-items: center;">
                    <input type="text" id="payments-search" value="${filterState.payments.search}" onkeyup="window.updateFilter('payments', 'search', this.value)" placeholder="Search by student name or receipt number..." class="search-input" style="padding: 10px 16px; border-radius: 8px; border: 1px solid #e2e8f0; width: 350px;">
                    <button class="btn btn-outline" style="background-color: white; border: 1px solid #e2e8f0; padding: 10px 20px; border-radius: 8px; display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                        Filter
                    </button>
                    <button class="btn-success" onclick="window.exportToCSV(window.getCurrentState().payments, 'payments')" style="background-color: #10b981; color: white; border: none; padding: 10px 20px; border-radius: 8px; display: flex; align-items: center; gap: 8px; cursor: pointer;">
                         <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                         Export
                    </button>
                    <button class="btn btn-primary" onclick="window.openModal('add-payment-modal')" style="background-color: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        Record Payment
                    </button>
                </div>
            `,
            render: () => {
                let filteredPayments = state.payments;
                if (filterState.payments.search) {
                    const q = filterState.payments.search.toLowerCase();
                    filteredPayments = filteredPayments.filter(s => s.student.toLowerCase().includes(q) || s.no.toLowerCase().includes(q));
                }

                const totalPayments = state.payments.length;
                const totalAmount = state.payments.reduce((sum, p) => sum + p.amount, 0);
                const thisMonth = state.payments.length;

                const rowsHtml = filteredPayments.map(p => `
                    <tr>
                        <td class="font-medium">${p.no}</td>
                        <td>${p.student}</td>
                        <td class="font-medium" style="color: #16a34a;">${formatCurrency(p.amount)}</td>
                        <td><span class="badge" style="${p.method.toLowerCase() === 'cash' ? 'background:#e2e8f0; color:#475569;' : (p.method.toLowerCase() === 'bank transfer' || p.method.toLowerCase() === 'bank' ? 'background:#e0f2fe; color:#0369a1;' : 'background:#dbeafe; color:#1e40af;')}">${p.method}</span></td>
                        <td>${p.term}</td>
                        <td>${p.date}</td>
                        <td>
                            <div style="display: flex; gap: 12px; align-items: center;">
                                <button onclick="window.exportToCSV([window.getCurrentState().payments.find(x => x.no === '${p.no}')], '${p.no}_Receipt')" style="background: none; border: none; color: #3b82f6; text-decoration: none; display: flex; align-items: center; gap: 4px; font-weight: 500; cursor: pointer; padding: 0;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg> Receipt</button>
                                <button onclick="window.deletePayment('${p.no}')" class="icon-btn text-red-600" style="color: #ef4444; padding: 0;" title="Delete"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                            </div>
                        </td>
                    </tr>
                `).join('');

                return `
                <div class="payments-view animate-fade-in">
                    <!-- Metrics Row -->
                    <div class="grid grid-cols-4 gap-6 mb-6">
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">Total Payments</p>
                            <h3 class="text-2xl font-bold">${totalPayments}</h3>
                        </div>
                        <div class="card p-6 border rounded-xl bg-white shadow-sm" style="grid-column: span 2;">
                            <p class="text-sm text-gray-500 mb-2">Total Amount</p>
                            <h3 class="text-2xl font-bold">${formatCurrency(totalAmount)}</h3>
                        </div>
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">This Month</p>
                            <h3 class="text-2xl font-bold">${thisMonth}</h3>
                        </div>
                    </div>

                    <!-- Payments Table -->
                    <div class="card data-table-container p-0">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Receipt No.</th>
                                    <th>Student Name</th>
                                    <th>Amount</th>
                                    <th>Payment Method</th>
                                    <th>Term</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
            }
        },
        invoices: {
            title: 'School Billing',
            metaHtml: () => `
                <div style="display: flex; gap: 16px; align-items: center;">
                    <input type="text" id="invoices-search" value="${filterState.invoices.search}" onkeyup="window.updateFilter('invoices', 'search', this.value)" placeholder="Search by student or invoice number..." class="search-input" style="padding: 10px 16px; border-radius: 8px; border: 1px solid #e2e8f0; width: 350px;">
                    <select onchange="window.updateFilter('invoices', 'filter', this.value)" style="padding: 10px 16px; border-radius: 8px; border: 1px solid #e2e8f0; background: white; cursor: pointer;">
                        <option value="All Statuses" ${filterState.invoices.filter === 'All Statuses' ? 'selected' : ''}>All Statuses</option>
                        <option value="Paid" ${filterState.invoices.filter === 'Paid' ? 'selected' : ''}>Paid</option>
                        <option value="Pending" ${filterState.invoices.filter === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Partial" ${filterState.invoices.filter === 'Partial' ? 'selected' : ''}>Partial</option>
                    </select>
                    <button class="btn btn-primary" onclick="window.openModal('add-invoice-modal')" style="background-color: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px;">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        Generate Invoice
                    </button>
                </div>
             `,
            render: () => {
                let filteredInvoices = state.invoices;
                if (filterState.invoices.search) {
                    const q = filterState.invoices.search.toLowerCase();
                    filteredInvoices = filteredInvoices.filter(s => s.student.toLowerCase().includes(q) || s.no.toLowerCase().includes(q));
                }
                if (filterState.invoices.filter !== 'All Statuses') {
                    filteredInvoices = filteredInvoices.filter(s => s.status.toLowerCase() === filterState.invoices.filter.toLowerCase());
                }

                const totalInvoices = state.invoices.length;
                const paidCount = state.invoices.filter(i => i.status.toLowerCase() === 'paid').length;
                const partialCount = state.invoices.filter(i => i.status.toLowerCase() === 'partial').length;
                const pendingCount = state.invoices.filter(i => i.status.toLowerCase() === 'pending').length;

                const cardsHtml = filteredInvoices.map(inv => {
                    const rowsHtml = inv.breakdowns.map((b, i, arr) => `
                        <div class="fee-row" ${i === arr.length - 1 ? 'style="border-bottom: 1px solid #e2e8f0; padding-bottom: 16px;"' : ''}><span style="color: #64748b;">${b.name}</span><span>${formatCurrency(b.val)}</span></div>
                    `).join('');

                    return `
                        <div class="card" style="padding: 24px;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                                <div>
                                    <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 4px;">${inv.no}</h3>
                                    <p style="color: #64748b; font-size: 14px; margin-bottom: 4px;">${inv.student}</p>
                                    <p style="color: #94a3b8; font-size: 13px;">${inv.form} • ${inv.term}</p>
                                </div>
                                <span class="badge ${getBadgeStyle(inv.status)}">${inv.status}</span>
                            </div>

                            <div style="margin: 20px 0;">
                                ${rowsHtml}
                            </div>

                            <div style="margin-bottom: 24px;">
                                <div style="display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 12px; font-size: 16px;">
                                    <span>Total Amount:</span><span>${formatCurrency(inv.amount)}</span>
                                </div>
                                <div style="display: flex; justify-content: space-between; color: #16a34a; margin-bottom: 8px; font-size: 14px;">
                                    <span>Paid:</span><span>${formatCurrency(inv.paid)}</span>
                                </div>
                                <div style="display: flex; justify-content: space-between; color: #ef4444; margin-bottom: 8px; font-size: 14px;">
                                    <span>Balance:</span><span>${formatCurrency(inv.balance)}</span>
                                </div>
                                <div style="display: flex; justify-content: space-between; color: #64748b; font-size: 14px;">
                                    <span>Due Date:</span><span>${inv.due}</span>
                                </div>
                            </div>

                            <div style="display: flex; gap: 12px;">
                                <button class="btn btn-outline" onclick="window.viewInvoice('${inv.no}')" style="flex: 1; padding: 10px; border-radius: 8px; border: 1px solid #e2e8f0; background: white; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 8px;">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg> View
                                </button>
                                <button class="btn btn-outline" onclick="window.exportToCSV([window.getCurrentState().invoices.find(x => x.no === '${inv.no}')], '${inv.no}_Invoice')" style="flex: 1; padding: 10px; border-radius: 8px; border: 1px solid #e2e8f0; background: white; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 8px;">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg> Download
                                </button>
                                <button onclick="window.simulateSend()" class="btn ${inv.status.toLowerCase() === 'paid' ? '' : 'btn-primary'}" style="flex: 1; padding: 10px; border-radius: 8px; border: none; background: ${inv.status.toLowerCase() === 'paid' ? '#3b82f6' : '#3b82f6'}; color: white; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 8px; ${inv.status.toLowerCase() === 'paid' ? 'opacity: 0.8;' : ''}">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg> Send
                                </button>
                            </div>
                        </div>
                    `;
                }).join('');

                return `
                 <div class="invoices-view animate-fade-in">
                    <!-- Metrics Row -->
                    <div class="grid grid-cols-4 gap-6 mb-6">
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">Total Invoices</p>
                            <h3 class="text-2xl font-bold">${totalInvoices}</h3>
                        </div>
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">Paid</p>
                            <h3 class="text-2xl font-bold text-green-600">${paidCount}</h3>
                        </div>
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">Partial</p>
                            <h3 class="text-2xl font-bold text-orange-600">${partialCount}</h3>
                        </div>
                        <div class="card p-6 border rounded-xl bg-white shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">Pending</p>
                            <h3 class="text-2xl font-bold text-red-600">${pendingCount}</h3>
                        </div>
                    </div>

                    <!-- Invoices Grid -->
                    <div class="grid grid-cols-2 gap-6">
                        ${cardsHtml}
                    </div>
                 </div>
             `;
            }
        }
    };

    let currentViewId = 'dashboard';
    window.getCurrentState = () => state;

    window.updateFilter = function (viewId, key, value) {
        filterState[viewId][key] = value;
        loadView(viewId, true); // reload view but try to maintain focus if needed
    };

    function loadView(viewId, noFocusSteal = false) {
        currentViewId = viewId;
        // Update active nav state
        navItems.forEach(item => item.classList.remove('active'));
        const activeItem = document.querySelector(`.nav-item[data-view="${viewId}"]`);
        if (activeItem) activeItem.classList.add('active');

        // Render header and content
        const viewData = views[viewId];
        if (viewData) {
            // Need a tiny timeout to allow typing to feel smooth. In a real app we'd use React/Vue or diffing to not lose input focus
            if (!noFocusSteal) {
                dynamicHeader.innerHTML = `
                    <div class="header-title">
                        <h2>\${viewData.title}</h2>
                    </div>
                    \${typeof viewData.metaHtml === 'function' ? viewData.metaHtml() : (viewData.metaHtml || '')}
                `;
            }
            viewContainer.innerHTML = viewData.render();
        }
    }

    // Add event listeners to nav items
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = item.getAttribute('data-view');
            // update hash without scrolling
            history.pushState(null, null, `#${viewId}`);
            loadView(viewId);
        });
    });

    // Initial load based on hash or default to dashboard
    const initialView = window.location.hash.replace('#', '') || 'dashboard';
    loadView(initialView);

    // Handle back button
    window.addEventListener('popstate', () => {
        const viewId = window.location.hash.replace('#', '') || 'dashboard';
        loadView(viewId);
    });
});
