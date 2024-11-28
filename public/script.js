const apiUrl = 'http://localhost:3000/products';
let currentPage = 1;  // Track the current page

// Fetch and display products
async function loadProducts(page = 1) {
    const res = await fetch(`${apiUrl}?page=${page}`);

    const { products, totalPages, currentPage: current, totalProducts } = await res.json();
    
   // const products = await res.json();
    const tbody = document.getElementById('stock-table-body');
    tbody.innerHTML = '';

    let grandTotal = 0;
    let grandDiscount = 0;
    let grandNet = 0;

    products.forEach(product => {
        const total = product.unitprice * product.quantity;
        const discountAmt = calculateDiscount(product.category, total);
        const netAmt = total - discountAmt;

            // Accumulate the totals
            grandTotal += total;
            grandDiscount += discountAmt;
            grandNet += netAmt;

         // Add the product row to the table
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${product.pdtid}</td>
            <td>${product.name}</td>
            <td>${product.category}</td>
           
            <td>${product.unitprice}</td>
            <td>${product.quantity}</td>
             <td>${product.location}</td>
            <td>${total}</td>
            <td>${discountAmt}</td>
            <td>${netAmt}</td>
            <td>
                <button onclick="editProduct('${product.pdtid}')">Edit</button>
                <button onclick="deleteProduct('${product.pdtid}')">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

      // Update the grand totals in the UI
      document.getElementById('grand-total-amount').textContent = grandTotal.toFixed(2);
      document.getElementById('grand-discount-amount').textContent = grandDiscount.toFixed(2);
      document.getElementById('grand-net-amount').textContent = grandNet.toFixed(2);
  
       // Update pagination buttons
       updatePagination(totalPages, current);
}

// Calculate discount based on category
function calculateDiscount(category, total) {
    let discount = 0;
    if (category === 'Veggies') {
        discount = total * 0.1; // 10% discount
    } else if (category === 'Fruits') {
        discount = total * 0.05; // 5% discount
    } else if (category === 'Grocery') {
        discount = total * 0.03; // 3% discount
    }
    return discount;
}

// Add product
document.getElementById('add-product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pdtid = document.getElementById('pdtid').value;
    const name = capitalize(document.getElementById('name').value);
    const category = document.getElementById('category').value;
    const unitprice = document.getElementById('unitprice').value;
    const quantity = document.getElementById('quantity').value;
    const location = document.getElementById('location').value;

    await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdtid, name, category, unitprice, quantity, location })
    });
    loadProducts(currentPage);
    e.target.reset();
});

// Edit product
async function editProduct(pdtid) {
    const res = await fetch(`${apiUrl}/${pdtid}`);
    const product = await res.json();
    document.getElementById('edit-pdtid').value = product.pdtid;
    document.getElementById('edit-name').value = product.name;
    document.getElementById('edit-category').value = product.category;
    document.getElementById('edit-unitprice').value = product.unitprice;
    document.getElementById('edit-quantity').value = product.quantity;
    document.getElementById('edit-location').value = product.location;

 // Store the actual MongoDB ID in a hidden field
 //document.getElementById('edit-id').value = product._id;

    document.getElementById('edit-modal').style.display = 'block';
    console.log("editedvalues:"+product.name+"is"+product.unitprice+"rs per kg, have"+product.quantity+"kg");
    
}

//fn to capitalize a string
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
// Save edited product
async function saveProduct() {
    const id = document.getElementById('edit-pdtid').value;
    const name = capitalize(document.getElementById('edit-name').value);
    const category = document.getElementById('edit-category').value;
    const unitprice = document.getElementById('edit-unitprice').value;
    const quantity = document.getElementById('edit-quantity').value;
    const location = document.getElementById('edit-location').value;

    try {
        const response = await fetch(`${apiUrl}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, category, unitprice, quantity, location })
        });

        if (!response.ok) {
            throw new Error(`Failed to save product: ${response.statusText}`);
        }

        const updatedProduct = await response.json();
        console.log(updatedProduct);
        loadProducts(currentPage);
        closeModal();

    } catch (error) {
        console.error('Error in saving product:', error); alert(`Error: ${error.message}`);
    }
}


// Close modal
function closeModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

// Delete product
async function deleteProduct(pdtid) {
    await fetch(`${apiUrl}/${pdtid}`, { method: 'DELETE' });
    loadProducts(currentPage);
}

// Update pagination buttons
function updatePagination(totalPages, currentPage) {
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';  // Clear the existing pagination buttons

    // Previous button
    const prevButton = document.createElement('button');
    prevButton.textContent = '<';
    prevButton.disabled = currentPage === 1;
    prevButton.onclick = () => {
        if (currentPage > 1) {
            currentPage--;
            loadProducts(currentPage);
        }
    };
    paginationContainer.appendChild(prevButton);

    // Page buttons
    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement('button');
        button.textContent = i;
        button.onclick = () => {
            currentPage = i;
            loadProducts(currentPage);
        };
        if (i === currentPage) {
            button.disabled = true;  // Highlight the current page
        }
        paginationContainer.appendChild(button);
    }

    // Next button
    const nextButton = document.createElement('button');
    nextButton.textContent = '>';
    nextButton.disabled = currentPage === totalPages;
    nextButton.onclick = () => {
        if (currentPage < totalPages) {
            currentPage++;
            loadProducts(currentPage);
        }
    };
    paginationContainer.appendChild(nextButton);
}

// Initial load
loadProducts(currentPage);
