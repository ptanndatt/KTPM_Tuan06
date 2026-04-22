import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { API } from './config'

const emptyFoodForm = {
  name: '',
  description: '',
  price: '',
  imageUrl: ''
}

const adminOrderStatuses = ['CONFIRMED', 'SHIPPING', 'DELIVERED', 'CANCELLED']

export default function App() {
  const [mode, setMode] = useState('login')
  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'USER'
  })
  const [loginForm, setLoginForm] = useState({
    email: 'user@mini.local',
    password: '123456'
  })

  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('mini_user') || 'null'))
  const [foods, setFoods] = useState([])
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([])
  const [message, setMessage] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('COD')

  const [foodForm, setFoodForm] = useState(emptyFoodForm)
  const [editingFoodId, setEditingFoodId] = useState(null)
  const [selectedImageName, setSelectedImageName] = useState('')

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  )

  useEffect(() => {
    loadFoods()
  }, [])

  useEffect(() => {
    if (user) {
      loadOrders()
    } else {
      setOrders([])
    }
  }, [user])

  const loadFoods = async () => {
    try {
      const res = await axios.get(`${API.FOOD}/foods`)
      setFoods(res.data)
    } catch {
      setMessage('Không tải được danh sách món')
    }
  }

  const loadOrders = async () => {
    if (!user) return
    try {
      const res = await axios.get(`${API.ORDER}/orders?requesterId=${user.id}`)
      setOrders(res.data)
    } catch (e) {
      setMessage(e.response?.data?.message || 'Không tải được đơn hàng')
    }
  }

  const handleRegister = async () => {
    try {
      await axios.post(`${API.USER}/register`, registerForm)
      setMessage('Đăng ký thành công')
      setMode('login')
      setLoginForm({
        email: registerForm.email,
        password: registerForm.password
      })
    } catch (e) {
      setMessage(e.response?.data?.message || 'Đăng ký thất bại')
    }
  }

  const handleLogin = async () => {
    try {
      const res = await axios.post(`${API.USER}/login`, loginForm)
      setUser(res.data.user)
      localStorage.setItem('mini_user', JSON.stringify(res.data.user))
      setMessage(`Xin chào ${res.data.user.fullName}`)
    } catch (e) {
      setMessage(e.response?.data?.message || 'Đăng nhập thất bại')
    }
  }

  const logout = () => {
    localStorage.removeItem('mini_user')
    setUser(null)
    setCart([])
    setOrders([])
    setMessage('Đã đăng xuất')
  }

  const addToCart = (food) => {
    setCart((prev) => {
      const existed = prev.find((item) => item.id === food.id)
      if (existed) {
        return prev.map((item) =>
          item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [...prev, { ...food, quantity: 1 }]
    })
    setMessage(`Đã thêm ${food.name} vào giỏ`)
  }

  const decreaseQty = (foodId) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === foodId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const increaseQty = (foodId) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === foodId ? { ...item, quantity: item.quantity + 1 } : item
      )
    )
  }

  const removeFromCart = (foodId) => {
    setCart((prev) => prev.filter((item) => item.id !== foodId))
  }

  const createOrder = async () => {
    if (!user) return setMessage('Phải đăng nhập trước')
    if (cart.length === 0) return setMessage('Giỏ hàng đang rỗng')

    try {
      const payload = {
        userId: user.id,
        paymentMethod,
        items: cart.map((item) => ({
          foodId: item.id,
          quantity: item.quantity
        }))
      }

      await axios.post(`${API.ORDER}/orders`, payload)
      setCart([])
      await loadOrders()
      setMessage('Tạo order thành công')
    } catch (e) {
      setMessage(e.response?.data?.message || 'Tạo order thất bại')
    }
  }

  const payOrder = async (orderId) => {
    try {
      const res = await axios.post(`${API.PAYMENT}/payments`, {
        orderId,
        method: paymentMethod
      })
      setMessage(res.data.notification || 'Thanh toán thành công')
      await loadOrders()
    } catch (e) {
      setMessage(e.response?.data?.message || 'Thanh toán thất bại')
    }
  }

  const updateOrderStatusByAdmin = async (orderId, status) => {
    if (!user || user.role !== 'ADMIN') {
      return setMessage('Chỉ ADMIN mới được cập nhật trạng thái đơn hàng')
    }

    try {
      await axios.put(
        `${API.ORDER}/orders/${orderId}/status?requesterId=${user.id}&status=${status}`
      )
      await loadOrders()
      setMessage(`Đã cập nhật đơn #${orderId} sang ${status}`)
    } catch (e) {
      setMessage(e.response?.data?.message || 'Cập nhật trạng thái thất bại')
    }
  }

  const resetFoodForm = () => {
    setFoodForm(emptyFoodForm)
    setEditingFoodId(null)
    setSelectedImageName('')
  }

  const handlePickImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setSelectedImageName(file.name)

    const reader = new FileReader()
    reader.onloadend = () => {
      setFoodForm((prev) => ({
        ...prev,
        imageUrl: reader.result
      }))
    }
    reader.readAsDataURL(file)
  }

  const handleFoodSubmit = async () => {
    if (!user || user.role !== 'ADMIN') {
      return setMessage('Chỉ ADMIN mới được thêm/sửa món ăn')
    }

    if (!foodForm.name || !foodForm.description || !foodForm.price || !foodForm.imageUrl) {
      return setMessage('Nhập đầy đủ thông tin món ăn')
    }

    try {
      const payload = {
        name: foodForm.name,
        description: foodForm.description,
        price: Number(foodForm.price),
        imageUrl: foodForm.imageUrl
      }

      if (editingFoodId) {
        await axios.put(`${API.FOOD}/foods/${editingFoodId}?adminId=${user.id}`, payload)
        setMessage('Cập nhật món thành công')
      } else {
        await axios.post(`${API.FOOD}/foods?adminId=${user.id}`, payload)
        setMessage('Thêm món thành công')
      }

      resetFoodForm()
      await loadFoods()
    } catch (e) {
      setMessage(e.response?.data?.message || 'Lưu món thất bại')
    }
  }

  const handleEditFood = (food) => {
    if (!user || user.role !== 'ADMIN') {
      return setMessage('Chỉ ADMIN mới được sửa món')
    }

    setEditingFoodId(food.id)
    setFoodForm({
      name: food.name,
      description: food.description,
      price: food.price,
      imageUrl: food.imageUrl
    })
    setSelectedImageName('Ảnh hiện tại')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteFood = async (foodId) => {
    if (!user || user.role !== 'ADMIN') {
      return setMessage('Chỉ ADMIN mới được xóa món')
    }

    const ok = window.confirm('Xóa món này hả?')
    if (!ok) return

    try {
      await axios.delete(`${API.FOOD}/foods/${foodId}?adminId=${user.id}`)
      setCart((prev) => prev.filter((item) => item.id !== foodId))
      await loadFoods()
      if (editingFoodId === foodId) resetFoodForm()
      setMessage('Xóa món thành công')
    } catch (e) {
      setMessage(e.response?.data?.message || 'Xóa món thất bại')
    }
  }

  const messageType =
    message.toLowerCase().includes('thất bại') || message.toLowerCase().includes('không')
      ? 'error'
      : 'success'

  return (
    <div className="page">
      <div className="container">
       <header className="hero">
  <div>
    <h1>Mini Food Ordering System</h1>
    <p className="hero-text">
      Hệ thống đặt món ăn nhanh, tiện lợi và dễ sử dụng.
    </p>
  </div>

          <div className="hero-stats">
            <div className="stat-card">
              <span>Món ăn</span>
              <strong>{foods.length}</strong>
            </div>
            <div className="stat-card">
              <span>Trong giỏ</span>
              <strong>{cart.reduce((sum, item) => sum + item.quantity, 0)}</strong>
            </div>
            <div className="stat-card">
              <span>Đơn hàng</span>
              <strong>{orders.length}</strong>
            </div>
          </div>
        </header>

        {message && <div className={`message ${messageType}`}>{message}</div>}

        <div className="grid two-col top-grid">
          <section className="card">
            <div className="card-header">
              <h2>{mode === 'login' ? 'Đăng nhập hệ thống' : 'Tạo tài khoản mới'}</h2>
            </div>

            {mode === 'login' ? (
              <div className="form-grid">
                <input
                  placeholder="Email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                />
                <input
                  placeholder="Password"
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
                <div className="button-row">
                  <button onClick={handleLogin}>Đăng nhập</button>
                  <button className="secondary" onClick={() => setMode('register')}>
                    Qua đăng ký
                  </button>
                </div>
              </div>
            ) : (
              <div className="form-grid">
                <input
                  placeholder="Họ tên"
                  value={registerForm.fullName}
                  onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                />
                <input
                  placeholder="Email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                />
                <input
                  placeholder="Password"
                  type="password"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                />
                <select
                  value={registerForm.role}
                  onChange={(e) => setRegisterForm({ ...registerForm, role: e.target.value })}
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <div className="button-row">
                  <button onClick={handleRegister}>Đăng ký</button>
                  <button className="secondary" onClick={() => setMode('login')}>
                    Qua đăng nhập
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <h2>Thông tin người dùng</h2>
            </div>

            {user ? (
              <div className="profile-box">
                <div className="avatar-circle">
                  {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </div>

                <div className="profile-info">
                  <p><span>ID</span><strong>{user.id}</strong></p>
                  <p><span>Họ tên</span><strong>{user.fullName}</strong></p>
                  <p><span>Email</span><strong>{user.email}</strong></p>
                  <p><span>Role</span><strong>{user.role}</strong></p>
                </div>

                <button className="danger" onClick={logout}>Logout</button>
              </div>
            ) : (
              <div className="empty-box">Chưa đăng nhập</div>
            )}
          </section>
        </div>

        {user?.role === 'ADMIN' && (
          <section className="card">
            <div className="card-header">
              <h2>Quản lý món ăn</h2>
              <p className="subtext">Chỉ ADMIN mới được thêm, sửa, xóa món.</p>
            </div>

            <div className="form-grid">
              <input
                placeholder="Tên món"
                value={foodForm.name}
                onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
              />
              <input
                placeholder="Mô tả"
                value={foodForm.description}
                onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })}
              />
              <input
                placeholder="Giá"
                type="number"
                value={foodForm.price}
                onChange={(e) => setFoodForm({ ...foodForm, price: e.target.value })}
              />

              <input type="file" accept="image/*" onChange={handlePickImage} />

              {selectedImageName && (
                <div className="mini-status">Ảnh đã chọn: {selectedImageName}</div>
              )}

              {foodForm.imageUrl && (
                <div style={{ maxWidth: '220px' }}>
                  <img
                    src={foodForm.imageUrl}
                    alt="preview"
                    style={{ width: '100%', borderRadius: '14px', objectFit: 'cover' }}
                  />
                </div>
              )}

              <div className="button-row">
                <button onClick={handleFoodSubmit}>
                  {editingFoodId ? 'Lưu cập nhật' : 'Thêm món'}
                </button>
                <button className="secondary" onClick={resetFoodForm}>
                  Làm mới form
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="card">
          <div className="row-between section-head">
            <div>
              <h2>Danh sách món ăn</h2>
              <p className="subtext">Dữ liệu lấy từ Food Service.</p>
            </div>
            <button className="secondary" onClick={loadFoods}>Reload món</button>
          </div>

          <div className="food-grid">
            {foods.map((food) => (
              <div className="food-card" key={food.id}>
                <div className="food-image-wrap">
                  <img src={food.imageUrl} alt={food.name} />
                </div>
                <div className="food-content">
                  <h3>{food.name}</h3>
                  <p className="food-desc">{food.description}</p>
                  <div className="food-footer">
                    <p className="price">{Number(food.price).toLocaleString()}đ</p>

                    <div className="button-row">
                      <button onClick={() => addToCart(food)}>Thêm vào giỏ</button>

                      {user?.role === 'ADMIN' && (
                        <>
                          <button className="secondary" onClick={() => handleEditFood(food)}>
                            Sửa
                          </button>
                          <button className="danger" onClick={() => handleDeleteFood(food.id)}>
                            Xóa
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid two-col bottom-grid">
          <section className="card">
            <div className="card-header">
              <h2>Giỏ hàng</h2>
            </div>

            {cart.length === 0 ? (
              <div className="empty-box">Chưa có món nào trong giỏ</div>
            ) : (
              <div className="cart-list">
                {cart.map((item) => (
                  <div key={item.id} className="cart-item">
                    <div>
                      <strong>{item.name}</strong>
                      <p>{Number(item.price).toLocaleString()}đ / món</p>
                    </div>

                    <div className="qty-box">
                      <button className="qty-btn" onClick={() => decreaseQty(item.id)}>-</button>
                      <span>{item.quantity}</span>
                      <button className="qty-btn" onClick={() => increaseQty(item.id)}>+</button>
                    </div>

                    <div className="cart-right">
                      <strong>{(item.price * item.quantity).toLocaleString()}đ</strong>
                      <button className="text-btn" onClick={() => removeFromCart(item.id)}>
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="summary-box">
              <div className="summary-row">
                <span>Tổng tiền hàng</span>
                <strong>{total.toLocaleString()}đ</strong>
              </div>

              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="COD">COD</option>
                <option value="BANKING">BANKING</option>
              </select>

              <button onClick={createOrder}>Tạo Order</button>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <h2>{user?.role === 'ADMIN' ? 'Quản lý đơn hàng' : 'Đơn hàng của tôi'}</h2>
            </div>

            {orders.length === 0 ? (
              <div className="empty-box">Chưa có order nào</div>
            ) : (
              <div className="order-list">
                {orders.map((order) => (
                  <div key={order.id} className="order-box">
                    <div className="order-top">
                      <h3>Đơn #{order.id}</h3>
                      <span className={`status ${String(order.status).toLowerCase()}`}>
                        {order.status}
                      </span>
                    </div>

                    <p><b>Khách hàng:</b> {order.customerName}</p>
                    <p><b>Tổng tiền:</b> {Number(order.totalAmount).toLocaleString()}đ</p>
                    <p><b>PTTT:</b> {order.paymentMethod}</p>

                    {order.items?.length > 0 && (
                      <div className="mini-status">
                        {order.items.map((item, index) => (
                          <div key={index}>
                            {item.foodName} x {item.quantity}
                          </div>
                        ))}
                      </div>
                    )}

                    {order.status === 'CREATED' && user?.role === 'USER' && (
                      <button onClick={() => payOrder(order.id)}>Thanh toán</button>
                    )}

                    {user?.role === 'ADMIN' && (
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatusByAdmin(order.id, e.target.value)}
                      >
                        <option value={order.status}>{order.status}</option>
                        {adminOrderStatuses
                          .filter((s) => s !== order.status)
                          .map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}