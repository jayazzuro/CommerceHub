import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API } from "../../api/config";

export default function ExplorerList() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(API.EXPLORER_LIST).then((res) => {
      setContracts(res.data);
      setLoading(false);
    });
  }, []);

  if (loading)
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        Loading contracts...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <h1 className="text-3xl font-bold mb-8">🔎 Blockchain Explorer</h1>

      <div className="bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-700 text-gray-300">
            <tr>
              <th className="py-4 px-4 text-left">UUID</th>
              <th className="text-left">Title</th>
              <th>Status</th>
              <th>Block</th>
              <th>Verified</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {contracts.map((item) => (
              <tr
                key={item.id}
                className="border-b border-gray-700 hover:bg-gray-700/40 transition"
              >
                <td className="py-4 px-4 break-all">{item.id}</td>

                <td>{item.title}</td>

                <td>
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      item.status === "CONFIRMED"
                        ? "bg-green-600"
                        : "bg-yellow-600"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>

                <td>{item.blockNumber ? `#${item.blockNumber}` : "-"}</td>

                <td>
                  {item.verified ? (
                    <span className="text-green-400 font-bold">✔</span>
                  ) : (
                    <span className="text-red-400 font-bold">✖</span>
                  )}
                </td>

                <td>
                  <Link
                    to={`/explorer/${item.id}`}
                    className="bg-blue-600 px-4 py-2 rounded-xl hover:bg-blue-700 transition text-sm"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}

            {contracts.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center py-10 text-gray-400">
                  No contracts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
