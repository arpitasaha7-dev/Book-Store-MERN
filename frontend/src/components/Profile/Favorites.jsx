import React, { useEffect } from 'react';
import { api as axios } from "../../api";
import BookCard from '../BookCard/BookCard';

const Favorites = () => {
  const [FavoriteBooks, setFavoriteBooks] = React.useState([]);

  useEffect(() => {
    const headers = {
      id: localStorage.getItem("id"),
      authorization: 'Bearer ' + localStorage.getItem("token"),
    };

    const fetch = async () => {
      try {
        const response = await axios.get("/api/v1/get-favourite-books", { headers });
        const uniqueFavorites = [...new Map((response.data?.data || []).map((book) => [String(book._id), book])).values()];
        setFavoriteBooks(uniqueFavorites);
      } catch (error) {
        console.error("Error fetching favourite books:", error);
        setFavoriteBooks([]);
      }
    };

    fetch();
  }, []);

  return (
    <>
      {FavoriteBooks && FavoriteBooks.length === 0 && (
        <div className="text-3xl font-semibold h-[100%] text-zinc-500 flex items-center justify-center flex-col w-full">
          No favorite books
          <img src="./star.png" alt="" className="h-[20vh] my-8" />
        </div>
      )}
      <div className="grid grid-cols-4 gap-4">
        {FavoriteBooks && FavoriteBooks.map((items) => (
          <div key={items._id}>
            <BookCard data={items} Favorite={true} />
          </div>
        ))}
      </div>
    </>
  );
};

export default Favorites;
