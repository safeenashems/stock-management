
const apiUrl = 'http://localhost:3000/products';

let currentPage = 1;
let categoryChart = null;
let locationChart = null;

const LOW_STOCK_LIMIT = 10;


// ===== FETCH ALL PRODUCTS FOR DASHBOARD =====

async function fetchAllProducts(firstPage = null) {

    const firstResponse = firstPage ||
        await fetch(`${apiUrl}?page=1`).then(res => {
            if (!res.ok) throw new Error('Unable to fetch inventory');
            return res.json();
        });

    const allProducts = [...(firstResponse.products || [])];

    const totalPages = Number(firstResponse.totalPages) || 1;

    if (totalPages > 1) {

        const requests = [];

        for (let page = 2; page <= totalPages; page++) {
            requests.push(
                fetch(`${apiUrl}?page=${page}`).then(res => {
                    if (!res.ok) throw new Error('Unable to fetch inventory');
                    return res.json();
                })
            );
        }

        const responses = await Promise.all(requests);

        responses.forEach(data => {
            allProducts.push(...(data.products || []));
        });
    }

    return {
        products: allProducts,
        totalProducts: firstResponse.totalProducts
    };
}


// ===== LOAD PRODUCTS =====

async function loadProducts(page = 1) {

    try {

        const response = await fetch(`${apiUrl}?page=${page}`);

        if (!response.ok) {
            throw new Error('Unable to load products');
        }

        const {
            products,
            totalPages,
            currentPage: current,
            totalProducts
        } = await response.json();

        currentPage = current || page;

        const tbody = document.getElementById('stock-table-body');
        tbody.innerHTML = '';

        let grandTotal = 0;
        let grandDiscount = 0;
        let grandNet = 0;


        // ===== TABLE ROWS =====

        products.forEach(product => {

            const unitprice = Number(product.unitprice) || 0;
            const quantity = Number(product.quantity) || 0;

            const total = unitprice * quantity;
            const discountAmt = calculateDiscount(product.category, total);
            const netAmt = total - discountAmt;

            grandTotal += total;
            grandDiscount += discountAmt;
            grandNet += netAmt;

            const tr = document.createElement('tr');

            const values = [
                product.pdtid,
                product.name,
                product.category,
                unitprice.toFixed(2),
                quantity,
                product.location,
                total.toFixed(2),
                discountAmt.toFixed(2),
                netAmt.toFixed(2)
            ];

            values.forEach(value => {
                const td = document.createElement('td');
                td.textContent = value;
                tr.appendChild(td);
            });

            const actionCell = document.createElement('td');

            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.className = 'edit-button';
            editBtn.onclick = () => editProduct(product.pdtid);

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.className = 'delete-button';
            deleteBtn.onclick = () => deleteProduct(product.pdtid);

            actionCell.append(editBtn, deleteBtn);
            tr.appendChild(actionCell);

            tbody.appendChild(tr);

        });


        // ===== GRAND TOTALS FOR CURRENT PAGE =====

        document.getElementById('grand-total-amount').textContent =
            '₹' + grandTotal.toFixed(2);

        document.getElementById('grand-discount-amount').textContent =
            '₹' + grandDiscount.toFixed(2);

        document.getElementById('grand-net-amount').textContent =
            '₹' + grandNet.toFixed(2);


        // ===== DASHBOARD SUMMARY =====

        const allData = await fetchAllProducts(
            page === 1 ? {
                products,
                totalPages,
                totalProducts
            } : null
        );

        updateDashboard(allData.products, allData.totalProducts);

        updatePagination(totalPages, currentPage);

    } catch (error) {

        console.error('Loading error:', error);
        alert('Unable to load inventory. Check whether the backend server is running.');

    }
}


// ===== DASHBOARD CARDS AND CHART =====

function updateDashboard(products, totalProducts) {

    let totalQuantity = 0;
    let stockValue = 0;
    let lowStock = 0;

    const categoryTotals = {
        Grocery: 0,
        Fruits: 0,
        Veggies: 0
    };

    const locationTotals = {};

    products.forEach(product => {

        const quantity = Number(product.quantity) || 0;
        const price = Number(product.unitprice) || 0;

        totalQuantity += quantity;
        stockValue += quantity * price;

        if (quantity <= LOW_STOCK_LIMIT) {
            lowStock++;
        }

        if (categoryTotals[product.category] !== undefined) {
            categoryTotals[product.category] += quantity;
        }

        const location = product.location || 'Unassigned';

        locationTotals[location] =
            (locationTotals[location] || 0) + quantity;

    });

    document.getElementById('total-products').textContent =
        totalProducts ?? products.length;

    document.getElementById('total-quantity').textContent =
        totalQuantity.toLocaleString('en-IN');

    document.getElementById('stock-value').textContent =
        '₹' + stockValue.toLocaleString('en-IN', {
            maximumFractionDigits: 2
        });

    document.getElementById('low-stock').textContent = lowStock;

    updateCategoryChart(categoryTotals);
    updateLocationChart(locationTotals);
}



// ===== CATEGORY CHART =====

function updateCategoryChart(categoryTotals) {

    const ctx = document.getElementById('categoryChart');

    if (!ctx || typeof Chart === 'undefined') {
        console.error('Chart.js is not loaded.');
        return;
    }

    const labels = Object.keys(categoryTotals);

    const values = Object.values(categoryTotals);

    if (categoryChart) {

        categoryChart.data.labels = labels;
        categoryChart.data.datasets[0].data = values;

        categoryChart.update();

        return;
    }

    categoryChart = new Chart(ctx, {

        type: 'bar',

        data: {
            labels: labels,

            datasets: [{
                label: 'Stock Quantity',
                data: values,

                backgroundColor: [
                    '#218447',
                    '#E8A23A',
                    '#65A8D8'
                ],

                borderRadius: 6,
                borderSkipped: false,
                barThickness: 32
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {

                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    },
                    grid: {
                        color: '#EDF1EE'
                    }
                },

                x: {
                    grid: {
                        display: false
                    }
                }

            }

        }

    });

}
// ===== STOCK BY LOCATION PIE CHART =====

function updateLocationChart(locationTotals) {

    const ctx = document.getElementById('locationChart');

    if (!ctx || typeof Chart === 'undefined') {
        console.error('Location chart or Chart.js not found.');
        return;
    }

    const labels = Object.keys(locationTotals);
    const values = Object.values(locationTotals);

    if (locationChart) {

        locationChart.data.labels = labels;
        locationChart.data.datasets[0].data = values;

        locationChart.update();
        return;
    }

    locationChart = new Chart(ctx, {

        type: 'pie',

        data: {
            labels: labels,

            datasets: [{
                data: values,

                backgroundColor: [
                    '#218447',
                    '#E8A23A',
                    '#65A8D8',
                    '#9B75B5',
                    '#D66B6B'
                ],

                borderColor: '#ffffff',
                borderWidth: 2
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        boxWidth: 10,
                        padding: 8,
                        font: {
                            size: 10
                        }
                    }
                }
            }
        }
    });
}

// ===== DISCOUNT CALCULATION =====

function calculateDiscount(category, total) {

    let discount = 0;

    if (category === 'Veggies') {
        discount = total * 0.10;
    }
    else if (category === 'Fruits') {
        discount = total * 0.05;
    }
    else if (category === 'Grocery') {
        discount = total * 0.03;
    }

    return discount;
}


// ===== CAPITALIZE =====

function capitalize(str) {

    str = String(str).trim();

    return str.charAt(0).toUpperCase() +
        str.slice(1).toLowerCase();

}


// ===== ADD PRODUCT =====

document.getElementById('add-product-form')
    .addEventListener('submit', async (e) => {

        e.preventDefault();

        const pdtid = document.getElementById('pdtid').value;
        const name = capitalize(document.getElementById('name').value);
        const category = document.getElementById('category').value;
        const unitprice = document.getElementById('unitprice').value;
        const quantity = document.getElementById('quantity').value;
        const location = document.getElementById('location').value;

        try {

            const response = await fetch(apiUrl, {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    pdtid,
                    name,
                    category,
                    unitprice,
                    quantity,
                    location
                })

            });

            if (!response.ok) {
                throw new Error('Could not add product');
            }

            e.target.reset();

            await loadProducts(currentPage);

        } catch (error) {

            console.error(error);
            alert(error.message);

        }

    });


// ===== EDIT PRODUCT =====

async function editProduct(pdtid) {

    try {

        const response = await fetch(
            `${apiUrl}/${encodeURIComponent(pdtid)}`
        );

        if (!response.ok) {
            throw new Error('Product not found');
        }

        const product = await response.json();

        document.getElementById('edit-pdtid').value = product.pdtid;
        document.getElementById('edit-name').value = product.name;
        document.getElementById('edit-category').value = product.category;
        document.getElementById('edit-unitprice').value = product.unitprice;
        document.getElementById('edit-quantity').value = product.quantity;
        document.getElementById('edit-location').value = product.location;

        document.getElementById('edit-modal').style.display = 'flex';

    } catch (error) {

        console.error(error);
        alert(error.message);

    }

}


// ===== SAVE EDITED PRODUCT =====

async function saveProduct() {

    const id = document.getElementById('edit-pdtid').value;
    const name = capitalize(document.getElementById('edit-name').value);
    const category = document.getElementById('edit-category').value;
    const unitprice = document.getElementById('edit-unitprice').value;
    const quantity = document.getElementById('edit-quantity').value;
    const location = document.getElementById('edit-location').value;

    try {

        const response = await fetch(
            `${apiUrl}/${encodeURIComponent(id)}`,
            {
                method: 'PUT',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    name,
                    category,
                    unitprice,
                    quantity,
                    location
                })
            }
        );

        if (!response.ok) {
            throw new Error('Failed to update product');
        }

        await response.json();

        closeModal();

        await loadProducts(currentPage);

    } catch (error) {

        console.error(error);
        alert(error.message);

    }

}


// ===== CLOSE MODAL =====

function closeModal() {

    document.getElementById('edit-modal').style.display = 'none';

}


// ===== DELETE PRODUCT =====

async function deleteProduct(pdtid) {

    if (!confirm(`Are you sure you want to delete product ${pdtid}?`)) {
        return;
    }

    try {

        const response = await fetch(
            `${apiUrl}/${encodeURIComponent(pdtid)}`,
            {
                method: 'DELETE'
            }
        );

        if (!response.ok) {
            throw new Error('Could not delete product');
        }

        await loadProducts(currentPage);

    } catch (error) {

        console.error(error);
        alert(error.message);

    }

}


// ===== PAGINATION =====

function updatePagination(totalPages, current) {

    const container = document.getElementById('pagination');

    container.innerHTML = '';

    if (totalPages <= 1) {
        return;
    }

    const prev = document.createElement('button');

    prev.textContent = '‹ Previous';
    prev.disabled = current === 1;

    prev.onclick = () => loadProducts(current - 1);

    container.appendChild(prev);


    for (let i = 1; i <= totalPages; i++) {

        const button = document.createElement('button');

        button.textContent = i;
        button.disabled = i === current;

        button.onclick = () => loadProducts(i);

        container.appendChild(button);

    }


    const next = document.createElement('button');

    next.textContent = 'Next ›';
    next.disabled = current === totalPages;

    next.onclick = () => loadProducts(current + 1);

    container.appendChild(next);

}


// ===== DASHBOARD DATE =====

document.getElementById('dashboard-date').textContent =
    new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });


// ===== INITIAL LOAD =====

loadProducts(currentPage);
