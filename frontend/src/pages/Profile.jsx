import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Profile/Sidebar';
import MobileNav from '../components/Profile/MobileNav';
import { Outlet, useNavigate } from 'react-router-dom';
import { api as axios } from "../api";
import Loader from '../components/Loader/Loader';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();
  const id = localStorage.getItem("id");
  const token = localStorage.getItem("token");

  useEffect(() => {
    // Redirect to login if not logged in
    if (!id || !token) {
      console.log('Profile: missing id/token, redirecting to login', { id, token });
      navigate('/login');
      return;
    }

    const headers = {
      id,
      authorization: 'Bearer ' + token,
    };

    console.log('Profile: fetching with headers', headers);

    const fetch = async () => {
      try {
        const response = await axios.get('/api/v1/get-user-information', { headers });
        console.log('Profile fetch response:', response.data);
        if (!response.data) {
          navigate('/login');
          return;
        }
        setProfile(response.data);
      } catch (error) {
        console.error('Failed to load profile:', error.response?.data || error.message || error);
        if (error.response && [401, 403].includes(error.response.status)) {
          navigate('/login');
        }
      }
    };
    fetch();
  }, [id, token, navigate]);

  return (
    <div className="bg-zinc-900 px-2 md:px-12 flex flex-col md:flex-row py-8 gap-4 text-white">
      {!profile && (
        <div className="w-full h-[100%] flex items-center justify-center">
          <Loader />
        </div>
      )}
      {profile && (
        <>
          <div className="w-full md:w-1/6 h-auto lg:h-screen">
            <Sidebar data={profile} />
            <MobileNav />
          </div>
          <div className="w-full md:w-5/6">
            <Outlet />
          </div>
        </>
      )}
    </div>
  );
};

export default Profile;
