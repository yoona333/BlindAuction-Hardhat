import { network } from "hardhat";
import { getAddress, type Address } from "viem";

/**
 * 与 BlindAuction 合约交互的脚本
 * 
 * 使用方法：
 * pnpm hardhat run scripts/interact-blind-auction.ts --network <network-name>
 * 
 * 环境变量：
 * - BLIND_AUCTION_ADDRESS: BlindAuction 合约地址
 */
async function main() {
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();
  const [user] = await viem.getWalletClients();

  const blindAuctionAddress = process.env.BLIND_AUCTION_ADDRESS;

  if (!blindAuctionAddress) {
    console.error("❌ 错误: 请设置 BLIND_AUCTION_ADDRESS 环境变量");
    process.exit(1);
  }

  console.log("BlindAuction 合约地址:", blindAuctionAddress);
  console.log("当前用户:", user.account.address);

  // 获取合约实例
  const blindAuction = await viem.getContractAt(
    "BlindAuction",
    getAddress(blindAuctionAddress as Address)
  );

  // 查询合约状态
  console.log("\n========== 合约状态 ==========");

  const beneficiary = await blindAuction.read.beneficiary();
  console.log("受益人:", beneficiary);

  const nftContract = await blindAuction.read.nftContract();
  console.log("NFT 合约:", nftContract);

  const tokenId = await blindAuction.read.tokenId();
  console.log("Token ID:", tokenId.toString());

  const confidentialToken = await blindAuction.read.confidentialFungibleToken();
  console.log("机密代币:", confidentialToken);

  const auctionStartTime = await blindAuction.read.auctionStartTime();
  const auctionEndTime = await blindAuction.read.auctionEndTime();
  console.log(
    "拍卖开始时间:",
    new Date(Number(auctionStartTime) * 1000).toLocaleString()
  );
  console.log(
    "拍卖结束时间:",
    new Date(Number(auctionEndTime) * 1000).toLocaleString()
  );

  const isNftClaimed = await blindAuction.read.isNftClaimed();
  console.log("NFT 已被领取:", isNftClaimed);

  // 检查拍卖状态
  const currentTime = BigInt(Math.floor(Date.now() / 1000));
  console.log("\n========== 拍卖状态 ==========");

  if (currentTime < auctionStartTime) {
    const timeUntilStart = Number(auctionStartTime - currentTime);
    console.log(`⏰ 拍卖尚未开始，还有 ${timeUntilStart} 秒`);
  } else if (currentTime < auctionEndTime) {
    const timeRemaining = Number(auctionEndTime - currentTime);
    console.log(`🔥 拍卖进行中，剩余 ${timeRemaining} 秒`);
  } else {
    console.log("✅ 拍卖已结束");
  }

  // 尝试查询获胜者
  try {
    const winnerAddress = await blindAuction.read.getWinnerAddress();
    console.log("\n========== 获胜者信息 ==========");
    console.log("🏆 获胜者地址:", winnerAddress);
  } catch (error) {
    console.log("\n⚠️  获胜者尚未揭示");
  }

  // 显示可用操作
  console.log("\n========== 可用操作 ==========");
  
  if (currentTime >= auctionStartTime && currentTime < auctionEndTime) {
    console.log("📌 可以调用 bid() 进行出价");
  }

  if (currentTime >= auctionEndTime) {
    console.log("📌 可以调用 decryptWinningAddress() 解密获胜者地址");
    console.log("📌 获胜者可以调用 winnerClaimPrize() 领取 NFT");
    console.log("📌 非获胜者可以调用 withdraw() 退款");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

