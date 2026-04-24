// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Interface para verificar se o usuário possui o token SAND
interface ISandroToken {
    function balanceOf(address account) external view returns (uint256);
}

contract SandroDAO {
    ISandroToken public tokenSAND;

    struct Proposal {
        string description;
        uint256 votesFor;
        uint256 votesAgainst;
        bool executed;
        mapping(address => bool) hasVoted;
    }

    uint256 public nextProposalId;
    mapping(uint256 => Proposal) public proposals;

    constructor(address _tokenSAND) {
        tokenSAND = ISandroToken(_tokenSAND);
    }

    // Exige que o usuário tenha saldo de $SAND para participar
    modifier onlyMember() {
        require(tokenSAND.balanceOf(msg.sender) > 0, "Apenas detentores de $SAND podem participar");
        _;
    }

    function createProposal(string memory _description) external onlyMember {
        Proposal storage newProposal = proposals[nextProposalId];
        newProposal.description = _description;
        newProposal.executed = false;
        
        nextProposalId++;
    }

    function vote(uint256 _proposalId, bool _support) external onlyMember {
        Proposal storage proposal = proposals[_proposalId];
        
        require(!proposal.hasVoted[msg.sender], "Voce ja votou nesta proposta");
        require(!proposal.executed, "A proposta ja foi encerrada");

        proposal.hasVoted[msg.sender] = true;

        // O peso do voto poderia ser baseado no saldo, mas aqui mantemos 1 voto por pessoa (simples)
        if (_support) {
            proposal.votesFor++;
        } else {
            proposal.votesAgainst++;
        }
    }
}