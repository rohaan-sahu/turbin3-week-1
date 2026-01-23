import  {
    Connection,
    clusterApiUrl,
    Keypair,
    SystemProgram,
    sendAndConfirmTransaction,
    PublicKey,
    Transaction
} from "@solana/web3.js";

import {
    createInitializeMint2Instruction,
    MINT_SIZE,
    getMinimumBalanceForRentExemptMint,
    TOKEN_PROGRAM_ID
} from "@solana/spl-token";

const connection = new Connection(clusterApiUrl('devnet'),'confirmed');

import PAYER_ADDRESS from '../keypairs/payer_keypair_1.json';
import MINT_ADDRESS from '../keypairs/mint_keypair_1.json';
import TOKEN_RECEIVER_ADDRESS from '../keypairs/token_receiver_keypair_1.json';
import { Key } from "readline";

const payer = Keypair.fromSecretKey(new Uint8Array(PAYER_ADDRESS));
const mint = Keypair.fromSecretKey(new Uint8Array(MINT_ADDRESS));
const receiver = Keypair.fromSecretKey(new Uint8Array(TOKEN_RECEIVER_ADDRESS));

//console.log(payer.publicKey);
//console.log(mint.publicKey);

(async () => {
    try {
        // Start here
        const mintRent = await getMinimumBalanceForRentExemptMint(connection);

        const createAccountInstruction = SystemProgram.createAccount({
            fromPubkey: payer.publicKey,
            newAccountPubkey: mint.publicKey,
            space: MINT_SIZE,
            lamports: mintRent,
            programId: TOKEN_PROGRAM_ID
        });

        const initializeMintInstruction = createInitializeMint2Instruction(
            mint.publicKey,
            4,
            payer.publicKey,
            null,
            TOKEN_PROGRAM_ID
        );

        const transaction = new Transaction().add(
            createAccountInstruction,
            initializeMintInstruction
        );

        const signature = await sendAndConfirmTransaction(
            connection,
            transaction,
            [payer,mint]
        );

        console.log(transaction);
        console.log(
            `
            Mint Created !!
            Check transaction:\nhttps://explorer.solana.com/tx/${signature}cluster=devnet
            `
        );

    } catch(error) {
        console.log(`Oops, something went wrong: ${error}`)
    }
})()
