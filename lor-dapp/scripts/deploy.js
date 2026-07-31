const { ethers } = require("hardhat");

async function main() {
  console.log("==================================================");
  console.log("  Deploying LoRDApp Smart Contract to Ethereum... ");
  console.log("==================================================");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  const LoRDApp = await ethers.getContractFactory("LoRDApp");
  const lorDapp = await LoRDApp.deploy();

  await lorDapp.waitForDeployment();

  const contractAddress = await lorDapp.getAddress();
  console.log("\n✅ LoRDApp deployed successfully!");
  console.log("📍 Deployed Contract Address:", contractAddress);
  console.log("👑 Owner Address:", deployer.address);
  console.log("==================================================\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
