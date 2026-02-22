const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("EduChainPlus", function () {
  let edu, deployer, other;

  beforeEach(async () => {
    [deployer, other] = await ethers.getSigners();
    const Edu = await ethers.getContractFactory("EduChainPlus");
    edu = await Edu.deploy(deployer.address);
  });

  it("should issue and validate a certificate", async () => {
    const docHash = ethers.keccak256(ethers.toUtf8Bytes("sample-doc"));
    await edu.issueCertificate(docHash, "QmFakeCid");
    const valid = await edu.isValid(docHash);
    expect(valid).to.be.true;
    const cert = await edu.getCertificate(docHash);
    expect(cert[0]).to.equal(deployer.address);
    expect(cert[2]).to.equal("QmFakeCid");
  });

  it("should revoke a certificate", async () => {
    const docHash = ethers.keccak256(ethers.toUtf8Bytes("doc2"));
    await edu.issueCertificate(docHash, "QmCid2");
    await edu.revokeCertificate(docHash);
    const valid = await edu.isValid(docHash);
    expect(valid).to.be.false;
  });
});
