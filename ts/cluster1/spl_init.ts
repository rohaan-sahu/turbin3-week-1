import  {Connection,clusterApiUrl,Keypair, SystemProgram ,sendAndConfirmTransaction} from "@solana/web3.js";

import {createInitializeMint2Instruction,MINT_SIZE,getMinimumBalanceForRentExemptMint,TOKEN_PROGRAM_ID} from "@solana/spl-token";

const connection = new Connection(clusterApiUrl('devnet'),'confirmed');

import PAYER_ADDRESS from '../keypairs/payer_keypair_1.json';
import MINT_ADDRESS from '../keypairs/mint_keypair_1.json';
import TOKEN_RECEIVER_ADDRESS from '../keypairs/token_receiver_keypair_1.json';

(async () => {
    try {
        // Start here
        console.log(PAYER_ADDRESS);

    } catch(error) {
        console.log(`Oops, something went wrong: ${error}`)
    }
})()
