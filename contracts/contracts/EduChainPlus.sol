// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract EduChainPlus {
    enum Status { Unknown, Issued, Revoked }

    struct Cert {
        address issuer;
        uint256 issuedAt;
        string ipfsCid;
        Status status;
    }

    mapping(bytes32 => Cert) private certs;
    address public admin;

    event Issued(bytes32 indexed docHash, address indexed issuer, string ipfsCid, uint256 when);
    event Revoked(bytes32 indexed docHash, address indexed issuer, uint256 when);

    modifier onlyAdmin() {
        require(msg.sender == admin, "only admin");
        _;
    }

    constructor(address _admin) {
        admin = _admin;
    }

    function issueCertificate(bytes32 docHash, string calldata ipfsCid) external onlyAdmin {
        require(certs[docHash].status != Status.Issued, "already issued");
        certs[docHash] = Cert({
            issuer: msg.sender,
            issuedAt: block.timestamp,
            ipfsCid: ipfsCid,
            status: Status.Issued
        });
        emit Issued(docHash, msg.sender, ipfsCid, block.timestamp);
    }

    function revokeCertificate(bytes32 docHash) external onlyAdmin {
        require(certs[docHash].status == Status.Issued, "not issued");
        certs[docHash].status = Status.Revoked;
        emit Revoked(docHash, msg.sender, block.timestamp);
    }

    function getCertificate(bytes32 docHash) external view returns (address issuer, uint256 issuedAt, string memory ipfsCid, uint8 status) {
        Cert storage c = certs[docHash];
        if (c.status == Status.Unknown) return (address(0), 0, "", uint8(Status.Unknown));
        return (c.issuer, c.issuedAt, c.ipfsCid, uint8(c.status));
    }

    function isValid(bytes32 docHash) external view returns (bool) {
        return certs[docHash].status == Status.Issued;
    }
}
