import React, { useState } from 'react';
import { api as axios } from "../api";
import { Link, useNavigate } from 'react-router-dom';

const SignUp = () => {
  const [Value,setValues]= useState({ username: "", email: "", password: "", address: "" });
  const navigate = useNavigate();
  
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
      if(Value.username ==="" || Value.email ==="" || Value.password ==="" || Value.address ==="")
      {
        console.log("Validation failed: Empty fields");
        alert("Please fill all the fields");
      }
      else{
        console.log("Sending signup request to API...");
        const response = await axios.post("/api/v1/sign-up", Value);
        console.log("Sign Up Successful:", response.data);
        alert(response.data.message);
        navigate("/login");
      }
    }
    catch (error) {
      console.error("Sign Up Error:", error.response?.data || error.message);
      alert("Sign up failed: " + (error.response?.data?.message || error.message));
    }
  };
  return (
    <div className="h-auto bg-zinc-900 px-12 py-8 flex items-center justify-center min-h-screen">
      <div className="bg-zinc-800 rounded-lg px-8 py-5 w-full md:w-3/6 lg:w-2/6">
        <p className="text-zinc-200 text-xl font-semibold">Sign Up</p>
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
              onChange={change}
            />
          </div>
          <div className="mt-4">
            <label htmlFor="email" className="text-zinc-400">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={Value.email}
              onChange={change}
              className="w-full mt-2 bg-zinc-900 text-zinc-100 p-2 outline-none"
              placeholder="xyz@example.com"
              required
              onChange={change}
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
          <div className="mt-4">
            <label htmlFor="address" className="text-zinc-400">
              Address
            </label>
            <textarea
              id="address"
              name="address"
              value={Value.address}
              onChange={change}
              className="w-full mt-2 bg-zinc-900 text-zinc-100 p-2 outline-none"
              rows="3"
              placeholder="address"
              required
            />
          </div>
          <div className="mt-4">
            <button className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition-all duration-300" onClick={submit}>
              Sign Up</button>
          </div>

        </form>
        <p className="flex mt-4 items-center text-zinc-200 font-semibold">
          Already have an account?{' '}
          <Link to="/login" className="ms-2 text-blue-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;

