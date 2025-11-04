# BlindAuction - 基于 FHE 的盲拍智能合约

一个使用全同态加密（FHE）技术实现的链上盲拍系统，保护竞拍者的出价隐私。

## 📖 项目简介

BlindAuction 是一个基于 Zama FHEVM 的盲拍智能合约，使用全同态加密技术确保：
- 📌 **出价隐私**：所有出价在链上完全加密
- 🔒 **公平竞拍**：任何人都无法查看他人的出价
- ✅ **去中心化**：通过预言机安全解密获胜者
- 🎯 **NFT 拍卖**：支持任意 ERC721 NFT 的拍卖

## 🚀 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 编译合约

```bash
pnpm run compile
```

### 3. 运行测试

```bash
# 运行所有测试
pnpm run test

# 仅运行 BlindAuction 测试
pnpm run test:blind-auction
```

## 📝 可用脚本

项目提供以下 npm scripts：

| 命令 | 说明 |
|------|------|
| `pnpm run compile` | 编译智能合约 |
| `pnpm run test` | 运行所有测试 |
| `pnpm run test:blind-auction` | 运行 BlindAuction 测试 |
| `pnpm run deploy` | 部署 BlindAuction 合约 |
| `pnpm run interact` | 与已部署的合约交互 |
| `pnpm run clean` | 清理编译缓存 |
| `pnpm run node` | 启动本地 Hardhat 节点 |

## 🔧 部署合约

### 方式 1：使用部署脚本（推荐）

1. **设置环境变量**

```bash
# Windows PowerShell
$env:NFT_CONTRACT_ADDRESS="0x..."
$env:CONFIDENTIAL_TOKEN_ADDRESS="0x..."
$env:TOKEN_ID="1"

# Linux/Mac
export NFT_CONTRACT_ADDRESS="0x..."
export CONFIDENTIAL_TOKEN_ADDRESS="0x..."
export TOKEN_ID="1"
```

2. **运行部署命令**

```bash
# 部署到本地网络
pnpm run deploy

# 部署到指定网络
pnpm run deploy --network sepolia
```

### 方式 2：使用 Hardhat Ignition

```bash
pnpm hardhat ignition deploy ignition/modules/BlindAuction.ts --network <network-name>
```

使用自定义参数：

```bash
pnpm hardhat ignition deploy ignition/modules/BlindAuction.ts \
  --parameters '{"nftContractAddress":"0x...","confidentialTokenAddress":"0x...","tokenId":1}' \
  --network <network-name>
```

## 🔍 与合约交互

部署完成后，使用交互脚本查询合约状态：

```bash
# 设置合约地址
$env:BLIND_AUCTION_ADDRESS="0x..."

# 运行交互脚本
pnpm run interact --network <network-name>
```

交互脚本会显示：
- ✅ 合约基本信息
- ⏰ 拍卖时间和状态
- 🏆 获胜者信息（如果已揭示）
- 📋 可用操作提示

## 📁 项目结构

```
hardhat/
├── contracts/                    # 智能合约
│   ├── BlindAuction.sol         # 主合约：盲拍合约
│   └── mocks/
│       └── MockERC721.sol       # Mock NFT 合约（测试用）
├── ignition/                     # Hardhat Ignition 部署模块
│   └── modules/
│       └── BlindAuction.ts
├── scripts/                      # 脚本文件
│   ├── deploy-blind-auction.ts  # 部署脚本
│   └── interact-blind-auction.ts # 交互脚本
├── test/                         # 测试文件
│   └── BlindAuction.ts
├── hardhat.config.ts            # Hardhat 配置
├── package.json                 # 项目依赖和脚本
├── README.md                    # 项目说明（本文件）
├── BLINDAUCTION_GUIDE.md        # 详细使用指南
└── CHANGES_SUMMARY.md           # 更新摘要
```

## 🎯 合约功能

### 主要功能

#### 1. 出价 - `bid(encryptedAmount, inputProof)`
```solidity
function bid(externalEuint64 encryptedAmount, bytes calldata inputProof)
```
- 在拍卖期间使用加密金额进行出价
- 支持多次出价以增加竞拍金额
- 自动更新最高出价和获胜者（完全加密）

#### 2. 解密获胜者 - `decryptWinningAddress()`
```solidity
function decryptWinningAddress()
```
- 拍卖结束后调用
- 触发预言机解密获胜者地址

#### 3. 领取奖品 - `winnerClaimPrize()`
```solidity
function winnerClaimPrize()
```
- 仅获胜者可调用
- 获胜者领取 NFT
- 最高出价转给受益人

#### 4. 退款 - `withdraw(bidder)`
```solidity
function withdraw(address bidder)
```
- 拍卖结束且获胜者已揭示后调用
- 非获胜者可以退回出价

### 查询功能

| 函数 | 说明 |
|------|------|
| `getEncryptedBid(account)` | 查询账户的加密出价 |
| `getWinnerAddress()` | 查询获胜者地址（需先解密） |
| `beneficiary()` | 受益人地址 |
| `auctionStartTime()` | 拍卖开始时间 |
| `auctionEndTime()` | 拍卖结束时间 |
| `isNftClaimed()` | NFT 是否已被领取 |

## 🔐 技术栈

- **Hardhat** - 以太坊开发环境
- **Solidity ^0.8.24** - 智能合约语言
- **FHEVM (Zama)** - 全同态加密虚拟机
- **OpenZeppelin** - 标准合约库
- **Viem** - TypeScript 以太坊接口
- **TypeScript** - 类型安全的脚本开发

## 📦 主要依赖

```json
{
  "@fhevm/solidity": "0.7.0",
  "@openzeppelin/confidential-contracts": "^0.2.0",
  "@openzeppelin/contracts": "^5.4.0",
  "@zama-fhe/oracle-solidity": "^0.1.0"
}
```

## 🧪 测试

项目包含完整的测试套件：

```bash
# 运行所有测试
pnpm run test

# 运行特定测试文件
pnpm run test:blind-auction

# 运行测试并显示 gas 报告
pnpm hardhat test --gas-reporter
```

### 测试覆盖

- ✅ 合约部署验证
- ✅ 部署参数验证
- ✅ 拍卖状态查询
- ✅ 获胜者查询测试
- ✅ MockERC721 功能测试

## 🌐 网络配置

在 `hardhat.config.ts` 中配置网络：

```typescript
networks: {
  sepolia: {
    url: process.env.SEPOLIA_RPC_URL || "",
    accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
  },
  // ... 其他网络配置
}
```

## 📚 文档

- **[BLINDAUCTION_GUIDE.md](./BLINDAUCTION_GUIDE.md)** - 详细使用指南
- **[CHANGES_SUMMARY.md](./CHANGES_SUMMARY.md)** - 项目更新摘要

## ⚠️ 注意事项

### 部署前准备

1. ✅ 确保 NFT 已铸造并授权给部署者
2. ✅ 确保部署者账户有足够的 gas
3. ✅ 验证拍卖时间设置合理
4. ✅ 确认 ConfidentialFungibleToken 已部署

### 安全提醒

- 🔒 合约使用 FHE 技术保护出价隐私
- 🔐 获胜者地址通过预言机解密
- ⚠️ 确保预言机服务正常运行
- 📝 建议先在测试网部署和测试

## 🐛 故障排除

### 编译错误

如果遇到依赖相关的编译错误：

```bash
# 清理并重新安装依赖
rm -rf node_modules
pnpm install

# 清理编译缓存
pnpm run clean

# 重新编译
pnpm run compile
```

### 版本兼容性

确保使用正确的依赖版本：
- `@fhevm/solidity` 必须是 **0.7.0**
- 这是 `@openzeppelin/confidential-contracts` 的 peer dependency 要求

### 测试失败

如果 ConfidentialFungibleToken 相关测试失败，这是正常的，因为该合约需要特定的 FHE 环境才能完全运行。

## 🤝 贡献

欢迎贡献代码！请遵循以下步骤：

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: 添加某个特性'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

提交信息请遵循[约定式提交](https://www.conventionalcommits.org/zh-hans/)规范。

## 📄 许可证

- BlindAuction 合约采用 BSD-3-Clause-Clear 许可证
- MockERC721 采用 MIT 许可证

## 📞 资源链接

- [Hardhat 文档](https://hardhat.org/docs)
- [FHEVM 文档](https://docs.zama.ai/fhevm)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Viem 文档](https://viem.sh/)

## 🎉 致谢

感谢以下开源项目：
- Hardhat 团队
- OpenZeppelin 社区
- Zama FHEVM 团队

---

**Built with ❤️ using FHE technology**
