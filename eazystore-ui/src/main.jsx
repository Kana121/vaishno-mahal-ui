import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ToastContainer, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  createBrowserRouter,
  RouterProvider,
  createRoutesFromElements,
  Route,
} from "react-router-dom";
import About from "./components/About.jsx";
import Contact, { contactLoader } from "./components/Contact.jsx";
import Login, { loginAction } from "./components/Login.jsx";
import Cart from "./components/Cart.jsx";
import Home, { productsLoader } from "./components/Home.jsx";
import ErrorPage from "./components/ErrorPage.jsx";
import { contactAction } from "./components/Contact.jsx";
import ProductDetail from "./components/ProductDetail.jsx";
import CheckoutForm from "./components/CheckoutForm.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Profile, {
  profileAction,
  profileLoader,
} from "./components/Profile.jsx";
import Orders, { ordersLoader } from "./components/Orders.jsx";
import AdminOrders, {
  adminOrdersLoader,
} from "./components/admin/AdminOrders.jsx";
import Messages, { messagesLoader } from "./components/admin/Messages.jsx";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import AdminDashboard, { adminDashboardLoader } from "./components/admin/AdminDashboard.jsx";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute.jsx";
import UsersList, { usersLoader } from "./components/admin/UsersList.jsx";
import UserForm, { userLoader } from "./components/admin/UserForm.jsx";
import ProductsList, { productsLoader as adminProductsLoader } from "./components/admin/ProductsList.jsx";
import ProductForm from "./components/admin/ProductForm.jsx";
import Register, { registerAction } from "./components/Register.jsx";
import OrderSuccess from "./components/OrderSuccess.jsx";
import store from "./store/store.js";
import { Provider } from "react-redux";

const routeDefinitions = createRoutesFromElements(
  <Route path="/" element={<App />} errorElement={<ErrorPage />}>
    <Route index element={<Home />} loader={productsLoader} />
    <Route path="/home" element={<Home />} loader={productsLoader} />
    <Route path="/about" element={<About />} />
    <Route
      path="/contact"
      element={<Contact />}
      action={contactAction}
      loader={contactLoader}
    />
    <Route path="/login" element={<Login />} action={loginAction} />
    <Route path="/register" element={<Register />} action={registerAction} />
    <Route path="/cart" element={<Cart />} />
    <Route path="/products/:productId" element={<ProductDetail />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/checkout" element={<CheckoutForm />} />
      <Route path="/order-success" element={<OrderSuccess />} />
      <Route
        path="/orders"
        element={<Orders />}
        loader={ordersLoader}
      />
      <Route
        path="/profile"
        element={<Profile />}
        loader={profileLoader}
        action={profileAction}
        shouldRevalidate={({ actionResult }) => {
          return !actionResult?.success;
        }}
      />
      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        <Route
          index
          element={
            <AdminDashboard />
          }
          loader={adminDashboardLoader}
        />
        <Route
          path="orders"
          element={
            <AdminOrders />
          }
          loader={adminOrdersLoader}
        />
        <Route
          path="messages"
          element={
            <Messages />
          }
          loader={messagesLoader}
        />

        {/* Products Management */}
        <Route path="products">
          <Route
            index
            element={
              <ProductsList />
            }
            loader={adminProductsLoader}
          />
          <Route
            path="new"
            element={
              <ProductForm />
            }

          />
          <Route
            path="edit/:id"
            element={
              <ProductForm />
            }

          />
        </Route>

        {/* Users Management */}
        <Route path="users">
          <Route
            index
            element={
              <UsersList />
            }
            loader={usersLoader}
          />
          <Route
            path="new"
            element={
              <UserForm />
            }
            loader={userLoader}
          />
          <Route
            path="edit/:id"
            element={
              <UserForm />
            }
            loader={userLoader}
          />
        </Route>
      </Route>
    </Route>
  </Route>
);

const appRouter = createBrowserRouter(routeDefinitions);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={appRouter} />
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        draggable
        pauseOnHover
        theme={localStorage.getItem("theme") === "dark" ? "dark" : "light"}
        transition={Bounce}
      />
    </Provider>
  </StrictMode>
);
