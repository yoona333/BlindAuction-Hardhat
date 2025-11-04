import { network } from "hardhat";

/**
 * 部署 BlindAuction 合约的脚本
 * 
 * 使用方法：
 * pnpm hardhat run scripts/deploy-blind-auction.ts --network <network-name>
 */
async function main() {
  console.log("开始部署 BlindAuction 合约...");

  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();
  const [deployer] = await viem.getWalletClients();

  console.log("部署账户:", deployer.account.address);

  // 获取账户余额
  const balance = await publicClient.getBalance({
    address: deployer.account.address,
  });
  console.log("账户余额:", balance.toString());

  // 部署参数（需要根据实际情况修改）
  const nftContractAddress = process.env.NFT_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";
  const confidentialTokenAddress = process.env.CONFIDENTIAL_TOKEN_ADDRESS || "0x0000000000000000000000000000000000000000";
  const tokenId = BigInt(process.env.TOKEN_ID || "1");
  
  // 拍卖时间设置
  const currentTime = BigInt(Math.floor(Date.now() / 1000));
  const auctionStartTime = currentTime + 60n; // 1分钟后开始
  const auctionEndTime = auctionStartTime + 7n * 24n * 60n * 60n; // 7天后结束

  console.log("\n部署参数:");
  console.log("NFT 合约地址:", nftContractAddress);
  console.log("机密代币地址:", confidentialTokenAddress);
  console.log("Token ID:", tokenId.toString());
  console.log("拍卖开始时间:", new Date(Number(auctionStartTime) * 1000).toLocaleString());
  console.log("拍卖结束时间:", new Date(Number(auctionEndTime) * 1000).toLocaleString());

  // 检查是否提供了有效的合约地址
  if (nftContractAddress === "0x0000000000000000000000000000000000000000") {
    console.error("\n❌ 错误: NFT_CONTRACT_ADDRESS 未设置");
    console.log("💡 请先运行: pnpm run deploy:nft");
    process.exit(1);
  }
  
  if (confidentialTokenAddress === "0x0000000000000000000000000000000000000000") {
    console.error("❌ 错误: CONFIDENTIAL_TOKEN_ADDRESS 未设置");
    console.log("💡 请先运行: pnpm run deploy:token");
    process.exit(1);
  }

  // 获取 NFT 合约实例，检查所有权和授权
  console.log("\n正在验证 NFT 所有权...");
  const nftContract = await viem.getContractAt("MockERC721", nftContractAddress as `0x${string}`);
  
  try {
    const owner = await (nftContract as any).read.ownerOf([tokenId]);
    console.log("NFT 当前所有者:", owner);
    console.log("部署账户:", deployer.account.address);
    
    if (owner.toLowerCase() !== deployer.account.address.toLowerCase()) {
      console.error("\n❌ 错误: 部署账户不是 NFT 的所有者");
      console.log("💡 请确保部署账户拥有 Token ID", tokenId.toString(), "的 NFT");
      process.exit(1);
    }
    
    console.log("✅ NFT 所有权验证通过");
  } catch (error) {
    console.error("\n❌ 错误: 无法验证 NFT 所有权");
    console.error("可能的原因:");
    console.error("- Token ID 不存在");
    console.error("- NFT 合约地址错误");
    throw error;
  }

  // 部署 BlindAuction 合约
  console.log("\n正在部署 BlindAuction 合约...");
  
  const blindAuction = await viem.deployContract("BlindAuction", [
    nftContractAddress as `0x${string}`,
    confidentialTokenAddress as `0x${string}`,
    tokenId,
    auctionStartTime,
    auctionEndTime,
  ]);

  console.log("✅ BlindAuction 合约已部署到:", blindAuction.address);

  // 手动转移 NFT 到合约
  console.log("\n正在转移 NFT 到拍卖合约...");
  try {
    const transferTx = await (nftContract as any).write.safeTransferFrom([
      deployer.account.address,
      blindAuction.address,
      tokenId,
    ]);
    
    const transferReceipt = await publicClient.waitForTransactionReceipt({ hash: transferTx });
    console.log("✅ NFT 转移交易已提交:", transferTx);
    
    // 验证 NFT 转移
    console.log("\n正在验证 NFT 转移...");
    const newOwner = await (nftContract as any).read.ownerOf([tokenId]);
    console.log("NFT 当前所有者:", newOwner);
    console.log("BlindAuction 地址:", blindAuction.address);
    
    if (newOwner.toLowerCase() === blindAuction.address.toLowerCase()) {
      console.log("✅ NFT 已成功转移到拍卖合约");
    } else {
      console.warn("⚠️  警告: NFT 所有权验证失败");
    }
  } catch (error: any) {
    console.error("\n❌ NFT 转移失败:", error.message);
    console.log("\n💡 请手动转移 NFT:");
    console.log("  1. 在 MetaMask 或其他钱包中");
    console.log("  2. 调用 NFT 合约的 safeTransferFrom 函数");
    console.log("  3. 从:", deployer.account.address);
    console.log("  4. 到:", blindAuction.address);
    console.log("  5. Token ID:", tokenId.toString());
  }

  // 获取合约信息
  const beneficiary = await blindAuction.read.beneficiary();
  const startTime = await blindAuction.read.auctionStartTime();
  const endTime = await blindAuction.read.auctionEndTime();
  const storedTokenId = await blindAuction.read.tokenId();

  console.log("\n========================================");
  console.log("合约信息");
  console.log("========================================");
  console.log("受益人:", beneficiary);
  console.log("NFT 合约:", nftContractAddress);
  console.log("机密代币:", confidentialTokenAddress);
  console.log("Token ID:", storedTokenId.toString());
  console.log("拍卖开始时间:", new Date(Number(startTime) * 1000).toLocaleString());
  console.log("拍卖结束时间:", new Date(Number(endTime) * 1000).toLocaleString());

  console.log("\n========================================");
  console.log("部署完成！");
  console.log("========================================");
  
  console.log("\n📋 将以下地址添加到 .env 文件:");
  console.log("BLIND_AUCTION_ADDRESS=" + blindAuction.address);
  
  console.log("\n🎉 BlindAuction 已准备就绪！");
  console.log("💡 使用交互脚本查看状态: pnpm run interact --network <network-name>");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

