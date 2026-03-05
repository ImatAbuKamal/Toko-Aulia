
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';

declare global {
  interface Window {
    snap: any;
    Swal: any;
  }
}

export default function Home() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [carousels, setCarousels] = useState<any[]>([]);
  const [abouts, setAbouts] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [footerData, setFooterData] = useState<any>({});
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({ name: '', email: '', phone: '' });

  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial data fetching
    const fetchData = async () => {
      try {
        const [prodRes, caroRes, abRes, conRes, footRes] = await Promise.all([
          fetch('/api/products').then(r => r.json()),
          fetch('/api/home').then(r => r.json()),
          fetch('/api/about').then(r => r.json()),
          fetch('/api/contact').then(r => r.json()),
          fetch('/api/footer').then(r => r.json())
        ]);

        if (prodRes.success) setProducts(prodRes.products || []);
        if (caroRes.success) setCarousels(caroRes.carousels || []);
        if (abRes.success) setAbouts(abRes.abouts || []);
        if (conRes.success) setContacts(conRes.contacts || []);
        if (footRes.success) setFooterData(footRes.footer || {});
      } catch (error) {
        console.error("Error loading data", error);
      }
    };

    fetchData();

    // Load cart from local storage
    const savedCart = localStorage.getItem('cart');
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Carousel Auto-slide
  useEffect(() => {
    if (currentPage === 'home' && carousels.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % carousels.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [currentPage, carousels]);

  useEffect(() => {
    if (carouselRef.current) {
      const slideWidth = carouselRef.current.clientWidth;
      carouselRef.current.scrollTo({
        left: currentSlide * slideWidth,
        behavior: 'smooth'
      });
    }
  }, [currentSlide]);

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id);
    const currentQty = existing ? existing.quantity : 0;

    if (currentQty + 1 > product.stock) {
      window.Swal?.fire({
        icon: "error",
        title: "Stok tidak mencukupi",
        text: `Stok tersedia hanya ${product.stock} item.`,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000
      });
      return;
    }

    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }

    window.Swal?.fire({
      icon: "success",
      title: `${product.name} ditambahkan`,
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true
    });
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        const prod = products.find(p => p.id === id);
        if (newQty > (prod?.stock || item.stock)) {
           window.Swal?.fire({
            icon: "error",
            title: "Stok tidak mencukupi",
            text: `Stok tersedia hanya ${prod?.stock || item.stock} item.`,
            toast: true,
            position: "top-end",
            showConfirmButton: false,
            timer: 3000
          });
          return item;
        }
        if (newQty < 1) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const totalCartAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = async () => {
    if (!checkoutForm.name || !checkoutForm.email || !checkoutForm.phone) {
      window.Swal?.fire({
        icon: "warning",
        title: "Data belum lengkap",
        text: "Mohon isi semua data checkout.",
        confirmButtonColor: "#3b82f6"
      });
      return;
    }

    setIsCheckingOut(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: checkoutForm,
          items: cart,
          totalAmount: totalCartAmount
        })
      });
      const data = await res.json();

      if (data.success && window.snap) {
        window.snap.pay(data.snapToken, {
          onSuccess: async (result: any) => {
            await fetch('/api/confirm', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderId: data.orderId, status: 'success' })
            });
            setCart([]);
            setIsCartOpen(false);
            window.Swal?.fire({
              icon: "success",
              title: "Pembayaran Berhasil!",
              text: "Terima kasih telah berbelanja.",
              confirmButtonColor: "#10b981"
            });
          },
          onPending: () => {
            window.Swal?.fire({
              icon: "info",
              title: "Pembayaran Tertunda",
              text: "Silakan selesaikan pembayaran Anda."
            });
          },
          onError: () => {
            window.Swal?.fire({
              icon: "error",
              title: "Pembayaran Gagal",
              text: "Terjadi kesalahan saat memproses pembayaran."
            });
          },
          onClose: () => setIsCheckingOut(false)
        });
      }
    } catch (error) {
      console.error(error);
      setIsCheckingOut(false);
    }
  };

  const storeName = footerData.storeName || 'estetik.store';

  return (
    <>
      <header>
        <div className="header-left">
          <div className="hamburger" onClick={() => setIsSidebarOpen(true)}>
            <i className="fas fa-bars"></i>
          </div>
          <div className="logo">{storeName}</div>
          <nav className="desktop-nav">
            <a className={currentPage === 'home' ? 'active' : ''} onClick={() => setCurrentPage('home')}>Home</a>
            <a className={currentPage === 'products' ? 'active' : ''} onClick={() => setCurrentPage('products')}>Products</a>
            <a className={currentPage === 'about' ? 'active' : ''} onClick={() => setCurrentPage('about')}>About</a>
            <a className={currentPage === 'contact' ? 'active' : ''} onClick={() => setCurrentPage('contact')}>Contact</a>
          </nav>
        </div>
        <div className="cart-icon" onClick={() => setIsCartOpen(true)}>
          <i className="fas fa-shopping-bag"></i>
          <span className="cart-badge">{cart.reduce((s, i) => s + i.quantity, 0)}</span>
        </div>
      </header>

      {/* Mobile Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span className="logo">{storeName}</span>
          <i className="fas fa-times close-sidebar" onClick={() => setIsSidebarOpen(false)}></i>
        </div>
        <nav className="sidebar-nav">
          <a className={currentPage === 'home' ? 'active' : ''} onClick={() => { setCurrentPage('home'); setIsSidebarOpen(false); }}>Home</a>
          <a className={currentPage === 'products' ? 'active' : ''} onClick={() => { setCurrentPage('products'); setIsSidebarOpen(false); }}>Products</a>
          <a className={currentPage === 'about' ? 'active' : ''} onClick={() => { setCurrentPage('about'); setIsSidebarOpen(false); }}>About</a>
          <a className={currentPage === 'contact' ? 'active' : ''} onClick={() => { setCurrentPage('contact'); setIsSidebarOpen(false); }}>Contact</a>
        </nav>
      </aside>

      {/* Cart Sidebar */}
      <aside className={`cart-sidebar ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h3><i className="fas fa-shopping-bag" style={{ marginRight: '0.5rem' }}></i> Keranjang</h3>
          <button className="close-cart" onClick={() => setIsCartOpen(false)}><i className="fas fa-times"></i></button>
        </div>
        <div className="cart-scroll-area">
          {cart.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem', color: '#64748b' }}>
              <i className="fas fa-shopping-bag fa-3x" style={{ opacity: 0.5 }}></i>
              <p style={{ marginTop: '1rem' }}>Keranjang kosong</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div key={item.id} className="cart-item">
                    <img src={item.imageUrl} className="cart-item-img" alt={item.name} />
                    <div className="cart-item-details">
                      <div className="cart-item-title">{item.name}</div>
                      <div className="cart-item-price">Rp {item.price.toLocaleString('id-ID')}</div>
                      <div className="cart-item-actions">
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)} disabled={item.quantity <= 1}><i className="fas fa-minus"></i></button>
                        <span style={{ fontWeight: 600, minWidth: '24px', textAlign: 'center' }}>{item.quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}><i className="fas fa-plus"></i></button>
                        <button className="qty-btn danger" onClick={() => removeFromCart(item.id)} style={{ marginLeft: 'auto' }}><i className="fas fa-trash-alt"></i></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="checkout-form-container">
                <div className="checkout-form">
                  <div className="form-group">
                    <label>Nama Lengkap</label>
                    <input type="text" value={checkoutForm.name} onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })} placeholder="John Doe" />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={checkoutForm.email} onChange={(e) => setCheckoutForm({ ...checkoutForm, email: e.target.value })} placeholder="hello@example.com" />
                  </div>
                  <div className="form-group">
                    <label>Nomor Telepon</label>
                    <input type="tel" value={checkoutForm.phone} onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} placeholder="+62 812 3456 7890" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        <div className="cart-footer">
          <div className="cart-total">
            <span>Total</span>
            <span>Rp {totalCartAmount.toLocaleString('id-ID')}</span>
          </div>
          <button className="btn-checkout" disabled={cart.length === 0 || isCheckingOut} onClick={handleCheckout}>
            {isCheckingOut ? <span className="loading"></span> : <i className="fas fa-lock"></i>} Checkout
          </button>
        </div>
      </aside>

      <div className={`overlay ${(isSidebarOpen || isCartOpen) ? 'active' : ''}`} onClick={() => { setIsSidebarOpen(false); setIsCartOpen(false); }}></div>

      <main className="container">
        {currentPage === 'home' && (
          <>
            <section className="carousel-section">
              <div className="carousel-container" ref={carouselRef}>
                {carousels.length === 0 ? (
                  <div className="skeleton" style={{ width: '100%', height: '100%' }}></div>
                ) : (
                  carousels.map((c, idx) => (
                    <div key={c.id} className="carousel-item">
                      <Image 
                        src={c.imageUrl || 'https://picsum.photos/seed/101/1200/400'} 
                        alt={c.title} 
                        width={1200} 
                        height={400} 
                        style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                        data-ai-hint="aesthetic interior"
                      />
                      <div className="carousel-caption">
                        <h3>{c.title || 'Promo Spesial'}</h3>
                        <p>{c.caption || ''}</p>
                        {c.link && <a href={c.link} target="_blank" rel="noopener noreferrer">Lihat Selengkapnya →</a>}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="carousel-indicators">
                {carousels.map((_, idx) => (
                  <span key={idx} className={`dot ${currentSlide === idx ? 'active' : ''}`} onClick={() => setCurrentSlide(idx)}></span>
                ))}
              </div>
            </section>
            
            <section>
              <h1 className="section-title">Produk Terpopuler</h1>
              <div className="product-grid">
                {products.length === 0 ? (
                  Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: '350px' }}></div>)
                ) : (
                  products.slice(0, 4).map(product => (
                    <ProductCard key={product.id} product={product} onAddToCart={() => addToCart(product)} />
                  ))
                )}
              </div>
              <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button className="btn-add" style={{ width: 'auto', padding: '0.8rem 2rem' }} onClick={() => setCurrentPage('products')}>Lihat Semua Produk</button>
              </div>
            </section>
          </>
        )}

        {currentPage === 'products' && (
          <section>
            <h1 className="section-title">Semua Produk</h1>
            <div className="product-grid">
              {products.length === 0 ? (
                Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: '350px' }}></div>)
              ) : (
                products.map(product => (
                  <ProductCard key={product.id} product={product} onAddToCart={() => addToCart(product)} />
                ))
              )}
            </div>
          </section>
        )}

        {currentPage === 'about' && (
          <section>
            <h2 className="section-title">Tentang Kami</h2>
            <div className="about-grid">
              {abouts.length === 0 ? (
                <div className="skeleton" style={{ height: '200px', width: '100%' }}></div>
              ) : (
                abouts.map((a, i) => (
                  <div key={i} className="about-item">
                    <h4>{a.title || 'Informasi'}</h4>
                    <p>{a.content || ''}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {currentPage === 'contact' && (
          <section>
            <h2 className="section-title">Hubungi Kami</h2>
            <div className="contact-grid">
              <div className="contact-info">
                {contacts.length > 0 ? (
                  <>
                    <div><i className="fas fa-phone-alt"></i> {contacts[0].phone}</div>
                    <div><i className="fas fa-envelope"></i> {contacts[0].email}</div>
                    <div><i className="fas fa-map-marker-alt"></i> {contacts[0].address}</div>
                  </>
                ) : (
                  <div className="skeleton" style={{ height: '150px' }}></div>
                )}
              </div>
              <div className="map-container">
                {contacts.length > 0 ? (
                  <iframe src={contacts[0].mapUrl} allowFullScreen loading="lazy"></iframe>
                ) : (
                  <div className="skeleton" style={{ height: '300px' }}></div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer>
        <div className="footer-content">
          <div className="store-name">{storeName}</div>
          <div className="social-links">
            {footerData.facebook && <a href={footerData.facebook} target="_blank" rel="noopener noreferrer"><i className="fab fa-facebook"></i></a>}
            {footerData.instagram && <a href={footerData.instagram} target="_blank" rel="noopener noreferrer"><i className="fab fa-instagram"></i></a>}
            {footerData.youtube && <a href={footerData.youtube} target="_blank" rel="noopener noreferrer"><i className="fab fa-youtube"></i></a>}
            {footerData.tiktok && <a href={footerData.tiktok} target="_blank" rel="noopener noreferrer"><i className="fab fa-tiktok"></i></a>}
          </div>
          <div className="copyright">© {new Date().getFullYear()} {storeName}. All rights reserved.</div>
        </div>
      </footer>
    </>
  );
}

function ProductCard({ product, onAddToCart }: { product: any, onAddToCart: () => void }) {
  const stock = product.stock || 0;
  return (
    <div className="product-card">
      <Image 
        src={product.imageUrl || 'https://picsum.photos/seed/201/600/600'} 
        alt={product.name} 
        width={600} 
        height={600} 
        className="product-image"
        data-ai-hint="aesthetic product"
      />
      <div className="product-info">
        <div className="product-title">{product.name}</div>
        <div className="product-price">Rp {Number(product.price).toLocaleString('id-ID')}</div>
        <div className="product-stock">{stock > 0 ? `Stok: ${stock}` : 'Stok habis'}</div>
        <button className="btn-add" onClick={onAddToCart} disabled={stock <= 0}>
          <i className="fas fa-shopping-bag"></i> {stock > 0 ? 'Tambah' : 'Habis'}
        </button>
      </div>
    </div>
  );
}
