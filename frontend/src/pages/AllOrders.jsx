import { useEffect, useState } from 'react';
import { api as axios } from "../api";
import Loader from '../components/Loader/Loader';
import { Link } from 'react-router-dom';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { FaUser } from 'react-icons/fa6';




const AllOrders = () => {
  const [AllOrders, setAllOrders] = useState();
  const [Options, setOptions] = useState(-1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [orderError, setOrderError] = useState('');
  const userId = localStorage.getItem("id");
  const token = localStorage.getItem("token");
  const headers = {
    id: userId,
    authorization: `Bearer ${token}`,
  };
  useEffect(() => {
    const fetch = async () => {
      setAllOrders(undefined);
      setOrderError('');
      try {
        const response = await axios.get("/api/v1/get-all-orders", { headers });
        setAllOrders(response.data?.data || []);
      } catch (error) {
        setOrderError(error.response?.status === 401 || error.response?.status === 403
          ? "Your session has expired. Please sign in again."
          : "Could not load orders. Please try again.");
        setAllOrders([]);
      }
    };
    fetch();
  }, [userId, token]);

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await axios.put(
        `/api/v1/update-status/${orderId}`,
        { status },
        { headers }
      );
      setAllOrders((orders) => orders.map((order) => (
        order._id === orderId ? { ...order, status: response.data.data?.status || status } : order
      )));
      setOptions(-1);
    } catch (error) {
      console.error("Failed to update order status:", error);
      alert(error.response?.data?.message || "Could not update order status.");
    }
  };

  return (
    <>
      {!AllOrders && (
        <div className="h-[100%] flex items-center justify-center text-zinc-100">
          {" "}
          <Loader />{" "}
        </div>
      )}
      {orderError && (
        <div className="p-4 text-red-400" role="alert">
          {orderError}
        </div>
      )}
      {AllOrders && AllOrders.length > 0 && (
        <div className="h-[100%] p-0 md:p-4 text-zinc-100">
          <h1 className="text-3xl md:text-5xl font-semibold text-zinc-500 mb-8">
            All Orders
          </h1>
          <div className="mt-4 bg-zinc-800 w-full rounded py-2 px-4 flex gap-2">
            <div className="w-[3%]">
              <h1 className="text-center">Sr.</h1>
            </div>
            <div className="w-[40%] md:w-[22%]">
              <h1 className="">Books</h1>
            </div>
            <div className="w-0 md:w-[45%] hidden md:block">
              <h1 className="">Description</h1>
            </div>
            <div className="w-[17%] md:w-[9%]">
              <h1 className="">Price</h1>
            </div>
            <div className="w-[30%] md:w-[16%]">
              <h1 className="">Status</h1>
            </div>
            <div className="w-[20%] md:w-[12%]">
              <h1 className="" title="User Information" aria-label="User Information">
                <FaUser />
              </h1>
            </div>
          </div>
          {AllOrders.map((items, i) => (
            <div key={items._id || i} className='bg-zinc-800 w-full rounded py-2 px-4 flex gap-2 hover:bg-zinc-900 hover:cursor-pointer transition-all duration'>
              <div className='w-[3%]'>
                <h1 className='text-center'>{i + 1}</h1>
              </div>
              <div className='w-[40%] md:w-[22%]'>
                <Link
                  to={`/view-book-details/${items.book._id}`}
                  className="hover:text-blue-300"
                >
                  {items.book.title}
                </Link>
              </div>
              <div className='w-0 md:w-[45%] hidden md:block'>
                <h1 className=''>{items.book?.desc ? `${items.book.desc.slice(0, 50)} ...` : "Description unavailable"}</h1>
              </div>
              <div className='w-[17%] md:w-[9%]'>
                <h1 className=''>₹{items.book.price}</h1>
              </div>
              <div className='w-[30%] md:w-[16%]'>
                <h1 className='font-semibold'>
                  <button className="hover:scale-105 transition-all duration-300" onClick={() => {
                    setOptions(i);
                  }}>
                    {items.status === "Order Placed" ? (
                      <div className='text-green-500'>{items.status}</div>
                    ) : items.status === "Canceled" ? (
                      <div className='text-red-500'>{items.status}</div>
                    ) : (
                      <div className='text-green-500'>{items.status}</div>
                    )}
                  </button>
                  {Options === i &&
                    (
                      <div className={`${Options === i ? "flex" : "hidden"}`}>
                        <select
                          name="status"
                          className="bg-gray-800"
                          defaultValue={items.status || "Order Placed"}
                          onChange={(event) => updateOrderStatus(items._id, event.target.value)}
                        >
                          {["Order Placed", "Out for delivery", "Delivered", "Canceled"].map((items, i) => (
                            <option value={items} key={i} >
                              {items}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                </h1>
              </div>
              <div className='w-[20%] md:w-[12%]'>
                <button
                  type="button"
                  className="text-zinc-100 hover:text-blue-300 hover:scale-110 transition-all duration-300"
                  title="View user information"
                  aria-label="View user information"
                  onClick={() => setSelectedUser(items.user)}
                >
                  <FaExternalLinkAlt />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-md rounded bg-zinc-100 p-5 text-zinc-800 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-information-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="user-information-title" className="text-xl font-semibold">
                User Information
              </h2>
              <button
                type="button"
                className="text-2xl leading-none text-zinc-500 hover:text-zinc-900"
                aria-label="Close user information"
                onClick={() => setSelectedUser(null)}
              >
                &times;
              </button>
            </div>
            <div className="space-y-3">
              <p><strong>Username:</strong> {selectedUser.username || "Unavailable"}</p>
              <p><strong>Email:</strong> {selectedUser.email || "Unavailable"}</p>
              <p><strong>Address:</strong> {selectedUser.address || "Unavailable"}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default AllOrders;
