import { Navigate, Route, Routes } from "react-router";

import Layout from "@/components/layout/Layout.jsx";
import Home from "@/pages/Home.jsx";
import Shop from "@/pages/Shop.jsx";
import Product from "@/pages/Product.jsx";
import Login from "@/pages/auth/Login.jsx";
import Signup from "@/pages/auth/Signup.jsx";
import VerifyUser from "@/pages/auth/VerifyUser.jsx";
import Terms from "@/pages/Terms.jsx";
import Privacy from "@/pages/Privacy.jsx";
import NotFound from "@/pages/NotFound.jsx";
import AdminLogin from "@/pages/admin/AdminLogin.jsx";
import AdminProducts from "@/pages/admin/AdminProducts.jsx";
import AdminProductNew from "@/pages/admin/AdminProductNew.jsx";
import AdminProductEdit from "@/pages/admin/AdminProductEdit.jsx";
import AdminCategories from "@/pages/admin/AdminCategories.jsx";
import RequireAdmin from "@/components/admin/RequireAdmin.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="verify-user" element={<VerifyUser />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin: its own layout, no shop header or footer */}
      <Route path="admin" element={<AdminLogin />} />
      <Route path="admin" element={<RequireAdmin />}>
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<AdminProductNew />} />
        <Route path="products/:id" element={<AdminProductEdit />} />
        <Route path="categories" element={<AdminCategories />} />
        {/* old address of the admin home */}
        <Route path="dashboard" element={<Navigate to="/admin/products" replace />} />
      </Route>
    </Routes>
  );
}
