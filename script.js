const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 1499,
    image: "https://placehold.co/400x300/e0e7ff/172554?text=Headphones"
  },
  {
    id: 2,
    name: "Smart Watch",
    price: 1999,
    image: "https://placehold.co/400x300/dcfce7/166534?text=Smart+Watch"
  },
  {
    id: 3,
    name: "Running Shoes",
    price: 2499,
    image: "https://placehold.co/400x300/fef3c7/92400e?text=Shoes"
  },
  {
    id: 4,
    name: "Backpack",
    price: 999,
    image: "https://placehold.co/400x300/fce7f3/9d174d?text=Backpack"
  },
  {
    id: 5,
    name: "Sunglasses",
    price: 699,
    image: "https://placehold.co/400x300/ede9fe/5b21b6?text=Sunglasses"
  },
  {
    id: 6,
    name: "Bluetooth Speaker",
    price: 1299,
    image: "https://placehold.co/400x300/cffafe/155e75?text=Speaker"
  }
];

let cart = [];

const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

function displayProducts() {
  productGrid.innerHTML = products.map(product => `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p class="product-price">₹${product.price.toLocaleString("en-IN")}</p>
      <button onclick="addToCart(${product.id})">
        Add to Cart
      </button>
    </article>
  `).join("");
}

function addToCart(productId) {
  const item = cart.find(product => product.id === productId);

  if (item) {
    item.quantity++;
  } else {
    const product = products.find(product => product.id === productId);
    cart.push({ ...product, quantity: 1 });
  }

  displayCart();
}

function changeQuantity(productId, amount) {
  const item = cart.find(product => product.id === productId);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== productId);
  }

  displayCart();
}

function displayCart() {
  cartCount.textContent = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  cartTotal.textContent = total.toLocaleString("en-IN");

  if (cart.length === 0) {
    cartItems.textContent = "Your cart is empty.";
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <span>
        ${item.name} — ₹${item.price.toLocaleString("en-IN")}
        × ${item.quantity}
      </span>
      <div>
        <button onclick="changeQuantity(${item.id}, -1)">−</button>
        <button onclick="changeQuantity(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("clear-cart").addEventListener("click", () => {
  cart = [];
  displayCart();
});

displayProducts();
displayCart();