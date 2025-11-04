import { network } from "hardhat";

/**
 * 部署 MySecretToken 机密代币合约
 * 
 * 使用方法：
 * pnpm hardhat run scripts/deploy-confidential-token.ts --network <network-name>
 */
async function main() {
  console.log("========================================");
  console.log("开始部署 MySecretToken 机密代币合约");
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

  // 代币参数
  const tokenName = process.env.TOKEN_NAME || "Secret Auction Token";
  const tokenSymbol = process.env.TOKEN_SYMBOL || "SAT";
  const tokenURI = process.env.TOKEN_URI || "";

  console.log("代币参数:");
  console.log("名称:", tokenName);
  console.log("符号:", tokenSymbol);
  console.log("Token URI:", tokenURI || "(空)");

  // 部署 MySecretToken 合约
  console.log("\n正在部署 MySecretToken 合约...");
  
  try {
    const confidentialToken = await viem.deployContract("MySecretToken", [
      tokenName,
      tokenSymbol,
      tokenURI,
    ]);

    console.log("✅ MySecretToken 已部署到:", confidentialToken.address);

    // 获取代币信息
    console.log("\n验证合约信息...");
    const name = await confidentialToken.read.name();
    const symbol = await confidentialToken.read.symbol();
    
    console.log("合约名称:", name);
    console.log("合约符号:", symbol);

    console.log("\n========================================");
    console.log("部署完成！");
    console.log("========================================");
    console.log("\n📋 请将以下信息添加到 .env 文件:");
    console.log("CONFIDENTIAL_TOKEN_ADDRESS=" + confidentialToken.address);
    console.log("\n💡 提示: 机密代币已部署，可以用于 BlindAuction 拍卖");
    console.log("⚠️  注意: 在真实的 FHEVM 网络上，需要配置 FHE 协处理器才能完全使用加密功能");

  } catch (error: any) {
    console.error("\n❌ 部署失败:");
    
    if (error.message.includes("ConfidentialFungibleToken")) {
      console.error("\n⚠️  这可能是因为:");
      console.error("1. 当前网络不支持 FHEVM（需要 Zama FHEVM 网络）");
      console.error("2. @openzeppelin/confidential-contracts 依赖问题");
      console.error("\n💡 解决方案:");
      console.error("- 确保在支持 FHEVM 的网络上部署（如 Zama Devnet）");
      console.error("- 本地测试时可以使用 Mock 合约");
    }
    
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

