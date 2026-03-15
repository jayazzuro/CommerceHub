const contractChain = require("../config/blockchain");

async function verifyContractOnChain(blockchainId, dbHash) {
  try {
    const contract = await contractChain.getContract(blockchainId);

    const chainHash = contract.contentHash;

    if (chainHash !== dbHash) {
      return {
        valid: false,
        reason: "Content modified",
      };
    }

    return {
      valid: true,
      createdAt: Number(contract.createdAt),
      creator: contract.creator,
      completed: contract.completed,
    };
  } catch (error) {
    return {
      valid: false,
      reason: "Blockchain error",
    };
  }
}

module.exports = { verifyContractOnChain };
