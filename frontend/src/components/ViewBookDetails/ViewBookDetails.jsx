import React, { useEffect, useState } from 'react';
import { api as axios } from "../../api";
import Loader from '../Loader/Loader';
import { useParams } from 'react-router-dom';
import { GrLanguage } from "react-icons/gr";
import { FaHeart } from "react-icons/fa";
import { FaShoppingCart } from "react-icons/fa";
import { MdOutlineDelete } from "react-icons/md";
import { MdEdit } from "react-icons/md";
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const ViewBookDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
    const role = useSelector((state) => state.auth.role);
    console.log(isLoggedIn, role);
    useEffect(() => {
        const fetch = async () => {
            try {
                const response = await axios.get(`/api/v1/get-book-by-id/${id}`);
                setData(response.data.data);
            } catch (err) {
                console.error("Failed to load book details", err);
            }
        };
        fetch();
    }, []);
    const headers = {
    id: localStorage.getItem("id"),
    authorization: 'Bearer ' + localStorage.getItem("token"),
    bookid: id,
};
    const handleFavorite = async () => {
        const response = await axios.put("/api/v1/add-book-to-favourite",{},{headers});
        alert(response.data.message);
    };
    const handleCart = async () => {
        const response = await axios.put("/api/v1/add-to-cart",{},{headers});
        alert(response.data.message);
    };
    const deleteBook = async () => {
        const response = await axios.delete("/api/v1/delete-book", {headers});
        alert(response.data.message);
        navigate('/all-books');
    };
    return (
        <>
            {data && (
                <div className="px-4 md:px-12 py-8 bg-zinc-900 flex lg:flex-row flex-col gap-8">
                    <div className="w-full lg:w-3/6">
                        {" "}
                        <div className="flex flex-col lg:flex-row justify-around bg-zinc-800 p-12 rounded">
                            {" "}
                            <img src={data.url} alt="/" className="h-[50vh] md:h-[60vh] lg:h-[70vh] rounded"
                            />
                            {isLoggedIn === true && role === "user" && (
                                <div className="flex flex-col md:flex-row lg:flex-col items:center justify-between lg:justify-start mt-8 lg:mt-0">
                                <button className="bg-white rounded lg:rounded-full text-4xl lg:text-2xl p-3 text-red-500 flex items-center justify-center" 
                                onClick={handleFavorite}
                                >
                                    <FaHeart />{" "} 
                                    <span className="ms-4 block lg:hidden">Favorites</span>
                                </button>
                                <button className="text-white rounded mt-8 md:mt-0 lg:rounded-full text-4xl lg:text-2xl md:p-3 lg:mt-8 bg-blue-600 flex items-center justify-center" onClick={handleCart}>
                                    <FaShoppingCart />{" "} <span className="ms-4 block lg:hidden">Add to cart</span>
                                </button>
                            </div>
                            )}
                            {isLoggedIn === true && role === "admin" && (
                                <div className="flex flex-col md:flex-row lg:flex-col items:center justify-between lg:justify-start mt-8 lg:mt-0">
                                <button className="text-blue-500 rounded lg:rounded-full text-4xl lg:text-2xl md:p-3 bg-white flex items-center justify-center" onClick={() => navigate(`/edit-book/${id}`)}>
                                    <MdEdit />{" "} <span className="ms-4 block lg:hidden">Edit Book</span>
                                </button>
                                <button className="text-red-500 rounded lg:rounded-full text-4xl lg:text-2xl md:p-3 mt-8 md:mt-0 lg:mt-8 bg-white flex items-center justify-center" onClick={deleteBook}>
                                    <MdOutlineDelete />{" "} <span className="ms-4 block lg:hidden">Delete Book</span>
                                </button>
                            </div>
                            )}
                        </div>
                    </div>
                    <div className="p-4 w-full lg:w-3/6">
                        <h1 className="text-4xl text-zinc-300 font-semibold">{data.title}</h1>
                        <p className="mt-1 text-zinc-400">by {data.author}</p>
                        <p className="mt-4 text-zinc-500 text-xl">{data.desc}</p>
                        <p className="mt-4 flex items-center justify-start text-zinc-400">
                            <GrLanguage className="me-2" /> {data.language}
                        </p>
                        <p className="mt-4 text-zinc-100 text-3xl font-semibold">
                            Price : ₹ {data.price}{" "}
                        </p>
                    </div>
                </div>
            )}
            {!data && <div className="h-screen bg-zinc-900 flex items-center justify-center"><Loader /></div>}
        </>
    );
};

export default ViewBookDetails;