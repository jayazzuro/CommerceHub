import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { API } from "../../api/config";
import axios from "axios";

export default function VerifyContract() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(API.PUBLIC_CONTRACT(id))
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-xl">
        Checking contract...
      </div>
    );

  if (!data)
    return (
      <div className="flex items-center justify-center h-screen text-xl text-red-500">
        Unable to verify contract
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-xl">
        <h1 className="text-3xl font-bold text-center mb-6">
          Contract Verification
        </h1>

        <div className="text-center text-xl font-semibold mb-6">
          {data.verified ? (
            <span className="text-green-600">✅ VALID CONTRACT</span>
          ) : (
            <span className="text-red-600">❌ INVALID CONTRACT</span>
          )}
        </div>

        <div className="space-y-2 text-gray-700">
          <p>
            <b>Contract ID:</b> {data.contract.id}
          </p>
          <p>
            <b>Title:</b> {data.contract.title}
          </p>
          <p>
            <b>Status:</b> {data.contract.status}
          </p>
          <p>
            <b>Created:</b> {new Date(data.contract.createdAt).toLocaleString()}
          </p>
        </div>

        <hr className="my-6" />

        <h2 className="font-semibold text-lg mb-2">Integrity Check</h2>

        <div className="space-y-1">
          <p>
            Database Hash:
            {data.integrity.databaseHashValid ? (
              <span className="text-green-600 font-semibold"> ✔ Valid</span>
            ) : (
              <span className="text-red-600 font-semibold"> ✖ Invalid</span>
            )}
          </p>

          <p>
            Blockchain Hash:
            {data.integrity.blockchainHashValid ? (
              <span className="text-green-600 font-semibold"> ✔ Valid</span>
            ) : (
              <span className="text-red-600 font-semibold"> ✖ Invalid</span>
            )}
          </p>
        </div>

        <hr className="my-6" />

        <h2 className="font-semibold text-lg mb-2">Blockchain Info</h2>

        <p className="text-sm text-gray-600 break-all bg-gray-100 p-3 rounded-lg">
          {data.blockchain.txHash}
        </p>

        <p className="mt-2">
          <b>Blockchain ID:</b> {data.blockchain.blockchainId}
        </p>

        <p className="text-center text-gray-500 text-sm mt-6">
          This contract is securely stored on blockchain.
        </p>
      </div>
    </div>
  );
}
