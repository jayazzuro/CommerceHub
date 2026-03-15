import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../../components/Header";

export default function CreateStore() {
  const navigate = useNavigate();
  const { packageId } = useParams();

  const [owner, setOwner] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const [store, setStore] = useState({
    name: "",
    address: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    const registrationData = {
      owner,
      store,
      packageId,
    };

    localStorage.setItem(
      "store_registration",
      JSON.stringify(registrationData)
    );

    navigate(`/contract/${packageId}`);
  };

  return (
    <>
      <Header />

      <div className="min-h-screen bg-gray-50 flex justify-center items-center py-10">
        <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-2xl">
          <h2 className="text-2xl font-bold mb-6 text-center">
            Register Your Store
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* OWNER INFO */}
            <div>
              <h3 className="font-semibold mb-3 text-gray-700">
                Owner Information
              </h3>

              <input
                type="text"
                placeholder="Full Name"
                required
                className="input"
                value={owner.fullName}
                onChange={(e) =>
                  setOwner({ ...owner, fullName: e.target.value })
                }
              />

              <input
                type="email"
                placeholder="Email"
                required
                className="input mt-3"
                value={owner.email}
                onChange={(e) => setOwner({ ...owner, email: e.target.value })}
              />

              <input
                type="text"
                placeholder="Phone Number"
                required
                className="input mt-3"
                value={owner.phone}
                onChange={(e) => setOwner({ ...owner, phone: e.target.value })}
              />
            </div>

            {/* STORE INFO */}
            <div>
              <h3 className="font-semibold mb-3 text-gray-700">
                Store Information
              </h3>

              <input
                type="text"
                placeholder="Store Name"
                required
                className="input"
                value={store.name}
                onChange={(e) => setStore({ ...store, name: e.target.value })}
              />

              <input
                type="text"
                placeholder="Address"
                required
                className="input mt-3"
                value={store.address}
                onChange={(e) =>
                  setStore({ ...store, address: e.target.value })
                }
              />
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold transition"
            >
              Continue to Contract
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
