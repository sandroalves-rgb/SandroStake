// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

// Interfaces dos seus contratos
interface ISandroNFT {
    function transferFrom(address from, address to, uint256 tokenId) external;
    function ownerOf(uint256 tokenId) external view returns (address);
}

interface ISandroToken {
    function mint(address to, uint256 amount) external;
}

contract SandroStaking is ReentrancyGuard {
    ISandroToken public rewardToken;
    ISandroNFT public nftCollection;
    AggregatorV3Interface public priceFeed;

    // Mapeia qual NFT (TokenID) pertence a qual carteira enquanto está no staking
    mapping(uint256 => address) public stakers;
    mapping(address => uint256) public lastStakeTime;

    constructor(address _rewardToken, address _nftCollection, address _priceFeed) {
        rewardToken = ISandroToken(_rewardToken);
        nftCollection = ISandroNFT(_nftCollection);
        priceFeed = AggregatorV3Interface(_priceFeed);
    }

    // Depositar o NFT
    function stakeNFT(uint256 tokenId) external nonReentrant {
        // Transfere o NFT do usuário para o contrato (O usuário precisa ter dado "Approve" antes)
        nftCollection.transferFrom(msg.sender, address(this), tokenId);
        
        stakers[tokenId] = msg.sender;
        lastStakeTime[msg.sender] = block.timestamp;
    }

    // Leitura do Oráculo
    function getLatestEthPrice() public view returns (int) {
        (
            /* uint80 roundID */,
            int price,
            /* uint startedAt */,
            /* uint timeStamp */,
            /* uint80 answeredInRound */
        ) = priceFeed.latestRoundData();
        return price;
    }

    // Calcula recompensa em $SAND
    function calculateReward(address user) public view returns (uint256) {
        if (lastStakeTime[user] == 0) return 0;

        uint256 timeStaked = block.timestamp - lastStakeTime[user];
        int ethPrice = getLatestEthPrice();

        // Ajusta a recompensa com base no preço do ETH
        uint256 rewardRate = (ethPrice < 3000 * 10**8) ? 20 : 10; 

        return (rewardRate * timeStaked) / 1000; // Simulação de recompensa
    }

    // Resgatar as recompensas
    function claimReward() external nonReentrant {
        uint256 reward = calculateReward(msg.sender);
        require(reward > 0, "Nenhuma recompensa disponivel");

        lastStakeTime[msg.sender] = block.timestamp; // Reseta o tempo
        rewardToken.mint(msg.sender, reward); // Entrega os $SAND gerados
    }
}