import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { API } from "../../api/config";

export default function ExplorerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(API.EXPLORER(id)).then((res) => setData(res.data));
  }, [id]);

  if (!data)
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-3xl font-bold mb-8">🧾 Contract Detail</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Offchain */}
        <div className="bg-gray-800 p-6 rounded-2xl shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-blue-400">
            Off-chain Data
          </h2>

          <p>
            <b>UUID:</b> {data.offchain.id}
          </p>
          <p>
            <b>Title:</b> {data.offchain.title}
          </p>
          <p>
            <b>Status:</b> {data.offchain.status}
          </p>
          <p className="break-all">
            <b>Content Hash:</b> {data.offchain.content_hash}
          </p>
        </div>

        {/* Onchain */}
        <div className="bg-gray-800 p-6 rounded-2xl shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-purple-400">
            On-chain Data
          </h2>

          <p>
            <b>Owner:</b> {data.onchain?.owner}
          </p>
          <p>
            <b>Block:</b> {data.onchain?.blockNumber}
          </p>
          <p>
            <b>Gas Used:</b> {data.onchain?.gasUsed}
          </p>
          <p className="break-all">
            <b>Chain Hash:</b> {data.onchain?.contentHash}
          </p>
        </div>
      </div>

      {/* Verification Badge */}
      <div className="mt-10 text-center">
        <span
          className={`px-6 py-3 rounded-full text-lg font-bold ${
            data.verified ? "bg-green-600" : "bg-red-600"
          }`}
        >
          {data.verified ? "✔ VERIFIED" : "✖ NOT VERIFIED"}
        </span>
      </div>

      {/* Copy Tx */}
      <div className="mt-6 text-center">
        <button
          onClick={() => navigator.clipboard.writeText(data.offchain.tx_hash)}
          className="bg-blue-600 px-6 py-2 rounded-xl hover:bg-blue-700 transition"
        >
          Copy Transaction Hash
        </button>
      </div>
    </div>
  );
}
