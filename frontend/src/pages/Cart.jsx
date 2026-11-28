import { useEffect, useMemo, useState } from 'react';
import { AiFillDelete } from 'react-icons/ai';
import Loader from '../components/Loader/Loader';
import { api as axios } from "../api";
import { useNavigate } from 'react-router-dom';

const loadRazorpayCheckout = () => new Promise((resolve) => {
  if (window.Razorpay) {
    resolve(true);
    return;
  }

  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

const Cart = () => {
  const navigate = useNavigate();
  const [Cart, setCart] = useState();
  const [isOrdering, setIsOrdering] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const headers = useMemo(() => ({
    id: localStorage.getItem("id"),
    authorization: 'Bearer ' + localStorage.getItem("token"),
  }), []);
  const Total = useMemo(
    () => (Cart || []).reduce((total, item) => total + Number(item.price || 0), 0),
    [Cart]
  );

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(
          "/api/v1/get-user-cart",
          { headers }
        );
        const uniqueCart = [...new Map((res.data?.data || []).map((book) => [String(book._id), book])).values()];
        setCart(uniqueCart);
      } catch (error) {
        console.error("Error fetching cart data:", error);
      }
    };
    fetch();
  }, [headers]);

  const deleteItem = async (bookid) => {
    if (!bookid) {
      alert("Book id is missing");
      return;
    }

    try {
      const url = `/api/v1/delete-from-cart/${bookid}`;

      const response = await axios.put(
        url,
        {},
        { headers: { ...headers, bookid } }
      );

      alert(response.data.message);

      setCart((prev) =>
        prev.filter((items) => String(items._id) !== String(bookid) && String(items.bookid) !== String(bookid))
      );

    } catch (error) {
      alert(
        error.response?.data?.message ||
        error.message ||
        "An error occurred"
      );
    }
  };
  const placeOrder = async () => {
    if (!Cart?.length || isOrdering || isPaying) {
      return;
    }

    setIsOrdering(true);
    try {
      const response = await axios.post("/api/v1/place-order", {}, { headers });
      alert(response.data.message);
      navigate("/profile");
    } catch (error) {
      alert(error.response?.data?.message || error.message || "Unable to place your order. Please try again.");
    } finally {
      setIsOrdering(false);
    }
  };

  const payWithRazorpay = async () => {
    if (!Cart?.length || isOrdering || isPaying) {
      return;
    }

    setIsPaying(true);
    try {
      const checkoutLoaded = await loadRazorpayCheckout();
      if (!checkoutLoaded) {
        throw new Error("Razorpay Checkout could not be loaded. Check your connection and try again.");
      }

      const { data: paymentOrder } = await axios.post(
        "/api/v1/payments/razorpay/order",
        {},
        { headers }
      );

      const checkout = new window.Razorpay({
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "Book Store",
        description: `${Cart.length} book${Cart.length === 1 ? "" : "s"}`,
        order_id: paymentOrder.orderId,
        theme: { color: "#18181b" },
        handler: async (response) => {
          try {
            const verification = await axios.post(
              "/api/v1/payments/razorpay/verify",
              response,
              { headers }
            );
            alert(verification.data.message);
            if (verification.data.success) {
              setCart([]);
              navigate("/profile");
            }
          } catch (error) {
            alert(error.response?.data?.message || "We could not verify the payment. Please contact support if you were charged.");
          } finally {
            setIsPaying(false);
          }
        },
        modal: {
          ondismiss: () => setIsPaying(false),
        },
      });

      checkout.on("payment.failed", (response) => {
        alert(response.error?.description || "Payment was not completed. Please try again.");
        setIsPaying(false);
      });
      checkout.open();
    } catch (error) {
      alert(error.response?.data?.message || error.message || "Unable to start the online payment. Please try again.");
      setIsPaying(false);
    }
  };

  return (
    <div className="bg-zinc-900 px-12 h-screen py-8">
      {!Cart && <div className="w-full h-[100%] flex items-center justify-center"><Loader /></div>}
      {Cart && Cart.length === 0 && (
        <div className="h-screen">
          <div className="h-[100%] flex items-center justify-center flex-col">
            <h1 className="text-5xl lg:text-6xl font-semibold text-zinc-400">
              Your cart is empty
            </h1>
            <img src="./cart.png"
              alt="empty cart"
              className="lg:h-[50vh]" />
          </div>
        </div>
      )}
      {Cart && Cart.length > 0 && (
        <>
          <h1 className="text-5xl font-semibold text-zinc-500 mb-8">
            Your Cart
          </h1>
          {Cart.map((items) => (
            <div className="w-full my-4 rounded flex flex-col md:flex-row p-4 bg-zinc-800 justify-between items-center"
              key={items._id}
            >
              <img src={items.url} alt="/" className="h-[20vh] md:h-[10vh] object-cover" />
              <div className="w-full md:w-auto">
                <h1 className="text-2xl text-zinc-100 font-semibold text-start mt-2 md:mt-0">{items.title}</h1>
                <p className="text-normal text-zinc-300 mt-2 hidden lg:block">{items.desc.slice(0, 100)}...
                </p>
                <p className="text-normal text-zinc-300 mt-2 hidden md:block lg:hidden">
                  {items.desc.slice(0, 65)}...
                </p>
                <p className="text-normal text-zinc-300 mt-2 block md:hidden">
                  {items.desc.slice(0, 100)}...
                </p>

              </div>
              <div className="flex mt-4 w-full md:w-auto items-center justify-between">
                <h2 className="text-zinc-100 text-3xl font-semibold flex">
                  ₹ {items.price}
                </h2>
                <button className="bg-red-100 text-red-700 border border-red-700 rounded p-2 ms-12"
                  onClick={() => deleteItem(items._id || items.bookid)}
                >
                  <AiFillDelete />
                </button>
              </div>
            </div>
          ))}
        </>
      )}
      {Cart && Cart.length > 0 && (
        <div className="mt-4 w-full flex justify-end items-center">
          <div className="p-4 bg-zinc-800 rounded">
            <h1 className="text-3xl text-zinc-200 font-semibold">
              Total Amount
            </h1>
            <div className="mt-3 flex items-center justify-between text-xl text-zinc-200">
              <h2>{Cart.length} books</h2> <h2>₹ {Total}</h2>
            </div>
            <div className="w-[100%] mt-3">
              <button className="bg-zinc-100 rounded px-4 py-2 flex justify-center w-full font-semibold hover:bg-zinc-200"
                onClick={placeOrder}
                disabled={isOrdering || isPaying}
              >{isOrdering ? "Placing order..." : "Place COD order"}
              </button>
              <button className="mt-2 bg-blue-600 text-white rounded px-4 py-2 flex justify-center w-full font-semibold hover:bg-blue-700 disabled:opacity-60"
                onClick={payWithRazorpay}
                disabled={isOrdering || isPaying}
              >{isPaying ? "Opening secure payment..." : "Pay securely with Razorpay"}
              </button>
            </div>
          </div>
        </div>
      )};
    </div>
  );
};
export default Cart;
