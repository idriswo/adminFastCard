import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { Suspense } from 'react';
import Layout from './Layout/Layout';
import { BrandPage, CategoryPage, DashboardPage, OrderPage, ProductPage, LoginPage, AddProductPage, Other, AccountPage } from './router/router';
import { ProtectedRoute } from './components/ProtectedRoute';

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<div className="flex h-full w-full items-center justify-center p-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>}>
    <Component />
  </Suspense>
);

const appRouter = createBrowserRouter([
  {
    path: "/login",
    element: withSuspense(LoginPage),
  },
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: withSuspense(DashboardPage), 
      },
      {
        path: "products",
        element: <ProtectedRoute>{withSuspense(ProductPage)}</ProtectedRoute>,
      },
      {
        path: "products/add",
        element: <ProtectedRoute>{withSuspense(AddProductPage)}</ProtectedRoute>,
      },
      {
        path: "categories",
        element: <ProtectedRoute>{withSuspense(CategoryPage)}</ProtectedRoute>,
      },
      {
        path: "brands",
        element: <ProtectedRoute>{withSuspense(BrandPage)}</ProtectedRoute>,
      },
      {
        path: "orders",
        element: <ProtectedRoute>{withSuspense(OrderPage)}</ProtectedRoute>,
      },
      {
        path: "other",
        element: <ProtectedRoute>{withSuspense(Other)}</ProtectedRoute>,
      },
      {
        path: "account",
        element: <ProtectedRoute>{withSuspense(AccountPage)}</ProtectedRoute>,
      }
    ],
  },
]);

function App() {
  return <RouterProvider router={appRouter} />
}

export default App;
