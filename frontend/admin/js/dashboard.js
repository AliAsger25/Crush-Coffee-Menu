const API_BASE_URL = '/api';
let token = localStorage.getItem('adminToken');

// State
let categories = [];
let dishes = [];

// DOM Elements
const views = document.querySelectorAll('.view-section');
const navLinks = document.querySelectorAll('.nav-links a');
const logoutBtn = document.getElementById('logoutBtn');

// Auth Check
if (!token) {
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    loadData();

    // Sidebar Toggle Logic
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const closeSidebar = document.getElementById('closeSidebar');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.add('open');
        });
    }

    if (closeSidebar) {
        closeSidebar.addEventListener('click', () => {
            sidebar.classList.remove('open');
        });
    }

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('adminToken');
        window.location.href = 'login.html';
    });

    // Search Logic
    const adminDishSearch = document.getElementById('adminDishSearch');
    if (adminDishSearch) {
        adminDishSearch.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#dishesTableBody tr');
            rows.forEach(row => {
                const name = row.children[1]?.textContent.toLowerCase() || '';
                const category = row.children[2]?.textContent.toLowerCase() || '';
                if (name.includes(searchTerm) || category.includes(searchTerm)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }

    const adminCategorySearch = document.getElementById('adminCategorySearch');
    if (adminCategorySearch) {
        adminCategorySearch.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#categoriesTableBody tr');
            rows.forEach(row => {
                const name = row.children[0]?.textContent.toLowerCase() || '';
                if (name.includes(searchTerm)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }
});

// --- Navigation ---
function setupNavigation() {
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = e.target.closest('a').dataset.view;
            
            // Update active link
            navLinks.forEach(l => l.classList.remove('active'));
            e.target.closest('a').classList.add('active');

            // Update view
            views.forEach(v => v.classList.remove('active'));
            document.getElementById(`${viewId}View`).classList.add('active');
        });
    });
}

// --- Data Loading ---
async function loadData() {
    try {
        const [catRes, dishRes] = await Promise.all([
            fetch(`${API_BASE_URL}/categories`),
            fetch(`${API_BASE_URL}/dishes`)
        ]);

        if (catRes.status === 401 || dishRes.status === 401) {
            logoutBtn.click();
            return;
        }

        categories = await catRes.json();
        dishes = await dishRes.json();

        renderCategories();
        renderDishes();
        populateCategoryDropdown();
    } catch (error) {
        console.error('Error loading data:', error);
        alert('Error loading data. Check console.');
    }
}

// --- Categories Management ---
function renderCategories() {
    const tbody = document.getElementById('categoriesTableBody');
    tbody.innerHTML = '';

    categories.forEach(cat => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${cat.name}</td>
            <td>${cat.orderIndex}</td>
            <td class="action-btns">
                <button class="btn-edit" onclick='editCategory(${JSON.stringify(cat)})'><i class='bx bx-edit'></i></button>
                <button class="btn-delete" onclick='deleteCategory("${cat._id}")'><i class='bx bx-trash'></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openCategoryModal() {
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryModalTitle').textContent = 'Add Category';
    document.getElementById('categoryModal').classList.add('show');
}

function editCategory(cat) {
    document.getElementById('categoryId').value = cat._id;
    document.getElementById('categoryName').value = cat.name;
    document.getElementById('categoryOrder').value = cat.orderIndex;
    document.getElementById('categoryModalTitle').textContent = 'Edit Category';
    document.getElementById('categoryModal').classList.add('show');
}

async function deleteCategory(id) {
    if (!confirm('Are you sure you want to delete this category? Dishes in this category will become orphaned.')) return;

    try {
        const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            loadData();
        } else {
            const data = await res.json();
            alert(data.message || 'Error deleting category');
        }
    } catch (error) {
        console.error(error);
    }
}

document.getElementById('categoryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('categoryId').value;
    const name = document.getElementById('categoryName').value;
    const orderIndex = document.getElementById('categoryOrder').value;

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE_URL}/categories/${id}` : `${API_BASE_URL}/categories`;

    try {
        const res = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name, orderIndex })
        });

        if (res.ok) {
            closeModal('categoryModal');
            loadData();
        } else {
            const data = await res.json();
            alert(data.message);
        }
    } catch (error) {
        console.error(error);
    }
});

// --- Dishes Management ---
function renderDishes() {
    const tbody = document.getElementById('dishesTableBody');
    tbody.innerHTML = '';

    dishes.forEach(dish => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${dish.imageUrl || '../assets/dummy.png'}" alt="dish"></td>
            <td>${dish.name}</td>
            <td>${dish.category?.name || 'Unknown'}</td>
            <td>₹${dish.price}</td>
            <td>${dish.isBestSeller ? 'Yes' : 'No'}</td>
            <td class="action-btns">
                <button class="btn-edit" onclick='editDish(${JSON.stringify(dish)})'><i class='bx bx-edit'></i></button>
                <button class="btn-delete" onclick='deleteDish("${dish._id}")'><i class='bx bx-trash'></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function populateCategoryDropdown() {
    const select = document.getElementById('dishCategory');
    select.innerHTML = '<option value="">Select Category</option>';
    categories.forEach(cat => {
        select.innerHTML += `<option value="${cat._id}">${cat.name}</option>`;
    });
}

function openDishModal() {
    document.getElementById('dishForm').reset();
    document.getElementById('dishImage').value = ''; // Explicitly clear file input
    document.getElementById('dishId').value = '';
    document.getElementById('dishModalTitle').textContent = 'Add Dish';
    document.getElementById('saveDishBtn').textContent = 'Save Dish';
    document.getElementById('dishModal').classList.add('show');
}

function editDish(dish) {
    document.getElementById('dishForm').reset();
    document.getElementById('dishImage').value = ''; // Clear any previous selection
    document.getElementById('dishId').value = dish._id;
    document.getElementById('dishName').value = dish.name;
    document.getElementById('dishPrice').value = dish.price;
    document.getElementById('dishCategory').value = dish.category._id || dish.category;
    document.getElementById('dishDesc').value = dish.description || '';
    document.getElementById('dishBestSeller').checked = dish.isBestSeller;
    document.getElementById('dishModalTitle').textContent = 'Edit Dish';
    document.getElementById('saveDishBtn').textContent = 'Update Dish';
    document.getElementById('dishModal').classList.add('show');
}

async function deleteDish(id) {
    if (!confirm('Are you sure you want to delete this dish?')) return;

    try {
        const res = await fetch(`${API_BASE_URL}/dishes/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            loadData();
        } else {
            const data = await res.json();
            alert(data.message || 'Error deleting dish');
        }
    } catch (error) {
        console.error(error);
    }
}

document.getElementById('dishForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveDishBtn');
    btn.disabled = true;
    btn.textContent = 'Saving...';

    const id = document.getElementById('dishId').value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE_URL}/dishes/${id}` : `${API_BASE_URL}/dishes`;

    const formData = new FormData();
    formData.append('name', document.getElementById('dishName').value);
    formData.append('price', document.getElementById('dishPrice').value);
    formData.append('category', document.getElementById('dishCategory').value);
    formData.append('description', document.getElementById('dishDesc').value);
    formData.append('isBestSeller', document.getElementById('dishBestSeller').checked);

    const imageFile = document.getElementById('dishImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        const res = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (res.ok) {
            closeModal('dishModal');
            loadData();
        } else {
            const data = await res.json();
            alert(data.message);
        }
    } catch (error) {
        console.error(error);
        alert('Failed to save dish');
    } finally {
        btn.disabled = false;
        btn.textContent = id ? 'Update Dish' : 'Save Dish';
    }
});

// --- Modal Utils ---
function closeModal(id) {
    document.getElementById(id).classList.remove('show');
    if (id === 'dishModal') {
        document.getElementById('dishImage').value = ''; // Safety clear
    }
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
}
