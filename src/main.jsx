import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './Layout/Layout.jsx'
import Home from './pages/Home.jsx'
import Categories from './pages/Categories.jsx'
import Actions from './pages/Actions.jsx'
import Delivary from './pages/Delivary.jsx'
import Contact from './pages/Contact.jsx'
import Favorites from './pages/Favorites.jsx'
import Cart from './pages/Cart.jsx'
import { createRoot } from 'react-dom/client'
import { FavoritesProvider } from './context/FavoritesContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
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
        path: "delivary",
        element: <Delivary />
      },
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

    ]
  }
])

createRoot(document.getElementById("root")).render(
  <FavoritesProvider>
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
  </FavoritesProvider>
)