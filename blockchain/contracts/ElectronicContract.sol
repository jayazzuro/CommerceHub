// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ElectronicContract {

    struct ContractData {
        uint id;
        string title;
        string contentHash;
        address creator;
        bool completed;
        uint createdAt;
    }

    struct Signer {
        address signer;
        bool signed;
        uint signedAt;
    }

    uint public contractCount;

    mapping(uint => ContractData) public contracts;

    mapping(uint => Signer[]) private contractSigners;

    event ContractCreated(
        uint contractId,
        string title,
        string contentHash,
        address creator,
        uint createdAt
    );

    event SignerAdded(
        uint contractId,
        address signer
    );

    event ContractSigned(
        uint contractId,
        address signer,
        uint signedAt
    );

    event ContractCompleted(
        uint contractId
    );

    modifier onlyCreator(uint _contractId) {
        require(
            msg.sender == contracts[_contractId].creator,
            "Only creator allowed"
        );
        _;
    }

    modifier contractExists(uint _contractId) {
        require(_contractId > 0 && _contractId <= contractCount, "Invalid contract");
        _;
    }

    // =============================
    // CREATE CONTRACT
    // =============================
    function createContract(
        string memory _title,
        string memory _contentHash
    ) public {

        require(bytes(_title).length > 0, "Title required");
        require(bytes(_contentHash).length > 0, "Hash required");

        contractCount++;

        contracts[contractCount] = ContractData({
            id: contractCount,
            title: _title,
            contentHash: _contentHash,
            creator: msg.sender,
            completed: false,
            createdAt: block.timestamp
        });

        emit ContractCreated(
            contractCount,
            _title,
            _contentHash,
            msg.sender,
            block.timestamp
        );
    }

    // =============================
    // ADD SIGNER
    // =============================
    function addSigner(uint _contractId, address _signer)
        public
        contractExists(_contractId)
        onlyCreator(_contractId)
    {
        require(_signer != address(0), "Invalid address");

        Signer[] storage signers = contractSigners[_contractId];

        for (uint i = 0; i < signers.length; i++) {
            require(signers[i].signer != _signer, "Signer already exists");
        }

        signers.push(Signer({
            signer: _signer,
            signed: false,
            signedAt: 0
        }));

        emit SignerAdded(_contractId, _signer);
    }

    // =============================
    // SIGN CONTRACT
    // =============================
    function signContract(uint _contractId)
        public
        contractExists(_contractId)
    {
        Signer[] storage signers = contractSigners[_contractId];
        bool found = false;

        for (uint i = 0; i < signers.length; i++) {
            if (signers[i].signer == msg.sender) {
                require(!signers[i].signed, "Already signed");

                signers[i].signed = true;
                signers[i].signedAt = block.timestamp;
                found = true;

                emit ContractSigned(
                    _contractId,
                    msg.sender,
                    block.timestamp
                );
            }
        }

        require(found, "Not authorized signer");

        if (isFullySigned(_contractId)) {
            contracts[_contractId].completed = true;
            emit ContractCompleted(_contractId);
        }
    }

    // =============================
    // CHECK SIGN STATUS
    // =============================
    function isFullySigned(uint _contractId)
        public
        view
        returns (bool)
    {
        Signer[] memory signers = contractSigners[_contractId];

        if (signers.length == 0) {
            return false;
        }

        for (uint i = 0; i < signers.length; i++) {
            if (!signers[i].signed) {
                return false;
            }
        }

        return true;
    }

    // =============================
    // GET SIGNERS
    // =============================
    function getSigners(uint _contractId)
        public
        view
        returns (Signer[] memory)
    {
        return contractSigners[_contractId];
    }

    // =============================
    // GET CONTRACT INFO
    // =============================
    function getContract(uint _contractId)
        public
        view
        returns (ContractData memory)
    {
        return contracts[_contractId];
    }
}