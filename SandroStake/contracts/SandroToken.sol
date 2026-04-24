// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SandroToken is ERC20, Ownable {
    constructor() ERC20("SandroToken", "SAND") Ownable(msg.sender) {
        // Mint inicial de 1 milhão de tokens para a sua carteira
        _mint(msg.sender, 1000000 * 10 ** decimals());
    }

    // Apenas o dono (ou o contrato de Staking) pode mintar mais tokens
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}