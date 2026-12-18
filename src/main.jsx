import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './Layout/Layout.jsx'
import Home from './pages/Home.jsx'
import Categories from './pages/Categories.jsx'
import Actions from './pages/Actions.jsx'
import Delivary from './pages/Delivary.jsx'
import Contact from './pages/Contact.jsx'
import Favorites from './pages/Favorites.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import Cart from './pages/Cart.jsx'
import Admin from './pages/Admin.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Product from './pages/Product.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderDone from './pages/OrderDone.jsx'
import MyOrders from './pages/MyOrders.jsx'
import Policy from './pages/Policy.jsx'
import { createRoot } from 'react-dom/client'
import { FavoritesProvider } from './context/FavoritesContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { ThemeProvider } from './theme/ThemeContext.jsx'
import { I18nProvider } from './i18n/I18nContext.jsx'
import { SettingsProvider } from './context/SettingsContext.jsx'
import './index.css'

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "categories",
        element: <Categories />,
      },
      {
        path: "actions",
        element: <Actions />
      },
      {
        path: "delivery",
        element: <Delivary />
      },
      // старый адрес с опечаткой — чтобы не сломать сохранённые ссылки
      { path: "delivary", element: <Delivary /> },
      { path: "terms", element: <Policy key="terms" doc="terms" /> },
      { path: "returns", element: <Policy key="returns" doc="returns" /> },
      { path: "privacy", element: <Policy key="privacy" doc="privacy" /> },
      {
        path: "contact",
        element: <Contact />
      },
      {
        path: "favorites",
        element: <Favorites />,
      },
      {
        path: "cart",
        element: <Cart />,
      },
      { path: "product/:id", element: <Product /> },
      { path: "checkout", element: <Checkout /> },
      { path: "order/:id", element: <OrderDone /> },
      { path: "orders", element: <MyOrders /> },
      {
        path: "login",
        element: <Login/>
      },
      {
        path: "admin",
        element: <Admin/>
      },
      {
        path: "register",
        element: <Register/>
      },

    ]
  }
])

createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <I18nProvider>
      <SettingsProvider>
      <AuthProvider>
        <FavoritesProvider>
          <CartProvider>
            <RouterProvider router={router} />
          </CartProvider>
        </FavoritesProvider>
      </AuthProvider>
      </SettingsProvider>
    </I18nProvider>
  </ThemeProvider>
)
