/* ===== INTRO ===== */
(function () {
    const intro     = document.getElementById('intro');
    const particles = document.getElementById('introParticles');

    // Generate floating particles
    const colors = ['#3b82f6', '#8b5cf6', '#34d399', '#f59e0b', '#ec4899', '#06b6d4'];
    for (let i = 0; i < 28; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 10 + 4;
        p.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${Math.random() * 100}%;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            animation-duration: ${Math.random() * 5 + 4}s;
            animation-delay: ${Math.random() * 3}s;
        `;
        particles.appendChild(p);
    }

    // Hide intro after 2.6s then trigger page reveal
    setTimeout(() => {
        intro.classList.add('hide');
        setTimeout(() => {
            intro.style.display = 'none';
            triggerReveal();
        }, 700);
    }, 2600);
})();

/* ===== SCROLL REVEAL ===== */
function triggerReveal() {
    const els = document.querySelectorAll('.reveal');
    // Use IntersectionObserver for scroll-based reveal
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
                observer.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });

    els.forEach(el => observer.observe(el));
}

/* ===== BUTTON RIPPLE ===== */
document.addEventListener('click', function (e) {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.cssText = `
        width: ${size}px; height: ${size}px;
        left: ${e.clientX - rect.left - size / 2}px;
        top:  ${e.clientY - rect.top  - size / 2}px;
    `;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
});

/* ===== TOAST ===== */
let toastTimer = null;
function showToast(msg, type = 'success') {
    const toast = document.getElementById('toast');
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.className = `toast-${type}`;
    toast.innerHTML = `<span>${icons[type]}</span> ${msg}`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ===== COUNT-UP ANIMATION ===== */
function animateCount(el, target, isFloat = false) {
    const start    = 0;
    const duration = 600;
    const startTime = performance.now();

    function update(now) {
        const elapsed  = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease     = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const current  = start + (target - start) * ease;
        el.textContent = isFloat ? current.toFixed(1) + '%' : Math.round(current);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

/* ===== SUBJECTS ===== */
// Subject definitions — easy to update names here
const SUBJECTS = [
    { id: 's1', name: 'Math' },
    { id: 's2', name: 'Science' },
    { id: 's3', name: 'English' },
    { id: 's4', name: 'Arabic' },
    { id: 's5', name: 'History' },
    { id: 's6', name: 'Geography' },
];

const MAX_PER_SUBJECT = 100;
const MAX_TOTAL = SUBJECTS.length * MAX_PER_SUBJECT; // 600

let students = JSON.parse(localStorage.getItem('students')) || [];

displayStudents();

/* ===== ADD STUDENT ===== */
function addStudent() {
    const name = document.getElementById('name').value.trim();

    if (!name) {
        showAlert("Please enter the student name.");
        return;
    }

    const scores = [];
    for (const subj of SUBJECTS) {
        const raw = document.getElementById(subj.id).value;
        if (raw === '') {
            showAlert(`Please enter a score for ${subj.name}.`);
            return;
        }
        const val = Number(raw);
        if (isNaN(val) || val < 0 || val > MAX_PER_SUBJECT) {
            showAlert(`${subj.name} score must be between 0 and ${MAX_PER_SUBJECT}.`);
            return;
        }
        scores.push(val);
    }

    const total      = scores.reduce((a, b) => a + b, 0);
    const percentage = ((total / MAX_TOTAL) * 100).toFixed(2);
    const result     = percentage >= 50 ? 'Pass' : 'Fail';

    const student = { name, total, percentage, result };
    SUBJECTS.forEach((subj, i) => { student[subj.id] = scores[i]; });

    students.push(student);
    saveStudents();
    clearForm();
    displayStudents();
    showToast(`${name} added successfully! 🎉`, 'success');
}

/* ===== CLEAR FORM ===== */
function clearForm() {
    document.getElementById('name').value = '';
    SUBJECTS.forEach(subj => { document.getElementById(subj.id).value = ''; });
    document.getElementById('name').focus();
}

/* ===== SAVE ===== */
function saveStudents() {
    localStorage.setItem('students', JSON.stringify(students));
}

/* ===== DISPLAY ===== */
function displayStudents() {
    const filter = document.getElementById('filter').value;
    const sort   = document.getElementById('sort').value;

    // Stats with count-up
    const passCount = students.filter(s => s.result === 'Pass').length;
    const failCount = students.filter(s => s.result === 'Fail').length;
    const avgPct    = students.length
        ? (students.reduce((a, s) => a + Number(s.percentage), 0) / students.length).toFixed(1)
        : null;

    const elTotal = document.getElementById('statTotal');
    const elPass  = document.getElementById('statPass');
    const elFail  = document.getElementById('statFail');
    const elAvg   = document.getElementById('statAvg');

    animateCount(elTotal, students.length);
    animateCount(elPass,  passCount);
    animateCount(elFail,  failCount);
    if (avgPct !== null) {
        animateCount(elAvg, parseFloat(avgPct), true);
    } else {
        elAvg.textContent = '—';
    }

    // Pop animation on stat cards
    [elTotal, elPass, elFail, elAvg].forEach(el => {
        el.classList.remove('pop');
        void el.offsetWidth; // reflow
        el.classList.add('pop');
    });

    // Filter
    let list = students.filter(s => {
        if (filter === 'all') return true;
        return s.result.toLowerCase() === filter;
    });

    // Sort
    if (sort === 'name') {
        list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
        list.sort((a, b) => b.percentage - a.percentage);
    }

    // Render
    const tbody    = document.getElementById('tableBody');
    const emptyMsg = document.getElementById('emptyMsg');
    tbody.innerHTML = '';

    if (list.length === 0) {
        emptyMsg.style.display = 'block';
        return;
    }
    emptyMsg.style.display = 'none';

    list.forEach((s, displayIndex) => {
        const realIndex = students.indexOf(s);
        const pct       = Number(s.percentage);
        const pctClass  = pct >= 75 ? 'pct-high' : pct >= 50 ? 'pct-mid' : 'pct-low';

        const subjectCells = SUBJECTS.map(subj => `<td>${s[subj.id]}</td>`).join('');

        const tr = document.createElement('tr');
        tr.className = `${s.result === 'Pass' ? 'row-pass' : 'row-fail'} row-animate`;
        tr.style.animationDelay = `${displayIndex * 0.05}s`;
        tr.innerHTML = `
            <td>${displayIndex + 1}</td>
            <td>${escapeHtml(s.name)}</td>
            ${subjectCells}
            <td class="col-total">${s.total}</td>
            <td class="col-pct ${pctClass}">${s.percentage}%</td>
            <td><span class="badge ${s.result === 'Pass' ? 'badge-pass' : 'badge-fail'}">
                ${s.result === 'Pass' ? '✅' : '❌'} ${s.result}
            </span></td>
            <td>
                <button class="btn-edit"   onclick="editStudent(${realIndex})">✏️ Edit</button>
                <button class="btn-delete" onclick="deleteStudent(${realIndex})">🗑️ Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

/* ===== EDIT ===== */
function editStudent(index) {
    const s = students[index];
    document.getElementById('name').value = s.name;
    SUBJECTS.forEach(subj => { document.getElementById(subj.id).value = s[subj.id]; });

    students.splice(index, 1);
    saveStudents();
    displayStudents();

    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
}

/* ===== DELETE ===== */
function deleteStudent(index) {
    if (confirm(`Delete "${students[index].name}"?`)) {
        const name = students[index].name;
        students.splice(index, 1);
        saveStudents();
        displayStudents();
        showToast(`${name} deleted.`, 'info');
    }
}

/* ===== DOWNLOAD CSV ===== */
function downloadCSV() {
    if (students.length === 0) {
        showAlert("No students to download!");
        return;
    }

    const headers = ['Name', ...SUBJECTS.map(s => s.name), 'Total', 'Percentage', 'Result'];
    let csv = headers.join(',') + '\n';

    students.forEach(s => {
        const row = [
            `"${s.name}"`,
            ...SUBJECTS.map(subj => s[subj.id]),
            s.total,
            s.percentage + '%',
            s.result
        ];
        csv += row.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'students_scores.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('CSV downloaded successfully! ⬇️', 'success');
}

/* ===== HELPERS ===== */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

function showAlert(msg) {
    showToast(msg, 'error');
    // Shake the first empty input
    const ids = ['name', ...SUBJECTS.map(s => s.id)];
    for (const id of ids) {
        const el = document.getElementById(id);
        if (!el.value) {
            el.classList.remove('shake');
            void el.offsetWidth;
            el.classList.add('shake');
            setTimeout(() => el.classList.remove('shake'), 500);
            el.focus();
            break;
        }
    }
}
