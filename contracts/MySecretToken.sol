// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

// 来自 OpenZeppelin Confidential Contracts
// 参考文档中的导入路径：
import "@openzeppelin/confidential-contracts/token/ConfidentialFungibleToken.sol";

contract MySecretToken is ConfidentialFungibleToken {
    // 文档中给出的构造：constructor(name_, symbol_, tokenURI_)
    constructor(
        string memory name_,
        string memory symbol_,
        string memory tokenURI_
    )
        ConfidentialFungibleToken(name_, symbol_, tokenURI_)
    {}
}
