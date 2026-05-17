document.addEventListener('DOMContentLoaded', () => {
    // Add scroll effect to navbar
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(15, 23, 42, 0.9)';
            navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(30, 41, 59, 0.7)';
            navbar.style.boxShadow = 'none';
        }
    });

    // Fetch and display vehicles
    fetchVehicles().then(setupButtonListeners);

    setupModals();
    setupRippleEffect();
    
    // Search Button
    document.getElementById('searchBtn').addEventListener('click', () => {
        document.getElementById('fleet').scrollIntoView({ behavior: 'smooth' });
        showToast('Searching available vehicles...');
    });
});

function setupModals() {
    const modalOverlay = document.getElementById('modalOverlay');
    const authModal = document.getElementById('authModal');
    const modalTitle = document.getElementById('modalTitle');
    const submitModalBtn = document.getElementById('submitModalBtn');
    
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const closeModal = document.getElementById('closeModal');
    const authForm = document.getElementById('authForm');

    const openModal = (type) => {
        modalTitle.textContent = type === 'login' ? 'Welcome Back' : 'Create an Account';
        submitModalBtn.textContent = type === 'login' ? 'Login' : 'Sign Up';
        modalOverlay.classList.add('active');
    };

    loginBtn.addEventListener('click', () => openModal('login'));
    signupBtn.addEventListener('click', () => openModal('signup'));
    
    closeModal.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
    });

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) modalOverlay.classList.remove('active');
    });

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        modalOverlay.classList.remove('active');
        showToast(submitModalBtn.textContent + ' Successful!');
        authForm.reset();
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');
    toastMsg.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function setupRippleEffect() {
    document.body.addEventListener('click', function(e) {
        if (e.target.closest('.btn')) {
            const btn = e.target.closest('.btn');
            const circle = document.createElement('span');
            const diameter = Math.max(btn.clientWidth, btn.clientHeight);
            const radius = diameter / 2;

            const rect = btn.getBoundingClientRect();
            circle.style.width = circle.style.height = `${diameter}px`;
            circle.style.left = `${e.clientX - rect.left - radius}px`;
            circle.style.top = `${e.clientY - rect.top - radius}px`;
            circle.classList.add('ripple');

            const ripple = btn.querySelector('.ripple');
            if (ripple) {
                ripple.remove();
            }

            btn.appendChild(circle);
        }
    });
}

function setupButtonListeners() {
    const bookBtns = document.querySelectorAll('.book-btn');
    bookBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.vehicle-card');
            const vehicleName = card.querySelector('.vehicle-name').textContent;
            showToast(`Proceeding to rent ${vehicleName}...`);
        });
    });
}

async function fetchVehicles() {
    const grid = document.getElementById('vehicleGrid');
    const loader = document.getElementById('loader');

    try {
        const response = await fetch('http://localhost:3000/api/user/listAllVehicles');
        const data = await response.json();
        
        loader.style.display = 'none';

        if (data.success && data.data && data.data.length > 0) {
            data.data.slice(0, 6).forEach((vehicle, index) => {
                const cardHtml = createVehicleCard(vehicle);
                grid.innerHTML += cardHtml.replace('animation: fadeInUp 0.6s ease', `animation: fadeInUp 0.6s ease ${index * 0.1}s both`);
            });
        } else {
            renderMockData(grid);
        }
    } catch (error) {
        console.error('Error fetching vehicles:', error);
        loader.style.display = 'none';
        renderMockData(grid);
    }
}

function createVehicleCard(vehicle) {
    const imageUrl = vehicle.images && vehicle.images.length > 0 ? vehicle.images[0].url : 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&q=80&w=800';
    return `
        <div class="vehicle-card" style="animation: fadeInUp 0.6s ease">
            <img src="${imageUrl}" alt="${vehicle.vehicle_name}" class="vehicle-image">
            <div class="vehicle-info">
                <div class="vehicle-brand">${vehicle.brand}</div>
                <h3 class="vehicle-name">${vehicle.vehicle_name}</h3>
                <div class="vehicle-price">₹${vehicle.rent_amount} <span>/ day</span></div>
                <div class="vehicle-features">
                    <div><i class="fa-solid fa-gas-pump"></i> ${vehicle.fuel_type || 'Petrol'}</div>
                    <div><i class="fa-solid fa-gear"></i> ${vehicle.transmission || 'Auto'}</div>
                    <div><i class="fa-solid fa-user"></i> ${vehicle.seat_capacity || 4} Seats</div>
                </div>
                <button class="btn btn-primary book-btn">Rent Now</button>
            </div>
        </div>
    `;
}

function renderMockData(grid) {
    const mockVehicles = [
        { brand: 'BMW', vehicle_name: 'M4 Competition', rent_amount: 15000, fuel_type: 'Petrol', transmission: 'Auto', seat_capacity: 4, images: [{url: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=800'}] },
        { brand: 'Mercedes', vehicle_name: 'G-Wagon AMG', rent_amount: 25000, fuel_type: 'Diesel', transmission: 'Auto', seat_capacity: 5, images: [{url: 'https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&q=80&w=800'}] },
        { brand: 'Porsche', vehicle_name: '911 Carrera', rent_amount: 30000, fuel_type: 'Petrol', transmission: 'Auto', seat_capacity: 2, images: [{url: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=800'}] },
        { brand: 'Tesla', vehicle_name: 'Model 3', rent_amount: 8000, fuel_type: 'Electric', transmission: 'Auto', seat_capacity: 5, images: [{url: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=800'}] },
        { brand: 'Audi', vehicle_name: 'RS e-tron GT', rent_amount: 18000, fuel_type: 'Electric', transmission: 'Auto', seat_capacity: 4, images: [{url: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&q=80&w=800'}] },
        { brand: 'Range Rover', vehicle_name: 'Velar', rent_amount: 20000, fuel_type: 'Diesel', transmission: 'Auto', seat_capacity: 5, images: [{url: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800'}] }
    ];

    mockVehicles.forEach((v, index) => {
        const card = createVehicleCard(v);
        grid.innerHTML += card.replace('animation: fadeInUp 0.6s ease', `animation: fadeInUp 0.6s ease ${index * 0.1}s both`);
    });
}
