(function() {
            // ----- default checklist items (same for every case) -----
            const DEFAULT_CHECKLIST = [
                "Confirm court location and time",
                "Gather all documents",
                "Contact witnesses",
                "Prepare statement",
                "Dress appropriately",
                "Arrive at least 30 minutes early"
            ];

            // ----- localStorage key -----
            const STORAGE_KEY = 'courtDates';

            // ----- sample data if empty -----
            const sampleDates = [
                {
                    id: 'sample1',
                    caseName: 'Smith vs. Jones',
                    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days later
                    location: 'High Court, Room 201',
                    notes: 'Civil case, Judge Roberts',
                    checklist: DEFAULT_CHECKLIST.map(text => ({ text, checked: false }))
                },
                {
                    id: 'sample2',
                    caseName: 'Traffic violation',
                    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days later
                    location: 'Magistrate Court',
                    notes: 'Bring driver’s license',
                    checklist: DEFAULT_CHECKLIST.map(text => ({ text, checked: false }))
                }
            ];

            // ----- state -----
            let courtDates = [];

            // ----- DOM elements -----
            const container = document.getElementById('datesContainer');
            const caseNameInput = document.getElementById('caseName');
            const caseDateInput = document.getElementById('caseDate');
            const locationInput = document.getElementById('location');
            const notesInput = document.getElementById('notes');
            const addBtn = document.getElementById('addBtn');

            // ----- helper: format date to local string (without seconds) -----
            function formatDate(date) {
                const d = new Date(date);
                const y = d.getFullYear();
                const m = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                const hh = String(d.getHours()).padStart(2, '0');
                const mm = String(d.getMinutes()).padStart(2, '0');
                return `${y}-${m}-${day} ${hh}:${mm}`;
            }

            // ----- get countdown string -----
            function getCountdown(date) {
                const now = new Date();
                const due = new Date(date);
                const diffMs = due - now;
                const diffSec = Math.floor(diffMs / 1000);
                const absSec = Math.abs(diffSec);

                const days = Math.floor(absSec / 86400);
                const hours = Math.floor((absSec % 86400) / 3600);
                const minutes = Math.floor((absSec % 3600) / 60);

                if (diffSec <= 0) {
                    return { text: `OVERDUE (${days}d ${hours}h ago)`, urgent: true };
                }
                if (days === 0 && hours < 24) {
                    return { text: `TODAY! (${hours}h ${minutes}m)`, urgent: true };
                }
                return { text: `${days}d ${hours}h remaining`, urgent: false };
            }

            // ----- load from localStorage or use samples -----
            function loadFromStorage() {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    try {
                        courtDates = JSON.parse(stored);
                        // ensure each item has checklist (in case of old data)
                        courtDates = courtDates.map(cd => {
                            if (!cd.checklist) {
                                cd.checklist = DEFAULT_CHECKLIST.map(text => ({ text, checked: false }));
                            }
                            return cd;
                        });
                    } catch (e) {
                        courtDates = sampleDates.map(cd => ({
                            ...cd,
                            checklist: cd.checklist || DEFAULT_CHECKLIST.map(text => ({ text, checked: false }))
                        }));
                    }
                } else {
                    courtDates = sampleDates.map(cd => ({
                        ...cd,
                        checklist: cd.checklist || DEFAULT_CHECKLIST.map(text => ({ text, checked: false }))
                    }));
                }
                saveToStorage();
            }

            function saveToStorage() {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(courtDates));
            }

            // ----- render all court dates -----
            function render() {
                if (courtDates.length === 0) {
                    container.innerHTML = `<div class="empty-message">⚖️ No upcoming court dates. Add one above.</div>`;
                    return;
                }

                // sort by date (closest first)
                const sorted = [...courtDates].sort((a, b) => new Date(a.date) - new Date(b.date));

                let html = '';
                sorted.forEach(cd => {
                    const countdown = getCountdown(cd.date);
                    const countdownClass = countdown.urgent ? 'countdown urgent' : 'countdown';
                    const formattedDate = formatDate(cd.date);

                    // build checklist html
                    let checklistHtml = '';
                    cd.checklist.forEach((item, idx) => {
                        const itemId = `check-${cd.id}-${idx}`;
                        checklistHtml += `
                            <div class="checklist-item">
                                <input type="checkbox" id="${itemId}" data-caseid="${cd.id}" data-itemidx="${idx}" ${item.checked ? 'checked' : ''}>
                                <label for="${itemId}">${escapeHtml(item.text)}</label>
                            </div>
                        `;
                    });

                    html += `
                        <div class="date-card" data-id="${cd.id}">
                            <div class="card-header">
                                <span class="case-name">${escapeHtml(cd.caseName)}</span>
                                <span class="date-badge">${escapeHtml(formattedDate)}</span>
                            </div>
                            <div class="details">
                                <div>${escapeHtml(cd.location || '—')}</div>
                                ${cd.notes ? `<div>${escapeHtml(cd.notes)}</div>` : ''}
                            </div>
                            <div class="${countdownClass}">${countdown.text}</div>
                            <div class="checklist-title">preparation checklist</div>
                            <div class="checklist" data-caseid="${cd.id}">
                                ${checklistHtml}
                            </div>
                            <div class="card-footer">
                                <button class="delete-btn small" data-id="${cd.id}">✕ remove</button>
                            </div>
                        </div>
                    `;
                });
                container.innerHTML = html;

                // attach event listeners to checkboxes and delete buttons
                document.querySelectorAll('.checklist input[type="checkbox"]').forEach(cb => {
                    cb.addEventListener('change', handleCheckboxChange);
                });
                document.querySelectorAll('.delete-btn').forEach(btn => {
                    btn.addEventListener('click', handleDelete);
                });
            }

            // simple escape
            function escapeHtml(unsafe) {
                if (!unsafe) return '';
                return unsafe
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
            }

            // ----- handle checkbox toggle -----
            function handleCheckboxChange(e) {
                const cb = e.target;
                const caseId = cb.dataset.caseid;
                const itemIdx = parseInt(cb.dataset.itemidx, 10);
                const checked = cb.checked;

                const caseObj = courtDates.find(c => c.id === caseId);
                if (caseObj && caseObj.checklist && caseObj.checklist[itemIdx]) {
                    caseObj.checklist[itemIdx].checked = checked;
                    saveToStorage();
                }
            }

            // ----- handle delete -----
            function handleDelete(e) {
                const id = e.target.dataset.id;
                courtDates = courtDates.filter(c => c.id !== id);
                saveToStorage();
                render();
            }

            // ----- add new court date -----
            function addCourtDate() {
                const caseName = caseNameInput.value.trim();
                const dateStr = caseDateInput.value;
                const location = locationInput.value.trim();
                const notes = notesInput.value.trim();

                if (!caseName) {
                    alert('Please enter a case name.');
                    return;
                }
                if (!dateStr) {
                    alert('Please select a date and time.');
                    return;
                }

                // generate unique id
                const id = 'date_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);

                const newDate = {
                    id: id,
                    caseName: caseName,
                    date: new Date(dateStr).toISOString(),
                    location: location || '',
                    notes: notes || '',
                    checklist: DEFAULT_CHECKLIST.map(text => ({ text, checked: false }))
                };

                courtDates.push(newDate);
                saveToStorage();
                render();

                // clear form
                caseNameInput.value = '';
                caseDateInput.value = '';
                locationInput.value = '';
                notesInput.value = '';
            }

            // ----- initial load and render -----
            loadFromStorage();
            render();

            // ----- event listeners -----
            addBtn.addEventListener('click', addCourtDate);

            // optional: allow enter key in inputs
            [caseNameInput, caseDateInput, locationInput, notesInput].forEach(input => {
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        addCourtDate();
                    }
                });
            });

            // set default date to tomorrow at 9am (for convenience)
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(9, 0, 0, 0);
            const y = tomorrow.getFullYear();
            const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
            const d = String(tomorrow.getDate()).padStart(2, '0');
            const hh = String(tomorrow.getHours()).padStart(2, '0');
            const mm = String(tomorrow.getMinutes()).padStart(2, '0');
            caseDateInput.value = `${y}-${m}-${d}T${hh}:${mm}`;
        })();