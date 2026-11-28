import React, { useState } from 'react';
import { api as axios } from "../api";
import { Link, useNavigate } from 'react-router-dom';
import {authActions} from '../store/auth';
import { useDispatch } from 'react-redux';

const Login = () => {
  const [Value,setValues]= useState({ username: "", password: "" });
    const navigate = useNavigate();

    const dispatch = useDispatch();
    
    const change = (e) => {
      const { name, value } = e.target;
      setValues((prev) => ({ ...prev, [name]: value }));
    }; 
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
  
    const submit = async(e)=>{
      e.preventDefault();
      console.log("Form submitted with values:", Value);
      
      try {
        if(Value.username ==="" || Value.password ==="" )
        {
          console.log("Validation failed: Empty fields");
          alert("Please fill all the fields");
        }
        else{
          console.log("Sending login request to API...");
          const response = await axios.post("/api/v1/sign-in", Value);
          dispatch(authActions.login());
          dispatch(authActions.changeRole(response.data.role));
          localStorage.setItem("id", response.data.id);
          localStorage.setItem("token", response.data.token);
          localStorage.setItem("role", response.data.role);

          console.log("Login Successful:", response.data);
          const message = response.data.message || "Login successful!";
          alert(message);
          navigate("/profile");
        }
      }
      catch (error) {
        console.error("Login Error:", error.response?.data || error.message);
        const errorMsg = error.response?.data?.message || error.message || "Login failed";
        alert("Login failed: " + errorMsg);
      }
    };


  return (
    <div className="h-screen bg-zinc-900 px-12 py-8 flex items-center justify-center min-h-screen">
      <div className="bg-zinc-800 rounded-lg px-8 py-5 w-full md:w-3/6 lg:w-2/6">
        <p className="text-zinc-200 text-xl font-semibold">Login</p>
        <form className="mt-4" onSubmit={submit}>
          <div>
            <label htmlFor="username" className="text-zinc-400">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              value={Value.username}
              onChange={change}
              className="w-full mt-2 bg-zinc-900 text-zinc-100 p-2 outline-none"
              placeholder="username"
              required
            />
          </div>
          <div className="mt-4">
            <label htmlFor="password" className="text-zinc-400">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={Value.password}
              onChange={change}
              className="w-full mt-2 bg-zinc-900 text-zinc-100 p-2 outline-none"
              placeholder="password"
              required
            />
          </div>
          {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
          <div className="mt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 font-semibold hover:bg-blue-600 text-white py-2 px-4 transition-all duration-300 disabled:opacity-60">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
        <p className="flex mt-4 items-center text-zinc-200 font-semibold">
          Don't have an account?{' '}
          <Link to="/sign-up" className="ms-2 text-blue-500 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

