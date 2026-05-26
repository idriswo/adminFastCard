import { lazy } from "react";

export const BrandPage = lazy(() => import("../pages/Brands"))
export const CategoryPage = lazy(() => import("../pages/Categories"))
export const DashboardPage = lazy(() => import("../pages/Dashboard"))
export const OrderPage = lazy(() => import("../pages/Orders"))
export const ProductPage = lazy(() => import("../pages/Products"))
export const AddProductPage = lazy(() => import("../pages/AddProduct"))
export const LoginPage = lazy(() => import("../pages/Login"))
export const Other = lazy(() => import("../pages/Other"))
export const AccountPage = lazy(() => import("../pages/Account"))