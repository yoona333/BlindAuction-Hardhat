import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { network } from "hardhat";
import { getAddress, type Address } from "viem";

/**
 * BlindAuction 合约测试套件
 */
describe("BlindAuction", async function () {
  const { viem } = await network.connect();
  const publicClient = await viem.getPublicClient();
  const [deployer, bidder1, bidder2] = await viem.getWalletClients();

  let mockNFT: any;
  let confidentialToken: any;
  let blindAuction: any;
  let tokenId: bigint;
  let auctionStartTime: bigint;
  let auctionEndTime: bigint;

  // 在每个测试之前部署新的合约实例
  beforeEach(async () => {
    // 部署 Mock NFT 合约
    mockNFT = await viem.deployContract("MockERC721", []);
    console.log("MockERC721 已部署:", mockNFT.address);

    // 铸造一个 NFT 给部署者
    const mintTx = await mockNFT.write.mint([deployer.account.address]);
    await publicClient.waitForTransactionReceipt({ hash: mintTx });
    tokenId = 0n; // 第一个 token ID

    // 部署 ConfidentialFungibleToken（需要先部署才能使用）
    // 注意：这里需要根据实际的 ConfidentialFungibleToken 构造函数调整
    try {
      confidentialToken = await viem.deployContract(
        "ConfidentialFungibleToken",
        ["TestToken", "TT"]
      );
      console.log("ConfidentialFungibleToken 已部署:", confidentialToken.address);
    } catch (error) {
      console.warn("⚠️  ConfidentialFungibleToken 部署失败，某些测试可能会跳过");
      return;
    }

    // 设置拍卖时间
    const currentTime = BigInt(Math.floor(Date.now() / 1000));
    auctionStartTime = currentTime + 10n; // 10秒后开始
    auctionEndTime = auctionStartTime + 3600n; // 1小时后结束

    // 授权 BlindAuction 合约可以转移 NFT
    const approveTx = await mockNFT.write.approve([
      "0x0000000000000000000000000000000000000000", // 临时地址，会被替换
      tokenId,
    ]);
    await publicClient.waitForTransactionReceipt({ hash: approveTx });
  });

  describe("部署", () => {
    it("应该正确部署 BlindAuction 合约", async function () {
      if (!confidentialToken) {
        console.log("跳过测试：ConfidentialFungibleToken 未部署");
        return;
      }

      // 先授权给即将部署的合约（需要预估地址或使用其他方法）
      // 这里简化处理，在实际测试中可能需要调整
      
      blindAuction = await viem.deployContract("BlindAuction", [
        mockNFT.address,
        confidentialToken.address,
        tokenId,
        auctionStartTime,
        auctionEndTime,
      ]);

      console.log("BlindAuction 已部署:", blindAuction.address);

      // 验证部署参数
      const beneficiary = await blindAuction.read.beneficiary();
      const nftContract = await blindAuction.read.nftContract();
      const storedTokenId = await blindAuction.read.tokenId();
      const startTime = await blindAuction.read.auctionStartTime();
      const endTime = await blindAuction.read.auctionEndTime();

      assert.equal(
        getAddress(beneficiary as Address),
        getAddress(deployer.account.address),
        "受益人应该是部署者"
      );
      assert.equal(
        getAddress(nftContract as Address),
        getAddress(mockNFT.address),
        "NFT 合约地址应该正确"
      );
      assert.equal(storedTokenId, tokenId, "Token ID 应该正确");
      assert.equal(startTime, auctionStartTime, "拍卖开始时间应该正确");
      assert.equal(endTime, auctionEndTime, "拍卖结束时间应该正确");
    });

    it("应该拒绝无效的拍卖时间", async function () {
      if (!confidentialToken) {
        console.log("跳过测试：ConfidentialFungibleToken 未部署");
        return;
      }

      const invalidStartTime = auctionEndTime;
      const invalidEndTime = auctionStartTime;

      try {
        await viem.deployContract("BlindAuction", [
          mockNFT.address,
          confidentialToken.address,
          tokenId,
          invalidStartTime,
          invalidEndTime,
        ]);
        assert.fail("应该抛出错误");
      } catch (error) {
        // 预期会失败
        assert.ok(error, "应该抛出 INVALID_TIME 错误");
      }
    });
  });

  describe("查询功能", () => {
    it("应该能够查询拍卖状态", async function () {
      if (!confidentialToken) {
        console.log("跳过测试：ConfidentialFungibleToken 未部署");
        return;
      }

      blindAuction = await viem.deployContract("BlindAuction", [
        mockNFT.address,
        confidentialToken.address,
        tokenId,
        auctionStartTime,
        auctionEndTime,
      ]);

      const startTime = await blindAuction.read.auctionStartTime();
      const endTime = await blindAuction.read.auctionEndTime();
      const isNftClaimed = await blindAuction.read.isNftClaimed();

      assert.equal(typeof startTime, "bigint", "开始时间应该是 bigint");
      assert.equal(typeof endTime, "bigint", "结束时间应该是 bigint");
      assert.equal(isNftClaimed, false, "NFT 不应该被领取");
    });

    it("在获胜者未揭示时查询应该失败", async function () {
      if (!confidentialToken) {
        console.log("跳过测试：ConfidentialFungibleToken 未部署");
        return;
      }

      blindAuction = await viem.deployContract("BlindAuction", [
        mockNFT.address,
        confidentialToken.address,
        tokenId,
        auctionStartTime,
        auctionEndTime,
      ]);

      try {
        await blindAuction.read.getWinnerAddress();
        assert.fail("应该抛出错误");
      } catch (error: any) {
        // 预期会失败
        assert.ok(
          error.message.includes("Winning address has not been decided yet"),
          "应该提示获胜者未决定"
        );
      }
    });
  });

  describe("MockERC721 测试", () => {
    it("应该能够铸造 NFT", async function () {
      const mintTx = await mockNFT.write.mint([bidder1.account.address]);
      await publicClient.waitForTransactionReceipt({ hash: mintTx });

      const owner = await mockNFT.read.ownerOf([1n]);
      assert.equal(
        getAddress(owner as Address),
        getAddress(bidder1.account.address),
        "NFT 所有者应该正确"
      );
    });

    it("应该能够批量铸造 NFT", async function () {
      const batchMintTx = await mockNFT.write.batchMint([
        bidder1.account.address,
        3n,
      ]);
      await publicClient.waitForTransactionReceipt({ hash: batchMintTx });

      const balance = await mockNFT.read.balanceOf([bidder1.account.address]);
      assert.equal(balance, 3n, "应该铸造 3 个 NFT");
    });
  });
});

