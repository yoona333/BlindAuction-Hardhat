import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

/**
 * BlindAuction 部署模块
 * 
 * 部署参数：
 * - nftContractAddress: NFT 合约地址
 * - confidentialTokenAddress: 机密代币合约地址
 * - tokenId: NFT token ID
 * - auctionStartTime: 拍卖开始时间（Unix 时间戳）
 * - auctionEndTime: 拍卖结束时间（Unix 时间戳）
 */
export default buildModule("BlindAuctionModule", (m) => {
  // 获取部署参数，如果未提供则使用默认值
  const nftContractAddress = m.getParameter(
    "nftContractAddress",
    "0x0000000000000000000000000000000000000000"
  );
  
  const confidentialTokenAddress = m.getParameter(
    "confidentialTokenAddress",
    "0x0000000000000000000000000000000000000000"
  );
  
  const tokenId = m.getParameter("tokenId", 1n);
  
  // 默认拍卖开始时间：当前时间
  const currentTime = BigInt(Math.floor(Date.now() / 1000));
  const auctionStartTime = m.getParameter("auctionStartTime", currentTime);
  
  // 默认拍卖结束时间：7天后
  const auctionEndTime = m.getParameter(
    "auctionEndTime",
    currentTime + 7n * 24n * 60n * 60n
  );

  // 部署 BlindAuction 合约
  const blindAuction = m.contract("BlindAuction", [
    nftContractAddress,
    confidentialTokenAddress,
    tokenId,
    auctionStartTime,
    auctionEndTime,
  ]);

  return { blindAuction };
});

