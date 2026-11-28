import React from 'react';
import { Link } from 'react-router-dom';
import { api as axios } from "../../api";
const BookCard = ({ data, Favorite }) => {
  const headers = {
    id: localStorage.getItem("id"),
    authorization: 'Bearer ' + localStorage.getItem("token"),
    bookid: data._id,
  };
  const handleRemoveBook = async () => {
    const response = await axios.put(
      "/api/v1/remove-book-from-favourite",
      {},
      { headers }
    );
    alert(response.data.message);
  };
  return (
    <div className="bg-zinc-800 rounded p-4 flex flex-col">
      <Link to={`/view-book-details/${data._id}`}>
        <div className="">
          <div className="bg-zinc-900 rounded flex items-center justify-center mb-4">
            <img src={data.url} alt="/" className="h-[25vh]" />
          </div>
            <h2 className="mt-4text-xl font-semibold text-white">{data.title}</h2>
            <p className="mt-2 text-zinc-400 font-semibold">{data.author}</p>
            <p className="mt-2 text-zinc-200 text-xl font-semibold">₹ {data.price}</p>
          </div>
      </Link>
      {
        Favorite && (
          <button className="bg-yellow-50 px-4 py-2 rounded border border-yellow-500 text-yellow-500 mt-4"
          onClick={handleRemoveBook}
          >
            Remove from favorite
            </button>
        )}
    </div>
  );
};

export default BookCard;

