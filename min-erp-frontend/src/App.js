import React, { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  // --- STATE YÖNETİMİ ---
  const [user, setUser] = useState(null); 
  const [products, setProducts] = useState([]); 
  const [usersList, setUsersList] = useState([]); 
  const [activeTab, setActiveTab] = useState('products'); 
  
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [productForm, setProductForm] = useState({ name: '', sku: '', price: '', stock: '' });
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'admin' });

  // --- API FONKSİYONLARI ---

  const fetchProducts = () => {
    axios.get('http://localhost:8000/api/products')
      .then(res => setProducts(res.data.data))
      .catch(err => console.error("Ürün hatası:", err));
  };

  const fetchUsers = () => {
    axios.get('http://localhost:8000/api/users')
      .then(res => setUsersList(res.data.data))
      .catch(err => console.error("Kullanıcı listesi hatası:", err));
  };

  useEffect(() => {
    if (user) {
      if (activeTab === 'products') fetchProducts();
      if (activeTab === 'users' && user.role === 'super-admin') fetchUsers();
    }
  }, [user, activeTab]);

  const handleLogin = (e) => {
    e.preventDefault();
    axios.post('http://localhost:8000/api/login', loginData)
      .then(res => setUser(res.data.user))
      .catch(() => alert("Giriş başarısız! Bilgileri kontrol et kanka."));
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    axios.post('http://localhost:8000/api/products', productForm)
      .then(() => {
        alert("Ürün başarıyla eklendi!");
        setProductForm({ name: '', sku: '', price: '', stock: '' });
        fetchProducts();
      })
      .catch(err => alert("Hata! SKU benzersiz olmalı veya yetkiniz yok."));
  };

  // SİLME FONKSİYONU (YENİDEN EKLENDİ)
  const handleDeleteProduct = (id) => {
    if (window.confirm("Bu ürünü silmek istediğine emin misin kanka?")) {
      axios.delete(`http://localhost:8000/api/products/${id}`)
        .then(() => {
          alert("Ürün sistemden silindi.");
          fetchProducts();
        })
        .catch(err => alert("Hata! Silme yetkiniz yok."));
    }
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    axios.post('http://localhost:8000/api/register-admin', userForm)
      .then(() => {
        alert("Yeni kullanıcı oluşturuldu!");
        setUserForm({ name: '', email: '', password: '', role: 'admin' });
        fetchUsers();
      })
      .catch(err => alert("Kullanıcı oluşturulamadı."));
  };

  // --- GÖRÜNÜM (RENDER) ---

  if (!user) {
    return (
      <div style={loginPageStyle}>
        <div style={loginCardStyle}>
          <h2 style={{ textAlign: 'center', color: '#2c3e50' }}>🛡️ Min-ERP Giriş</h2>
          <form onSubmit={handleLogin} style={flexColumn}>
            <input style={inputStyle} type="email" placeholder="Email" onChange={e => setLoginData({...loginData, email: e.target.value})} required />
            <input style={inputStyle} type="password" placeholder="Şifre" onChange={e => setLoginData({...loginData, password: e.target.value})} required />
            <button type="submit" style={primaryBtn}>Sisteme Eriş</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div>
          <h1 style={{ margin: 0 }}>Min-ERP Panel</h1>
          <span style={roleBadge(user.role)}>Oturum: {user.name} ({user.role})</span>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setActiveTab('products')} style={tabBtn(activeTab === 'products')}>📦 Stoklar</button>
          {user.role === 'super-admin' && (
            <button onClick={() => setActiveTab('users')} style={tabBtn(activeTab === 'users')}>👥 Kullanıcılar</button>
          )}
          <button onClick={() => setUser(null)} style={logoutBtn}>Çıkış Yap</button>
        </div>
      </header>

      {activeTab === 'products' && (
        <>
          {(user.role === 'super-admin' || user.role === 'admin') && (
            <section style={sectionCard}>
              <h3>➕ Yeni Ürün Girişi</h3>
              <form onSubmit={handleAddProduct} style={flexRow}>
                <input style={inputStyle} placeholder="Ürün Adı" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
                <input style={inputStyle} placeholder="SKU" value={productForm.sku} onChange={e => setProductForm({...productForm, sku: e.target.value})} />
                <input style={inputStyle} type="number" placeholder="Fiyat" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} />
                <input style={inputStyle} type="number" placeholder="Stok" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} />
                <button type="submit" style={successBtn}>Ürünü Kaydet</button>
              </form>
            </section>
          )}

          <div style={tableWrapper}>
            <table style={mainTable}>
              <thead>
                <tr style={tableHeaderRow}>
                  <th style={thStyle}>Ürün</th>
                  <th style={thStyle}>SKU</th>
                  <th style={thStyle}>Fiyat</th>
                  <th style={thStyle}>Mevcut Stok</th>
                  {/* Yetki Kontrolü */}
                  {(user.role === 'super-admin' || user.role === 'admin') && <th style={thStyle}>İşlemler</th>}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} style={tableRow}>
                    <td style={tdStyle}>{p.name}</td>
                    <td style={tdStyle}><code>{p.sku}</code></td>
                    <td style={tdStyle}>{p.price} TL</td>
                    <td style={tdStyle}>{p.stock <= 5 ? <span style={{color: 'red', fontWeight: 'bold'}}>{p.stock} (KRİTİK)</span> : p.stock}</td>
                    {/* Sadece Admin/SuperAdmin Silebilir */}
                    {(user.role === 'super-admin' || user.role === 'admin') && (
                      <td style={tdStyle}>
                        <button onClick={() => handleDeleteProduct(p.id)} style={deleteBtnStyle}>🗑️ Sil</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'users' && user.role === 'super-admin' && (
        <div style={flexColumn}>
          <section style={sectionCard}>
            <h3>👤 Yeni Personel Tanımla</h3>
            <form onSubmit={handleAddUser} style={flexRow}>
              <input style={inputStyle} placeholder="Ad Soyad" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} />
              <input style={inputStyle} type="email" placeholder="Email" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} />
              <input style={inputStyle} type="password" placeholder="Şifre" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} />
              <select style={inputStyle} value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})}>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
              <button type="submit" style={primaryBtn}>Hesap Aç</button>
            </form>
          </section>

          <div style={tableWrapper}>
            <table style={mainTable}>
              <thead>
                <tr style={{backgroundColor: '#f8f9fa'}}>
                  <th style={thStyle}>Ad Soyad</th>
                  <th style={thStyle}>E-posta</th>
                  <th style={thStyle}>Yetki</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id} style={tableRow}>
                    <td style={tdStyle}>{u.name}</td>
                    <td style={tdStyle}>{u.email}</td>
                    <td style={tdStyle}><span style={roleBadge(u.role)}>{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// --- STİLLER ---
const loginPageStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#e9ecef' };
const loginCardStyle = { backgroundColor: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 8px 30px rgba(0,0,0,0.1)', width: '380px' };
const containerStyle = { padding: '40px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Arial, sans-serif' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', paddingBottom: '20px', borderBottom: '2px solid #eee' };
const sectionCard = { backgroundColor: '#f8f9fa', padding: '25px', borderRadius: '12px', marginBottom: '30px', border: '1px solid #dee2e6' };
const inputStyle = { padding: '12px', borderRadius: '8px', border: '1px solid #ced4da', flex: 1 };
const primaryBtn = { padding: '12px 20px', backgroundColor: '#0d6efd', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' };
const successBtn = { padding: '12px 20px', backgroundColor: '#198754', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' };
const deleteBtnStyle = { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' };
const logoutBtn = { backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer' };
const flexRow = { display: 'flex', gap: '15px', flexWrap: 'wrap' };
const flexColumn = { display: 'flex', flexDirection: 'column', gap: '15px' };
const tableWrapper = { boxShadow: '0 4px 15px rgba(0,0,0,0.05)', borderRadius: '12px', overflow: 'hidden' };
const mainTable = { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' };
const tableHeaderRow = { backgroundColor: '#212529', color: 'white' };
const thStyle = { padding: '15px', textAlign: 'left' };
const tdStyle = { padding: '15px', borderBottom: '1px solid #dee2e6' };
const tableRow = { transition: '0.3s' };
const tabBtn = (active) => ({
  padding: '10px 20px', backgroundColor: active ? '#212529' : 'transparent', color: active ? 'white' : '#212529',
  border: '1px solid #212529', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
});
const roleBadge = (role) => ({
  fontSize: '11px', padding: '4px 10px', borderRadius: '20px', color: 'white',
  backgroundColor: role === 'super-admin' ? '#6f42c1' : (role === 'admin' ? '#0dcaf0' : '#6c757d')
});

export default App;