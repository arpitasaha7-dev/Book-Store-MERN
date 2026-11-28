import React, { useEffect, useState } from 'react';
import { api as axios } from "../api";
import { useNavigate, useParams } from 'react-router-dom';
import Loader from '../components/Loader/Loader';


const EditBook = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);

    const headers = {
        id: localStorage.getItem('id'),
        authorization: `Bearer ${localStorage.getItem('token')}`,
        bookid: id,
    };

    useEffect(() => {
        const fetchBook = async () => {
            try {
                const response = await axios.get(`/api/v1/get-book-by-id/${id}`);
                const book = response.data.data;
                setData({
                    url: book.url,
                    title: book.title,
                    author: book.author,
                    price: book.price,
                    description: book.desc,
                    language: book.language,
                });
            } catch (error) {
                alert(error.response?.data?.message || 'Unable to load book');
            }
        };
        fetchBook();
    }, [id]);

    const change = (event) => {
        const { name, value } = event.target;
        setData((current) => ({ ...current, [name]: value }));
    };

    const submit = async () => {
        if (Object.values(data).some((value) => value === '')) {
            alert('Please fill all the fields');
            return;
        }

        try {
            const response = await axios.put(
                '/api/v1/update-book',
                { ...data, desc: data.description },
                { headers }
            );
            alert(response.data.message);
            navigate(`/view-book-details/${id}`);
        } catch (error) {
            alert(error.response?.data?.message || 'Unable to update book');
        }
    };

    if (!data) {
        return <div className="h-screen bg-zinc-900 flex items-center justify-center"><Loader /></div>;
    }

    return (
        <div className="h-[100%] p-0 md:p-4">
            <h1 className="text-3xl md:text-5xl font-semibold text-zinc-500 mb-8">Edit Book</h1>
            <div className="p-4 bg-zinc-800 rounded">
                {[
                    ['url', 'Image', 'Enter image URL', 'text'],
                    ['title', 'Title of book', 'Enter book title', 'text'],
                    ['author', 'Author of the Book', 'Enter author name', 'text'],
                    ['language', 'Language', 'Enter language', 'text'],
                    ['price', 'Price', 'Enter price', 'number'],
                ].map(([name, label, placeholder, type]) => (
                    <div className="mt-4 first:mt-0" key={name}>
                        <label className="text-zinc-400">{label}</label>
                        <input
                            type={type}
                            className="w-full mt-2 bg-zinc-900 text-zinc-100 p-2 outline-none"
                            placeholder={placeholder}
                            name={name}
                            value={data[name]}
                            onChange={change}
                        />
                    </div>
                ))}
                <div className="mt-4">
                    <label className="text-zinc-400">Description</label>
                    <textarea
                        className="w-full mt-2 bg-zinc-900 text-zinc-100 p-2 outline-none"
                        rows="5"
                        placeholder="Enter book description"
                        name="description"
                        value={data.description}
                        onChange={change}
                    />
                </div>
                <button className="mt-4 px-3 bg-blue-500 text-white font-semibold py-2 rounded hover:bg-blue-600 transition duration-300" onClick={submit}>
                    Update Book
                </button>
            </div>
        </div>
    );
};

export default EditBook;