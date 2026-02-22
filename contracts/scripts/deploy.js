const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // Get contract factory
  const EduChainPlus = await hre.ethers.getContractFactory("EduChainPlus");

  // Deploy contract (pass admin address)
  const edu = await EduChainPlus.deploy(deployer.address);

  // Wait for it to be mined and get its address
  const contractAddress = await edu.getAddress();

  console.log("EduChainPlus deployed to:", contractAddress);
}

// Execute
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
