// API Endpoint
const API_BASE_URL = '/api';

// DOM Elements
const categoryList = document.getElementById('categoryList');
const menuSections = document.getElementById('menuSections');
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('errorMessage');
const noResults = document.getElementById('noResults');
const searchInput = document.getElementById('searchInput');

// Templates
const categoryTemplate = document.getElementById('categoryTemplate');
const sectionTemplate = document.getElementById('sectionTemplate');
const dishCardTemplate = document.getElementById('dishCardTemplate');

// State
let dishesData = [];
let categoriesData = [];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('year').textContent = new Date().getFullYear();
    fetchMenuData();
    setupSearch();
});

// Fetch Data
async function fetchMenuData() {
    try {
        loader.classList.remove('hidden');
        errorMessage.classList.add('hidden');
        menuSections.innerHTML = '';
        categoryList.innerHTML = '';

        // Fetch categories and dishes concurrently
        const [categoriesRes, dishesRes] = await Promise.all([
            fetch(`${API_BASE_URL}/categories`),
            fetch(`${API_BASE_URL}/dishes`)
        ]);

        if (!categoriesRes.ok || !dishesRes.ok) throw new Error('Failed to fetch data');

        categoriesData = await categoriesRes.json();
        dishesData = await dishesRes.json();

        renderMenu();
    } catch (error) {
        console.error('Error fetching menu:', error);
        errorMessage.classList.remove('hidden');
    } finally {
        loader.classList.add('hidden');
    }
}

// Render Menu
function renderMenu() {
    if (categoriesData.length === 0 || dishesData.length === 0) {
        noResults.classList.remove('hidden');
        return;
    }

    // 1. Render Best Sellers Section at the top (Carousel)
    const bestSellers = dishesData.filter(dish => dish.isBestSeller);
    if (bestSellers.length > 0) {
        renderNavItem('Must Try', 'best-sellers', true);
        
        const carouselTemplate = document.getElementById('carouselSectionTemplate');
        const clone = carouselTemplate.content.cloneNode(true);
        const section = clone.querySelector('.menu-section');
        section.id = 'best-sellers';
        clone.querySelector('.section-title').textContent = '🔥 Our Best Sellers';
        
        const carousel = clone.querySelector('.best-sellers-carousel');
        bestSellers.forEach(dish => {
            carousel.appendChild(createBestSellerCard(dish));
        });
        
        menuSections.appendChild(clone);
    }

    // 2. Render Categories
    categoriesData.forEach((category, index) => {
        const isFirst = bestSellers.length === 0 && index === 0;
        // Filter dishes for this category
        const categoryDishes = dishesData.filter(dish => (dish.category && dish.category._id === category._id) || dish.category === category._id);
        
        // Don't render empty categories
        if (categoryDishes.length === 0) return;

        // Create Section ID
        const sectionId = `category-${category._id}`;

        // Render Nav Item
        renderNavItem(category.name, sectionId, isFirst);

        // Render Section
        renderSection(category.name, sectionId, categoryDishes);
    });

    setupScrollSpy();
}

function renderNavItem(name, targetId, isActive) {
    const clone = categoryTemplate.content.cloneNode(true);
    const btn = clone.querySelector('.category-btn');
    btn.textContent = name;
    btn.dataset.target = targetId;
    if (isActive) btn.classList.add('active');

    btn.addEventListener('click', () => {
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
        }
    });

    categoryList.appendChild(clone);
}

function renderSection(name, id, dishes) {
    const clone = sectionTemplate.content.cloneNode(true);
    const section = clone.querySelector('.menu-section');
    section.id = id;
    
    clone.querySelector('.section-title').textContent = name;
    
    const grid = clone.querySelector('.dishes-grid');
    
    dishes.forEach(dish => {
        const dishNode = createDishCard(dish);
        grid.appendChild(dishNode);
    });

    menuSections.appendChild(clone);
}

function createDishCard(dish) {
    const clone = dishCardTemplate.content.cloneNode(true);
    const card = clone.querySelector('.dish-card');
    
    // Set basic info
    clone.querySelector('.dish-name').textContent = dish.name;
    clone.querySelector('.dish-price').textContent = `₹${dish.price}`;
    
    // Set image
    const imgWrapper = clone.querySelector('.dish-image-wrapper');
    const img = clone.querySelector('.dish-image');
    if (dish.imageUrl && dish.imageUrl.trim() !== '') {
        img.src = dish.imageUrl;
        img.alt = dish.name;
    } else {
        // Hide image entirely for the main menu if not present
        imgWrapper.style.display = 'none';
    }

    // Handle Description
    const descEl = clone.querySelector('.dish-description');
    
    if (dish.description && dish.description.trim() !== '') {
        descEl.textContent = dish.description;
    } else {
        descEl.textContent = "A delightful choice freshly prepared for you.";
    }

    return clone;
}

function createBestSellerCard(dish) {
    const template = document.getElementById('bestSellerCardTemplate');
    const clone = template.content.cloneNode(true);
    
    clone.querySelector('.bs-name').textContent = dish.name;
    clone.querySelector('.bs-price-tag').textContent = `₹${dish.price}`;
    
    const img = clone.querySelector('.bs-image');
    if (dish.imageUrl && dish.imageUrl.trim() !== '') {
        img.src = dish.imageUrl;
        img.alt = dish.name;
    } else {
        // Use local dummy image for Best Sellers carousel to keep visual consistency
        img.src = 'assets/dummy.png'; 
    }

    const desc = clone.querySelector('.bs-description');
    desc.textContent = dish.description || "Freshly brewed and highly recommended.";

    return clone;
}

// Interactivity setups
function setupScrollSpy() {
    const sections = document.querySelectorAll('.menu-section');
    const navLinks = document.querySelectorAll('.category-btn');

    const observerOptions = {
        root: null,
        rootMargin: '-150px 0px -40% 0px', // Adjusted for header height
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Remove active class from all
                navLinks.forEach(link => link.classList.remove('active'));
                
                // Add active class to intersecting section's link
                const activeLink = document.querySelector(`.category-btn[data-target="${entry.target.id}"]`);
                if (activeLink) {
                    activeLink.classList.add('active');
                    
                    // Scroll nav smoothly to keep active item in view
                    activeLink.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
}

function setupSearch() {
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase().trim();
        
        if (searchTerm === '') {
            // Reset to default view
            menuSections.innerHTML = '';
            categoryList.innerHTML = '';
            noResults.classList.add('hidden');
            renderMenu();
            return;
        }

        // Filter all dishes
        const filteredDishes = dishesData.filter(dish => 
            dish.name.toLowerCase().includes(searchTerm) || 
            (dish.description && dish.description.toLowerCase().includes(searchTerm))
        );

        // Render filtered view
        menuSections.innerHTML = '';
        noResults.classList.add('hidden');

        if (filteredDishes.length === 0) {
            noResults.classList.remove('hidden');
        } else {
            // Create a pseudo-section for search results
            const clone = sectionTemplate.content.cloneNode(true);
            clone.querySelector('.menu-section').id = 'search-results';
            clone.querySelector('.section-title').textContent = 'Search Results';
            
            const grid = clone.querySelector('.dishes-grid');
            filteredDishes.forEach(dish => {
                grid.appendChild(createDishCard(dish));
            });

            menuSections.appendChild(clone);
            // No expansion logic needed
        }
    });
}
