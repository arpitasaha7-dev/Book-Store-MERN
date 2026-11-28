import React, { useEffect, useState } from 'react'
import { api as axios } from "../api";
import Loader from '../components/Loader/Loader';
import BookCard from '../components/BookCard/BookCard';

const AllBooks = () => {
  const [data, setData] = useState([]);
  useEffect(() => {
    const fetchAllBooks = async () => {
      try {
        const response = await axios.get("/api/v1/get-all-books");
        const uniqueBooks = [...new Map((response.data?.data || []).map((book) => [String(book._id), book])).values()];
        setData(uniqueBooks);
      } catch (err) {
        console.error("Failed to load all books", err);
      }
    };
    fetchAllBooks();
  }, []);
  return (
    <div className="bg-zinc-900 h-auto px-12 py-8">
      {" "}
      <h4 className="text-3xl text-yellow-100">All Books</h4>
      {!data && (
        <div className="w-full h-screen flex items-center justify-center">
          <Loader /> {" "}
        </div>
      )}
      <div className="my-8 grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-8">
        {data &&
          data.map((items) => (
            <div key={items._id}>
              <BookCard data={items} />{" "}
            </div>
          ))}
      </div>
    </div>
  )
}

export default AllBooks
