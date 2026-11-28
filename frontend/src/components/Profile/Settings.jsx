import React, { useEffect, useState } from 'react';
import { api as axios } from "../../api";
import Loader from "../Loader/Loader";

const Settings = () => {
  const [Value, setValue] = useState({ address: "" });
  const [ProfileData, setProfileData] = useState(null);

  const headers = {
    id: localStorage.getItem("id"),
    authorization: `Bearer ${localStorage.getItem("token")}`,
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const response = await axios.get("/api/v1/get-user-information", { headers });
        console.log("Profile data:", response.data);
        setProfileData(response.data);
        setValue({ address: response.data.address || "" });
      } catch (error) {
        console.error("Error fetching profile settings:", error.response?.data || error.message);
      }
    };

    fetch();
  }, []);

  const submitAddress = async () => {
    try {
      const response = await axios.put(
        "/api/v1/update-address",
        { address: Value.address },
        { headers }
      );
      console.log("Update response:", response.data);
      alert(response.data.message || "Address updated successfully");
    } catch (error) {
      console.error("Update failed:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Address update failed");
    }
  };

  return (
    <>
      {!ProfileData && (
        <div className="w-full h-[100%] flex items-center justify-center">
          <Loader />
        </div>
      )}{" "}
      {ProfileData && (
        <div className='h-[100%] p-0 md:p-4 text-zinc-100'>
          <h1 className='text-3xl md:text-5xl font-semibold text-zinc-500 mb-8'>
            Settings
          </h1>
          <div className='flex gap-12'>
            <div className=''>
              <label htmlFor=''>Username</label>
              <p className='p-2 rounded bg-zinc-800 mt-2 font-semibold'>
                {ProfileData.username}
              </p>
            </div>
            <div className=''>
              <label htmlFor=''>Email</label>
              <p className='p-2 rounded bg-zinc-800 mt-2 font-semibold'>
                {ProfileData.email}
              </p>
            </div>
          </div>
          <div className='mt-4 flex flex-col'>
            <label htmlFor=''>Address</label>
            <textarea
              className='p-2 rounded bg-zinc-800 mt-2 font-semibold'
              rows="5"
              placeholder='Address'
              name="address"
              value={Value.address}
              onChange={(e) => setValue({ address: e.target.value })}
            />
          </div>
          <div className='mt-4 flex justify-end'>
            <button className='bg-yellow-500 text-zinc-900 font-semibold px-3 py-2 rounded hover:bg-yellow-400 transition-all duration-300' onClick={submitAddress}>
              Update
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Settings;
