import React,{useEffect} from "react";
import Home from "./pages/Home";
import AllBooks from "./pages/AllBooks";
import Cart from "./pages/Cart";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import ViewBookDetails from "./components/ViewBookDetails/ViewBookDetails";
import Favorites from "./components/Profile/Favorites";
import UserorderHistory from "./components/Profile/UserorderHistory";
import Settings from "./components/Profile/Settings";
import { Routes, Route } from "react-router-dom";
import {useDispatch, useSelector} from 'react-redux';
import {authActions} from './store/auth';
import AllOrders from "./pages/AllOrders";
import AddBook from "./pages/AddBook";
import EditBook from "./pages/EditBook";


const App = () => {
  const dispatch = useDispatch();
  const role = useSelector(state => state.auth.role);
  useEffect(() => {
    if(
      localStorage.getItem("id") &&
      localStorage.getItem("token") &&
      localStorage.getItem("role")
    ){
      dispatch(authActions.login());
      dispatch(authActions.changeRole(localStorage.getItem("role")));
    }
  }, [dispatch]);
  return (
    <div>
      <Navbar />
      <Routes>
        <Route exact path="/" element={<Home />} />
        <Route path="/all-books" element={<AllBooks />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/profile" element={<Profile />} >
          {role === "user" ?(<Route index element={<Favorites />} />
        ) : (
        <Route index element={<AllOrders />} />
        )}
        {role === "admin" && <Route path="/profile/add-book" element={<AddBook/>} />}
        <Route path="/profile/orderHistory" element={<UserorderHistory/>} />
        <Route path="/profile/settings" element={<Settings />} />
          <Route path="orderHistory" element={<UserorderHistory />} />
          <Route path="settings" element={<Settings />} />
          <Route path="all-orders" element={<AllOrders />} />
          <Route path="add-book" element={<AddBook />} />
        </Route>
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/view-book-details/:id" element={<ViewBookDetails />} />
        <Route path="/edit-book/:id" element={<EditBook />} />
      </Routes>
      <Footer />
    </div>
  );
};
export default App;
