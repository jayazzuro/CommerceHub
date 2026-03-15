require("dotenv").config();
const connection = require("../config/db");
const crypto = require("crypto");
const contractChain = require("../config/blockchain");
const verifyService = require("../middlewares/verifyService");
const axios = require("axios");
function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

//  CONTRACT DETAIL BLOCKCHAIN
exports.getExplorer = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await connection.query(
      "SELECT * FROM contracts WHERE id = $1",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Contract not found" });
    }

    const dbContract = result.rows[0];

    let onChainData = null;
    let isValid = false;

    if (dbContract.blockchain_id !== null) {
      const chainData = await contractChain.contracts(dbContract.blockchain_id);

      const provider = contractChain.runner.provider;
      const receipt = dbContract.tx_hash
        ? await provider.getTransactionReceipt(dbContract.tx_hash)
        : null;

      onChainData = {
        contentHash: chainData.contentHash,
        owner: chainData.owner,
        timestamp: Number(chainData.timestamp),
      };

      if (receipt) {
        onChainData.gasUsed = receipt.gasUsed.toString();
        onChainData.blockNumber = receipt.blockNumber;
      }

      isValid = chainData.contentHash === dbContract.content_hash;
    }

    res.json({
      offchain: dbContract,
      onchain: onChainData,
      verified: isValid,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// AUTO CREATE CONTRACT
exports.autoCreate = async (req, res) => {
  try {
    const { userId, content } = req.body;

    if (!userId || !content) {
      return res.status(400).json({
        message: "Thiếu dữ liệu",
      });
    }

    const contentHash = sha256(content);

    const result = await connection.query(
      `INSERT INTO contracts 
       (title, content, content_hash, created_by, status)
       VALUES ($1,$2,$3,$4,'PENDING')
       RETURNING id`,
      ["Service Contract", content, contentHash, userId]
    );

    const contractId = result.rows[0].id;

    const tx = await contractChain.createContract(
      "Service Contract",
      contentHash
    );

    const receipt = await tx.wait();
    const chainId = Number(await contractChain.contractCount());
    const txHash = receipt.hash;

    await connection.query(
      `UPDATE contracts 
       SET tx_hash=$1,
           blockchain_id=$2
       WHERE id=$3`,
      [txHash, chainId, contractId]
    );

    res.json({
      contractId,
      blockchainId: chainId,
      txHash,
      status: "PENDING",
      message: "Contract created. Awaiting payment.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Không thể tạo contract blockchain",
    });
  }
};
// VERIFY CONTRACT
exports.verify = async (req, res) => {
  try {
    const { id } = req.params;

    // lấy hash + blockchain_id
    const result = await connection.query(
      `SELECT content_hash, blockchain_id 
       FROM contracts 
       WHERE id=$1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Contract not found" });
    }

    const dbHash = result.rows[0].content_hash;
    const blockchainId = result.rows[0].blockchain_id;

    if (!blockchainId) {
      return res.json({
        contractId: id,
        verification: {
          valid: false,
          reason: "Contract not stored on blockchain",
        },
      });
    }
    const verifyResult = await verifyService.verifyContractOnChain(
      blockchainId,
      dbHash
    );

    res.json({
      contractId: id,
      blockchainId,
      verification: verifyResult,
    });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
};

// PUBLIC CONTRACT
exports.publicVerify = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await connection.query(
      `SELECT * FROM contracts WHERE id=$1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        verified: false,
        message: "Contract not found",
      });
    }

    const contract = result.rows[0];

    let packageData = null;

    try {
      const pkgRes = await axios.get(
        process.env.CONTRACT_SERVICE.replace(":contractId", contract.id)
      );

      packageData = pkgRes.data;
    } catch (err) {
      console.warn("Package service unavailable");
    }

    const recalculatedHash = sha256(contract.content);
    const databaseHashValid = recalculatedHash === contract.content_hash;

    let blockchainHashValid = false;

    if (contract.blockchain_id) {
      const onChain = await contractChain.contracts(contract.blockchain_id);
      blockchainHashValid = onChain.contentHash === contract.content_hash;
    }

    const verified = databaseHashValid && blockchainHashValid;

    res.json({
      verified,

      contract: {
        id: contract.id,
        title: contract.title,
        createdAt: contract.created_at,
        status: contract.status,
        packageName: packageData?.name ?? null,
        amount: packageData?.price ?? null,
      },

      integrity: {
        databaseHashValid,
        blockchainHashValid,
      },

      blockchain: {
        txHash: contract.tx_hash,
        blockchainId: contract.blockchain_id,
      },
    });
  } catch (error) {
    res.status(500).json({
      verified: false,
      message: "Verification failed",
      detail: error.message,
    });
  }
};
