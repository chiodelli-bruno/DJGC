// Cart functionality
let cart = []

// Load cart from localStorage
function loadCart() {
  const savedCart = localStorage.getItem("donaJuanaCart")
  if (savedCart) {
    cart = JSON.parse(savedCart)
    updateCartUI()
  }
}

// Save cart to localStorage
function saveCart() {
  localStorage.setItem("donaJuanaCart", JSON.stringify(cart))
}

// Add to cart
function addToCart(product) {
  const existingItem = cart.find((item) => item.id === product.id)

  if (existingItem) {
    existingItem.quantity += 1
  } else {
    cart.push({
      ...product,
      quantity: 1,
    })
  }

  saveCart()
  updateCartUI()
  showNotification(`${product.name} agregado al carrito`)
}

// Remove from cart
function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId)
  saveCart()
  updateCartUI()
}

// Update quantity
function updateQuantity(productId, change) {
  const item = cart.find((item) => item.id === productId)

  if (item) {
    item.quantity += change

    if (item.quantity <= 0) {
      removeFromCart(productId)
    } else {
      saveCart()
      updateCartUI()
    }
  }
}

// Update cart UI
function updateCartUI() {
  const cartCount = document.getElementById("cartCount")
  const cartItems = document.getElementById("cartItems")
  const cartTotal = document.getElementById("cartTotal")

  // Update count
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  cartCount.textContent = totalItems

  // Update items
  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Tu carrito está vacío</p>'
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
            <div class="cart-item">
                <!-- Added product image to cart item -->
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toLocaleString("es-AR")}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <!-- Made delete button a subtle link instead of prominent button -->
                    <a href="#" class="remove-link" onclick="removeFromCart(${item.id}); return false;">Eliminar</a>
                </div>
            </div>
        `,
      )
      .join("")
  }

  // Update total
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  cartTotal.textContent = `$${total.toLocaleString("es-AR")}`
}

// Show notification
function showNotification(message) {
  // Simple alert for now - could be enhanced with a custom notification
  const notification = document.createElement("div")
  notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: #3d4f2f;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `
  notification.textContent = message
  document.body.appendChild(notification)

  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease"
    setTimeout(() => notification.remove(), 300)
  }, 2000)
}

// Add CSS for animations
const style = document.createElement("style")
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`
document.head.appendChild(style)

// Cart modal
const cartBtn = document.getElementById("cartBtn")
const cartModal = document.getElementById("cartModal")
const closeCart = document.getElementById("closeCart")
const checkoutBtn = document.getElementById("checkoutBtn")

cartBtn.addEventListener("click", () => {
  cartModal.classList.add("active")
})

closeCart.addEventListener("click", () => {
  cartModal.classList.remove("active")
})

cartModal.addEventListener("click", (e) => {
  if (e.target === cartModal) {
    cartModal.classList.remove("active")
  }
})

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Tu carrito está vacío")
    return
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  alert(
    `Gracias por tu compra!\n\nTotal: $${total.toLocaleString("es-AR")}\n\nNos pondremos en contacto contigo para coordinar el envío.`,
  )

  // Clear cart
  cart = []
  saveCart()
  updateCartUI()
  cartModal.classList.remove("active")
})

// Add to cart buttons
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-to-cart")) {
    const productCard = e.target.closest(".product-card")
    const productData = JSON.parse(productCard.dataset.product)
    addToCart(productData)
  }
})

// Contact form - INTEGRACIÓN CON MAKE
const contactForm = document.getElementById("contactoForm") // Usamos el ID del formulario
const statusMessage = document.getElementById("statusMessage") // El div para mensajes de estado

// La URL de Make: ¡REEMPLAZA ESTO CON TU URL REAL!
const WEBHOOK_URL = "https://hook.eu2.make.com/2ff6y5nvu6gnfes9rqriffmqd7wn1lb9"

if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault() // Detiene el envío normal de HTML

    if (statusMessage) {
      statusMessage.textContent = "Enviando..."
      statusMessage.style.color = "#007bff" // Color de carga
    }

    // 1. Recolectar los datos del formulario (usando los IDs que definimos)
    const data = {
      nombre: document.getElementById("nombre").value,
      email: document.getElementById("email").value,
      mensaje: document.getElementById("mensaje").value,
    }

    // 2. Enviar los datos a Make usando la API Fetch
    fetch(WEBHOOK_URL, {
      method: "POST",
      body: JSON.stringify(data), // Envía los datos como JSON
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (response.ok) {
          // Éxito: Make ha aceptado la solicitud
          if (statusMessage) {
            statusMessage.textContent = "¡Mensaje enviado con éxito!"
            statusMessage.style.color = "green"
          }
          contactForm.reset() // Limpia los campos
        } else {
          // Error de servidor
          throw new Error("Error al conectar con el Webhook.")
        }
      })
      .catch((error) => {
        // Error de red o código
        console.error("Error al enviar a Make:", error)
        if (statusMessage) {
          statusMessage.textContent = "Error al enviar. Por favor, inténtalo más tarde."
          statusMessage.style.color = "red"
        }
      })
  })
}
// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault()
    const target = document.querySelector(this.getAttribute("href"))
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }
  })
})

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu toggle functionality
  const mobileMenuToggle = document.getElementById("mobileMenuToggle")
  const mobileMenu = document.getElementById("mobileMenu")

  if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener("click", () => {
      console.log("[v0] Mobile menu toggle clicked")
      mobileMenuToggle.classList.toggle("active")
      mobileMenu.classList.toggle("active")
    })

    // Close mobile menu when clicking on a link
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenuToggle.classList.remove("active")
        mobileMenu.classList.remove("active")
      })
    })
  }

  // Tabs functionality for About section
  const tabButtons = document.querySelectorAll(".tab-btn")
  const tabPanes = document.querySelectorAll(".tab-pane")

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetTab = button.dataset.tab
      console.log("[v0] Tab clicked:", targetTab)

      // Remove active class from all buttons and panes
      tabButtons.forEach((btn) => btn.classList.remove("active"))
      tabPanes.forEach((pane) => pane.classList.remove("active"))

      // Add active class to clicked button and corresponding pane
      button.classList.add("active")
      const targetPane = document.getElementById(targetTab)
      if (targetPane) {
        targetPane.classList.add("active")
      }
    })
  })

  // Initialize cart
  loadCart()
})
