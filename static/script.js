
document.addEventListener('DOMContentLoaded', () => {
    const inventoryGrid = document.getElementById('inventoryGrid');
    const addModal = document.getElementById('addModal');
    const addBtn = document.getElementById('addBtn');
    const closeModal = document.getElementById('closeModal');
    const addItemForm = document.getElementById('addItemForm');
    const recipeBtn = document.getElementById('recipeBtn');
    const recipeSidebar = document.getElementById('recipeSidebar');
    const closeSidebar = document.getElementById('closeSidebar');

    // Fetch initial items
    fetchItems();

    // Modal Logic
    addBtn.addEventListener('click', () => {
        addModal.classList.add('active');
    });

    closeModal.addEventListener('click', () => {
        addModal.classList.remove('active');
    });

    window.addEventListener('click', (e) => {
        if (e.target === addModal) {
            addModal.classList.remove('active');
        }
    });

    // Form Submission
    addItemForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(addItemForm);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/api/items', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                addModal.classList.remove('active');
                addItemForm.reset();
                fetchItems();
            } else {
                alert('Failed to add item');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    });

    // Sidebar Logic
    recipeBtn.addEventListener('click', async () => {
        recipeSidebar.classList.add('active');
        fetchRecipes();
    });

    closeSidebar.addEventListener('click', () => {
        recipeSidebar.classList.remove('active');
    });

    // Functions
    async function fetchItems() {
        try {
            const response = await fetch('/api/items');
            const items = await response.json();
            renderItems(items);
        } catch (error) {
            console.error('Error fetching items:', error);
        }
    }

    function renderItems(items) {
        inventoryGrid.innerHTML = '';
        items.forEach(item => {
            const daysLeft = calculateDaysLeft(item.expiry_date);
            const freshnessColor = getFreshnessColor(daysLeft);
            const percentage = Math.max(0, Math.min(100, (daysLeft / 30) * 100)); // Assume 30 days max for ring

            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `
                <div class="item-info">
                    <span class="category">${item.category}</span>
                    <h3>${item.name}</h3>
                    <div class="expiry-info">Exp: ${item.expiry_date}</div>
                    <div class="expiry-info">Qty: ${item.quantity}</div>
                </div>
                <div class="freshness-ring" style="--percentage: ${percentage}%; --success: ${freshnessColor}; text-shadow: 0 0 5px black;" data-days="${daysLeft}d">
                </div>
                <button class="delete-btn" onclick="deleteItem('${item.id}')">&times;</button>
            `;
            inventoryGrid.appendChild(card);
        });
    }

    async function fetchRecipes() {
        try {
            const response = await fetch('/api/recipes');
            const recipes = await response.json();
            const recipeList = document.getElementById('recipeList');
            recipeList.innerHTML = '';

            if (recipes.length === 0) {
                recipeList.innerHTML = '<p>No recipes found based on your pantry.</p>';
                return;
            }

            recipes.forEach(recipe => {
                const div = document.createElement('div');
                div.className = 'recipe-card';
                div.innerHTML = `
                    <div class="recipe-title">${recipe.name}</div>
                    <div class="recipe-ingredients">Needs: ${recipe.ingredients.join(', ')}</div>
                `;
                recipeList.appendChild(div);
            });
        } catch (error) {
            console.error('Error fetching recipes:', error);
        }
    }

    function calculateDaysLeft(expiryDate) {
        const today = new Date();
        const expiry = new Date(expiryDate);
        const diffTime = expiry - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    function getFreshnessColor(days) {
        if (days < 0) return '#cf455c'; // Red (Expired)
        if (days <= 3) return '#f1c40f'; // Yellow (Warning)
        return '#2ecc71'; // Green (Good)
    }

    // Expose delete function to global scope
    window.deleteItem = async (id) => {
        if (confirm('Are you sure you want to remove this item?')) {
            try {
                const response = await fetch(`/api/items/${id}`, {
                    method: 'DELETE',
                });
                if (response.ok) {
                    fetchItems();
                }
            } catch (error) {
                console.error('Error deleting item:', error);
            }
        }
    }
});
