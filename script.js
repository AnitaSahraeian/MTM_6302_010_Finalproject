// Application State
let events = [];

// DOM Element References
const eventForm = document.getElementById('event-form');
const eventIdInput = document.getElementById('event-id');
const titleInput = document.getElementById('event-title');
const dateInput = document.getElementById('event-date');
const categoryInput = document.getElementById('event-category');
const descriptionInput = document.getElementById('event-description');
const formHeading = document.getElementById('form-heading');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

const searchInput = document.getElementById('search-input');
const filterCategory = document.getElementById('filter-category');
const eventsGrid = document.getElementById('events-grid');

document.addEventListener('DOMContentLoaded', () => {
  loadEventsFromStorage();
  renderEvents();


  eventForm.addEventListener('submit', handleFormSubmit);
  searchInput.addEventListener('input', renderEvents);
  filterCategory.addEventListener('change', renderEvents);
  cancelEditBtn.addEventListener('click', resetForm);
});


function loadEventsFromStorage() {
  const storedData = localStorage.getItem('community_events');
  let parsedData = null;

  try {
    parsedData = storedData ? JSON.parse(storedData) : null;
  } catch (e) {
    parsedData = null;
  }

  if (parsedData && Array.isArray(parsedData) && parsedData.length > 0) {
    events = parsedData;
  } else {
    events = [
      {
        id: '1',
        title: 'Park Cleanup Drive',
        date: '2026-08-15',
        category: 'Environment',
        description: 'Community park tidying up project.',
        status: 'Active'
      },
      {
        id: '2',
        title: 'Tech Workshop 2026',
        date: '2026-08-20',
        category: 'Education',
        description: 'Introductory coding workshop.',
        status: 'Completed'
      }
    ];
    saveEventsToStorage();
  }
}

function saveEventsToStorage() {
  localStorage.setItem('community_events', JSON.stringify(events));
}


function formatDate(dateString) {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('en-US', options);
}

function renderEvents() {
  eventsGrid.innerHTML = '';

  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedCategory = filterCategory.value;

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm) ||
       event.description.toLowerCase().includes(searchTerm);
    
    const matchesCategory = selectedCategory === 'All' || 
         selectedCategory === '[ All Categories ]' || 
        selectedCategory === '' || 
       event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (filteredEvents.length === 0) {
    eventsGrid.innerHTML = `
      <div class="col-12 text-muted">
        <p class="fs-6">No events found matching your criteria.</p>
      </div>`;
    return;
  }

  filteredEvents.forEach(event => {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4';

    col.innerHTML = `
      <div class="card h-100 shadow-sm event-card">
        <div class="card-body d-flex flex-column justify-content-between">
          <div>
            <h3 class="h5 card-title text-primary">${escapeHTML(event.title)}</h3>
            <p class="card-text mb-1"><strong>Date :</strong> ${formatDate(event.date)}</p>
            <p class="card-text mb-1"><strong>Category :</strong> ${escapeHTML(event.category)}</p>
            <p class="card-text mb-2"><strong>Description :</strong> ${escapeHTML(event.description)}</p>
            <div class="mb-3">
              <label class="form-label me-2"><strong>Status :</strong></label>
              <select class="form-select form-select-sm status-select" onchange="updateEventStatus('${event.id}', this.value)">
                <option value="Active" ${event.status === 'Active' ? 'selected' : ''}>Active</option>
                <option value="Completed" ${event.status === 'Completed' ? 'selected' : ''}>Completed</option>
                <option value="Cancelled" ${event.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
              </select>
            </div>
          </div>
          <div class="d-flex justify-content-between align-items-center pt-2 border-top">
            <button class="btn btn-outline-primary btn-sm" onclick="editEvent('${event.id}')">
              <i class="fa-solid fa-pen-to-square me-1"></i> Edit
            </button>
            <button class="btn btn-outline-danger btn-sm" onclick="deleteEvent('${event.id}')">
              <i class="fa-solid fa-trash me-1"></i> Delete
            </button>
          </div>
        </div>
      </div>
    `;

    eventsGrid.appendChild(col);
  });
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

function handleFormSubmit(e) {
  e.preventDefault();

  const id = eventIdInput.value;
  const title = titleInput.value.trim();
  const date = dateInput.value;
  const category = categoryInput.value;
  const description = descriptionInput.value.trim();

  if (!title || !date || !category || !description) return;

  if (id) {
    const index = events.findIndex(e => e.id === id);
    if (index !== -1) {
      events[index].title = title;
      events[index].date = date;
      events[index].category = category;
      events[index].description = description;
    }
  } else {
    const newEvent = {
      id: Date.now().toString(),
      title,
      date,
      category,
      description,
      status: 'Active'
    };
    events.push(newEvent);
  }

  saveEventsToStorage();
  renderEvents();
  resetForm();
}

function editEvent(id) {
  const event = events.find(e => e.id === id);
  if (!event) return;

  eventIdInput.value = event.id;
  titleInput.value = event.title;
  dateInput.value = event.date;
  categoryInput.value = event.category;
  descriptionInput.value = event.description;

  formHeading.textContent = 'EDIT EVENT';
  submitBtn.textContent = '[ Update Event ]';
  cancelEditBtn.classList.remove('d-none');
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteEvent(id) {
  if (confirm('Are you sure you want to delete this event?')) {
    events = events.filter(e => e.id !== id);
    saveEventsToStorage();
    renderEvents();
  }
}

function updateEventStatus(id, newStatus) {
  const event = events.find(e => e.id === id);
  if (event) {
    event.status = newStatus;
    saveEventsToStorage();
  }
}

function resetForm() {
  eventIdInput.value = '';
  eventForm.reset();
  formHeading.textContent = 'ADD NEW EVENT';
  submitBtn.textContent = '[ Submit Event ]';
  cancelEditBtn.classList.add('d-none');
}