document.addEventListener('DOMContentLoaded', function () {
    const modalOverlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const eventForm = document.getElementById('event-form');
    const eventIdInput = document.getElementById('event-id');
    const titleInput = document.getElementById('title');
    const descriptionInput = document.getElementById('description');
    const startInput = document.getElementById('start');
    const endInput = document.getElementById('end');
    const categorySelect = document.getElementById('category');
    const colorInput = document.getElementById('color');
    const btnAdd = document.getElementById('btn-add');
    const btnClose = document.getElementById('btn-close');
    const btnCancel = document.getElementById('btn-cancel');
    const btnDelete = document.getElementById('btn-delete');

    const CATEGORY_COLORS = {
        '업무': '#3788d8',
        '개인': '#28a745',
        '기타': '#ffc107',
    };

    // FullCalendar 초기화
    const calendarEl = document.getElementById('calendar');
    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        locale: 'ko',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,listWeek',
        },
        buttonText: {
            today: '오늘',
            month: '월',
            week: '주',
            list: '목록',
        },
        selectable: true,
        editable: false,
        eventDisplay: 'block',
        dayMaxEvents: 3,
        events: fetchEvents,
        dateClick: function (info) {
            openModal(null, info.dateStr);
        },
        eventClick: function (info) {
            openModalForEdit(info.event);
        },
    });
    calendar.render();

    // 이벤트 가져오기
    async function fetchEvents(fetchInfo, successCallback, failureCallback) {
        try {
            const res = await fetch('/api/events');
            const data = await res.json();
            successCallback(data);
        } catch (err) {
            failureCallback(err);
        }
    }

    // 모달 열기 (새 일정)
    function openModal(eventData, dateStr) {
        eventForm.reset();
        eventIdInput.value = '';
        modalTitle.textContent = '새 일정 추가';
        btnDelete.classList.add('hidden');

        if (dateStr) {
            startInput.value = dateStr + 'T09:00';
            endInput.value = dateStr + 'T10:00';
        }

        categorySelect.value = '기타';
        colorInput.value = CATEGORY_COLORS['기타'];
        modalOverlay.classList.remove('hidden');
        titleInput.focus();
    }

    // 모달 열기 (수정)
    function openModalForEdit(event) {
        modalTitle.textContent = '일정 수정';
        eventIdInput.value = event.id;
        titleInput.value = event.title;
        descriptionInput.value = event.extendedProps.description || '';

        const startLocal = toLocalDatetime(event.start);
        const endLocal = event.end ? toLocalDatetime(event.end) : startLocal;
        startInput.value = startLocal;
        endInput.value = endLocal;

        categorySelect.value = event.extendedProps.category || '기타';
        colorInput.value = event.backgroundColor || CATEGORY_COLORS['기타'];

        btnDelete.classList.remove('hidden');
        modalOverlay.classList.remove('hidden');
        titleInput.focus();
    }

    function toLocalDatetime(date) {
        const d = new Date(date);
        const offset = d.getTimezoneOffset();
        const local = new Date(d.getTime() - offset * 60000);
        return local.toISOString().slice(0, 16);
    }

    // 모달 닫기
    function closeModal() {
        modalOverlay.classList.add('hidden');
    }

    btnAdd.addEventListener('click', function () {
        openModal(null, new Date().toISOString().slice(0, 10));
    });
    btnClose.addEventListener('click', closeModal);
    btnCancel.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', function (e) {
        if (e.target === modalOverlay) closeModal();
    });

    // 카테고리 변경 시 색상 연동
    categorySelect.addEventListener('change', function () {
        const cat = categorySelect.value;
        if (CATEGORY_COLORS[cat]) {
            colorInput.value = CATEGORY_COLORS[cat];
        }
    });

    // 폼 제출 (추가 / 수정)
    eventForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const payload = {
            title: titleInput.value.trim(),
            description: descriptionInput.value.trim(),
            start: startInput.value,
            end: endInput.value,
            color: colorInput.value,
            category: categorySelect.value,
        };

        if (!payload.title) return;

        const id = eventIdInput.value;

        try {
            if (id) {
                await fetch('/api/events/' + id, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
            } else {
                await fetch('/api/events', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
            }
            calendar.refetchEvents();
            closeModal();
        } catch (err) {
            alert('저장에 실패했습니다.');
        }
    });

    // 삭제
    btnDelete.addEventListener('click', async function () {
        const id = eventIdInput.value;
        if (!id) return;
        if (!confirm('이 일정을 삭제하시겠습니까?')) return;

        try {
            await fetch('/api/events/' + id, { method: 'DELETE' });
            calendar.refetchEvents();
            closeModal();
        } catch (err) {
            alert('삭제에 실패했습니다.');
        }
    });
});
