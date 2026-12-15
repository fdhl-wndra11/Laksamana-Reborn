// Format Rupiah
function formatRupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

// Ambil Keranjang dari LocalStorage
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("laksamana_cart")) || [];
  } catch (e) {
    return [];
  }
}

// Simpan Keranjang
function saveCart(cart) {
  localStorage.setItem("laksamana_cart", JSON.stringify(cart));
  updateCartBadge();
}

// Tambah Produk ke Keranjang
function addToCart(productId, qty = 1) {
  const product = MENU_PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: qty,
    });
  }

  saveCart(cart);
  showToast(`"${product.name}" ditambahkan ke pesanan!`);
}

// Update Badge Keranjang Melayang
function updateCartBadge() {
  const cart = getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const badges = document.querySelectorAll(".cart-badge");
  badges.forEach((b) => (b.textContent = totalQty));
}

// Notifikasi Toast Singkat
function showToast(message) {
  let toast = document.getElementById("lr-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "lr-toast";
    toast.style.cssText =
      "position:fixed;bottom:85px;right:24px;background:#3D181A;color:#FFF8E1;padding:12px 20px;border-radius:14px;font-weight:700;font-size:0.9rem;z-index:2000;box-shadow:0 8px 20px rgba(0,0,0,0.2);border-left:4px solid #F4B842;transition:opacity 0.3s;";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = "1";
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.style.opacity = "0";
  }, 2500);
}

// Render Kartu Produk
function createProductCardHTML(product) {
  return `
    <div class="product-card" data-category="${product.category}" data-special="${product.specialSeries}">
      ${product.bestSeller ? '<span class="badge-bestseller">Best Seller</span>' : ""}
      <div>
        <div class="product-img-box">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </div>
        <div class="product-cat-tag">${product.categoryLabel}</div>
        <h3 class="product-title">${product.name}</h3>
        <div class="product-price">${formatRupiah(product.price)}</div>
      </div>
      <button type="button" class="btn-add-cart" onclick="addToCart('${product.id}', 1)">
        Tambah +
      </button>
    </div>
  `;
}

// Inisialisasi Halaman
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  // Mobile Menu Toggle
  const toggleBtn = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // Isi otomatis data kontak dari config.js
  document
    .querySelectorAll("[data-config-wa]")
    .forEach((el) => (el.textContent = SITE_CONFIG.whatsappDisplay));
  document
    .querySelectorAll("[data-config-address]")
    .forEach((el) => (el.textContent = SITE_CONFIG.address));
  document
    .querySelectorAll("[data-config-hours]")
    .forEach((el) => (el.textContent = SITE_CONFIG.operationalHours));
  document
    .querySelectorAll("[data-config-ig]")
    .forEach((el) => (el.textContent = SITE_CONFIG.instagramHandle));
  document
    .querySelectorAll("[data-config-tiktok]")
    .forEach((el) => (el.textContent = SITE_CONFIG.tiktokHandle));
  // Tombol kontak di footer ikut data di config.js
  const tautanFooter = {
    "[data-link-wa]": `https://wa.me/${SITE_CONFIG.whatsappNumber}`,
    "[data-link-ig]": SITE_CONFIG.instagramUrl,
    "[data-link-tiktok]": SITE_CONFIG.tiktokUrl,
    "[data-link-maps]": `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE_CONFIG.address)}`,
  };
  Object.entries(tautanFooter).forEach(([selector, url]) =>
    document.querySelectorAll(selector).forEach((el) => (el.href = url)),
  );
  const mapFrame = document.getElementById("outletMapFrame");
  if (mapFrame) mapFrame.src = SITE_CONFIG.mapsEmbedUrl;

  // Render Menu Favorit di Beranda (4 Best Seller)
  const favGrid = document.getElementById("favoriteMenuGrid");
  if (favGrid) {
    const favorites = MENU_PRODUCTS.filter((p) => p.bestSeller).slice(0, 4);
    favGrid.innerHTML = favorites.map(createProductCardHTML).join("");
  }

  // Render Semua Menu & Filter di Halaman Menu
  const allMenuGrid = document.getElementById("allMenuGrid");
  if (allMenuGrid) {
    const renderFiltered = (filter) => {
      let list = MENU_PRODUCTS;
      if (filter === "milk")
        list = MENU_PRODUCTS.filter((p) => p.category === "milk");
      if (filter === "soda")
        list = MENU_PRODUCTS.filter((p) => p.category === "soda");
      if (filter === "fresh")
        list = MENU_PRODUCTS.filter((p) => p.category === "fresh");
      if (filter === "special")
        list = MENU_PRODUCTS.filter((p) => p.specialSeries);
      allMenuGrid.innerHTML = list.map(createProductCardHTML).join("");
    };

    renderFiltered("all");

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".filter-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderFiltered(btn.dataset.filter);
      });
    });
  }

  // Logika Halaman Pemesanan
  const orderForm = document.getElementById("orderForm");
  if (orderForm) {
    initOrderPage();
  }
});

// Hitung total + diskon pembelian pertama (persentasenya diatur di config.js).
// Pelanggan dianggap baru selama browser ini belum pernah mengirim pesanan.
function hitungTotal(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const persen = localStorage.getItem("laksamana_pernah_pesan")
    ? 0
    : Number(SITE_CONFIG.firstOrderDiscountPercent) || 0;
  const diskon = Math.round((subtotal * persen) / 100);
  return { subtotal, persen, diskon, total: subtotal - diskon };
}

function initOrderPage() {
  const menuSelect = document.getElementById("selectMenu");
  const qtyInput = document.getElementById("orderQty");
  const btnMinus = document.getElementById("qtyMinus");
  const btnPlus = document.getElementById("qtyPlus");
  const btnAddItemToList = document.getElementById("btnAddItemToList");
  const summaryList = document.getElementById("summaryItemsList");
  const summaryTotal = document.getElementById("summaryTotalPrice");
  const addressGroup = document.getElementById("addressGroup");

  // Populate Dropdown Menu
  MENU_PRODUCTS.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.name} — ${formatRupiah(p.price)}`;
    menuSelect.appendChild(opt);
  });

  // Jika keranjang kosong, default pilih item pertama agar ringkasan langsung tampil seperti desain
  if (getCart().length === 0 && MENU_PRODUCTS.length > 0) {
    saveCart([
      {
        id: MENU_PRODUCTS[0].id,
        name: MENU_PRODUCTS[0].name,
        price: MENU_PRODUCTS[0].price,
        image: MENU_PRODUCTS[0].image,
        qty: 1,
      },
    ]);
  }

  // Toggle wajib alamat jika Delivery dipilih
  document
    .querySelectorAll('input[name="metodePemesanan"]')
    .forEach((radio) => {
      radio.addEventListener("change", (e) => {
        const addressInput = document.getElementById("alamatPengantaran");
        if (e.target.value === "Delivery") {
          addressGroup.style.display = "block";
          addressInput.required = true;
        } else {
          addressInput.required = false;
        }
      });
    });

  // Kontrol Jumlah (+/-)
  btnMinus.addEventListener("click", () => {
    const current = parseInt(qtyInput.value, 10) || 1;
    if (current > 1) qtyInput.value = current - 1;
  });

  btnPlus.addEventListener("click", () => {
    const current = parseInt(qtyInput.value, 10) || 1;
    qtyInput.value = current + 1;
  });

  // Tombol Tambahkan Item dari Form ke Daftar Pesanan
  btnAddItemToList.addEventListener("click", () => {
    const selectedId = menuSelect.value;
    const qty = parseInt(qtyInput.value, 10) || 1;
    if (!selectedId) {
      alert("Silakan pilih menu terlebih dahulu.");
      return;
    }
    addToCart(selectedId, qty);
    qtyInput.value = 1;
    renderOrderSummary();
  });

  // Render Ringkasan Pesanan di Panel Kanan
  window.renderOrderSummary = function () {
    const cart = getCart();
    const hitung = hitungTotal(cart);
    document.getElementById("summaryDiscount").style.display =
      hitung.diskon > 0 ? "block" : "none";
    if (cart.length === 0) {
      summaryList.innerHTML = `<p style="font-size:0.9rem;opacity:0.75;">Belum ada item dipilih.</p>`;
      summaryTotal.textContent = "Rp 0";
      return;
    }

    summaryList.innerHTML = cart
      .map((item, idx) => {
        return `
          <div class="cart-item-row">
            <div class="cart-item-info">
              <img src="${(MENU_PRODUCTS.find((p) => p.id === item.id) || item).image}" alt="${item.name}">
              <div>
                <div style="font-weight:700;color:var(--brown-dark);font-size:0.95rem;">${item.name}</div>
                <div style="font-size:0.85rem;color:var(--maroon);font-weight:700;">${formatRupiah(item.price)} x ${item.qty}</div>
              </div>
            </div>
            <button type="button" onclick="removeCartItem(${idx})" style="background:none;border:none;color:#C53030;font-weight:800;cursor:pointer;font-size:0.85rem;">Hapus</button>
          </div>
        `;
      })
      .join("");

    document.getElementById("summarySubtotal").textContent = formatRupiah(
      hitung.subtotal,
    );
    document.getElementById("summaryDiscountLabel").textContent =
      `Diskon ${hitung.persen}% pembelian pertama`;
    document.getElementById("summaryDiscountAmount").textContent =
      "- " + formatRupiah(hitung.diskon);
    summaryTotal.textContent = formatRupiah(hitung.total);
  };

  window.removeCartItem = function (index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderOrderSummary();
  };

  renderOrderSummary();

  // Submit Form: Kirim ke Google Spreadsheet & Buka WhatsApp Admin
  const orderForm = document.getElementById("orderForm");
  orderForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const cart = getCart();
    if (cart.length === 0) {
      alert("Daftar pesanan masih kosong. Silakan pilih minimal 1 minuman.");
      return;
    }

    const nama = document.getElementById("namaLengkap").value.trim();
    const waCustomer = document.getElementById("nomorWa").value.trim();
    const metodePesan = document.querySelector(
      'input[name="metodePemesanan"]:checked',
    ).value;
    const alamat =
      document.getElementById("alamatPengantaran").value.trim() || "-";
    const metodeBayar = document.querySelector(
      'input[name="metodePembayaran"]:checked',
    ).value;
    const catatan =
      document.getElementById("catatanTambahan").value.trim() || "-";

    const { subtotal, persen, diskon, total: totalHarga } = hitungTotal(cart);
    const infoDiskon = `Diskon ${persen}% pembelian pertama`;
    const detailItemsText = cart
      .map(
        (item, i) =>
          `${i + 1}. ${item.name} (${item.qty}x) = ${formatRupiah(item.price * item.qty)}`,
      )
      .join("\n");

    const detailItemsSingleLine = cart
      .map((item) => `${item.name} (${item.qty}x)`)
      .join(", ");

    const submitBtn = document.getElementById("btnSubmitOrder");
    submitBtn.disabled = true;
    submitBtn.textContent = "Memproses Pesanan...";

    // 1. Kirim data ke Google Spreadsheet (jika URL Apps Script sudah diisi di config.js)
    if (SITE_CONFIG.googleSheetScriptUrl) {
      try {
        const payload = new URLSearchParams({
          waktu: new Date().toLocaleString("id-ID"),
          nama: nama,
          whatsapp: waCustomer,
          metode_pemesanan: metodePesan,
          alamat: alamat,
          pesanan: detailItemsSingleLine,
          total: totalHarga,
          pembayaran: metodeBayar,
          catatan:
            diskon > 0
              ? `${catatan} | ${infoDiskon}: -${formatRupiah(diskon)} dari ${formatRupiah(subtotal)}`
              : catatan,
        });

        await fetch(SITE_CONFIG.googleSheetScriptUrl, {
          method: "POST",
          mode: "no-cors",
          body: payload,
        });
      } catch (err) {
        console.error("Gagal mencatat ke Spreadsheet:", err);
      }
    }

    // 2. Format Pesan WhatsApp Admin
    const waMessage =
      `Halo Admin *${SITE_CONFIG.brandName}*! Saya ingin memesan minuman:\n\n` +
      `*DATA PELANGGAN*\n` +
      `• Nama: ${nama}\n` +
      `• No. WA: ${waCustomer}\n` +
      `• Metode: ${metodePesan}\n` +
      `• Alamat: ${alamat}\n\n` +
      `*DETAIL PESANAN*\n` +
      `${detailItemsText}\n\n` +
      (diskon > 0
        ? `Harga awal: ${formatRupiah(subtotal)}\n` +
          `${infoDiskon}: -${formatRupiah(diskon)}\n`
        : "") +
      `*Total Bayar: ${formatRupiah(totalHarga)}*\n` +
      `• Pembayaran: ${metodeBayar}\n` +
      `• Catatan: ${catatan}\n\n` +
      `Terima kasih!`;

    const waUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(waMessage)}`;

    // Reset keranjang & arahkan ke WhatsApp
    localStorage.removeItem("laksamana_cart");
    localStorage.setItem("laksamana_pernah_pesan", "1");
    updateCartBadge();
    submitBtn.disabled = false;
    submitBtn.textContent = "Kirim Pesanan →";

    window.open(waUrl, "_blank");
  });
}
