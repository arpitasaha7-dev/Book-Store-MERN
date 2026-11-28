import React, { useEffect, useState } from 'react'
import { api as axios } from "../../api";
import BookCard from '../BookCard/BookCard';

const RecentlyAdded = () => {
    const [data, setData] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRecentBooks = async () => {
            try {
                const response = await axios.get("/api/v1/get-recent-books");
                const uniqueBooks = [...new Map((response.data?.data || []).map((book) => [String(book._id), book])).values()];
                setData(uniqueBooks);
            } catch (err) {
                console.error("Failed to load recent books", err);
                setError("Failed to load recent books. Please try again later.");
            }
        };

        fetchRecentBooks();
    }, []);

    return (
        <div className="mt-8 px-4">
            <h4 className="text-3xl text-yellow-100">Recently Added Books</h4>
            {error ? (
                <p className="mt-4 text-red-400">{error}</p>
            ) : (
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {data.length > 0 ? (
                        data.map((items) => (
                            <BookCard key={items._id} data={items} />
                        ))
                    ) : (
                        <p className="text-zinc-300 col-span-full">No recent books available yet.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default RecentlyAdded
