import { network } from "hardhat";

/**
 * 部署 MockERC721 NFT 合约并铸造 NFT
 * 
 * 使用方法：
 * pnpm hardhat run scripts/deploy-nft.ts --network <network-name>
 */
async function main() {
  console.log("========================================");
  console.log("开始部署 MockERC721 NFT 合约");
  console.log("========================================\n");

  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();
  const [deployer] = await viem.getWalletClients();

  console.log("部署账户:", deployer.account.address);

  // 获取账户余额
  const balance = await publicClient.getBalance({
    address: deployer.account.address,
  });
  console.log("账户余额:", balance.toString(), "wei\n");

  // 部署 MockERC721 合约
  console.log("正在部署 MockERC721 合约...");
  const mockNFT = await viem.deployContract("MockERC721", []);
  console.log("✅ MockERC721 已部署到:", mockNFT.address);

  // 铸造 NFT 给部署者
  console.log("\n正在铸造 NFT...");
  const mintTx = await (mockNFT as any).write.mint([deployer.account.address]);
  const receipt = await publicClient.waitForTransactionReceipt({ hash: mintTx });
  
  console.log("✅ NFT 铸造成功!");
  console.log("交易哈希:", mintTx);
  console.log("Token ID: 0 (第一个 NFT)");

  // 验证 NFT 所有权
  const owner = await (mockNFT as any).read.ownerOf([0n]);
  console.log("\nNFT 所有者:", owner);
  console.log("部署者地址:", deployer.account.address);
  console.log("所有权验证:", owner.toLowerCase() === deployer.account.address.toLowerCase() ? "✅ 正确" : "❌ 错误");

  // 检查余额
  const nftBalance = await (mockNFT as any).read.balanceOf([deployer.account.address]);
  console.log("部署者拥有的 NFT 数量:", nftBalance.toString());

  console.log("\n========================================");
  console.log("部署完成！");
  console.log("========================================");
  console.log("\n📋 请将以下信息添加到 .env 文件:");
  console.log("NFT_CONTRACT_ADDRESS=" + mockNFT.address);
  console.log("TOKEN_ID=0");
  console.log("\n💡 提示: NFT 已铸造给部署账户，可以直接用于创建拍卖");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ 部署失败:");
    console.error(error);
    process.exit(1);
  });

