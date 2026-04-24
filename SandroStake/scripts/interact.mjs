import { ethers } from "ethers";

// Função auxiliar apenas para criar uma pausa na simulação (fingir que está carregando)
const esperar = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    // ==========================================
    // ⚙️ CONFIGURAÇÃO
    // ==========================================
    // Mude para "false" quando for rodar de verdade na Sepolia!
    const MODO_SIMULACAO = true; 

    // Seus dados reais (Só serão usados quando MODO_SIMULACAO for false)
    const RPC_URL = "SUA_RPC_SEPOLIA_AQUI"; 
    const PRIVATE_KEY = "SUA_CHAVE_PRIVADA_AQUI"; 
    
    // Endereços dos seus contratos na Sepolia
    const NFT_ADDRESS = "0x_ENDERECO_DO_SANDRO_NFT";
    const STAKING_ADDRESS = "0x_ENDERECO_DO_SANDRO_STAKING";
    const DAO_ADDRESS = "0x_ENDERECO_DO_SANDRO_DAO";

    console.log("==================================================");
    console.log("🚀 Iniciando testes do Protocolo SandroStake...");
    console.log("==================================================\n");

    // ==========================================
    // 🎮 MODO SIMULAÇÃO (Para você testar agora)
    // ==========================================
    if (MODO_SIMULACAO) {
        console.log("🔌 [MODO SIMULAÇÃO] Conectado com carteira local de teste: 0x123abc...");
        await esperar(1500);

        console.log("\nA) Realizando Mint do SandroNFT...");
        await esperar(2000);
        console.log("   ⏳ Aguardando confirmação... (Hash: 0xabc987def...)");
        await esperar(1500);
        console.log("   ✅ Mint concluído com sucesso!\n");

        console.log("B) Aprovando o contrato de Staking para usar o NFT ID #0...");
        await esperar(1500);
        console.log("   ✅ NFT Aprovado!");
        
        console.log("   Realizando Stake do NFT ID #0...");
        await esperar(2000);
        console.log("   ✅ Stake concluído com sucesso!\n");

        console.log("C) Criando uma proposta na SandroDAO...");
        await esperar(1500);
        console.log("   ✅ Proposta criada!");
        
        console.log("   Votando 'A Favor' (true) na Proposta #0...");
        await esperar(2000);
        console.log("   ✅ Voto registrado com sucesso!\n");

        console.log("📊 RESULTADOS ATUAIS DA PROPOSTA:");
        console.log("   Descrição: Aumentar recompensas de Staking em 10%");
        console.log("   Votos A Favor: 1");
        console.log("   Votos Contra: 0");
        console.log("   Executada: false");
        
        console.log("\n==================================================");
        console.log("🎉 Simulação Finalizada com Sucesso!");
        console.log("==================================================");
        return; // Para a execução aqui no modo simulação
    }

    // ==========================================
    // 🌐 MODO REAL (Sintaxe atualizada para Ethers v6)
    // ==========================================
    try {
        // Correção do erro: na v6 é apenas ethers.JsonRpcProvider
        const provider = new ethers.JsonRpcProvider(RPC_URL);
        const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

        console.log(`🔌 Conectado na rede Sepolia com a carteira: ${wallet.address}\n`);

        const nftAbi = [
            "function safeMint(address to) external",
            "function approve(address to, uint256 tokenId) external"
        ];
        const stakingAbi = ["function stakeNFT(uint256 tokenId) external"];
        const daoAbi = [
            "function createProposal(string memory _description) external",
            "function vote(uint256 _proposalId, bool _support) external",
            "function proposals(uint256) external view returns (string description, uint256 votesFor, uint256 votesAgainst, bool executed)"
        ];

        const nftContract = new ethers.Contract(NFT_ADDRESS, nftAbi, wallet);
        const stakingContract = new ethers.Contract(STAKING_ADDRESS, stakingAbi, wallet);
        const daoContract = new ethers.Contract(DAO_ADDRESS, daoAbi, wallet);

        // A) MINT
        console.log("A) Realizando Mint do SandroNFT...");
        const mintTx = await nftContract.safeMint(wallet.address);
        console.log(`   ⏳ Aguardando confirmação... (Hash: ${mintTx.hash})`);
        await mintTx.wait();
        console.log("   ✅ Mint concluído com sucesso!\n");

        // B) STAKE
        const tokenId = 0; 
        console.log(`B) Aprovando o contrato de Staking para usar o NFT ID #${tokenId}...`);
        const approveTx = await nftContract.approve(STAKING_ADDRESS, tokenId);
        await approveTx.wait();
        console.log("   ✅ NFT Aprovado!");

        console.log(`   Realizando Stake do NFT ID #${tokenId}...`);
        const stakeTx = await stakingContract.stakeNFT(tokenId);
        await stakeTx.wait();
        console.log("   ✅ Stake concluído com sucesso!\n");

        // C) DAO
        console.log("C) Criando uma proposta na SandroDAO...");
        const proposalTx = await daoContract.createProposal("Aumentar recompensas de Staking em 10%");
        await proposalTx.wait();
        console.log("   ✅ Proposta criada!");

        const proposalId = 0; 
        console.log(`   Votando 'A Favor' (true) na Proposta #${proposalId}...`);
        const voteTx = await daoContract.vote(proposalId, true);
        await voteTx.wait();
        console.log("   ✅ Voto registrado com sucesso!\n");

        console.log("📊 RESULTADOS ATUAIS DA PROPOSTA:");
        const propostaAtual = await daoContract.proposals(proposalId);
        console.log(`   Descrição: ${propostaAtual[0]}`); // description
        console.log(`   Votos A Favor: ${propostaAtual[1].toString()}`); // votesFor
        console.log(`   Votos Contra: ${propostaAtual[2].toString()}`); // votesAgainst
        console.log(`   Executada: ${propostaAtual[3]}`); // executed

        console.log("\n==================================================");
        console.log("🎉 Demonstração Finalizada com Sucesso na Sepolia!");
        console.log("==================================================");

    } catch (error) {
        console.error("\n❌ Ocorreu um erro durante a execução real:");
        console.error(error);
    }
}

main();